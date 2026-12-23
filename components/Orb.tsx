"use client";

import { useEffect, useRef } from "react";
import { fragmentShader, vertexShader } from "@/lib/orbShader";
import { addScene, mix, smooth, stage } from "@/lib/stage";

type Spot = [x: number, y: number, radius: number, brightness: number];

// Where the orb sits while each section is on screen, on wide screens and on phones.
const spots: { selector: string; wide: Spot; phone: Spot }[] = [
  { selector: ".hero", wide: [0.7, 0.46, 0.27, 1], phone: [0.5, 0.27, 0.27, 1] },
  { selector: "#results", wide: [0.86, 0.22, 0.3, 0.42], phone: [0.8, 0.2, 0.3, 0.28] },
  { selector: "#ai", wide: [0.5, 0.5, 0.42, 0.3], phone: [0.5, 0.5, 0.4, 0.22] },
  { selector: "#projects", wide: [0.06, 0.5, 0.36, 0.38], phone: [0.1, 0.5, 0.36, 0.24] },
  { selector: "#skills", wide: [0, 0, 0, 0], phone: [0, 0, 0, 0] }, // follows the skill sphere instead
  { selector: "#path", wide: [0.86, 0.55, 0.34, 0.38], phone: [0.9, 0.5, 0.34, 0.22] },
  { selector: "#contact", wide: [0.5, 0.5, 0.3, 0.46], phone: [0.5, 0.46, 0.38, 0.36] },
];

function findSpot(width: number, height: number): Spot {
  let current = spots[0];
  for (const spot of spots) {
    const section = document.querySelector(spot.selector);
    if (section && section.getBoundingClientRect().top < height * 0.6) current = spot;
  }
  const ball = current.selector === "#skills" && document.getElementById("ball");
  if (ball) {
    const box = ball.getBoundingClientRect();
    return [(box.left + box.width / 2) / width, (box.top + box.height / 2) / height, 0.1, 0.5];
  }
  return width < 700 ? current.phone : current.wide;
}

function createProgram(gl: WebGLRenderingContext) {
  const program = gl.createProgram()!;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertexShader],
    [gl.FRAGMENT_SHADER, fragmentShader],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.bindAttribLocation(program, 0, "a");
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

/** The plasma orb behind the page. It moves as you scroll and powers up while answering. */
export function Orb() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
    const program = gl && createProgram(gl);
    if (!gl || !program) return; // the page still works on its dark background

    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const at = (name: string) => gl.getUniformLocation(program, name);
    const u = { R: at("R"), C: at("C"), M: at("M"), T: at("T"), S: at("S"), E: at("E"), Q: at("Q"), B: at("B") };

    const mouse = { x: 0, y: 0 };
    const eased = { x: 0, y: 0 };
    const spot = findSpot(innerWidth, innerHeight);
    let energy = 0;
    let phase = 20;
    let age = 0;
    let scale = 0.8;
    let frames = 0;
    let mark = performance.now();

    const onMove = (event: PointerEvent) => {
      mouse.x = (event.clientX / innerWidth) * 2 - 1;
      mouse.y = (event.clientY / innerHeight) * 2 - 1;
    };
    addEventListener("pointermove", onMove, { passive: true });

    const remove = addScene(canvas, (_, delta) => {
      const density = Math.min(1.5, devicePixelRatio || 1) * scale;
      const w = Math.round(innerWidth * density);
      const h = Math.round(innerHeight * density);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }

      const ease = stage.still ? 1 : 1 - Math.exp(-delta * 2.6);
      findSpot(innerWidth, innerHeight).forEach((value, i) => (spot[i] = mix(spot[i], value, ease)));
      eased.x = mix(eased.x, mouse.x, ease);
      eased.y = mix(eased.y, mouse.y, ease);
      energy = mix(energy, stage.charge, stage.still ? 1 : 1 - Math.exp(-delta * 4));
      if (stage.burst) stage.burst = stage.burst > 1.6 ? 0 : stage.burst + delta;
      phase += delta * (1 + energy * 1.5);
      age += delta;

      const grow = stage.still ? 1 : 0.4 + smooth(age / 1.8) * 0.6;
      const size = Math.min(innerHeight, innerWidth * (innerWidth < 700 ? 1.15 : 0.75));
      gl.viewport(0, 0, w, h);
      gl.uniform2f(u.R, w, h);
      gl.uniform2f(u.C, spot[0] * w, spot[1] * h);
      gl.uniform2f(u.M, eased.x, eased.y);
      gl.uniform1f(u.T, phase);
      gl.uniform1f(u.S, size * spot[2] * grow * density);
      gl.uniform1f(u.E, energy);
      gl.uniform1f(u.Q, spot[3]);
      gl.uniform1f(u.B, stage.burst);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      // Draw fewer pixels on slower graphics cards.
      frames++;
      const now = performance.now();
      if (now - mark > 1200) {
        const fps = (frames * 1000) / (now - mark);
        if (fps > 4 && fps < 42) scale = Math.max(0.65, scale * 0.85);
        frames = 0;
        mark = now;
      }
    });

    return () => {
      remove();
      removeEventListener("pointermove", onMove);
    };
  }, []);

  return <canvas ref={ref} id="orb" aria-hidden />;
}
