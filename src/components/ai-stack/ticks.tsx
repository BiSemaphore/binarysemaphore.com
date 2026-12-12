"use client";

import { useId } from "react";
import { aiStack } from "@/lib/ai-stack";
import { progress, useDone, useExplained } from "@/components/ai-stack/progress";

const c = aiStack.copy;

/** The box every tick on the page uses: a soft square that fills with ink. */
function Box({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden
      className={`mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md border-2 border-ink transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink motion-reduce:transition-none ${on ? "bg-ink" : "bg-paper-white"}`}
    >
      {on ? (
        <svg viewBox="0 0 20 20" className="size-4">
          <path d="M4 10.5 L8.5 15 L16 5" fill="none" stroke="var(--paper-white)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : null}
    </span>
  );
}

function Tick({ label, on, onChange }: { label: string; on: boolean; onChange: () => void }) {
  const id = useId();
  return (
    <label htmlFor={id} className="flex min-h-11 cursor-pointer items-start gap-3 py-1.5">
      <input id={id} type="checkbox" checked={on} onChange={onChange} className="peer sr-only" />
      <Box on={on} />
      <span className={`text-[0.9375rem] leading-relaxed ${on ? "line-through decoration-coral-mark decoration-2" : ""}`}>{label}</span>
    </label>
  );
}

/** The checklist items one chapter answers, at the end of that chapter. */
export function CheckYourself({ items }: { items: string[] }) {
  const ticked = useExplained();
  const toggle = progress.toggleExplain;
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
export function DoneToggle({ slug }: { slug: string }) {
  const done = useDone();
  return <Tick label={c.reader.done} on={done.has(slug)} onChange={() => progress.toggleDone(slug)} />;
}

/** All 28, grouped, with a count. The overview's version of CheckYourself. */
export function Checklist() {
  const ticked = useExplained();
  const { toggleExplain: toggle, clearExplain: clear } = progress;
  const all = aiStack.checklist.flatMap((g) => g.items.map((i) => i.text));
  const n = all.filter((t) => ticked.has(t)).length;
  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <p className="text-sm font-medium" aria-live="polite">
          {n} / {all.length} {c.checkCount}
        </p>
        <div aria-hidden className="h-2 w-48 overflow-hidden rounded-full bg-inset">
          <div className="h-full rounded-full bg-ink transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${(n / all.length) * 100}%` }} />
        </div>
        {n ? (
          <button type="button" onClick={clear} className="inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4">
            {c.reset}
          </button>
        ) : null}
      </div>
      <div className="mt-8 columns-1 gap-3 md:columns-2">
        {aiStack.checklist.map((g, i) => (
          <section key={g.title} className={`mb-3 break-inside-avoid rounded-app p-6 text-ink ${["bg-inset", "bg-mist", "bg-sage", "bg-lavender", "bg-pear"][i]}`}>
            <h3 className="font-punch text-xl font-extrabold tracking-[-0.03em]">{g.title}</h3>
            <ul className="mt-3">
              {g.items.map((it) => (
                <li key={it.text} className="flex items-start justify-between gap-3">
                  <Tick label={it.text} on={ticked.has(it.text)} onChange={() => toggle(it.text)} />
                  <a
                    href={`/ai-stack?chapter=${aiStack.chapters[it.chapters[0] - 1].slug}`}
                    className="mt-1.5 inline-flex min-h-11 shrink-0 items-start font-mono text-xs text-ink/80 underline-offset-4 hover:underline"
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
