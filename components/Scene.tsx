"use client";

import { useEffect, useRef } from "react";
import { addScene, prepare } from "@/lib/stage";

type View = ReturnType<typeof prepare>;
export type SceneDraw = (view: View, time: number, delta: number) => void;

/** A canvas that joins the shared animation loop. `create` must be defined outside a component. */
export function Scene({ create, id, label }: { create: () => SceneDraw; id?: string; label?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const draw = create();
    return addScene(canvas, (time, delta) => draw(prepare(canvas), time, delta));
  }, [create]);

  return <canvas ref={ref} id={id} {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })} />;
}
