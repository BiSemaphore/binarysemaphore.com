"use client";

import { useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { aiStack, totalHours, type Chapter, type LayerId } from "@/lib/ai-stack";
import { TONE_BG, type Tone } from "@/components/desk/tones";

const c = aiStack.copy;
const STORE = "ai-stack:done";

// Progress is a per-viewer convenience kept in browser storage, read through
// useSyncExternalStore so the server render (nothing done) and the client
// agree. When storage is blocked (a private window) it lives in memory.
const listeners = new Set<() => void>();
let memory = "[]";
function readDone() {
  try {
    return window.localStorage.getItem(STORE) ?? "[]";
  } catch {
    return memory;
  }
}
function writeDone(ns: number[]) {
  memory = JSON.stringify(ns);
  try {
    if (ns.length) window.localStorage.setItem(STORE, memory);
    else window.localStorage.removeItem(STORE);
  } catch {}
  listeners.forEach((l) => l());
}
function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

// Each layer is cut from its own paper, the same everywhere on the page.
const LAYER_TONE: Record<LayerId, Tone> = {
  application: "mist",
  agents: "lavender",
  intelligence: "sage",
  model: "pear",
  foundations: "paper",
  engineering: "sticky",
};

function Heading({ id, label, title }: { id: string; label: string; title: [string, string] | string[] }) {
  return (
    <div>
      <p className="font-label text-[0.8125rem] font-bold uppercase tracking-[0.14em]">{label}</p>
      <h2 id={id} className="mt-2 font-aside text-[clamp(2rem,4.8vw,3.5rem)] font-light leading-[1.05] tracking-[-0.03em] text-balance">
        {title[0]} <em className="italic">{title[1]}</em>
      </h2>
    </div>
  );
}

/**
 * The interactive half of /ai-stack: the stack you can filter by, the twelve
 * weeks you can step through, the chapters (dimmed when they are outside the
 * layer or week you picked) with a progress tracker kept in this browser,
 * and the question deck. Everything works with a keyboard, and the filters
 * dim rather than hide, so the whole track stays in view.
 */
export function Roadmap() {
  const [layer, setLayer] = useState<LayerId | null>(null);
  const [week, setWeek] = useState(1);
  const raw = useSyncExternalStore(subscribe, readDone, () => "[]");
  const done = useMemo(() => new Set(JSON.parse(raw) as number[]), [raw]);
  const toggle = (n: number) => writeDone(done.has(n) ? [...done].filter((x) => x !== n) : [...done, n]);
  const reset = () => writeDone([]);

  const weekData = aiStack.weeks[week - 1];
  const doneHours = aiStack.chapters.filter((ch) => done.has(ch.n)).reduce((s, ch) => s + ch.hours, 0);

  return (
    <>
      <StackSection layer={layer} setLayer={setLayer} />
      <WeeksSection week={week} setWeek={setWeek} weekData={weekData} />
      <section aria-labelledby="chapters-title" className="px-4 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap items-end justify-between gap-8">
            <Heading id="chapters-title" label={c.chaptersLabel} title={c.chaptersTitle} />
            <Progress done={done.size} hours={doneHours} reset={reset} />
          </div>
          <div className="mt-12 grid gap-12 lg:grid-cols-3 lg:gap-8">
            {aiStack.books.map((book) => (
              <div key={book.n}>
                <div className="border-b-2 border-ink pb-3">
                  <p className="font-label text-xs font-bold uppercase tracking-[0.16em]">
                    book {book.n} · {book.month}
                  </p>
                  <h3 className="mt-1 font-aside text-2xl font-light">{book.title}</h3>
                </div>
                <ol className="mt-5 space-y-4">
                  {aiStack.chapters
                    .filter((ch) => ch.book === book.n)
                    .map((ch) => (
                      <ChapterCard
                        key={ch.n}
                        chapter={ch}
                        dim={layer !== null && ch.layer !== layer}
                        inWeek={weekData.chapters.includes(ch.n)}
                        done={done.has(ch.n)}
                        onToggle={() => toggle(ch.n)}
                      />
                    ))}
                </ol>
                <p className="mt-5 font-typed text-sm">
                  <span className="font-label text-[0.6875rem] font-bold uppercase tracking-[0.14em]">{c.deliverable}: </span>
                  {book.deliverable}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <AskDeck />
    </>
  );
}

function StackSection({ layer, setLayer }: { layer: LayerId | null; setLayer: (l: LayerId | null) => void }) {
  const stack = aiStack.layers.filter((l) => l.id !== "engineering");
  const eng = aiStack.layers.find((l) => l.id === "engineering")!;
  const count = (id: LayerId) => aiStack.chapters.filter((ch) => ch.layer === id).length;
  const strip = (id: LayerId, i: number) => {
    const on = layer === id;
    return `group relative flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-ink transition-[translate,rotate,box-shadow] duration-300 ${TONE_BG[LAYER_TONE[id]]} ${
      on ? "z-[1] -translate-y-1 rotate-0 ring-2 ring-ink" : `${i % 2 ? "sm:rotate-[0.6deg]" : "sm:-rotate-[0.5deg]"} hover:-translate-y-0.5`
    } ${layer && !on ? "opacity-55" : ""}`;
  };
  return (
    <section aria-labelledby="stack-title" className="px-4 py-16 sm:px-8 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <Heading id="stack-title" label={c.stackLabel} title={c.stackTitle} />
        <p className="mt-4 font-hand text-2xl text-muted">{c.stackHint}</p>
        <div className="mt-10 grid gap-4 md:grid-cols-[minmax(0,1fr)_14rem]">
          <ul className="space-y-2">
            {stack.map((l, i) => (
              <li key={l.id} className="desk-slide">
                <button type="button" aria-pressed={layer === l.id} onClick={() => setLayer(layer === l.id ? null : l.id)} className={`desk-object ${strip(l.id, i)}`}>
                  <span>
                    <span className="block font-aside text-[clamp(1.375rem,2.4vw,1.75rem)] font-light leading-tight">{l.name}</span>
                    <span className="mt-0.5 block font-typed text-sm">{l.line}</span>
                  </span>
                  <span className="shrink-0 font-label text-xs font-bold uppercase tracking-[0.14em]">
                    {count(l.id)} ch
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            aria-pressed={layer === eng.id}
            onClick={() => setLayer(layer === eng.id ? null : eng.id)}
            className={`desk-object desk-slide flex-col !items-start md:h-full md:justify-start ${strip(eng.id, 1)}`}
          >
            <span className="block font-aside text-[1.5rem] font-light leading-tight">{eng.name}</span>
            <span className="mt-1 block font-typed text-sm">{eng.line}</span>
            <span className="mt-3 block font-label text-xs font-bold uppercase tracking-[0.14em]">{count(eng.id)} ch</span>
          </button>
        </div>
        {layer ? (
          <button type="button" onClick={() => setLayer(null)} className="mt-6 inline-flex min-h-11 items-center font-typed text-sm underline underline-offset-4">
            {c.stackAll}
          </button>
        ) : null}
      </div>
    </section>
  );
}

function WeeksSection({ week, setWeek, weekData }: { week: number; setWeek: (n: number) => void; weekData: (typeof aiStack.weeks)[number] }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const panelId = useId();
  const onKey = (e: React.KeyboardEvent) => {
    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    const to = e.key === "Home" ? 1 : e.key === "End" ? 12 : week + step;
    if ((step || e.key === "Home" || e.key === "End") && to >= 1 && to <= 12) {
      e.preventDefault();
      setWeek(to);
      refs.current[to - 1]?.focus();
    }
  };
  const chapters = weekData.chapters.map((n) => aiStack.chapters[n - 1]);
  return (
    <section aria-labelledby="weeks-title" className="px-4 py-16 sm:px-8 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <Heading id="weeks-title" label={c.weeksLabel} title={c.weeksTitle} />
        <p className="mt-4 font-hand text-2xl text-muted">{c.weeksHint}</p>

        <div className="relative mt-10 overflow-x-auto pb-2">
          <span aria-hidden className="absolute top-[1.375rem] right-6 left-6 border-t-[3px] border-dotted border-coral-mark" />
          <div role="tablist" aria-label={c.weeksLabel} onKeyDown={onKey} className="relative flex min-w-[40rem] justify-between">
            {aiStack.weeks.map((w) => {
              const on = w.n === week;
              return (
                <button
                  key={w.n}
                  ref={(el) => {
                    refs.current[w.n - 1] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  aria-controls={panelId}
                  tabIndex={on ? 0 : -1}
                  onClick={() => setWeek(w.n)}
                  className="flex min-w-11 flex-col items-center gap-2"
                >
                  <span
                    aria-hidden
                    className={`flex size-11 items-center justify-center rounded-full border-2 border-ink font-typed text-sm transition-colors ${
                      on ? "bg-ink text-paper-white" : w.deliverable ? "bg-marker text-ink" : "bg-paper-white text-ink hover:bg-sticky"
                    }`}
                  >
                    {w.n}
                  </span>
                  <span className="sr-only">
                    {c.week} {w.n}
                  </span>
                  <span aria-hidden className={`font-label text-[0.625rem] font-bold uppercase tracking-[0.14em] ${w.n % 4 === 1 ? "" : "invisible"}`}>
                    m{Math.ceil(w.n / 4)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div id={panelId} role="tabpanel" aria-label={`${c.week} ${week}`} aria-live="polite" className="mt-8 grid gap-8 md:grid-cols-[minmax(0,1fr)_18rem]">
          <div className="desk-object bg-paper-white p-7 text-ink sm:p-9">
            <p className="font-label text-xs font-bold uppercase tracking-[0.16em]">
              {c.week} {week} · {chapters.reduce((s, ch) => s + (ch.weeks.length > 1 ? ch.hours / ch.weeks.length : ch.hours), 0)}
              {c.hours}
            </p>
            <p className="mt-3 font-aside text-[clamp(1.5rem,3vw,2.25rem)] font-light leading-snug">{weekData.focus}</p>
            <ul className="mt-6 space-y-1.5">
              {chapters.map((ch) => (
                <li key={ch.n} className="font-typed text-sm">
                  <a href={`#ch-${ch.n}`} className="underline-offset-4 hover:underline">
                    ch {ch.n}. {ch.title}
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-6 border-t border-dashed border-ink/40 pt-4 font-typed text-sm">
              <span className="font-label text-[0.6875rem] font-bold uppercase tracking-[0.14em]">{c.maths}: </span>
              {aiStack.maths[week - 1]}
            </p>
          </div>
          {weekData.deliverable ? (
            <div className="self-start" style={{ filter: "drop-shadow(0 12px 10px rgb(40 30 10 / 0.28))" }}>
              <p className="desk-curl rotate-2 bg-marker px-6 pt-5 pb-10 text-ink">
                <span className="block font-label text-xs font-bold uppercase tracking-[0.14em]">{c.deliverable}:</span>
                <span className="mt-2 block font-typed text-base leading-relaxed">{weekData.deliverable}</span>
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function ChapterCard({ chapter, dim, inWeek, done, onToggle }: { chapter: Chapter; dim: boolean; inWeek: boolean; done: boolean; onToggle: () => void }) {
  const box = useId();
  return (
    <li id={`ch-${chapter.n}`} className={`scroll-mt-24 transition-opacity duration-300 ${dim ? "opacity-35" : ""}`}>
      <div className={`desk-object relative text-ink ${TONE_BG[LAYER_TONE[chapter.layer]]} ${inWeek && !dim ? "ring-2 ring-ink" : ""}`}>
        <details className="group/ch">
          <summary className="flex min-h-11 cursor-pointer list-none items-start gap-3 py-4 pr-14 pl-5 [&::-webkit-details-marker]:hidden">
            <span className="font-typed text-sm text-muted">{String(chapter.n).padStart(2, "0")}</span>
            <span className="min-w-0">
              <span className={`block font-aside text-xl font-light leading-snug ${done ? "line-through decoration-coral-mark decoration-2" : ""}`}>{chapter.title}</span>
              <span className="mt-1 block font-typed text-xs text-muted">
                {c.week} {chapter.weeks.join(" and ")} · {chapter.hours}
                {c.hours} · {chapter.depth}
              </span>
            </span>
          </summary>
          <div className="space-y-3 border-t border-dashed border-ink/40 px-5 pt-4 pb-5 font-typed text-sm leading-relaxed">
            <p>{chapter.what}</p>
            <p className="text-muted">{chapter.why}</p>
            <div>
              <p className="font-label text-[0.6875rem] font-bold uppercase tracking-[0.14em]">{c.inside}:</p>
              <ul className="mt-1 list-inside list-['-_']">
                {chapter.inside.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
            <p>
              <span className="font-label text-[0.6875rem] font-bold uppercase tracking-[0.14em]">{c.build}: </span>
              {chapter.build}
            </p>
            {chapter.maths.length ? (
              <p>
                <span className="font-label text-[0.6875rem] font-bold uppercase tracking-[0.14em]">{c.maths}: </span>
                {chapter.maths.map((m) => aiStack.maths[m - 1]).join("; ")}
              </p>
            ) : null}
          </div>
        </details>
        <label htmlFor={box} className="absolute top-2 right-2 flex size-11 cursor-pointer items-center justify-center">
          <input id={box} type="checkbox" checked={done} onChange={onToggle} className="peer sr-only" />
          <span aria-hidden className="flex size-6 items-center justify-center border-2 border-ink bg-paper-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink">
            {done ? (
              <svg viewBox="0 0 20 20" className="size-5">
                <path d="M3 11 L8 15 L17 4" fill="none" stroke="var(--coral-mark)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ) : null}
          </span>
          <span className="sr-only">
            {c.done}: {chapter.title}
          </span>
        </label>
      </div>
    </li>
  );
}

function Progress({ done, hours, reset }: { done: number; hours: number; reset: () => void }) {
  const pct = Math.round((hours / totalHours) * 100);
  return (
    <div className="w-full max-w-sm">
      <p className="font-label text-xs font-bold uppercase tracking-[0.16em]">{c.progressLabel}</p>
      <p className="mt-1 font-typed text-sm" aria-live="polite">
        {done} / {aiStack.chapters.length} chapters · {hours} / {totalHours}
        {c.hours}
      </p>
      <div role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={c.progressLabel} className="mt-2 h-4 border-2 border-ink bg-paper-white">
        <div className="h-full bg-marker transition-[width] duration-500" style={{ width: `${pct}%` }} />
      </div>
      <div className="mt-1 flex items-center justify-between">
        <p className="font-typed text-xs text-muted">{c.progressNote}</p>
        {done ? (
          <button type="button" onClick={reset} className="inline-flex min-h-11 items-center font-typed text-xs underline underline-offset-4">
            {c.reset}
          </button>
        ) : null}
      </div>
    </div>
  );
}

function AskDeck() {
  const [i, setI] = useState(0);
  const qs = aiStack.questions;
  const order = useMemo(() => qs.map((_, k) => (i + k) % qs.length), [i, qs]);
  return (
    <section aria-labelledby="ask-title" className="px-4 py-16 sm:px-8 sm:py-20">
      <div className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-2">
        <div>
          <Heading id="ask-title" label={c.askLabel} title={c.askTitle} />
          <button type="button" onClick={() => setI((i + 1) % qs.length)} className="mt-8 inline-flex min-h-11 items-center bg-marker px-5 font-label text-sm font-bold uppercase tracking-[0.14em] text-ink">
            {c.askNext}
          </button>
          <p className="mt-3 font-typed text-xs text-muted">
            {i + 1} / {qs.length}
          </p>
        </div>
        <div className="relative mx-auto h-64 w-[calc(100%-1.25rem)] max-w-md -translate-x-2.5 sm:w-full sm:translate-x-0">
          {order
            .slice(0, 3)
            .reverse()
            .map((k, depth) => {
              const top = depth === 2;
              return (
                <div
                  key={k}
                  aria-hidden={!top}
                  className={`desk-object absolute inset-0 flex items-center justify-center p-8 text-center text-ink transition-all duration-500 ${
                    top ? "bg-paper-white" : depth === 1 ? "translate-x-2 translate-y-2 rotate-2 bg-sticky" : "translate-x-4 translate-y-4 rotate-[4deg] bg-mist"
                  }`}
                >
                  {top ? (
                    <p aria-live="polite" className="font-aside text-[clamp(1.5rem,3vw,2rem)] font-light italic leading-snug">
                      {qs[k]}
                    </p>
                  ) : null}
                </div>
              );
            })}
        </div>
      </div>
    </section>
  );
}
