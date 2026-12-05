"use client";

import { useState } from "react";
import { Choice, Figure } from "@/components/ai-stack/diagrams/kit";

// Example prices in US dollars per million tokens, and one typical request.
const STRONG = { name: "strong model", input: 3, output: 15 };
const SMALL = { name: "small model", input: 0.25, output: 1.25 };
const IN_TOKENS = 1500;
const OUT_TOKENS = 300;
const REQUESTS = 10_000;

const cost = (m: { input: number; output: number }) => (IN_TOKENS * m.input + OUT_TOKENS * m.output) / 1_000_000;

const ROUTED = [0, 0.5, 0.7, 0.9];
const HITS = [0, 0.2, 0.4];

const usd = (x: number) => `$${x.toFixed(2)}`;
const pct = (x: number) => `${Math.round(x * 100)}%`;

/**
 * Routing and caching as arithmetic: ten thousand requests, each about 1,500
 * tokens in and 300 out, at example prices. Send the easy share to a small
 * model, answer repeats from a cache, and watch what reaches a model and
 * what it costs. Every number on screen is computed from the ones above.
 */
export function RouterCache() {
  const [routed, setRouted] = useState(0.7);
  const [hit, setHit] = useState(0.2);

  const cached = Math.round(REQUESTS * hit);
  const toModels = REQUESTS - cached;
  const toSmall = Math.round(toModels * routed);
  const toStrong = toModels - toSmall;
  const total = toSmall * cost(SMALL) + toStrong * cost(STRONG);
  const baseline = REQUESTS * cost(STRONG);
  const saved = 1 - total / baseline;

  const bar = [
    { label: "from cache", n: cached, tone: "bg-sage" },
    { label: SMALL.name, n: toSmall, tone: "bg-mist" },
    { label: STRONG.name, n: toStrong, tone: "bg-lavender" },
  ];

  return (
    <Figure
      title="ten thousand requests, routed and cached"
      controls={
        <div className="grid w-full gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="w-full text-sm text-muted sm:w-48">easy share to the small model</span>
            {ROUTED.map((r) => (
              <Choice key={r} on={r === routed} onClick={() => setRouted(r)}>
                {pct(r)}
              </Choice>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="w-full text-sm text-muted sm:w-48">answered from the cache</span>
            {HITS.map((h) => (
              <Choice key={h} on={h === hit} onClick={() => setHit(h)}>
                {pct(h)}
              </Choice>
            ))}
          </div>
        </div>
      }
      caption={`Example prices: strong ${usd(STRONG.input)} in and ${usd(STRONG.output)} out per million tokens; small ${usd(SMALL.input)} and ${usd(SMALL.output)}. A thousand strong calls cost ${usd(cost(STRONG) * 1000)}, a thousand small ones ${usd(cost(SMALL) * 1000)}. A cache hit costs almost nothing and answers in milliseconds.`}
    >
      {/* Where the ten thousand go, as one bar. */}
      <div className="flex h-10 overflow-hidden rounded-[0.75rem]" role="img" aria-label={bar.map((b) => `${b.n} ${b.label}`).join(", ")}>
        {bar.map((b) =>
          b.n ? (
            <div key={b.label} className={`${b.tone} flex items-center justify-center font-mono text-xs`} style={{ width: `${(b.n / REQUESTS) * 100}%` }}>
              {b.n >= 900 ? b.n.toLocaleString("en-US") : ""}
            </div>
          ) : null,
        )}
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm">
        {bar.map((b) => (
          <li key={b.label} className="flex items-center gap-2">
            <span aria-hidden className={`size-3 rounded-sm ${b.tone}`} />
            {b.label}: <span className="font-mono">{b.n.toLocaleString("en-US")}</span>
          </li>
        ))}
      </ul>

      <dl aria-live="polite" className="mt-5 grid grid-cols-3 gap-2 text-center">
        <div className="rounded-[0.75rem] bg-inset px-2 py-3">
          <dt className="text-xs text-muted">all on the strong model</dt>
          <dd className="font-mono text-lg font-semibold">{usd(baseline)}</dd>
        </div>
        <div className="rounded-[0.75rem] bg-inset px-2 py-3">
          <dt className="text-xs text-muted">routed and cached</dt>
          <dd className="font-mono text-lg font-semibold">{usd(total)}</dd>
        </div>
        <div className="rounded-[0.75rem] bg-sage px-2 py-3">
          <dt className="text-xs">saved</dt>
          <dd className="font-mono text-lg font-semibold">{pct(saved)}</dd>
        </div>
      </dl>
    </Figure>
  );
}
