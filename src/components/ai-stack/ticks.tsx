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

/** All 28 on one spread of the book: two groups on the left page under the
 *  title and the count, three on the right. */
export function ChecklistSpread() {
  const { ticked, toggle, clear } = useTicks(CHECK_KEY);
  const all = aiStack.checklist.flatMap((g) => g.items.map((i) => i.text));
  const n = all.filter((t) => ticked.has(t)).length;
  const group = (g: (typeof aiStack.checklist)[number]) => (
    <section key={g.title} className="mt-4 first:mt-0">
      <h3 className="border-b border-ink/20 pb-1 font-aside text-lg font-light">{g.title}</h3>
      <ul className="mt-1">
        {g.items.map((it) => (
          <li key={it.text}>
            <Tick compact label={it.text} on={ticked.has(it.text)} onChange={() => toggle(it.text)} />
          </li>
        ))}
      </ul>
    </section>
  );
  return (
    <div className="grid h-full grid-cols-2 gap-x-[var(--gutter)]">
      <div>
        <p className="font-label text-xs font-bold uppercase tracking-[0.16em]">{c.checkLabel}</p>
        <h2 className="mt-2 font-aside text-[clamp(1.875rem,4.4vh,2.75rem)] font-light leading-[1.05] tracking-[-0.03em]">
          {c.checkTitle[0]} <em className="italic">{c.checkTitle[1]}</em>
        </h2>
        <p className="mt-1 font-hand text-lg text-muted">{c.checkHint}</p>
        <div className="mt-2 flex items-center gap-4">
          <p className="font-typed text-sm" aria-live="polite">
            {n} / {all.length} {c.checkCount}
          </p>
          <div aria-hidden className="h-3 w-32 border-2 border-ink bg-paper-white">
            <div className="h-full bg-marker transition-[width] duration-500" style={{ width: `${(n / all.length) * 100}%` }} />
          </div>
          {n ? (
            <button type="button" onClick={clear} className="inline-flex min-h-11 items-center font-typed text-xs underline underline-offset-4">
              {c.reset}
            </button>
          ) : null}
        </div>
        <div className="mt-4">{aiStack.checklist.slice(0, 2).map(group)}</div>
      </div>
      <div>{aiStack.checklist.slice(2).map(group)}</div>
    </div>
  );
}
