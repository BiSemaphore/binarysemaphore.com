"use client";

import { useState } from "react";
import { Choice, Figure } from "@/components/ai-stack/diagrams/kit";

// The same request as the trace diagram in chapter 13: the model is called
// at 222 ms, its first token comes 640 ms later, and it writes 412 tokens in
// the remaining 2,340 ms of its 2,980 ms call, about 176 a second.
const BEFORE = 222;
const TTFT = 640;
const TOKENS = 412;
const WRITE = 2340;
const RATE = Math.round(TOKENS / (WRITE / 1000)); // 176
const FIRST = BEFORE + TTFT; // 862 ms
const DONE = FIRST + WRITE; // 3,202 ms
const SCALE = 4000;

const EVENTS = [
  { t: 20, line: 'event: status\ndata: {"step": "searching your documents"}' },
  { t: FIRST, line: 'event: token\ndata: {"text": "Annual"}' },
  { t: FIRST + 7, line: 'event: token\ndata: {"text": " plans"}' },
  { t: FIRST + 14, line: 'event: token\ndata: {"text": " can be refunded"}' },
  { t: DONE - 40, line: 'event: citation\ndata: {"doc": "refund-policy.pdf", "page": 2}' },
  { t: DONE, line: 'event: done\ndata: {"tokens": 412, "cost": 0.0158}' },
];

const ms = (x: number) => (x >= 1000 ? `${(x / 1000).toFixed(1)} s` : `${x} ms`);

/**
 * Streaming, measured. The same answer two ways: wait for all of it, or send
 * events as they happen over a single response (server-sent events). The
 * total time is the same; the time until something useful appears is not.
 */
export function StreamEvents() {
  const [streamed, setStreamed] = useState(true);
  const seen = streamed ? FIRST : DONE;

  return (
    <Figure
      title="the same answer, waited for or streamed"
      controls={
        <>
          <Choice on={streamed} onClick={() => setStreamed(true)}>
            streamed
          </Choice>
          <Choice on={!streamed} onClick={() => setStreamed(false)}>
            all at once
          </Choice>
        </>
      }
      caption={`Auth and retrieval take ${BEFORE} ms, the model's first token arrives ${TTFT} ms after it is called, and it writes about ${RATE} tokens a second. Streaming changes nothing about the ${ms(DONE)} total; it changes when the person stops staring at a blank space.`}
    >
      {/* Two timelines on one scale: when work happens, and when the person sees text. */}
      <div className="space-y-3" role="img" aria-label={`First words of the answer at ${ms(seen)}; answer complete at ${ms(DONE)}`}>
        <div>
          <p className="mb-1 text-xs text-muted">server</p>
          <div className="relative h-6 rounded-[0.5rem] bg-inset">
            <span className="absolute inset-y-0 rounded-l-[0.5rem] bg-lavender" style={{ left: 0, width: `${(BEFORE / SCALE) * 100}%` }} />
            <span className="absolute inset-y-0 bg-mist" style={{ left: `${(BEFORE / SCALE) * 100}%`, width: `${(TTFT / SCALE) * 100}%` }} />
            <span className="absolute inset-y-0 bg-sage" style={{ left: `${(FIRST / SCALE) * 100}%`, width: `${((DONE - FIRST) / SCALE) * 100}%` }} />
          </div>
          <div className="mt-1 flex flex-wrap gap-x-4 text-xs text-muted">
            <span><span aria-hidden className="mr-1 inline-block size-2.5 rounded-sm bg-lavender" />auth, retrieval</span>
            <span><span aria-hidden className="mr-1 inline-block size-2.5 rounded-sm bg-mist" />waiting for the first token</span>
            <span><span aria-hidden className="mr-1 inline-block size-2.5 rounded-sm bg-sage" />writing</span>
          </div>
        </div>
        <div>
          <p className="mb-1 text-xs text-muted">when the answer appears</p>
          <div className="relative h-6 rounded-[0.5rem] bg-inset">
            <span className="absolute inset-y-0 rounded-r-[0.5rem] bg-ink" style={{ left: `${(seen / SCALE) * 100}%`, right: 0 }} />
          </div>
        </div>
      </div>

      <dl aria-live="polite" className="mt-4 grid grid-cols-2 gap-2 text-center">
        <div className={`rounded-[0.75rem] px-2 py-3 ${streamed ? "bg-sage" : "bg-coral-mark/25"}`}>
          <dt className="text-xs">first words of the answer</dt>
          <dd className="font-mono text-lg font-semibold">{ms(seen)}</dd>
        </div>
        <div className="rounded-[0.75rem] bg-inset px-2 py-3">
          <dt className="text-xs text-muted">answer complete</dt>
          <dd className="font-mono text-lg font-semibold">{ms(DONE)}</dd>
        </div>
      </dl>

      {streamed ? (
        <div className="mt-4">
          <p className="text-xs font-semibold">What travels down the one response</p>
          <ol className="mt-2 space-y-1.5">
            {EVENTS.map((e) => (
              <li key={e.line} className="grid grid-cols-[3.75rem_minmax(0,1fr)] gap-3 rounded-[0.625rem] bg-inset px-3 py-2">
                <span className="font-mono text-xs text-muted">{ms(e.t)}</span>
                <pre className="overflow-x-auto font-mono text-xs leading-relaxed whitespace-pre-wrap break-all">{e.line}</pre>
              </li>
            ))}
          </ol>
        </div>
      ) : null}
    </Figure>
  );
}
