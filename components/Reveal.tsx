"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { stage } from "@/lib/stage";

type Props = { as?: "div" | "h2" | "li" | "article"; id?: string; className?: string; tilt?: boolean; children: ReactNode };

/** Swings its content in the first time it is seen. With `tilt`, it also leans towards the mouse. */
export function Reveal({ as: Tag = "div", tilt, children, ...rest }: Props) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = ref.current!;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        if (stage.still) return;
        element.animate(
          [
            { opacity: 0, transform: "perspective(1100px) rotateX(-20deg) translateY(70px)", filter: "blur(10px)" },
            { opacity: 1, transform: "none", filter: "none" },
          ],
          { duration: 950, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" },
        );
      },
      { rootMargin: "0px 0px -5% 0px" },
    );
    observer.observe(element);
    if (!tilt) return () => observer.disconnect();

    const lean = (event: PointerEvent) => {
      if (stage.still || event.pointerType === "touch") return;
      const box = element.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width - 0.5;
      const y = 0.5 - (event.clientY - box.top) / box.height;
      element.style.transform = `perspective(1000px) rotateY(${x * 10}deg) rotateX(${y * 8}deg)`;
    };
    const rest = () => {
      element.style.transform = "";
    };
    element.addEventListener("pointermove", lean);
    element.addEventListener("pointerleave", rest);
    return () => {
      observer.disconnect();
      element.removeEventListener("pointermove", lean);
      element.removeEventListener("pointerleave", rest);
    };
  }, [tilt]);

  return (
    <Tag ref={ref as never} {...rest}>
      {children}
    </Tag>
  );
}
