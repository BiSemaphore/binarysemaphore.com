"use client";

import { useState } from "react";
import { Choice, Figure } from "@/components/ai-stack/diagrams/kit";

type Outcome = "both" | "fixed" | "broken" | "neither";

// One hundred golden questions, scored pass or fail for the old prompt and
// the new one. Fixed, deterministic counts so the arithmetic below is exact:
// 78 pass both, 9 the new prompt fixed, 4 it broke, 9 fail both.
const COUNTS: Record<Outcome, number> = { both: 78, fixed: 9, broken: 4, neither: 9 };
const ORDER: Outcome[] = ["both", "fixed", "broken", "neither"];
// Spread the outcomes through the grid the way a real set looks, not sorted.
const CELLS: Outcome[] = (() => {
  const pool = ORDER.flatMap((o) => Array.from({ length: COUNTS[o] }, () => o));
  // A fixed shuffle, same every render: a 32-bit linear congruential
  // sequence (Math.imul keeps it exact), using its high bits, which are the
  // well-mixed ones.
  let seed = 7;
  for (let i = pool.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
    const j = (seed >>> 16) % (i + 1);
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool;
})();

const LABEL: Record<Outcome, string> = { both: "pass both", fixed: "fixed by the new prompt", broken: "broken by the new prompt", neither: "fail both" };
const TONE: Record<Outcome, string> = { both: "bg-sage", fixed: "bg-mist ring-2 ring-ink", broken: "bg-coral-mark", neither: "bg-inset" };

const N = 100;
const oldPass = COUNTS.both + COUNTS.broken; // 82
const newPass = COUNTS.both + COUNTS.fixed; // 87
const ci = (k: number) => 1.96 * Math.sqrt(((k / N) * (1 - k / N)) / N);

/**
 * Two prompt versions on the same hundred golden questions. The headline
 * says 82% to 87%; the grid shows what that hides: nine questions fixed and
 * four broken. Switch views to see the scores with their uncertainty, and
 * the paired count that is the honest test of whether the change helped.
 */
export function EvalCompare() {
  const [view, setView] = useState<"scores" | "pairs">("scores");
  const o = ci(oldPass);
  const nw = ci(newPass);
  const d = COUNTS.fixed + COUNTS.broken; // discordant pairs
  // McNemar's test with continuity correction, on the discordant pairs.
  const chi = (Math.abs(COUNTS.fixed - COUNTS.broken) - 1) ** 2 / d;

  return (
    <Figure
      title="did the new prompt really help?"
      controls={
        <>
          <Choice on={view === "scores"} onClick={() => setView("scores")}>
            the two scores
          </Choice>
          <Choice on={view === "pairs"} onClick={() => setView("pairs")}>
            question by question
          </Choice>
        </>
      }
      caption="Same hundred questions, two versions. The headline gain of five points is the difference between nine questions fixed and four broken. On paired data like this, the test looks only at the thirteen questions that changed."
    >
      <div className="grid grid-cols-1 gap-5 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] md:items-center">
        <div className="mx-auto grid w-full max-w-[15rem] grid-cols-10 gap-1" role="img" aria-label={ORDER.map((x) => `${COUNTS[x]} ${LABEL[x]}`).join(", ")}>
          {CELLS.map((c, i) => (
            <span key={i} className={`aspect-square rounded-[3px] ${view === "pairs" ? TONE[c] : c === "both" || c === "fixed" ? "bg-sage" : "bg-inset"}`} />
          ))}
        </div>

        <div aria-live="polite">
          {view === "scores" ? (
            <dl className="grid grid-cols-2 gap-2 text-center">
              <div className="rounded-[0.75rem] bg-inset px-2 py-3">
                <dt className="text-xs text-muted">old prompt</dt>
                <dd className="font-mono text-lg font-semibold">{oldPass}%</dd>
                <dd className="font-mono text-xs text-muted">
                  {Math.round((oldPass / N - o) * 100)} to {Math.round((oldPass / N + o) * 100)}%
                </dd>
              </div>
              <div className="rounded-[0.75rem] bg-sage px-2 py-3">
                <dt className="text-xs">new prompt</dt>
                <dd className="font-mono text-lg font-semibold">{newPass}%</dd>
                <dd className="font-mono text-xs">
                  {Math.round((newPass / N - nw) * 100)} to {Math.round((newPass / N + nw) * 100)}%
                </dd>
              </div>
              <p className="col-span-2 mt-1 text-left text-sm leading-relaxed">
                The ranges are rough 95% intervals. They overlap a lot, so the two scores alone cannot tell you the new prompt is better. The grid shows the new prompt&apos;s passes in green.
              </p>
            </dl>
          ) : (
            <div>
              <ul className="space-y-1.5 text-sm">
                {ORDER.map((x) => (
                  <li key={x} className="flex items-center gap-3">
                    <span aria-hidden className={`size-3.5 rounded-[3px] ${TONE[x]}`} />
                    <span className="min-w-0 flex-1">{LABEL[x]}</span>
                    <span className="font-mono">{COUNTS[x]}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-sm leading-relaxed">
                Only the {d} changed questions carry information about the change: {COUNTS.fixed} fixed against {COUNTS.broken} broken. McNemar&apos;s test gives{" "}
                <span className="font-mono">&chi;&sup2; = {chi.toFixed(2)}</span>, below the 3.84 needed at the usual 5% level. Promising, not proven: read the four broken ones before shipping, and grow the set.
              </p>
            </div>
          )}
        </div>
      </div>
    </Figure>
  );
}
