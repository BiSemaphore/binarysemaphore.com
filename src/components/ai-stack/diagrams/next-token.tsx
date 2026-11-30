"use client";

import { useState } from "react";
import { Choice, Figure } from "@/components/ai-stack/diagrams/kit";

const CONTEXT = "The capital of France is";
// Illustrative scores (logits) for the next token; the probabilities below are
// computed from them with softmax, exactly as a model does.
const CANDIDATES = [
  { token: " Paris", logit: 6.0 },
  { token: " a", logit: 3.4 },
  { token: " the", logit: 3.1 },
  { token: " located", logit: 2.5 },
  { token: " known", logit: 2.1 },
  { token: " Lyon", logit: 1.0 },
];
const TEMPS = [0.2, 0.7, 1, 1.6];

function softmax(t: number) {
  const z = CANDIDATES.map((c) => c.logit / t);
  const max = Math.max(...z);
  const e = z.map((v) => Math.exp(v - max));
  const sum = e.reduce((a, b) => a + b, 0);
  return e.map((v) => v / sum);
}

/**
 * The step a language model repeats for every token: a score for each
 * candidate, softmax turns the scores into probabilities, and one token is
 * drawn. Temperature reshapes the probabilities before the draw.
 */
export function NextToken() {
  const [ti, setTi] = useState(2);
  const [drawn, setDrawn] = useState<string[]>([]);
  const t = TEMPS[ti];
  const p = softmax(t);

  const draw = () => {
    let x = Math.random();
    let k = 0;
    while (k < p.length - 1 && x > p[k]) x -= p[k++];
    setDrawn((d) => [...d.slice(-7), CANDIDATES[k].token.trim()]);
  };

  return (
    <Figure
      title="choosing the next token"
      controls={
        <>
          {TEMPS.map((x, i) => (
            <Choice key={x} on={i === ti} onClick={() => setTi(i)}>
              temperature {x}
            </Choice>
          ))}
        </>
      }
      caption="The scores are made up for the picture; the softmax is real. Low temperature almost always picks the top token; high temperature spreads the chances out, which is where variety (and odd answers) come from."
    >
      <p className="font-typed text-sm">
        <span className="bg-paper px-2 py-1">{CONTEXT}</span>
        <span className="mx-2 font-hand text-xl">next token?</span>
      </p>
      <ol className="mt-4 space-y-2" aria-live="polite">
        {CANDIDATES.map((c, i) => (
          <li key={c.token} className="grid grid-cols-[6.5rem_minmax(0,1fr)_3.5rem] items-center gap-3 font-typed text-xs">
            <span>
              &quot;{c.token}&quot; <span className="text-ink/80">({c.logit})</span>
            </span>
            <span className="h-5 border-2 border-ink bg-paper-white">
              <span className={`block h-full transition-[width] duration-300 ${i === 0 ? "bg-marker" : "bg-mist"}`} style={{ width: `${Math.max(0.5, p[i] * 100)}%` }} />
            </span>
            <span className="text-right tabular-nums">{(p[i] * 100).toFixed(1)}%</span>
          </li>
        ))}
      </ol>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button type="button" onClick={draw} className="inline-flex min-h-11 items-center bg-marker px-4 font-label text-xs font-bold uppercase tracking-[0.14em] text-ink">
          sample a token
        </button>
        <p className="font-typed text-xs" aria-live="polite">
          {drawn.length ? `drawn so far: ${drawn.join(", ")}` : "Draw a few at each temperature and compare."}
        </p>
      </div>
    </Figure>
  );
}
