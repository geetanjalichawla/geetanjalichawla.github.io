"use client";

import { useEffect, useId, useRef } from "react";
import type { Diagram } from "@/data/profile";
import { useMotion } from "./MotionProvider";

/** Boxes joined by paths, with dots of data moving along them. */
export function FlowDiagram({ label, paths, boxes }: Diagram) {
  const ref = useRef<SVGSVGElement>(null);
  const id = useId();
  const { still } = useMotion();

  useEffect(() => {
    if (still) ref.current?.pauseAnimations();
    else ref.current?.unpauseAnimations();
  }, [still]);

  return (
    <svg ref={ref} viewBox="0 0 560 300" role="img" aria-label={label}>
      {paths.map((d, i) => (
        <path key={d} id={`${id}${i}`} d={d} />
      ))}
      {paths.flatMap((d, i) =>
        [0, 1, 2, 3].map((dot) => (
          <circle key={`${d}${dot}`} r={dot ? 3.5 : 5} fill={dot ? "#63e6ff" : "#fff"}>
            <animateMotion dur="3.2s" begin={`${-(dot * 0.8 + i * 0.35)}s`} repeatCount="indefinite">
              <mpath href={`#${id}${i}`} />
            </animateMotion>
          </circle>
        )),
      )}
      {boxes.map(([x, y, width, text]) => (
        <g key={text}>
          <rect x={x - width / 2} y={y - 24} width={width} height={48} rx={10} />
          <text x={x} y={y + 6}>
            {text}
          </text>
        </g>
      ))}
    </svg>
  );
}
