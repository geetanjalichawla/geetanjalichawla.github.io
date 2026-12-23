"use client";

import { mix } from "@/lib/stage";
import { nb } from "@/lib/text";
import { Reveal } from "./Reveal";
import { Scene, type SceneDraw } from "./Scene";

/** Lines are operations. A share of them, `rate`, breaks on the way. */
const lanes = (rate: number, color: string) => (): SceneDraw => {
  const lines = Array.from({ length: 70 }, (_, i) => ({
    x: Math.random(),
    y: (((i * 37) % 70) + 0.5) / 70,
    speed: 0.1 + Math.random() * 0.12,
    luck: Math.random(),
  }));
  return ({ g, width, height }, _, delta) => {
    g.lineWidth = 2;
    g.lineCap = "round";
    for (const line of lines) {
      line.x += line.speed * delta;
      if (line.x > 1.08) {
        line.x = -0.08;
        line.luck = Math.random();
      }
      const breakAt = 0.45 + line.y * 0.35;
      const x = line.x * width;
      const y = line.y * height;
      if (line.luck < rate && line.x > breakAt) {
        const age = (line.x - breakAt) * 5;
        for (let j = 0; j < 4 && age < 1; j++) {
          const angle = j * 1.7 + line.y * 9;
          g.fillStyle = `rgba(255,255,255,${1 - age})`;
          g.beginPath();
          g.arc(breakAt * width + Math.cos(angle) * age * 26, y + Math.sin(angle) * age * 22, mix(2.6, 0.4, age), 0, 7);
          g.fill();
        }
        continue;
      }
      const tail = x - width * 0.09;
      const fade = g.createLinearGradient(tail, 0, x, 0);
      fade.addColorStop(0, "rgba(27,107,255,0)");
      fade.addColorStop(1, color);
      g.strokeStyle = fade;
      g.beginPath();
      g.moveTo(tail, y);
      g.lineTo(x, y);
      g.stroke();
    }
  };
};
const before = lanes(0.175, "#8fa5b1");
const after = lanes(0.025, "#63e6ff");

export function Results() {
  return (
    <section id="results">
      <div className="in">
        <Reveal as="h2">From failing to dependable</Reveal>
        <p className="lead">
          At Gamemano I re-architected a failing production platform in Node.js and TypeScript, using asynchronous
          workflows and idempotency.
        </p>
        <Reveal className="glass scan">
          <div className="row">
            <div>
              <b>{nb("15–20%")}</b>
              <span>failed before</span>
            </div>
            <Scene create={before} />
          </div>
          <div className="row good">
            <div>
              <b>{nb("2–3%")}</b>
              <span>failed after</span>
            </div>
            <Scene create={after} />
          </div>
          <p className="note">
            Each line is one operation. Lines that break are failures. Illustration based on the percentages.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
