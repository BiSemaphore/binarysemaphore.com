"use client";

import { useState } from "react";
import { ArrowHead, CORAL, Figure, INK, MARKER } from "@/components/ai-stack/diagrams/kit";

type Step = { lane: 0 | 1; label: string; text: string };

// The ten steps of chapter 5's "shape of a retrieval system", in order.
const STEPS: Step[] = [
  { lane: 0, label: "documents", text: "PDFs, web pages, Word files and database rows, wherever your knowledge already lives." },
  { lane: 0, label: "parse", text: "Turn each file into clean text, keeping its headings, page numbers and who may read it." },
  { lane: 0, label: "chunk", text: "Split the text into passages a few hundred tokens long, so each can be found and cited on its own." },
  { lane: 0, label: "embed", text: "An embedding model turns each chunk into a vector: a list of numbers that points in the direction of its meaning." },
  { lane: 0, label: "index", text: "Store chunk, vector and metadata together, for example in Postgres with pgvector." },
  { lane: 1, label: "question", text: "A user asks something. Nothing here has been seen by the model before." },
  { lane: 1, label: "embed", text: "The question is embedded with the same model, so it lands in the same space as the chunks." },
  { lane: 1, label: "search", text: "Find the chunks nearest the question, by meaning and by keyword, filtered to what this user may read." },
  { lane: 1, label: "rerank", text: "A slower, more careful model reorders the top fifty and keeps the best five." },
  { lane: 1, label: "answer", text: "The five passages go into the prompt with the question; the model answers and cites them as [1], [2]." },
];

/**
 * A retrieval system as its two halves: indexing, which runs when documents
 * change, and answering, which runs on every question. The index is where
 * they meet. Step through it, or pick any box.
 */
export function RagPipeline() {
  const [at, setAt] = useState(0);
  const lane = (l: 0 | 1) => STEPS.map((s, i) => ({ ...s, i })).filter((s) => s.lane === l);
  const W = 128;
  const GAP = 24;
  const y = [62, 214];
  const x = (k: number) => 16 + k * (W + GAP);
  const s = STEPS[at];

  return (
    <Figure
      title="the shape of a retrieval system"
      controls={
        <>
          <button type="button" onClick={() => setAt(Math.max(0, at - 1))} disabled={at === 0} className="inline-flex min-h-11 items-center border-2 border-ink px-3 font-label text-xs font-bold uppercase tracking-[0.14em] disabled:border-dashed disabled:text-ink/50">
            back
          </button>
          <button type="button" onClick={() => setAt(Math.min(STEPS.length - 1, at + 1))} disabled={at === STEPS.length - 1} className="inline-flex min-h-11 items-center bg-marker px-3 font-label text-xs font-bold uppercase tracking-[0.14em] disabled:bg-transparent disabled:text-ink/50">
            next step
          </button>
          <span className="self-center font-typed text-xs">
            step {at + 1} of {STEPS.length}
          </span>
        </>
      }
      caption="Indexing runs when documents change; answering runs on every question. Most wrong answers start in the top row."
    >
      <div className="overflow-x-auto">
        <svg viewBox="0 0 760 300" className="min-w-[38rem]" role="img" aria-label="Indexing: documents, parse, chunk, embed, index. Answering: question, embed, search, rerank, answer. Search reads the index.">
          <defs>
            <ArrowHead id="rag-a" />
            <ArrowHead id="rag-c" color={CORAL} />
          </defs>
          <g fontFamily="var(--font-hand)" fontSize="20" fill={INK}>
            <text x="16" y="40">indexing, whenever documents change</text>
            <text x="16" y="192">answering, on every question</text>
          </g>
          {[0, 1].map((l) =>
            lane(l as 0 | 1).map((st, k, arr) => {
              const on = st.i === at;
              const done = st.i < at;
              return (
                <g key={st.i}>
                  <rect
                    x={x(k)}
                    y={y[l]}
                    width={W}
                    height={56}
                    rx={6}
                    fill={on ? MARKER : done ? "var(--paper)" : "var(--paper-white)"}
                    stroke={INK}
                    strokeWidth={on ? 3 : 2}
                    className="cursor-pointer"
                    filter="url(#field-dry)"
                    onClick={() => setAt(st.i)}
                  />
                  <text x={x(k) + W / 2} y={y[l] + 34} textAnchor="middle" fontFamily="var(--font-typed)" fontSize="15" fill={INK} pointerEvents="none">
                    {st.label}
                  </text>
                  {k < arr.length - 1 ? <line x1={x(k) + W + 3} y1={y[l] + 28} x2={x(k + 1) - 4} y2={y[l] + 28} stroke={INK} strokeWidth={2} markerEnd="url(#rag-a)" /> : null}
                </g>
              );
            }),
          )}
          {/* search reads the index */}
          <path d={`M ${x(4) + W / 2} ${y[0] + 58} C ${x(4) + W / 2} 170, ${x(2) + W / 2 + 40} 150, ${x(2) + W / 2} ${y[1] - 4}`} fill="none" stroke={CORAL} strokeWidth={2.5} strokeDasharray="6 5" markerEnd="url(#rag-c)" />
          <text x={214} y={160} fontFamily="var(--font-hand)" fontSize="19" fill={INK}>
            search reads the index
          </text>
        </svg>
      </div>
      <div aria-live="polite" className="mt-4 bg-sticky px-4 py-3">
        <p className="font-label text-xs font-bold uppercase tracking-[0.14em]">
          {s.lane === 0 ? "indexing" : "answering"} · {s.label}
        </p>
        <p className="mt-1 font-typed text-sm leading-relaxed">{s.text}</p>
      </div>
    </Figure>
  );
}
