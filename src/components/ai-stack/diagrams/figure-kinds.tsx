/**
 * Three more figure kinds from the chapter-figure references, each driven by
 * plain data so every section of a chapter can carry one
 * (src/lib/section-figures.ts):
 *
 * - Path (refs 12, 14): one wandering line with labelled moments on it, for
 *   a process that runs in order, loops or breaks.
 * - Compare (ref 17): the same thing two ways, side by side, in mono words.
 * - Overlap (ref 16): two or three ideas as outlined circles with a wash,
 *   and what lives where they meet.
 */

import { Tip, TipHint, textOf, tipOf, type Tipped } from "@/components/ai-stack/diagrams/tip";

const MARK = { go: "bg-sage", stop: "bg-coral-mark/30", key: "bg-marker" } as const;

function Frame({ title, note, tips = false, children }: { title: string; note: string; tips?: boolean; children: React.ReactNode }) {
  return (
    <figure className="not-prose my-10 rounded-app border border-border bg-paper-white px-4 py-6 text-ink sm:px-8 sm:py-8">
      <p className="text-sm font-semibold">{title}</p>
      <TipHint show={tips} />
      <div className="mt-5">{children}</div>
      <figcaption className="mt-5 border-t border-border pt-3 text-sm leading-relaxed text-muted">{note}</figcaption>
    </figure>
  );
}

/** `tip` is the note a reader opens on hover or tap (diagrams/tip.tsx). */
export type Moment = { label: string; detail?: string; mark?: keyof typeof MARK; tip?: string };

/**
 * A path with moments. From sm up the moments sit along one gently waving
 * line, labels alternating above and below so they never collide; on a
 * phone it is a vertical line with the moments down it.
 */
export function PathFigure({ title, moments, note }: { title: string; moments: [Moment, ...Moment[]]; note: string }) {
  const n = moments.length;
  if (!n) return null;
  // The wave, through the middle of each column.
  const pts = moments.map((_, i) => [((i + 0.5) / n) * 1000, i % 2 ? 62 : 38] as const);
  const d = pts.reduce((acc, [x, y], i) => {
    if (i === 0) return `M0 50 C ${x / 2} 50, ${x / 2} ${y}, ${x} ${y}`;
    const [px, py] = pts[i - 1];
    const mx = (px + x) / 2;
    return `${acc} C ${mx} ${py}, ${mx} ${y}, ${x} ${y}`;
  }, "") + ` C ${(pts[n - 1][0] + 1000) / 2} ${pts[n - 1][1]}, ${(pts[n - 1][0] + 1000) / 2} 50, 1000 50`;

  return (
    <Frame title={title} note={note} tips={moments.some((m) => m.tip)}>
      {/* The moments in order for a screen reader, at every width, tips
          included; the drawn versions below are hidden from it. */}
      <ol className="sr-only">
        {moments.map((m, i) => (
          <li key={i}>
            {m.label}
            {m.detail ? `: ${m.detail}` : ""}
            {m.tip ? `. ${m.tip}` : ""}
          </li>
        ))}
      </ol>

      {/* Phone: a vertical line with the moments down it. */}
      <ol aria-hidden className="relative ml-1.5 border-l border-ink/50 sm:hidden">
        {moments.map((m, i) => (
          <li key={i} className="relative pb-4 pl-5 last:pb-0">
            <span aria-hidden className="absolute top-1.5 -left-[5px] size-[9px] rounded-full border border-ink bg-paper-white" />
            <span className={`inline-block font-mono text-[0.875rem] leading-snug ${m.mark ? `${MARK[m.mark]} rounded-[0.375rem] px-1.5` : ""}`}>
              <Tip tip={m.tip} focusable={false}>
                {m.label}
              </Tip>
            </span>
            {m.detail ? <span className="mt-0.5 block text-sm leading-snug text-muted">{m.detail}</span> : null}
          </li>
        ))}
      </ol>

      {/* From sm: the moments along one waving line. */}
      <div aria-hidden className="hidden sm:block">
        <div className="grid" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
          {moments.map((m, i) => (
            <div key={i} className={`flex min-h-16 flex-col items-center justify-end px-1 pb-2 text-center ${i % 2 ? "invisible" : ""}`}>
              <Label m={m} />
            </div>
          ))}
        </div>
        <svg aria-hidden viewBox="0 0 1000 100" preserveAspectRatio="none" className="block h-14 w-full">
          <path d={d} fill="none" stroke="var(--ink)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </svg>
        <div className="relative -mt-14 grid h-14" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
          {moments.map((_, i) => (
            <div key={i} className="relative">
              <span aria-hidden className="absolute left-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-ink bg-paper-white" style={{ top: `${i % 2 ? 62 : 38}%` }} />
            </div>
          ))}
        </div>
        <div className="grid" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
          {moments.map((m, i) => (
            <div key={i} className={`flex min-h-16 flex-col items-center px-1 pt-2 text-center ${i % 2 ? "" : "invisible"}`}>
              <Label m={m} />
            </div>
          ))}
        </div>
      </div>
    </Frame>
  );
}

