"use client";

import { canvasFonts, clamp, mix, smooth, stage } from "@/lib/stage";
import { Reveal } from "./Reveal";
import { Scene, type SceneDraw } from "./Scene";

function label(g: CanvasRenderingContext2D, text: string, x: number, y: number, lit: boolean, size: number) {
  g.font = `400 ${size}px ${canvasFonts().sans}`;
  const width = g.measureText(text).width + 24;
  g.fillStyle = lit ? "#63e6ff" : "#07202e";
  g.strokeStyle = "#63e6ff88";
  g.shadowColor = "#63e6ff";
  g.shadowBlur = lit ? 22 : 0;
  g.beginPath();
  g.roundRect(x - width / 2, y - 17, width, 34, 9);
  g.fill();
  g.shadowBlur = 0;
  g.stroke();
  g.fillStyle = lit ? "#00131b" : "#eefaff";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(text, x, y + 1);
}

const sentence = "When a login looks suspicious, check it and alert the team";
const steps: [string, number, number][] = [
  ["Login detected", 0.27, 0.36],
  ["Check address", 0.72, 0.5],
  ["Open a case", 0.27, 0.68],
  ["Alert the team", 0.72, 0.86],
];

/** A typed sentence turns into connected workflow steps. */
const workflow = (): SceneDraw => ({ g, width: w, height: h }, time) => {
  const k = stage.still ? 0.95 : (time % 9) / 9;
  const shown = (i: number) => smooth((k - 0.4 - i * 0.1) / 0.08);
  const typed = sentence.slice(0, Math.floor(clamp(k / 0.38) * sentence.length));
  const cut = typed.length > 30 ? typed.lastIndexOf(" ", 30) : typed.length;
  g.font = `400 ${w < 420 ? 12 : 14}px ${canvasFonts().mono}`;
  g.fillStyle = "#a8f1ff";
  g.textAlign = "left";
  g.textBaseline = "middle";
  g.fillText(typed.slice(0, cut), 20, 30);
  g.fillText(typed.slice(cut + 1), 20, 52);

  g.strokeStyle = "#63e6ff";
  g.lineWidth = 2;
  steps.slice(1).forEach(([, x, y], i) => {
    const [, px, py] = steps[i];
    g.globalAlpha = shown(i + 1);
    g.beginPath();
    g.moveTo(px * w, py * h);
    g.bezierCurveTo(px * w, (py + 0.1) * h, x * w, (y - 0.1) * h, x * w, y * h);
    g.stroke();
  });
  steps.forEach(([text, x, y], i) => {
    g.globalAlpha = shown(i);
    if (g.globalAlpha) label(g, text, x * w, y * h, Math.floor((k - 0.8) / 0.045) === i, w < 420 ? 13 : 15);
  });
  g.globalAlpha = 1;
};

const clusters = [
  [0.2, 0.28],
  [0.78, 0.24],
  [0.3, 0.76],
  [0.8, 0.74],
];
const documents = Array.from({ length: 130 }, (_, i) => {
  const cluster = i % 4;
  const angle = i * 2.4;
  const spread = Math.sqrt((i % 33) / 33) * 0.15;
  const [x, y] = clusters[cluster];
  return { cluster, x: x + Math.cos(angle) * spread * 0.8, y: y + Math.sin(angle) * spread };
});

/** A question lights up the closest documents before it is answered. */
const retrieval = (): SceneDraw => ({ g, width: w, height: h }, time) => {
  const active = Math.floor(time / 3) % 4;
  const k = stage.still ? 0.7 : (time % 3) / 3;
  const reach = smooth((k - 0.12) / 0.3);
  const fade = k > 0.85 ? (1 - k) / 0.15 : 1;
  const [cx, cy] = clusters[active];
  let hits = 0;
  for (const doc of documents) {
    const x = (doc.x + Math.sin(time * 0.5 + doc.y * 20) * 0.006) * w;
    const y = doc.y * h;
    const match = doc.cluster === active && hits < 7 && Math.hypot(doc.x - cx, doc.y - cy) < 0.11;
    if (match) {
      hits++;
      g.strokeStyle = `rgba(99,230,255,${reach * fade * 0.8})`;
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(w / 2, h / 2);
      g.lineTo(mix(w / 2, x, reach), mix(h / 2, y, reach));
      g.stroke();
    }
    const lit = match && k > 0.35;
    g.fillStyle = lit ? "#fff" : "#2a7fa0";
    g.shadowColor = "#63e6ff";
    g.shadowBlur = lit ? 16 : 0;
    g.beginPath();
    g.arc(x, y, lit ? 5 : 2.6, 0, 7);
    g.fill();
    g.shadowBlur = 0;
  }
  const text = k < 0.35 ? "Question" : k < 0.6 ? "Context found" : "Answer";
  label(g, text, w / 2, h / 2, k > 0.6, w < 420 ? 14 : 16);
};

const cards = [
  {
    title: "AI workflow generator",
    text: "At Devo, plain-language descriptions become security automation workflows, reducing manual playbook creation.",
    tags: ["LLMs", "SOAR automation"],
    scene: workflow,
    label: "A sentence turning into connected workflow steps",
  },
  {
    title: "AI support assistant",
    text: "At Gamemano, players ask questions and the assistant finds the right context before answering common queries.",
    tags: ["LangChain", "Pinecone", "RAG"],
    scene: retrieval,
    label: "A question retrieving the closest documents",
  },
];

export function AiWork() {
  return (
    <section id="ai">
      <div className="in">
        <Reveal as="h2">AI I have built into products</Reveal>
        <div className="two">
          {cards.map((card) => (
            <Reveal key={card.title} as="article" className="glass card" tilt>
              <Scene create={card.scene} label={card.label} />
              <h3>{card.title}</h3>
              <p>{card.text}</p>
              <ul className="tags">
                {card.tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
