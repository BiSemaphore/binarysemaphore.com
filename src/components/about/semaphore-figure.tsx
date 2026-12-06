import { useId } from "react";
import { site } from "@/lib/site";

/**
 * What a binary semaphore does, drawn from one timeline (illustration ref 01:
 * a few flat marks, one ink line). Two processes share one thing: a bar is a
 * process holding it, a dashed line a process waiting for it, and the ink
 * step under them is the semaphore's value. Every mark comes from TIMELINE,
 * so the bars and the value can never disagree.
 *
 * Small on purpose: 360 units wide, so on a phone the labels stay at their
 * real size instead of shrinking with a wide drawing.
 */

// Time in steps. A takes it at 1 and gives it back at 3; B asks at 2, waits,
// gets it the moment A gives it back, and gives it back at 5; A asks again
// at 6 and gets it at once.
const TIMELINE = {
  a: { holds: [[1, 3], [6, 8]], waits: [] as number[][] },
  b: { holds: [[3, 5]], waits: [[2, 3]] },
};
const STEPS = 8;

// The value follows from the holds: 0 while anyone holds it, 1 otherwise.
const held = (t: number) => [...TIMELINE.a.holds, ...TIMELINE.b.holds].some(([s, e]) => t >= s && t < e);
const VALUE = Array.from({ length: STEPS }, (_, t) => (held(t) ? 0 : 1));

const X0 = 32;
const UNIT = 40;
const x = (t: number) => X0 + t * UNIT;
const LANE = { a: 20, b: 68 };
const BAR = 28;
const HIGH = 128;
const LOW = 152;

// The value as one step line, and the runs it is made of (for the numerals).
const runs: { from: number; to: number; v: number }[] = [];
VALUE.forEach((v, t) => {
  const last = runs.at(-1);
  if (last && last.v === v) last.to = t + 1;
  else runs.push({ from: t, to: t + 1, v });
});
const level = (v: number) => (v ? HIGH : LOW);
const STEP_PATH = runs.map((r, i) => `${i ? "L" : "M"}${x(r.from)} ${level(r.v)} L${x(r.to)} ${level(r.v)}`).join(" ");

const TONE = { a: "var(--sage)", b: "var(--lavender)" };

export function SemaphoreFigure({ className = "" }: { className?: string }) {
  const f = site.aboutPage.name.figure;
  const captionId = useId();
  return (
    <figure className={className}>
      <svg viewBox="0 0 360 176" role="img" aria-labelledby={captionId} className="w-full text-ink">
        {/* the time grid, faint */}
        {Array.from({ length: STEPS + 1 }, (_, t) => (
          <line key={t} x1={x(t)} x2={x(t)} y1={8} y2={164} stroke="currentColor" strokeOpacity="0.12" strokeWidth="1" />
        ))}

        {(["a", "b"] as const).map((p) => (
          <g key={p}>
            <text x={0} y={LANE[p] + BAR / 2} dominantBaseline="central" className="fill-current font-punch text-[15px] font-extrabold">
              {f[p]}
            </text>
            {TIMELINE[p].holds.map(([s, e], i) => (
              <g key={`h${i}`}>
                <rect x={x(s) + 2} y={LANE[p]} width={(e - s) * UNIT - 4} height={BAR} rx={7} fill={TONE[p]} stroke="currentColor" strokeWidth="1.25" />
                {p === "a" && i === 0 ? (
                  <text x={x(s) + 10} y={LANE[p] + BAR / 2} dominantBaseline="central" className="fill-current text-[11px]">
                    {f.holds}
                  </text>
                ) : null}
              </g>
            ))}
            {TIMELINE[p].waits.map(([s, e], i) => (
              <g key={`w${i}`}>
                <line x1={x(s) + 4} x2={x(e) - 4} y1={LANE[p] + BAR / 2} y2={LANE[p] + BAR / 2} stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 4" strokeLinecap="round" />
                <text x={x(s) + 2} y={LANE[p] - 4} className="fill-current text-[11px]">
                  {f.waits}
                </text>
              </g>
            ))}
          </g>
        ))}

        <text x={0} y={(HIGH + LOW) / 2} dominantBaseline="central" className="fill-current font-punch text-[15px] font-extrabold">
          {f.value}
        </text>
        <path d={STEP_PATH} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        {runs.map((r) => (
          <text key={r.from} x={(x(r.from) + x(r.to)) / 2} y={level(r.v) + (r.v ? -8 : 16)} textAnchor="middle" className="fill-current font-mono text-[12px]">
            {r.v}
          </text>
        ))}
      </svg>
      <figcaption id={captionId} className="mt-4 text-[0.9375rem] leading-relaxed text-ink/80">
        {f.caption}
      </figcaption>
    </figure>
  );
}
