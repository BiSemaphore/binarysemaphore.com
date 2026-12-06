/**
 * One idea in a hand-drawn 2x2 (chapter-figure reference 13): two axes in
 * hand capitals, four plain cells, and exactly one filled with marker yellow,
 * the one to reach for first.
 */

import { Tip, TipHint } from "@/components/ai-stack/diagrams/tip";

/** `tip` is the note a reader opens on hover or tap (diagrams/tip.tsx). */
export type Cell = { text: string; line: string; on?: boolean; tip?: string };

export function Quadrant({ title, cols, rows, cells, note }: { title: string; cols: [string, string]; rows: [string, string]; cells: [Cell, Cell, Cell, Cell]; note: string }) {
  const label = "font-hand text-[0.9375rem] uppercase tracking-[0.12em] text-ink sm:text-base";
  return (
    <figure className="not-prose my-10 rounded-app border border-border bg-paper-white px-4 py-6 text-ink sm:px-8 sm:py-8">
      <p className="text-sm font-semibold">{title}</p>
      <TipHint show={cells.some((c) => c.tip)} />
      <div className="mx-auto mt-6 grid max-w-xl grid-cols-[1.75rem_minmax(0,1fr)_minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)_minmax(0,1fr)] sm:grid-cols-[2.25rem_minmax(0,1fr)_minmax(0,1fr)]">
        <span />
        {cols.map((c) => (
          <span key={c} className={`${label} pb-2 text-center`}>
            {c}
          </span>
        ))}
        {[0, 1].map((r) => (
          <div key={r} className="contents">
            <span className={`${label} flex items-center justify-center [writing-mode:vertical-rl] rotate-180`}>{rows[r]}</span>
            {[0, 1].map((c) => {
              const cell = cells[r * 2 + c];
              return (
                <div
                  key={c}
                  className={`flex min-h-32 flex-col items-center justify-center border-ink p-3 text-center sm:min-h-40 sm:p-4 ${cell.on ? "bg-marker" : ""} ${r === 0 ? "border-t-[1.5px]" : ""} border-b-[1.5px] ${c === 0 ? "border-x-[1.5px]" : "border-r-[1.5px]"}`}
                >
                  <span className="font-hand text-[1.0625rem] uppercase leading-tight tracking-[0.06em] sm:text-xl">
                    <Tip tip={cell.tip}>{cell.text}</Tip>
                  </span>
                  <span className="mt-2 text-xs leading-snug sm:text-sm">{cell.line}</span>
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <figcaption className="mt-6 border-t border-border pt-3 text-sm leading-relaxed text-muted">{note}</figcaption>
    </figure>
  );
}

/** Chapter 9: what a cache may keep. */
export function CacheQuadrant() {
  return (
    <Quadrant
      title="What may a cache keep?"
      cols={["same for everyone", "depends on who asks"]}
      rows={["stable", "changes"]}
      cells={[
        { text: "cache it", line: "shared, long expiry: public FAQs, fixed docs", on: true },
        { text: "per tenant", line: "key includes the tenant and user", },
        { text: "short expiry", line: "prices, stock, anything live", },
        { text: "don't cache", line: "personal and changing: answer fresh" },
      ]}
      note="Two questions decide it: would the right answer differ for a different person, and could it be out of date soon? Only the top left is safe to share freely."
    />
  );
}

/** Chapter 12: how to score an answer. */
export function ScoringQuadrant() {
  return (
    <Quadrant
      title="Which way to score an answer?"
      cols={["one right answer", "many right answers"]}
      rows={["cheap to check", "needs judgement"]}
      cells={[
        { text: "code checks", line: "exact label, schema, the number is there", on: true },
        { text: "must-include facts", line: "check the facts a good answer needs" },
        { text: "a calibrated judge", line: "a model with a rubric, checked against people" },
        { text: "people", line: "experts on a sample, to calibrate the rest" },
      ]}
      note="Reach for the top left first: free, fast and never wrong about what it covers. Move right and down only for what code cannot see, and always check a judge against human grades."
    />
  );
}

/** Chapter 14: where to run the model. */
export function HostingQuadrant() {
  return (
    <Quadrant
      title="Where should the model run?"
      cols={["low volume", "high volume"]}
      rows={["data may leave", "data must stay in"]}
      cells={[
        { text: "hosted API", line: "pay per token, nothing to run", on: true },
        { text: "hosted, tuned", line: "routing, caching and batch pricing" },
        { text: "private endpoint", line: "your cloud region, no retention" },
        { text: "own GPUs", line: "an open model on vLLM, kept busy" },
      ]}
      note="Start top left. Move right when the token bill outgrows what routing and caching can save; move down when data cannot leave your network; own GPUs only when both are true and you can keep them busy."
    />
  );
}