function Label({ m }: { m: Moment }) {
  return (
    <>
      <span className={`font-mono text-[0.8125rem] leading-snug ${m.mark ? `${MARK[m.mark]} rounded-[0.375rem] px-1.5 py-0.5` : ""}`}>
        <Tip tip={m.tip} focusable={false}>
          {m.label}
        </Tip>
      </span>
      {m.detail ? <span className="mt-1 text-xs leading-snug text-muted">{m.detail}</span> : null}
    </>
  );
}

export type Side = { label: string; lines: Tipped[]; mark?: keyof typeof MARK };

/** The same thing two ways, side by side (stacked on a phone), in mono words. */
export function CompareFigure({ title, left, right, note }: { title: string; left: Side; right: Side; note: string }) {
  const col = (s: Side) => (
    <div className="min-w-0">
      <p className={`inline-block font-hand text-base uppercase tracking-[0.1em] ${s.mark ? `${MARK[s.mark]} rounded-[0.375rem] px-2` : ""}`}>{s.label}</p>
      <ul className="mt-3 space-y-2">
        {s.lines.map((l, i) => (
          <li key={i} className="flex gap-2.5 font-mono text-[0.8125rem] leading-snug sm:text-[0.875rem]">
            <span aria-hidden className="mt-[0.55em] size-1.5 shrink-0 rounded-full bg-ink" />
            <Tip tip={tipOf(l)}>{textOf(l)}</Tip>
          </li>
        ))}
      </ul>
    </div>
  );
  return (
    <Frame title={title} note={note} tips={[...left.lines, ...right.lines].some((l) => tipOf(l))}>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:gap-8">
        {col(left)}
        <span aria-hidden className="hidden w-px self-stretch bg-ink/40 sm:block" />
        {col(right)}
      </div>
    </Frame>
  );
}

/** Two or three ideas as overlapping outlined circles with a soft wash. */
export function OverlapFigure({ title, sets: tipped, centre, centreTip, note }: { title: string; sets: [Tipped, Tipped] | [Tipped, Tipped, Tipped]; centre: string; centreTip?: string; note: string }) {
  const sets = tipped.map(textOf);
  const tips = [...tipped.map((t) => [textOf(t), tipOf(t)] as const), [centre, centreTip] as const].filter(([, t]) => t);
  const three = sets.length === 3;
  // The centre sits in the small lens where the circles meet, so it wraps to
  // two short lines, split at the space nearest the middle.
  const words = centre.split(" ");
  let cut = 1;
  for (let k = 1, best = Infinity; k < words.length; k++) {
    const diff = Math.abs(words.slice(0, k).join(" ").length - words.slice(k).join(" ").length);
    if (diff < best) [best, cut] = [diff, k];
  }
  const lines = words.length > 1 && centre.length > 10 ? [words.slice(0, cut).join(" "), words.slice(cut).join(" ")] : [centre];
  const wide = Math.max(...lines.map((l) => l.length));
  const circles = three
    ? [
        { cx: 150, cy: 120, fill: "var(--sage)" },
        { cx: 250, cy: 120, fill: "var(--mist)" },
        { cx: 200, cy: 205, fill: "var(--sticky)" },
      ]
    : [
        { cx: 150, cy: 140, fill: "var(--sage)" },
        { cx: 250, cy: 140, fill: "var(--mist)" },
      ];
  const labels = three
    ? [
        { x: 128, y: 92 },
        { x: 272, y: 92 },
        { x: 200, y: 262 },
      ]
    : [
        { x: 110, y: 140 },
        { x: 290, y: 140 },
      ];
  const cy = three ? 150 : 140;
  return (
    <Frame title={title} note={note} tips={tips.length > 0}>
      <svg viewBox="0 0 400 300" className="mx-auto block w-full max-w-md" role="img" aria-label={`${sets.join(", ")}; where they meet: ${centre}`}>
        {circles.map((c, i) => (
          <g key={i}>
            <circle cx={c.cx + 4} cy={c.cy + 4} r="88" fill={c.fill} opacity="0.75" />
            <circle cx={c.cx} cy={c.cy} r="88" fill="none" stroke="var(--ink)" strokeWidth="1.5" />
          </g>
        ))}
        {sets.map((s, i) => (
          <Tip key={i} as="g" tip={tipOf(tipped[i])}>
            <text x={labels[i].x} y={labels[i].y} textAnchor="middle" className="fill-ink font-hand text-[15px] uppercase tracking-[0.08em]">
              {s}
            </text>
          </Tip>
        ))}
        <Tip as="g" tip={centreTip}>
        <rect x={200 - wide * 3.75 - 7} y={cy - lines.length * 9 - 4} width={wide * 7.5 + 14} height={lines.length * 18 + 8} rx="6" fill="var(--coral-mark)" opacity="0.35" />
        <text textAnchor="middle" className="fill-ink font-mono text-[12.5px]">
          {lines.map((l, i) => (
            <tspan key={i} x="200" y={cy + 4 + (i - (lines.length - 1) / 2) * 18}>
              {l}
            </tspan>
          ))}
        </text>
        </Tip>
      </svg>
      {/* The svg is one image to a screen reader; its tips are read here. */}
      {tips.length ? (
        <ul className="sr-only">
          {tips.map(([text, tip]) => (
            <li key={text}>
              {text}: {tip}
            </li>
          ))}
        </ul>
      ) : null}
    </Frame>
  );
}
