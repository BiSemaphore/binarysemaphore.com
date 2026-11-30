"use client";

import { useId, useRef, useState } from "react";
import { aiStack, type LayerId } from "@/lib/ai-stack";
import { TONE_BG, type Tone } from "@/components/desk/tones";

const c = aiStack.copy;

// The same paper per layer as the stack and the chapter cards.
export const LAYER_TONE: Record<LayerId, Tone> = {
  application: "mist",
  agents: "lavender",
  intelligence: "sage",
  model: "pear",
  foundations: "paper",
  engineering: "sticky",
};

/**
 * One request, from question to answer, as steps on a dashed path
 * (design principle 7). Each stop is a tab: pick one, or step with the
 * buttons or the arrow keys, and the card says what happens there and which
 * chapter teaches it. It is the stack drawn in time instead of in layers.
 */
export function RequestPath() {
  const stages = aiStack.request;
  const [i, setI] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const panel = useId();
  const go = (to: number, focus = false) => {
    const n = Math.max(0, Math.min(stages.length - 1, to));
    setI(n);
    if (focus) refs.current[n]?.focus();
  };
  const onKey = (e: React.KeyboardEvent) => {
    const map: Record<string, number> = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: stages.length - 1 };
    if (e.key in map) {
      e.preventDefault();
      go(map[e.key], true);
    }
  };
  const s = stages[i];
  const layer = aiStack.layers.find((l) => l.id === s.layer)!;

  return (
    <section aria-labelledby="request-title" className="px-4 py-16 sm:px-8 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <p className="font-label text-[0.8125rem] font-bold uppercase tracking-[0.14em]">{c.requestLabel}</p>
        <h2 id="request-title" className="mt-2 font-aside text-[clamp(2rem,4.8vw,3.5rem)] font-light leading-[1.05] tracking-[-0.03em] text-balance">
          {c.requestTitle[0]} <em className="italic">{c.requestTitle[1]}</em>
        </h2>
        <p className="mt-4 font-hand text-2xl text-muted">{c.requestHint}</p>

        <div className="mt-10 grid gap-8 md:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] md:gap-12">
          <div className="relative">
            <span aria-hidden className="absolute top-5 bottom-5 left-[1.3125rem] border-l-[3px] border-dashed border-coral-mark" />
            <div role="tablist" aria-orientation="vertical" aria-label={c.requestLabel} onKeyDown={onKey} className="relative flex flex-col gap-1">
              {stages.map((st, k) => {
                const on = k === i;
                return (
                  <button
                    key={st.name}
                    ref={(el) => {
                      refs.current[k] = el;
                    }}
                    type="button"
                    role="tab"
                    aria-selected={on}
                    aria-controls={panel}
                    tabIndex={on ? 0 : -1}
                    onClick={() => go(k)}
                    className="group flex min-h-11 items-center gap-4 text-left"
                  >
                    <span
                      aria-hidden
                      className={`flex size-11 shrink-0 items-center justify-center rounded-full border-2 border-ink font-typed text-sm transition-colors ${
                        on ? "bg-ink text-paper-white" : `${TONE_BG[LAYER_TONE[st.layer]]} text-ink group-hover:bg-marker`
                      }`}
                    >
                      {k + 1}
                    </span>
                    <span className={`font-typed text-[0.9375rem] ${on ? "desk-hl text-ink" : ""}`}>{st.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="md:sticky md:top-24 md:self-start">
            <div id={panel} role="tabpanel" aria-live="polite" className={`desk-object p-7 text-ink sm:p-9 ${TONE_BG[LAYER_TONE[s.layer]]}`}>
              <p className="font-label text-xs font-bold uppercase tracking-[0.16em]">
                {i + 1} / {stages.length} · {layer.name}
              </p>
              <p className="mt-3 font-aside text-[clamp(1.75rem,3.4vw,2.5rem)] font-light leading-tight">{s.name}</p>
              <p className="mt-4 max-w-[52ch] font-typed text-[0.9375rem] leading-relaxed">{s.what}</p>
              <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-1 border-t border-dashed border-ink/40 pt-4">
                {s.chapters.map((n) => {
                  const ch = aiStack.chapters[n - 1];
                  return (
                    <li key={n}>
                      <a href={`?chapter=${ch.slug}`} className="inline-flex min-h-11 items-center font-typed text-sm underline underline-offset-4">
                        ch {n}. {ch.title}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
            <div className="mt-4 flex gap-3">
              <button type="button" onClick={() => go(i - 1)} disabled={i === 0} className="inline-flex min-h-11 items-center border-2 border-ink bg-paper-white px-4 font-label text-xs font-bold uppercase tracking-[0.14em] text-ink disabled:cursor-not-allowed disabled:border-dashed disabled:bg-transparent disabled:text-muted">
                {c.requestPrev}
              </button>
              <button type="button" onClick={() => go(i + 1)} disabled={i === stages.length - 1} className="inline-flex min-h-11 items-center bg-marker px-4 font-label text-xs font-bold uppercase tracking-[0.14em] text-ink disabled:cursor-not-allowed disabled:bg-transparent disabled:text-muted disabled:outline-2 disabled:outline-dashed disabled:outline-ink/40">
                {c.requestNext}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
