"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { paint, pulse, stage } from "@/lib/stage";

const MotionContext = createContext({ still: false, toggle: () => {} });
export const useMotion = () => useContext(MotionContext);

/** Holds the play/pause state. Starts paused for people who ask for reduced motion. */
export function MotionProvider({ children }: { children: ReactNode }) {
  const [still, setStill] = useState(false);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) setStill(true);
    const shockwave = (event: PointerEvent) => {
      if (!(event.target as Element).closest("a,button,input,canvas")) pulse();
    };
    addEventListener("pointerdown", shockwave);
    return () => removeEventListener("pointerdown", shockwave);
  }, []);

  useEffect(() => {
    stage.still = still;
    document.documentElement.dataset.motion = still ? "off" : "on";
    if (!still) return;
    const repaint = () => paint();
    repaint();
    addEventListener("scroll", repaint, { passive: true });
    addEventListener("resize", repaint);
    return () => {
      removeEventListener("scroll", repaint);
      removeEventListener("resize", repaint);
    };
  }, [still]);

  return <MotionContext value={{ still, toggle: () => setStill((v) => !v) }}>{children}</MotionContext>;
}
