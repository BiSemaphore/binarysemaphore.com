"use client";

import { useState } from "react";
import { Figure } from "@/components/ai-stack/diagrams/kit";

type Span = { name: string; start: number; ms: number; depth: number; tone: string; attrs: [string, string][] };

// One real-shaped request through a retrieval assistant, in milliseconds
// from the moment it arrived. Children sit inside their parent's time.
const SPANS: Span[] = [
  { name: "POST /chat", start: 0, ms: 3340, depth: 0, tone: "bg-inset", attrs: [["user", "u_41"], ["tenant", "acme"], ["status", "200"], ["cost", "$0.0158"]] },
  { name: "auth and rate limit", start: 4, ms: 14, depth: 1, tone: "bg-lavender", attrs: [["result", "allowed"], ["requests this minute", "7 of 60"]] },
  { name: "cache lookup", start: 20, ms: 6, depth: 1, tone: "bg-lavender", attrs: [["kind", "exact"], ["result", "miss"]] },
  { name: "retrieve", start: 28, ms: 190, depth: 1, tone: "bg-mist", attrs: [["chunks returned", "6"], ["filter", "tenant = acme"]] },
  { name: "embed query", start: 30, ms: 48, depth: 2, tone: "bg-mist", attrs: [["model", "embedding-small"], ["tokens", "21"]] },
  { name: "hybrid search", start: 80, ms: 41, depth: 2, tone: "bg-mist", attrs: [["vector hits", "40"], ["keyword hits", "18"]] },
  { name: "rerank", start: 123, ms: 93, depth: 2, tone: "bg-mist", attrs: [["candidates", "50"], ["kept", "6"]] },
  { name: "model call", start: 222, ms: 2980, depth: 1, tone: "bg-sage", attrs: [["model", "strong-model"], ["prompt version", "answer-v7"], ["input tokens", "3,214"], ["output tokens", "412"], ["time to first token", "640 ms"]] },
  { name: "output check", start: 3206, ms: 96, depth: 1, tone: "bg-sticky", attrs: [["schema", "valid"], ["citations", "6 of 6 found"], ["PII", "none"]] },
  { name: "save and log", start: 3304, ms: 30, depth: 1, tone: "bg-lavender", attrs: [["rows", "2"]] },
];
const TOTAL = SPANS[0].ms;

/**
 * One request, as a trace: every step a span with its start, its length and
 * its attributes, nested under its parent. Pick a span to read what was
 * recorded about it. The model call is most of the time; retrieval is most
 * of the rest; everything else is noise until it is not.
 */
export function TraceWaterfall() {
  const [at, setAt] = useState(7);
  const s = SPANS[at];

  return (
    <Figure
      title="one request, as a trace"
      caption="A span records when a step started, how long it took and what happened in it; nesting shows which steps belong to which. The time to first token (640 ms) is what a person waiting on a streamed answer feels; the total (3.3 s) is what the server pays for."
    >
      {/* The waterfall: one button per span, its bar placed in time. */}
      <ol className="space-y-1">
        {SPANS.map((x, i) => (
          <li key={x.name}>
            <button
              type="button"
              aria-pressed={i === at}
              onClick={() => setAt(i)}
              className={`grid min-h-11 w-full grid-cols-[minmax(0,8.5rem)_minmax(0,1fr)_4.5rem] items-center gap-2 rounded-[0.625rem] px-2 text-left text-sm sm:grid-cols-[minmax(0,12rem)_minmax(0,1fr)_4rem] ${i === at ? "bg-inset ring-2 ring-ink" : "hover:bg-inset"}`}
            >
              <span className="truncate" style={{ paddingLeft: `${x.depth * 0.875}rem` }}>
                {x.name}
              </span>
              <span className="relative h-4">
                <span className={`absolute inset-y-0 rounded-[3px] ${x.tone}`} style={{ left: `${(x.start / TOTAL) * 100}%`, width: `max(3px, ${(x.ms / TOTAL) * 100}%)` }} />
              </span>
              <span className="whitespace-nowrap text-right font-mono text-xs">{x.ms.toLocaleString("en-US")} ms</span>
            </button>
          </li>
        ))}
      </ol>

      <div aria-live="polite" className="mt-4 rounded-[0.875rem] bg-inset px-4 py-3">
        <p className="text-sm font-semibold">
          {s.name}
          <span className="ml-2 font-mono text-xs font-normal text-muted">
            starts at {s.start} ms, {Math.round((s.ms / TOTAL) * 100)}% of the request
          </span>
        </p>
        <dl className="mt-2 grid grid-cols-1 gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
          {s.attrs.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-3 border-b border-border py-1">
              <dt className="text-muted">{k}</dt>
              <dd className="font-mono text-xs">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Figure>
  );
}
