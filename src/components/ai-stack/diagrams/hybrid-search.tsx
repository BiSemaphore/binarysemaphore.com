"use client";

import { useState } from "react";
import { CORAL, Figure, INK, MARKER } from "@/components/ai-stack/diagrams/kit";

const TITLES: Record<string, string> = {
  A: "Refund policy",
  B: "Damaged parcels",
  C: "Error E-4021",
  D: "Card errors",
  E: "Returns by post",
  G: "E-4021 ticket",
};

// The two rankings for "refund failed with E-4021". Meaning finds the refund
// documents; keywords find the exact error code. Neither alone is right.
const VECTOR = ["A", "B", "E", "C"];
const KEYWORD = ["C", "G", "A", "D"];
const K = 60;

function fused() {
  const ids = [...new Set([...VECTOR, ...KEYWORD])];
  return ids
    .map((id) => {
      const v = VECTOR.indexOf(id);
      const k = KEYWORD.indexOf(id);
      const score = (v >= 0 ? 1 / (K + v + 1) : 0) + (k >= 0 ? 1 / (K + k + 1) : 0);
      return { id, v, k, score };
    })
    .sort((a, b) => b.score - a.score);
}

/**
 * Reciprocal rank fusion, drawn: the meaning ranking on the left, the keyword
 * ranking on the right, and the fused list between them with each score
 * computed from the ranks (1 / (60 + rank), added up). Pick a document to
 * follow it through.
 */
export function HybridSearch() {
  const merged = fused();
  const [pick, setPick] = useState<string>(merged[0].id);
  const ROW = 46;
  const top = 52;
  const W = 190;
  const L = 16;
  const M = 275;
  const R = 534;
  const yOf = (i: number) => top + i * ROW;
  const p = merged.find((m) => m.id === pick)!;

  const card = (x: number, y: number, id: string, rank: number, score?: number) => {
    const on = id === pick;
    return (
      <g key={`${x}-${id}`} className="cursor-pointer" onClick={() => setPick(id)}>
        <rect x={x} y={y} width={W} height={36} rx={5} fill={on ? MARKER : "var(--paper-white)"} stroke={INK} strokeWidth={on ? 2.5 : 1.5} filter="url(#field-dry)" />
        <text x={x + 10} y={y + 23} fontFamily="var(--font-typed)" fontSize="13" fill={INK}>
          {rank}. <tspan fontWeight="700">{id}</tspan> {score === undefined ? TITLES[id] : TITLES[id].slice(0, 12)}
        </text>
        {score === undefined ? null : (
          <text x={x + W - 8} y={y + 23} textAnchor="end" fontFamily="var(--font-typed)" fontSize="12" fill={INK}>
            {score.toFixed(4)}
          </text>
        )}
      </g>
    );
  };

  return (
    <Figure
      title="hybrid search: two rankings, one list"
      caption="Search for 'refund failed with E-4021'. Meaning finds the refund documents, keywords find the exact error code, and fusing their ranks puts what both agree on first. No raw scores are compared, only positions."
    >
      <div className="overflow-x-auto">
        <svg viewBox="0 0 740 340" className="min-w-[36rem]" role="img" aria-label={`Fused ranking: ${merged.map((m) => `${m.id} ${TITLES[m.id]}`).join(", ")}.`}>
          <g fontFamily="var(--font-hand)" fontSize="20" fill={INK}>
            <text x={L}>
              <tspan y={30}>by meaning (vectors)</tspan>
            </text>
            <text x={M}>
              <tspan y={30}>fused (RRF)</tspan>
            </text>
            <text x={R}>
              <tspan y={30}>by keyword (BM25)</tspan>
            </text>
          </g>
          {merged.map((m, i) => {
            const on = m.id === pick;
            const stroke = on ? CORAL : INK;
            const y = yOf(i) + 18;
            return (
              <g key={`l-${m.id}`} opacity={on ? 1 : 0.22} filter="url(#field-dry)">
                {m.v >= 0 ? <path d={`M ${L + W} ${yOf(m.v) + 18} C ${L + W + 40} ${yOf(m.v) + 18}, ${M - 40} ${y}, ${M} ${y}`} fill="none" stroke={stroke} strokeWidth={on ? 2.5 : 1.3} /> : null}
                {m.k >= 0 ? <path d={`M ${R} ${yOf(m.k) + 18} C ${R - 40} ${yOf(m.k) + 18}, ${M + W + 40} ${y}, ${M + W} ${y}`} fill="none" stroke={stroke} strokeWidth={on ? 2.5 : 1.3} /> : null}
              </g>
            );
          })}
          {VECTOR.map((id, i) => card(L, yOf(i), id, i + 1))}
          {KEYWORD.map((id, i) => card(R, yOf(i), id, i + 1))}
          {merged.map((m, i) => card(M, yOf(i), m.id, i + 1, m.score))}
        </svg>
      </div>
      <p aria-live="polite" className="mt-3 bg-sticky px-4 py-3 font-typed text-sm leading-relaxed">
        <strong className="font-bold">
          {p.id}, {TITLES[p.id]}
        </strong>
        : {[p.v >= 0 ? `1/(60+${p.v + 1}) by meaning` : null, p.k >= 0 ? `1/(60+${p.k + 1}) by keyword` : null].filter(Boolean).join(" + ")} = {p.score.toFixed(4)}
      </p>
    </Figure>
  );
}
