"use client";

import { useId } from "react";
import { aiStack } from "@/lib/ai-stack";
import { CHECK_KEY, DONE_KEY, useTicks } from "@/components/ai-stack/store";

const c = aiStack.copy;

/** The drawn box every tick on the page uses: ink square, coral check. */
function Box({ on, compact = false }: { on: boolean; compact?: boolean }) {
  return (
    <span
      aria-hidden
      className={`mt-0.5 flex shrink-0 ${compact ? "size-6 group-data-[spread]/book:size-5" : "size-6"} items-center justify-center border-2 border-ink bg-paper-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink`}
    >
      {on ? (
        <svg viewBox="0 0 20 20" className="size-full">
          <path d="M3 11 L8 15 L17 4" fill="none" stroke="var(--coral-mark)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : null}
    </span>
  );
}

function Tick({ label, on, onChange, compact = false }: { label: string; on: boolean; onChange: () => void; compact?: boolean }) {
  const id = useId();
  return (
    <label htmlFor={id} className={`flex cursor-pointer items-start gap-3 ${compact ? "min-h-11 py-1 group-data-[spread]/book:min-h-[1.625rem] group-data-[spread]/book:py-0" : "min-h-11 py-1.5"}`}>
      <input id={id} type="checkbox" checked={on} onChange={onChange} className="peer sr-only" />
      <Box on={on} compact={compact} />
      <span className={`font-typed leading-relaxed ${compact ? "text-[0.8125rem]" : "text-[0.9375rem]"} ${on ? "line-through decoration-coral-mark decoration-2" : ""}`}>{label}</span>
    </label>
  );
}

/** The checklist items one chapter answers, at the end of that chapter. */
export function CheckYourself({ items }: { items: string[] }) {
  const { ticked, toggle } = useTicks(CHECK_KEY);
  return (
    <ul className="mt-4">
      {items.map((t) => (
        <li key={t}>
          <Tick label={t} on={ticked.has(t)} onChange={() => toggle(t)} />
        </li>
      ))}
    </ul>
  );
}

/** Marks the chapter done; the same tick as its card on the overview. */
export function DoneToggle({ n }: { n: number }) {
  const { ticked, toggle } = useTicks(DONE_KEY);
  return <Tick label={c.reader.done} on={ticked.has(String(n))} onChange={() => toggle(String(n))} />;
}

/** All 28, grouped, with a count. The overview's version of CheckYourself. */
export function Checklist() {
  const { ticked, toggle, clear } = useTicks(CHECK_KEY);
  const all = aiStack.checklist.flatMap((g) => g.items.map((i) => i.text));
  const n = all.filter((t) => ticked.has(t)).length;
  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <p className="font-typed text-sm" aria-live="polite">
          {n} / {all.length} {c.checkCount}
        </p>
        <div aria-hidden className="h-4 w-48 border-2 border-ink bg-paper-white">
          <div className="h-full bg-marker transition-[width] duration-500" style={{ width: `${(n / all.length) * 100}%` }} />
        </div>
        {n ? (
          <button type="button" onClick={clear} className="inline-flex min-h-11 items-center font-typed text-xs underline underline-offset-4">
            {c.reset}
          </button>
        ) : null}
      </div>
      <div className="mt-8 columns-1 gap-8 md:columns-2">
        {aiStack.checklist.map((g, i) => (
          <section key={g.title} className={`desk-object mb-8 break-inside-avoid p-6 text-ink ${["bg-paper-white", "bg-mist", "bg-sage", "bg-lavender", "bg-pear"][i]}`}>
            <h3 className="font-aside text-2xl font-light">{g.title}</h3>
            <ul className="mt-3">
              {g.items.map((it) => (
                <li key={it.text} className="flex items-start justify-between gap-3">
                  <Tick label={it.text} on={ticked.has(it.text)} onChange={() => toggle(it.text)} />
                  <a
                    href={`/ai-stack?chapter=${aiStack.chapters[it.chapters[0] - 1].slug}#book`}
                    className="mt-1.5 inline-flex min-h-11 shrink-0 items-start font-typed text-xs text-muted underline-offset-4 hover:underline"
                  >
                    ch {it.chapters.join(", ")}
                    <span className="sr-only">: {aiStack.chapters[it.chapters[0] - 1].title}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
