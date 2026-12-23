// One animation loop for the whole page. Each canvas registers a draw function,
// which only runs while that canvas is on screen.

export type Draw = (time: number, delta: number) => void;
type Scene = { element: Element; draw: Draw; visible: boolean };

const scenes = new Set<Scene>();
let observer: IntersectionObserver | null = null;
let frame = 0;
let last = 0;
let clock = 20;

/** Values shared between the page and the orb. */
export const stage = {
  still: false,
  /** 0 calm, 1 thinking. The orb eases towards it. */
  charge: 0,
  /** Seconds since the last shockwave, 0 when there is none. */
  burst: 0,
};

export const pulse = () => {
  stage.burst = 0.001;
};

export function paint(delta = 0) {
  clock += delta;
  for (const scene of scenes) if (scene.visible) scene.draw(clock, delta);
}

function loop(now: number) {
  const delta = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!stage.still) paint(delta);
  frame = requestAnimationFrame(loop);
}

export function addScene(element: Element, draw: Draw) {
  observer ??= new IntersectionObserver((entries) => {
    for (const entry of entries)
      for (const scene of scenes) if (scene.element === entry.target) scene.visible = entry.isIntersecting;
    if (stage.still) paint();
  });
  const scene: Scene = { element, draw, visible: false };
  scenes.add(scene);
  observer.observe(element);
  if (!frame) {
    last = performance.now();
    frame = requestAnimationFrame(loop);
  }
  return () => {
    scenes.delete(scene);
    observer?.unobserve(element);
    if (!scenes.size) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  };
}

export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (v: number) => {
  const t = clamp(v);
  return t * t * (3 - 2 * t);
};

/** Sizes a canvas for the screen's pixel density and returns a cleared 2D context. */
export function prepare(canvas: HTMLCanvasElement) {
  const g = canvas.getContext("2d")!;
  const density = Math.min(2, window.devicePixelRatio || 1);
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const w = Math.round(width * density);
  const h = Math.round(height * density);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  g.setTransform(density, 0, 0, density, 0, 0);
  g.clearRect(0, 0, width, height);
  return { g, width, height };
}

/** next/font generates its own family names, so canvases read them from the page. */
let fonts: { sans: string; mono: string } | null = null;
export function canvasFonts() {
  if (!fonts) {
    const css = getComputedStyle(document.documentElement);
    fonts = {
      sans: css.getPropertyValue("--font-sora") || "sans-serif",
      mono: css.getPropertyValue("--font-mono") || "monospace",
    };
  }
  return fonts;
}
