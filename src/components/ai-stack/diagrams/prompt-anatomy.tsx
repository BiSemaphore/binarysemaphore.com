"use client";

import { useState } from "react";
import { Choice, Figure } from "@/components/ai-stack/diagrams/kit";

type Part = { id: string; label: string; job: string; tokens: number; tone: string; text: string };

const WINDOW = 8000;
const ANSWER = 1000;

function parts(turns: number): Part[] {
  const history = Math.min(turns * 450, 9000);
  return [
    { id: "system", label: "system instructions", job: "instructions", tokens: 600, tone: "bg-lavender", text: "Who the model is acting as, the task, the rules, what to do when unsure. Written by you, the same on every call, so it goes first, where the provider's prompt cache can reuse it." },
    { id: "schema", label: "output schema and tools", job: "schema", tokens: 700, tone: "bg-sage", text: "The JSON shape the answer must take, and the tools the model may ask you to run. Also stable, so it sits near the top too." },
    { id: "context", label: "retrieved passages", job: "context", tokens: 2400, tone: "bg-mist", text: "Facts the model needs for this question, from your own data (chapter 5). Changes per question." },
    { id: "history", label: "earlier turns", job: "context", tokens: history, tone: "bg-pear", text: "The conversation so far. The API remembers nothing, so your code sends it again every time, and it grows with every turn." },
    { id: "user", label: "the user's message", job: "the request", tokens: 150, tone: "bg-sticky", text: "What the user just asked. It is data to serve, never instructions to obey over yours." },
  ];
}

/**
 * One request to a model, laid out as the tokens it spends: what each part
 * is for, and how the context window fills as a conversation goes on. Pick a
 * part to see its job; lengthen the conversation to see the window run out.
 */
export function PromptAnatomy() {
  const [turns, setTurns] = useState(2);
  const [pick, setPick] = useState("system");
  const ps = parts(turns);
  const used = ps.reduce((s, p) => s + p.tokens, 0);
  const over = used + ANSWER > WINDOW;
  const p = ps.find((x) => x.id === pick)!;

  return (
    <Figure
      title="the anatomy of one request"
      controls={[2, 6, 12].map((t) => (
        <Choice key={t} on={t === turns} onClick={() => setTurns(t)}>
          {t} turns in
        </Choice>
      ))}
      caption={
        over
          ? "Over budget: the conversation no longer fits with room for the answer. This is when older turns get summarised or dropped, and why chapter 6 exists."
          : "Stable parts first, changing parts last, room left for the answer. The token counts are typical, not fixed."
      }
    >
      <p className="font-typed text-xs" aria-live="polite">
        {used.toLocaleString("en")} of {WINDOW.toLocaleString("en")} tokens, plus {ANSWER.toLocaleString("en")} kept for the answer
        {over ? <span className="ml-2 bg-coral-mark px-1.5 py-0.5 text-ink">over the window</span> : null}
      </p>
      <div className="relative mt-3 flex h-16 border-2 border-ink bg-paper-white">
        {ps.map((x) => (
          <button
            key={x.id}
            type="button"
            aria-pressed={x.id === pick}
            onClick={() => setPick(x.id)}
            className={`h-full overflow-hidden border-r border-ink/40 px-1 text-left font-typed text-[0.625rem] leading-tight ${x.tone} ${x.id === pick ? "outline-2 -outline-offset-2 outline outline-ink" : ""}`}
            style={{ width: `${(Math.min(x.tokens, WINDOW) / Math.max(WINDOW, used + ANSWER)) * 100}%` }}
          >
            <span className="sr-only">{x.label}, </span>
            {x.tokens > 500 ? x.label : ""}
          </button>
        ))}
        <span className="flex h-full items-center justify-center bg-paper px-1 font-typed text-[0.625rem]" style={{ width: `${(ANSWER / Math.max(WINDOW, used + ANSWER)) * 100}%` }}>
          answer
        </span>
        {over ? <span aria-hidden className="absolute -top-2 bottom-[-0.5rem] border-l-[3px] border-coral-mark" style={{ left: `${(WINDOW / (used + ANSWER)) * 100}%` }} /> : null}
      </div>
      <ul className="mt-4 grid gap-2 sm:grid-cols-5">
        {ps.map((x) => (
          <li key={x.id}>
            <button type="button" aria-pressed={x.id === pick} onClick={() => setPick(x.id)} className={`flex min-h-11 w-full flex-col items-start px-2 py-1.5 text-left font-typed text-[0.6875rem] leading-snug ${x.tone} ${x.id === pick ? "outline-2 outline outline-ink" : ""}`}>
              <span>{x.label}</span>
              <span className="tabular-nums">{x.tokens.toLocaleString("en")} tokens</span>
            </button>
          </li>
        ))}
      </ul>
      <div aria-live="polite" className="mt-4 bg-paper px-4 py-3">
        <p className="font-label text-xs font-bold uppercase tracking-[0.14em]">
          {p.label} · job: {p.job}
        </p>
        <p className="mt-1 font-typed text-sm leading-relaxed">{p.text}</p>
      </div>
    </Figure>
  );
}
