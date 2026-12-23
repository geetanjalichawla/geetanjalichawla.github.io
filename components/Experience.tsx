"use client";

import { useEffect, useRef } from "react";
import { jobs } from "@/data/profile";
import { clamp } from "@/lib/stage";
import { useMotion } from "./MotionProvider";
import { Reveal } from "./Reveal";

export function Experience() {
  const list = useRef<HTMLOListElement>(null);
  const beam = useRef<HTMLElement>(null);
  const { still } = useMotion();

  // The beam grows down the timeline as you scroll.
  useEffect(() => {
    const grow = () => {
      const box = list.current!.getBoundingClientRect();
      const progress = still ? 1 : clamp((innerHeight * 0.65 - box.top) / box.height);
      beam.current!.style.setProperty("--p", String(progress));
    };
    grow();
    addEventListener("scroll", grow, { passive: true });
    addEventListener("resize", grow);
    return () => {
      removeEventListener("scroll", grow);
      removeEventListener("resize", grow);
    };
  }, [still]);

  return (
    <section id="path">
      <div className="in">
        <Reveal as="h2">Experience</Reveal>
        <div className="line">
          <i id="beam" ref={beam} />
          <ol id="jobs" ref={list}>
            {jobs.map((job) => (
              <Reveal key={job.company} as="li" className="glass">
                <div>
                  <h3>{job.company}</h3>
                  <small>{job.role}</small>
                  <small>{job.dates}</small>
                </div>
                <p>{job.text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
