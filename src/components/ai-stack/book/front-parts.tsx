"use client";

import Link from "next/link";
import { useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { aiStack, type LayerId } from "@/lib/ai-stack";
import { TONE_BG } from "@/components/desk/tones";
import { LAYER_TONE } from "@/components/ai-stack/layer-tone";
import { DONE_KEY, useTicks } from "@/components/ai-stack/store";

const c = aiStack.copy;
const b = c.book;

/** A spread's two pages: the left column is the left page, the right column
 *  the right page (on a phone, this page and the next). */
export const SPREAD = "grid h-full grid-cols-2 gap-x-[var(--gutter)]";

export function Label({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <p className={`font-label text-xs font-bold uppercase tracking-[0.16em] ${className}`}>{children}</p>;
}

export function SpreadTitle({ label, title }: { label: string; title: string[] }) {
  return (
    <div>
      <Label>{label}</Label>
      <h2 className="mt-2 font-aside text-[clamp(1.875rem,4.4vh,2.75rem)] font-light leading-[1.05] tracking-[-0.03em] text-balance">
        {title[0]} <em className="italic">{title[1]}</em>
      </h2>
    </div>
  );
}

const chapterHref = (n: number) => `/ai-stack?chapter=${aiStack.chapters[n - 1].slug}`;

// ---------------------------------------------------------------- continue

type Place = { section: string; page: number; label: string };
const noop = () => () => {};
function readPlace() {
  try {
    return window.localStorage.getItem("ai-stack:place") ?? "";
  } catch {
    return "";
  }
}

/** "Continue where you left off", when this browser has been here before. */
export function ContinueReading() {
  const raw = useSyncExternalStore(noop, readPlace, () => "");
  const place = useMemo<Place | null>(() => {
    try {
      const p = JSON.parse(raw);
      return p && typeof p.page === "number" && p.section !== "front" ? p : null;
    } catch {
      return null;
    }
  }, [raw]);
  const first = `/ai-stack?chapter=${aiStack.chapters[0].slug}`;
  return (
    <div className="flex flex-wrap gap-3">
      {place ? (
        <Link href={`/ai-stack?chapter=${place.section}&page=${place.page + 1}`} className="inline-flex min-h-11 flex-col justify-center bg-marker px-5 py-2 text-ink">
          <span className="font-label text-xs font-bold uppercase tracking-[0.14em]">{b.continue}</span>
          <span className="font-typed text-xs">
            {place.label}, {b.page} {place.page + 1}
          </span>
        </Link>
      ) : null}
      <Link href={first} className={`inline-flex min-h-11 items-center px-5 font-label text-xs font-bold uppercase tracking-[0.14em] text-ink ${place ? "border-2 border-ink" : "bg-marker"}`}>
        {b.begin} &rarr;
      </Link>
    </div>
  );
}

// ---------------------------------------------------------------- contents

/** A coral tick beside a chapter you marked done. */
export function DoneMark({ n }: { n: number }) {
  const { ticked } = useTicks(DONE_KEY);
  if (!ticked.has(String(n))) return null;
  return (
    <svg viewBox="0 0 20 20" className="size-4 shrink-0" role="img" aria-label={c.done}>
      <path d="M3 11 L8 15 L17 4" fill="none" stroke="var(--coral-mark)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Your progress, for the contents page: chapters done, things you can
 *  explain, hours behind you. */
export function ProgressNote() {
  const done = useTicks(DONE_KEY).ticked;
  const can = useTicks("ai-stack:can-explain").ticked;
  const chapters = aiStack.chapters.filter((ch) => done.has(String(ch.n)));
  const hours = chapters.reduce((s, ch) => s + ch.hours, 0);
  const total = aiStack.chapters.reduce((s, ch) => s + ch.hours, 0);
  const items = aiStack.checklist.flatMap((g) => g.items).filter((i) => can.has(i.text)).length;
  return (
    <div className="desk-object bg-paper px-5 py-4 text-ink">
      <Label>{c.progressLabel}</Label>
      <ul className="mt-2 space-y-1 font-typed text-sm">
        <li>
          {chapters.length} / {aiStack.chapters.length} chapters done
        </li>
        <li>
          {hours} / {total}
          {c.hours} of study
        </li>
        <li>
          {items} / 28 {c.checkCount}
        </li>
      </ul>
      <p className="mt-2 font-typed text-xs text-muted">{c.progressNote}</p>
    </div>
  );
}

// ---------------------------------------------------------------- the stack

/**
 * The stack as layers of paper. Pick one and the other page lists the
 * chapters that build it; the engineering strip runs beside the stack because
 * it cuts across every layer.
 */
export function StackSpread() {
  const [layer, setLayer] = useState<LayerId>("intelligence");
  const stack = aiStack.layers.filter((l) => l.id !== "engineering");
  const eng = aiStack.layers.find((l) => l.id === "engineering")!;
  const picked = aiStack.layers.find((l) => l.id === layer)!;
  const chapters = aiStack.chapters.filter((ch) => ch.layer === layer);
  const strip = (id: LayerId, i: number) =>
    `flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-ink transition-[translate,rotate] duration-300 ${TONE_BG[LAYER_TONE[id]]} ${
      layer === id ? "z-[1] -translate-y-0.5 outline-2 outline-ink outline" : i % 2 ? "rotate-[0.5deg] hover:-translate-y-0.5" : "-rotate-[0.4deg] hover:-translate-y-0.5"
    }`;
  return (
    <div className={SPREAD}>
      <div className="flex min-h-0 flex-col">
        <SpreadTitle label={c.stackLabel} title={c.stackTitle} />
        <p className="mt-2 font-hand text-xl text-muted">{c.stackHint}</p>
        <div className="mt-5 grid grid-cols-[minmax(0,1fr)_7.5rem] gap-3">
          <ul className="space-y-2">
            {stack.map((l, i) => (
              <li key={l.id}>
                <button type="button" aria-pressed={layer === l.id} onClick={() => setLayer(l.id)} className={`desk-object ${strip(l.id, i)}`}>
                  <span className="font-aside text-lg font-light leading-tight">{l.name}</span>
                </button>
              </li>
            ))}
          </ul>
          <button type="button" aria-pressed={layer === eng.id} onClick={() => setLayer(eng.id)} className={`desk-object !items-start ${strip(eng.id, 1)} h-full`}>
            <span className="font-aside text-lg font-light leading-tight">{eng.name}</span>
          </button>
        </div>
      </div>
      <div className="flex min-h-0 flex-col" aria-live="polite">
        <Label>{picked.name}</Label>
        <p className="mt-2 font-typed text-sm leading-relaxed">{picked.line}</p>
        <ol className="mt-5 space-y-3">
          {chapters.map((ch) => (
            <li key={ch.n}>
              <Link href={chapterHref(ch.n)} className={`desk-object group block px-4 py-3 text-ink ${TONE_BG[LAYER_TONE[ch.layer]]}`}>
                <span className="font-typed text-xs text-muted">
                  ch {ch.n} · {c.week} {ch.weeks.join(", ")} · {ch.hours}
                  {c.hours}
                </span>
                <span className="mt-0.5 block font-aside text-xl font-light leading-snug">
                  <span className="desk-hl-hover">{ch.title}</span>
                </span>
                <span className="mt-1 block font-typed text-xs leading-relaxed">{ch.what}</span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- one request

/** One request, from question to answer, as stops on a dashed path. */
export function RequestSpread() {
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
    const map: Record<string, number> = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: stages.length - 1 };
    if (e.key in map) {
      e.preventDefault();
      go(map[e.key], true);
    }
  };
  const s = stages[i];
  const layer = aiStack.layers.find((l) => l.id === s.layer)!;
  return (
    <div className={SPREAD}>
      <div className="flex min-h-0 flex-col">
        <SpreadTitle label={c.requestLabel} title={c.requestTitle} />
        <p className="mt-2 font-hand text-xl text-muted">{c.requestHint}</p>
        <div className="relative mt-4">
          <span aria-hidden className="absolute top-4 bottom-4 left-[1.0625rem] border-l-[3px] border-dashed border-coral-mark" />
          <div role="tablist" aria-orientation="vertical" aria-label={c.requestLabel} onKeyDown={onKey} className="relative flex flex-col">
            {stages.map((st, k) => (
              <button
                key={st.name}
                ref={(el) => {
                  refs.current[k] = el;
                }}
                type="button"
                role="tab"
                aria-selected={k === i}
                aria-controls={panel}
                tabIndex={k === i ? 0 : -1}
                onClick={() => go(k)}
                className="group flex min-h-10 items-center gap-3 text-left"
              >
                <span aria-hidden className={`flex size-9 shrink-0 items-center justify-center rounded-full border-2 border-ink font-typed text-xs transition-colors ${k === i ? "bg-ink text-paper-white" : `${TONE_BG[LAYER_TONE[st.layer]]} group-hover:bg-marker`}`}>
                  {k + 1}
                </span>
                <span className={`font-typed text-sm ${k === i ? "desk-hl" : ""}`}>{st.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="flex min-h-0 flex-col justify-center">
        <div id={panel} role="tabpanel" aria-live="polite" className={`desk-object p-6 text-ink ${TONE_BG[LAYER_TONE[s.layer]]}`}>
          <Label>
            {i + 1} / {stages.length} · {layer.name}
          </Label>
          <p className="mt-3 font-aside text-[2rem] font-light leading-tight">{s.name}</p>
          <p className="mt-3 font-typed text-[0.9375rem] leading-relaxed">{s.what}</p>
          <ul className="mt-5 border-t border-dashed border-ink/40 pt-3">
            {s.chapters.map((n) => (
              <li key={n}>
                <Link href={chapterHref(n)} className="inline-flex min-h-10 items-center font-typed text-sm underline underline-offset-4">
                  ch {n}. {aiStack.chapters[n - 1].title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-4 flex gap-3">
          <button type="button" onClick={() => go(i - 1)} disabled={i === 0} className="inline-flex min-h-11 items-center border-2 border-ink px-4 font-label text-xs font-bold uppercase tracking-[0.14em] disabled:cursor-not-allowed disabled:border-dashed disabled:text-muted">
            {c.requestPrev}
          </button>
          <button type="button" onClick={() => go(i + 1)} disabled={i === stages.length - 1} className="inline-flex min-h-11 items-center bg-marker px-4 font-label text-xs font-bold uppercase tracking-[0.14em] disabled:cursor-not-allowed disabled:bg-transparent disabled:text-muted">
            {c.requestNext}
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- twelve weeks

/** The twelve weeks on a dotted line; the facing page is the picked week. */
export function WeeksSpread() {
  const [week, setWeek] = useState(1);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const panel = useId();
  const w = aiStack.weeks[week - 1];
  const chapters = w.chapters.map((n) => aiStack.chapters[n - 1]);
  const hours = chapters.reduce((s, ch) => s + ch.hours / ch.weeks.length, 0);
  const onKey = (e: React.KeyboardEvent) => {
    const map: Record<string, number> = { ArrowDown: week + 1, ArrowUp: week - 1, Home: 1, End: 12 };
    const to = map[e.key];
    if (to !== undefined && to >= 1 && to <= 12) {
      e.preventDefault();
      setWeek(to);
      refs.current[to - 1]?.focus();
    }
  };
  return (
    <div className={SPREAD}>
      <div className="flex min-h-0 flex-col">
        <SpreadTitle label={c.weeksLabel} title={c.weeksTitle} />
        <p className="mt-2 font-hand text-xl text-muted">{c.weeksHint}</p>
        <div role="tablist" aria-orientation="vertical" aria-label={c.weeksLabel} onKeyDown={onKey} className="mt-4 grid grid-cols-3 gap-x-3 gap-y-2">
          {aiStack.books.map((book) => (
            <div key={book.n} className="flex flex-col gap-2">
              <Label className="text-[0.625rem]">{book.month}</Label>
              {aiStack.weeks
                .filter((x) => Math.ceil(x.n / 4) === book.n)
                .map((x) => (
                  <button
                    key={x.n}
                    ref={(el) => {
                      refs.current[x.n - 1] = el;
                    }}
                    type="button"
                    role="tab"
                    aria-selected={x.n === week}
                    aria-controls={panel}
                    tabIndex={x.n === week ? 0 : -1}
                    onClick={() => setWeek(x.n)}
                    className={`desk-object flex min-h-11 items-center gap-2 px-3 text-left text-ink transition-colors ${x.n === week ? "bg-ink !text-paper-white" : x.deliverable ? "bg-marker hover:bg-sticky" : "bg-paper hover:bg-sticky"}`}
                  >
                    <span className="font-typed text-sm">
                      {c.week} {x.n}
                    </span>
                  </button>
                ))}
            </div>
          ))}
        </div>
      </div>
      <div id={panel} role="tabpanel" aria-live="polite" className="flex min-h-0 flex-col">
        <Label>
          {c.week} {week} · {hours}
          {c.hours}
        </Label>
        <p className="mt-2 font-aside text-[clamp(1.5rem,3.4vh,2rem)] font-light leading-snug">{w.focus}</p>
        <ul className="mt-4 space-y-1">
          {chapters.map((ch) => (
            <li key={ch.n}>
              <Link href={chapterHref(ch.n)} className="inline-flex min-h-10 items-center font-typed text-sm underline-offset-4 hover:underline">
                ch {ch.n}. {ch.title}
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-4 border-t border-dashed border-ink/40 pt-3 font-typed text-sm">
          <span className="font-label text-[0.6875rem] font-bold uppercase tracking-[0.14em]">{c.maths}: </span>
          {aiStack.maths[week - 1].title}
        </p>
        {w.deliverable ? (
          <div className="mt-6" style={{ filter: "drop-shadow(0 10px 8px rgb(40 30 10 / 0.25))" }}>
            <p className="desk-curl rotate-1 bg-marker px-5 pt-4 pb-8 text-ink">
              <span className="block font-label text-xs font-bold uppercase tracking-[0.14em]">{c.deliverable}:</span>
              <span className="mt-1 block font-typed text-sm leading-relaxed">{w.deliverable}</span>
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- maths

/**
 * The maths track: twelve weeks to pick from on one page, the picked week's
 * formula and practice on the other. The formulas are typeset on the server
 * and passed in, so this page ships no maths script.
 */
export function MathsSpread({ formulas }: { formulas: React.ReactNode[] }) {
  const [n, setN] = useState(1);
  const m = aiStack.maths[n - 1];
  const used = aiStack.chapters.filter((ch) => (ch.maths as number[]).includes(n));
  return (
    <div className={SPREAD}>
      <div className="flex min-h-0 flex-col">
        <SpreadTitle label={c.mathsLabel} title={c.mathsTitle} />
        <p className="mt-2 font-typed text-xs leading-relaxed text-muted">{c.mathsHint}</p>
        <ol className="mt-4 grid grid-cols-2 gap-2">
          {aiStack.maths.map((x) => (
            <li key={x.n}>
              <button
                type="button"
                aria-pressed={x.n === n}
                onClick={() => setN(x.n)}
                className={`flex min-h-11 w-full items-baseline gap-2 px-3 py-1.5 text-left font-typed text-xs leading-snug transition-colors ${x.n === n ? "bg-ink text-paper-white" : "bg-paper text-ink hover:bg-sticky"}`}
              >
                <span className="shrink-0 tabular-nums">{String(x.n).padStart(2, "0")}</span>
                <span>{x.title}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
      <div className="flex min-h-0 flex-col justify-center" aria-live="polite">
        <Label>
          {c.week} {n}
        </Label>
        <p className="mt-1 font-aside text-[1.75rem] font-light leading-snug">{m.title}</p>
        <div className="desk-object mt-4 max-w-full overflow-x-auto bg-paper-white px-4 py-5 text-[1.15rem]">{formulas[n - 1]}</div>
        <p className="mt-4 font-typed text-sm leading-relaxed">{m.why}</p>
        <p className="mt-3 font-typed text-sm leading-relaxed">
          <span className="font-label text-[0.6875rem] font-bold uppercase tracking-[0.14em]">{c.mathsPractice}: </span>
          {m.practice}
        </p>
        <p className="mt-2 font-typed text-sm leading-relaxed">
          <span className="font-label text-[0.6875rem] font-bold uppercase tracking-[0.14em]">{c.mathsResource}: </span>
          {m.resource}
        </p>
        {used.length ? (
          <p className="mt-2 font-typed text-sm">
            <span className="font-label text-[0.6875rem] font-bold uppercase tracking-[0.14em]">{c.mathsUsedIn}: </span>
            {used.map((ch, k) => (
              <span key={ch.n}>
                {k ? ", " : ""}
                <Link href={chapterHref(ch.n)} className="underline underline-offset-4">
                  ch {ch.n}
                </Link>
              </span>
            ))}
          </p>
        ) : null}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- questions

/** The eight questions as a deck of cards: draw the next one. */
export function AskDeck() {
  const [i, setI] = useState(0);
  const qs = aiStack.questions;
  const order = qs.map((_, k) => (i + k) % qs.length);
  return (
    <div className="flex h-full flex-col">
      <SpreadTitle label={c.askLabel} title={c.askTitle} />
      <div className="relative mx-auto mt-8 h-56 w-[calc(100%-1.5rem)] max-w-md">
        {order
          .slice(0, 3)
          .reverse()
          .map((k, depth) => {
            const top = depth === 2;
            return (
              <div
                key={k}
                aria-hidden={!top}
                className={`desk-object absolute inset-0 flex items-center justify-center p-6 text-center text-ink transition-all duration-500 ${
                  top ? "bg-paper-white" : depth === 1 ? "translate-x-2 translate-y-2 rotate-2 bg-sticky" : "translate-x-4 translate-y-4 rotate-[4deg] bg-mist"
                }`}
              >
                {top ? (
                  <p aria-live="polite" className="font-aside text-[1.625rem] font-light italic leading-snug">
                    {qs[k]}
                  </p>
                ) : null}
              </div>
            );
          })}
      </div>
      <div className="mt-10 flex items-center gap-4">
        <button type="button" onClick={() => setI((i + 1) % qs.length)} className="inline-flex min-h-11 items-center bg-marker px-5 font-label text-xs font-bold uppercase tracking-[0.14em] text-ink">
          {c.askNext}
        </button>
        <p className="font-typed text-xs text-muted">
          {i + 1} / {qs.length}
        </p>
      </div>
    </div>
  );
}
