"use client";

import { useEffect, useRef } from "react";
import { sphereSkills } from "@/data/profile";
import { addScene, canvasFonts, clamp, mix, paint, prepare, stage } from "@/lib/stage";

type Point = [number, number, number];

// Spread the skills evenly over a sphere, then join each one to its neighbours.
const points: Point[] = sphereSkills.map((_, i) => {
  const y = 1 - (2 * (i + 0.5)) / sphereSkills.length;
  const ring = Math.sqrt(1 - y * y);
  const angle = i * 2.39996;
  return [Math.cos(angle) * ring, y, Math.sin(angle) * ring];
});
const links = points.flatMap((a, i) =>
  points.flatMap((b, j) => (j > i && Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 0.72 ? [[i, j]] : [])),
);

/** Draws a word once with its glow. Reusing the picture is far faster than glowing text every frame. */
function createSprite(text: string, front: boolean) {
  const canvas = document.createElement("canvas");
  const g = canvas.getContext("2d")!;
  const font = `${front ? 600 : 300} 48px ${canvasFonts().sans}`;
  g.font = font;
  canvas.width = g.measureText(text).width + 80;
  canvas.height = 130;
  g.font = font;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.shadowColor = "#1b6bff";
  g.shadowBlur = front ? 34 : 0;
  g.fillStyle = front ? "#eefaff" : "#8fd6f0";
  g.fillText(text, canvas.width / 2, 65);
  return canvas;
}

export function SkillSphere() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const sprites = new Map<string, HTMLCanvasElement>();
    const sprite = (text: string, front: boolean) => {
      const key = text + front;
      if (!sprites.has(key)) sprites.set(key, createSprite(text, front));
      return sprites.get(key)!;
    };
    document.fonts.ready.then(() => sprites.clear()); // redraw once the real font has loaded

    const spin = { x: 0.25, y: 0, vx: 0, vy: 0.25 };
    let held: { x: number; y: number } | null = null;
    const events = new AbortController();
    const on = { signal: events.signal };
    canvas.addEventListener(
      "pointerdown",
      (event) => {
        held = { x: event.clientX, y: event.clientY };
        canvas.setPointerCapture(event.pointerId);
      },
      on,
    );
    canvas.addEventListener(
      "pointermove",
      (event) => {
        if (!held) return;
        const dx = event.clientX - held.x;
        const dy = event.clientY - held.y;
        held = { x: event.clientX, y: event.clientY };
        spin.y += dx * 0.007;
        spin.x = clamp(spin.x - dy * 0.005, -1.1, 1.1);
        spin.vy = dx * 0.35;
        spin.vx = -dy * 0.2;
        if (stage.still) paint();
      },
      on,
    );
    const release = () => {
      held = null;
    };
    canvas.addEventListener("pointerup", release, on);
    canvas.addEventListener("pointercancel", release, on);

    const remove = addScene(canvas, (time, delta) => {
      const { g, width: w, height: h } = prepare(canvas);
      const phone = w < 500;
      const radius = Math.min(w * (phone ? 0.27 : 0.37), h * 0.41);
      if (!held) {
        spin.y += spin.vy * delta;
        spin.x = clamp(spin.x + spin.vx * delta, -1.1, 1.1);
        spin.vy = mix(spin.vy, 0.25, 1 - Math.exp(-delta * 1.5));
        spin.vx *= Math.exp(-delta * 3);
      }
      const [cx, sx, cy, sy] = [Math.cos(spin.x), Math.sin(spin.x), Math.cos(spin.y), Math.sin(spin.y)];
      const placed = points.map(([px, py, pz], i) => {
        const x = px * cy + pz * sy;
        const depth = pz * cy - px * sy;
        const y = py * cx - depth * sx;
        const z = py * sx + depth * cx;
        const k = 2.6 / (2.6 - z);
        return { text: sphereSkills[i], x: w / 2 + x * radius * k, y: h / 2 + y * radius * k, z };
      });
      g.lineWidth = 1;
      for (const [i, j] of links) {
        const a = placed[i];
        const b = placed[j];
        const near = (a.z + b.z + 2) / 4;
        g.strokeStyle = `rgba(99,230,255,${0.07 + near * 0.38})`;
        g.beginPath();
        g.moveTo(a.x, a.y);
        g.lineTo(b.x, b.y);
        g.stroke();
        const k = (time * 0.3 + i * 0.31 + j * 0.17) % 1;
        g.fillStyle = `rgba(220,250,255,${near})`;
        g.beginPath();
        g.arc(mix(a.x, b.x, k), mix(a.y, b.y, k), 1.8, 0, 7);
        g.fill();
      }
      placed.sort((a, b) => a.z - b.z);
      for (const { text, x, y, z } of placed) {
        const near = (z + 1) / 2;
        const image = sprite(text, near > 0.6);
        const k = mix(13, phone ? 18 : 25, near) / 48;
        g.globalAlpha = mix(0.28, 1, near);
        g.drawImage(image, x - (image.width * k) / 2, y - (image.height * k) / 2, image.width * k, image.height * k);
      }
      g.globalAlpha = 1;
    });

    return () => {
      remove();
      events.abort();
    };
  }, []);

  return <canvas ref={ref} id="ball" role="img" aria-label="Rotating sphere of skill names, also listed as text" />;
}
