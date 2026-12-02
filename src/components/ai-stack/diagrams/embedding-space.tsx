"use client";

import { useState } from "react";
import { ArrowHead, Choice, CORAL, Figure, INK, MARKER } from "@/components/ai-stack/diagrams/kit";

// A toy embedding space in two dimensions. Every sentence is a unit vector,
// so all of them sit on one arc and only their direction differs: that is
// what normalised embeddings look like, and why cosine similarity is just
// the angle between two of them.
const DOCS = [
  { n: 1, text: "Refund policy for damaged items", deg: 79 },
  { n: 2, text: "How refunds are paid back", deg: 72 },
  { n: 3, text: "Returning a book you bought", deg: 64 },
  { n: 4, text: "Delivery times by region", deg: 47 },
  { n: 5, text: "Tracking your parcel", deg: 40 },
  { n: 6, text: "Resetting your password", deg: 19 },
  { n: 7, text: "Changing your email address", deg: 11 },
];

const QUERIES = [
  { text: "How do I get my money back?", deg: 75 },
  { text: "Where is my order?", deg: 43 },
  { text: "I can't log in", deg: 16 },
];

const O = { x: 50, y: 330 };
const R = 280;
const rad = (d: number) => (d * Math.PI) / 180;
const at = (d: number, r = R) => ({ x: O.x + r * Math.cos(rad(d)), y: O.y - r * Math.sin(rad(d)) });

/**
 * Pick a question and see which sentences point the same way. The three
 * nearest are marked, with the angle to the closest drawn and every cosine
 * computed from the vectors, not written in.
 */
export function EmbeddingSpace() {
  const [q, setQ] = useState(0);
  const query = QUERIES[q];
  const ranked = DOCS.map((d) => ({ ...d, cos: Math.cos(rad(Math.abs(d.deg - query.deg))) })).sort((a, b) => b.cos - a.cos);
  const top = new Set(ranked.slice(0, 3).map((d) => d.n));
  const best = ranked[0];
  // The question's arrow stops short of the arc, so its label never sits on
  // a sentence's dot.
  const qp = at(query.deg, R * 0.72);
  const lo = Math.min(best.deg, query.deg);
  const hi = Math.max(best.deg, query.deg);
  const a1 = at(lo, 70);
  const a2 = at(hi, 70);

  return (
    <Figure
      title="meaning as direction"
      controls={QUERIES.map((x, i) => (
        <Choice key={x.text} on={i === q} onClick={() => setQ(i)}>
          {x.text}
        </Choice>
      ))}
      caption="A toy in two dimensions. Real embeddings have hundreds, but closeness works the same way: the smaller the angle between two vectors, the closer their meaning, and the cosine of that angle is the similarity score."
    >
      <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_16rem]">
        <svg viewBox="-44 0 424 350" role="img" aria-label={`Seven sentences as vectors on an arc. The question "${query.text}" is closest to: ${ranked.slice(0, 3).map((d) => d.text).join(", ")}.`}>
          <defs>
            <ArrowHead id="emb-a" />
            <ArrowHead id="emb-c" color={CORAL} />
          </defs>
          <g>
            <line x1={O.x} y1={O.y} x2={O.x + R + 30} y2={O.y} stroke={INK} strokeWidth={1.5} markerEnd="url(#emb-a)" />
            <line x1={O.x} y1={O.y} x2={O.x} y2={O.y - R - 30} stroke={INK} strokeWidth={1.5} markerEnd="url(#emb-a)" />
            <path d={`M ${at(0).x} ${at(0).y} A ${R} ${R} 0 0 0 ${at(90).x} ${at(90).y}`} fill="none" stroke={INK} strokeWidth={1} strokeDasharray="3 6" opacity={0.5} />
            {DOCS.map((d) => {
              const p = at(d.deg);
              const on = top.has(d.n);
              return (
                <g key={d.n}>
                  <line x1={O.x} y1={O.y} x2={p.x} y2={p.y} stroke={INK} strokeWidth={on ? 1.8 : 1} opacity={on ? 1 : 0.35} />
                  <circle filter="url(#field-dry)" cx={p.x} cy={p.y} r={13} fill={on ? MARKER : "var(--paper-white)"} stroke={INK} strokeWidth={2} />
                  <text x={p.x} y={p.y + 5} textAnchor="middle" fontFamily="var(--font-typed)" fontSize="13" fill={INK}>
                    {d.n}
                  </text>
                </g>
              );
            })}
            <line x1={O.x} y1={O.y} x2={qp.x} y2={qp.y} stroke={CORAL} strokeWidth={3} markerEnd="url(#emb-c)" />
            {hi - lo > 1 ? <path d={`M ${a1.x} ${a1.y} A 70 70 0 0 0 ${a2.x} ${a2.y}`} fill="none" stroke={CORAL} strokeWidth={2} /> : null}
          </g>
          <text x={at((lo + hi) / 2, 84).x + 4} y={at((lo + hi) / 2, 84).y} fontFamily="var(--font-hand)" fontSize="20" fill={INK}>
            θ = {hi - lo}°
          </text>
          <text x={qp.x - 14} y={qp.y + 26} textAnchor="end" fontFamily="var(--font-hand)" fontSize="19" fill={INK}>
            your question
          </text>
          <text x={O.x + R + 18} y={O.y + 22} fontFamily="var(--font-typed)" fontSize="11" fill={INK} textAnchor="end">
            dimension 1
          </text>
          <text x={O.x + 8} y={O.y - R - 22} fontFamily="var(--font-typed)" fontSize="11" fill={INK}>
            dimension 2
          </text>
        </svg>
        <div>
          <p className="font-label text-[0.6875rem] font-bold uppercase tracking-[0.14em]">similarity to the question</p>
          <ol className="mt-2 space-y-1.5" aria-live="polite">
            {ranked.map((d) => (
              <li key={d.n} className={`flex items-baseline gap-2 px-2 py-1 font-typed text-xs leading-snug ${top.has(d.n) ? "bg-marker" : ""}`}>
                <span className="w-4 shrink-0 tabular-nums">{d.n}</span>
                <span className="flex-1">{d.text}</span>
                <span className="shrink-0 tabular-nums">{d.cos.toFixed(3)}</span>
              </li>
            ))}
          </ol>
          <p className="mt-3 font-typed text-xs leading-relaxed">
            Closest: <strong className="font-bold">{best.text}</strong>, cos {Math.abs(best.deg - query.deg)}° = {best.cos.toFixed(3)}.
          </p>
        </div>
      </div>
    </Figure>
  );
}
