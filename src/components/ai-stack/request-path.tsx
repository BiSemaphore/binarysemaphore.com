"use client";

import { useId, useRef, useState, useSyncExternalStore } from "react";
import { aiStack } from "@/lib/ai-stack";
import { TONE_BG } from "@/components/desk/tones";
import { LAYER_TONE } from "@/components/ai-stack/layer-tone";

const c = aiStack.copy;

// The stops are a column from md up and a row below it; the tablist says
// which, so a screen reader names the right arrow keys.
const WIDE = "(min-width: 48rem)";
const watchWide = (cb: () => void) => {
  const m = window.matchMedia(WIDE);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};
const useWide = () => useSyncExternalStore(watchWide, () => window.matchMedia(WIDE).matches, () => true);

/**
 * One request, from question to answer, as numbered stops on one line. Each
 * stop is a tab: pick one, or step with the buttons or the arrow keys, and
 * the card says what happens there and which chapter teaches it. It is the
 * stack drawn in time instead of in layers.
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
  const wide = useWide();
  const s = stages[i];
  const layer = aiStack.layers.find((l) => l.id === s.layer)!;
  const step = "inline-flex min-h-12 items-center rounded-full px-6 text-[0.9375rem] font-semibold transition-opacity disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div className="grid gap-8 md:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] md:gap-12">
      {/* On a phone the stops are one row of numbers that scrolls sideways,
          right above the card they change; from md, a column with names. */}
      <div className="relative -mx-4 overflow-x-auto px-4 py-1 [scrollbar-width:none] md:mx-0 md:overflow-visible md:p-0">
        <span aria-hidden className="absolute top-6 bottom-6 left-[1.4375rem] hidden border-l-2 border-ink/15 md:block" />
        <div role="tablist" aria-orientation={wide ? "vertical" : "horizontal"} aria-label={c.requestLabel} onKeyDown={onKey} className="relative flex gap-2 md:flex-col md:gap-1">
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
                className="group flex min-h-12 shrink-0 items-center gap-4 text-left"
              >
                <span
                  aria-hidden
                  className={`flex size-12 shrink-0 items-center justify-center rounded-full font-mono text-sm transition-colors ${on ? "bg-ink text-paper-white" : `${TONE_BG[LAYER_TONE[st.layer]]} text-ink`}`}
                >
                  {k + 1}
                </span>
                <span className={`sr-only text-[0.9375rem] md:not-sr-only ${on ? "font-semibold text-foreground" : "text-muted group-hover:text-foreground"}`}>{st.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="md:sticky md:top-24 md:self-start">
        <div id={panel} role="tabpanel" aria-live="polite" className={`soft-raised rounded-app p-7 text-ink sm:p-9 ${TONE_BG[LAYER_TONE[s.layer]]}`}>
          <p className="font-mono text-xs">
            {i + 1} / {stages.length} · {layer.name}
          </p>
          <p className="mt-4 font-punch text-[clamp(1.75rem,3.4vw,2.5rem)] font-extrabold leading-tight tracking-[-0.035em]">{s.name}</p>
          <p className="mt-4 max-w-[52ch] text-[1rem] leading-relaxed">{s.what}</p>
          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-1 border-t border-ink/15 pt-4">
            {s.chapters.map((n) => {
              const ch = aiStack.chapters[n - 1];
              return (
                <li key={n}>
                  <a href={`/ai-stack?chapter=${ch.slug}`} className="inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4">
                    {c.guide.chapterCap} {n}, {ch.title}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="mt-4 flex gap-2">
          <button type="button" onClick={() => go(i - 1)} disabled={i === 0} className={`${step} bg-inset text-foreground`}>
            {c.requestPrev}
          </button>
          <button type="button" onClick={() => go(i + 1)} disabled={i === stages.length - 1} className={`${step} bg-foreground text-background`}>
            {c.requestNext}
          </button>
        </div>
      </div>
    </div>
  );
}
