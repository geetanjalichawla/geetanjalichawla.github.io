"use client";

import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { phoneHref, profile } from "@/data/profile";
import { answers, findAnswer, type Answer, type Widget } from "@/lib/assistant";
import { pulse, stage } from "@/lib/stage";
import { nb } from "@/lib/text";
import { Reveal } from "./Reveal";

const highlights = [
  { value: "2–3%", lines: ["platform failures,", "down from 15–20%"] },
  { value: "40%", lines: ["better API", "performance"] },
  { value: "90%", lines: ["fewer transaction", "failures"] },
];

type Reply = { question: string; answer: Answer; words: number; phase: "thinking" | "typing" | "done" };

export function Hero() {
  const [draft, setDraft] = useState("");
  const [reply, setReply] = useState<Reply | null>(null);
  const run = useRef(0);
  const card = useRef<HTMLDivElement>(null);

  // Stops a half-typed answer if the page goes away.
  useEffect(
    () => () => {
      run.current++;
      stage.charge = 0;
    },
    [],
  );

  async function ask(question: string, answer = findAnswer(question)) {
    const id = ++run.current;
    const wait = (ms: number) => new Promise((done) => setTimeout(done, stage.still ? 0 : ms));
    const update = (change: Partial<Reply>) => setReply((r) => r && { ...r, ...change });
    const total = answer.text.split(" ").length;

    setReply({ question, answer, words: 0, phase: "thinking" });
    stage.charge = 1;
    pulse();
    await wait(1200);
    if (id !== run.current) return;

    stage.charge = 0.4;
    for (let words = stage.still ? total : 1; words <= total; words++) {
      update({ words, phase: "typing" });
      await wait(42);
      if (id !== run.current) return;
    }
    update({ phase: "done" });
    stage.charge = 0;
    pulse();
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const question = draft.trim();
    if (!question) return;
    setDraft("");
    ask(question);
  }

  useEffect(() => {
    if (!reply || stage.still) return;
    card.current?.animate(
      [
        { opacity: 0, transform: "perspective(900px) rotateX(-14deg) translateY(30px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 600, easing: "cubic-bezier(.2,.8,.2,1)" },
    );
    // Only when a new question arrives, not for every typed word.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reply?.question]);

  return (
    <section className={reply ? "hero has-reply" : "hero"}>
      <div className="in">
        {reply ? (
          <div ref={card} id="reply" className="glass">
            <p id="asked">{reply.question}</p>
            <p id="think">{reply.phase === "thinking" ? `${reply.answer.status}…` : "Answer ready"}</p>
            <p id="text">{nb(reply.answer.text.split(" ").slice(0, reply.words).join(" "))}</p>
            <div id="widget">{reply.phase === "done" && reply.answer.widget && <WidgetView widget={reply.answer.widget} />}</div>
            <p className="sr" role="status">
              {reply.phase === "done" ? reply.answer.text : ""}
            </p>
          </div>
        ) : (
          <Reveal id="intro">
            <h1>
              Geetanjali
              <br />
              Chawla
            </h1>
            <p>{profile.tagline}</p>
          </Reveal>
        )}

        <Reveal className="ask">
          <form className="bar" onSubmit={submit}>
            <label className="sr" htmlFor="q">
              Ask about Geetanjali
            </label>
            <input
              id="q"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              autoComplete="off"
              maxLength={160}
              placeholder="Ask about my work"
            />
            <button>Ask</button>
          </form>
          <div id="chips">
            {answers.map(
              (answer) =>
                answer.suggestion && (
                  <button key={answer.suggestion} className="chip" onClick={() => ask(answer.suggestion!, answer)}>
                    {answer.suggestion}
                  </button>
                ),
            )}
          </div>
          <p className="note">Answers are prepared from my resume.</p>
        </Reveal>

        {highlights.map(({ value, lines }, i) => (
          <div key={value} className={`hud h${i + 1} glass`}>
            <b>{nb(value)}</b>
            {lines[0]}
            <br />
            {nb(lines[1])}
          </div>
        ))}
      </div>
    </section>
  );
}

function WidgetView({ widget }: { widget: Widget }) {
  const email = (
    <p>
      <a href={`mailto:${profile.email}`}>{profile.email}</a>
    </p>
  );
  switch (widget.type) {
    case "tags":
      return (
        <ul className="tags">
          {widget.items.map((item) => (
            <li key={item}>{nb(item)}</li>
          ))}
        </ul>
      );
    case "meter":
      return widget.rows.map((row) => (
        <div key={row.label} className="meter">
          <span>{row.label}</span>
          <i className={row.muted ? "off" : undefined} style={{ "--v": `${row.width}%` } as CSSProperties} />
          <b>{nb(row.value)}</b>
        </div>
      ));
    case "email":
      return email;
    case "contact":
      return (
        <>
          {email}
          <p>
            <a href={phoneHref}>{profile.phone}</a>
          </p>
          <p className="links">
            {profile.links.slice(0, 2).map((link) => (
              <a key={link.label} href={link.href}>
                {link.label}
              </a>
            ))}
          </p>
        </>
      );
    case "resume":
      return (
        <a className="btn inline" href={profile.resume} download>
          Download CV (PDF)
        </a>
      );
  }
}
