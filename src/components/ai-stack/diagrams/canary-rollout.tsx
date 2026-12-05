"use client";

import { useState } from "react";
import { Choice, Figure } from "@/components/ai-stack/diagrams/kit";

type Stage = { share: number; errors: number; evalScore: number; p95: number };

// Limits the release has to stay within at every stage.
const LIMITS = { errors: 1.0, evalScore: 85, p95: 4.0 };

// The current version runs at 0.4% errors, an eval score of 87 and a p95 of
// 3.1 s. Two candidate releases, measured at each traffic stage.
const RELEASES: Record<"good" | "bad", { label: string; note: string; stages: Stage[] }> = {
  good: {
    label: "release with a better prompt",
    note: "Every stage stays inside the limits, so traffic moves on until the new version serves everyone.",
    stages: [
      { share: 1, errors: 0.4, evalScore: 88, p95: 3.0 },
      { share: 10, errors: 0.5, evalScore: 89, p95: 3.1 },
      { share: 50, errors: 0.4, evalScore: 89, p95: 3.2 },
      { share: 100, errors: 0.4, evalScore: 89, p95: 3.1 },
    ],
  },
  bad: {
    label: "release with a model swap",
    note: "At 10% the eval score falls below 85: the new model answers faster but drops citations. Traffic goes back to the old version automatically, and 90% of users never saw it.",
    stages: [
      { share: 1, errors: 0.5, evalScore: 86, p95: 2.4 },
      { share: 10, errors: 0.6, evalScore: 79, p95: 2.5 },
    ],
  },
};

const fails = (s: Stage) => s.errors > LIMITS.errors || s.evalScore < LIMITS.evalScore || s.p95 > LIMITS.p95;

/**
 * A canary release: the new version takes a small share of traffic first,
 * and moves to the next stage only if errors, quality and latency all stay
 * inside their limits. Pick a release to watch one go all the way and one
 * roll itself back.
 */
export function CanaryRollout() {
  const [which, setWhich] = useState<"good" | "bad">("bad");
  const r = RELEASES[which];
  const rolledBack = r.stages.some(fails);

  return (
    <Figure
      title="a canary release, stage by stage"
      controls={(Object.keys(RELEASES) as ("good" | "bad")[]).map((k) => (
        <Choice key={k} on={k === which} onClick={() => setWhich(k)}>
          {RELEASES[k].label}
        </Choice>
      ))}
      caption={`Limits at every stage: errors at most ${LIMITS.errors}%, eval score at least ${LIMITS.evalScore}, p95 latency at most ${LIMITS.p95} s. The eval score comes from a small sample of live answers scored the same way as the offline test set.`}
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[30rem] border-separate border-spacing-y-1 text-sm">
          <thead>
            <tr className="text-left text-xs text-muted">
              <th className="px-3 font-normal">traffic</th>
              <th className="px-3 font-normal">errors</th>
              <th className="px-3 font-normal">eval score</th>
              <th className="px-3 font-normal">p95</th>
              <th className="px-3 font-normal">decision</th>
            </tr>
          </thead>
          <tbody>
            {[1, 10, 50, 100].map((share) => {
              const s = r.stages.find((x) => x.share === share);
              const bad = s ? fails(s) : false;
              const cell = "px-3 py-2.5 first:rounded-l-[0.625rem] last:rounded-r-[0.625rem]";
              return (
                <tr key={share} className={s ? (bad ? "bg-coral-mark/25" : "bg-sage") : "bg-inset text-ink/60"}>
                  <td className={`${cell} font-mono`}>{share}%</td>
                  <td className={`${cell} font-mono ${s && s.errors > LIMITS.errors ? "font-semibold" : ""}`}>{s ? `${s.errors}%` : "-"}</td>
                  <td className={`${cell} font-mono ${s && s.evalScore < LIMITS.evalScore ? "font-semibold underline decoration-2" : ""}`}>{s ? s.evalScore : "-"}</td>
                  <td className={`${cell} font-mono ${s && s.p95 > LIMITS.p95 ? "font-semibold" : ""}`}>{s ? `${s.p95} s` : "-"}</td>
                  <td className={cell}>{s ? (bad ? "roll back" : share === 100 ? "done" : "move on") : rolledBack ? "never reached" : ""}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p aria-live="polite" className={`mt-3 rounded-[0.875rem] px-4 py-3 text-sm leading-relaxed ${rolledBack ? "bg-coral-mark/25" : "bg-sage"}`}>
        <span className="font-semibold">{rolledBack ? "Rolled back. " : "Shipped. "}</span>
        {r.note}
      </p>
    </Figure>
  );
}
