"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { aiStack, type LayerId } from "@/lib/ai-stack";
import { TONE_BG } from "@/components/desk/tones";
import { LAYER_TONE } from "@/components/ai-stack/layer-tone";
import { CHECK_KEY, DONE_KEY, useTicks } from "@/components/ai-stack/store";
import { PLACE_KEY, type Place } from "@/components/ai-stack/guide/chapter-rail";
import type { Section } from "@/lib/chapter-sections";

const c = aiStack.copy;
const g = c.guide;
const ROMAN = ["I", "II", "III"];
const href = (slug: string, section?: string) => `/ai-stack?chapter=${slug}${section ? `#${section}` : ""}`;

const noop = () => () => {};
function readPlace() {
  try {
    return window.localStorage.getItem(PLACE_KEY) ?? "";
  } catch {
    return "";
  }
}
function usePlace(): Place | null {
  const raw = useSyncExternalStore(noop, readPlace, () => "");
  return useMemo(() => {
    try {
      const p = JSON.parse(raw);
      return p && typeof p.chapter === "string" ? p : null;
    } catch {
      return null;
    }
  }, [raw]);
}

// ------------------------------------------------------------- start here

/** The two big doors: start at the beginning, or continue where you were. */
export function StartButtons() {
  const place = usePlace();
  const first = aiStack.chapters[0];
  return (
    <div className="flex flex-wrap gap-3">
      {place ? (
        <Link href={href(place.chapter, place.section)} className="inline-flex min-h-14 flex-col justify-center bg-ink px-6 py-2 text-paper-white">
          <span className="font-label text-sm font-bold uppercase tracking-[0.14em]">{g.continue} &rarr;</span>
          <span className="font-typed text-xs">
            {g.chapter} {place.n}, {place.title}
            {place.sectionTitle ? `: ${place.sectionTitle}` : ""}
          </span>
        </Link>
      ) : null}
      <Link
        href={href(first.slug)}
        className={`inline-flex min-h-14 items-center px-6 font-label text-sm font-bold uppercase tracking-[0.14em] ${place ? "border-2 border-ink text-ink" : "bg-ink text-paper-white"}`}
      >
        {g.start} {place ? "" : "→"}
      </Link>
      <a href="#chapters" className="inline-flex min-h-14 items-center px-2 font-typed text-sm underline underline-offset-4">
        {g.allChapters}
      </a>
    </div>
  );
}

/** Where you are: how far through, what you can explain, saved here only. */
export function WhereYouAre() {
  const place = usePlace();
  const done = useTicks(DONE_KEY).ticked;
  const can = useTicks(CHECK_KEY).ticked;
  const total = aiStack.checklist.flatMap((x) => x.items).length;
  return (
    <div className="desk-object bg-sticky px-6 py-5 text-ink">
      <p className="font-label text-xs font-bold uppercase tracking-[0.16em]">{g.hereLabel}</p>
      {place ? (
        <p className="mt-2 font-aside text-xl font-light leading-snug">
          {g.chapter} {place.n}, {place.title}
          {place.sectionTitle ? <span className="block font-typed text-xs">{place.sectionTitle}</span> : null}
        </p>
      ) : (
        <p className="mt-2 font-typed text-sm leading-relaxed">{g.notStarted}</p>
      )}
      {/* The seventeen chapters as a row of dots: finished, here, ahead. */}
      <ol className="mt-4 flex flex-wrap gap-1.5" aria-label={`${done.size} of ${aiStack.chapters.length} ${g.chaptersRead}`}>
        {aiStack.chapters.map((ch) => {
          const isDone = done.has(String(ch.n));
          const here = place?.chapter === ch.slug;
          return <li key={ch.n} aria-hidden className={`size-3.5 rounded-full border-2 border-ink ${isDone ? "bg-ink" : here ? "bg-coral-mark" : "bg-paper-white"}`} />;
        })}
      </ol>
      <dl className="mt-4 grid grid-cols-2 gap-3 font-typed text-xs">
        <div>
          <dt>{g.chaptersRead}</dt>
          <dd className="font-aside text-2xl font-light">
            {done.size} / {aiStack.chapters.length}
          </dd>
        </div>
        <div>
          <dt>{g.canExplain}</dt>
          <dd className="font-aside text-2xl font-light">
            {aiStack.checklist.flatMap((x) => x.items).filter((i) => can.has(i.text)).length} / {total}
          </dd>
        </div>
      </dl>
      <p className="mt-3 font-typed text-[0.6875rem]">{g.savedNote}</p>
    </div>
  );
}

// ------------------------------------------------------------- the map

/**
 * The chapters in order, part by part, as stops on a line: finished ones
 * ticked, the one you are reading marked, the ones not written yet dashed.
 * Each part ends with what you can build by then.
 */
// Which sections of each chapter this browser has read, kept by the chapter
// rail under ai-stack:read:<slug>. Read as one snapshot so the contents and
// the rail agree.
function readAll() {
  try {
    return JSON.stringify(aiStack.chapters.map((ch) => window.localStorage.getItem(`ai-stack:read:${ch.slug}`) ?? "[]"));
  } catch {
    return "";
  }
}
function useReadSections() {
  const raw = useSyncExternalStore(noop, readAll, () => "");
  return useMemo(() => {
    const out: Record<string, Set<string>> = {};
    let lists: unknown[] = [];
    try {
      lists = raw ? JSON.parse(raw) : [];
    } catch {}
    // Each chapter on its own: one bad stored value costs only its own marks.
    aiStack.chapters.forEach((ch, i) => {
      let ids: unknown = [];
      try {
        ids = typeof lists[i] === "string" ? JSON.parse(lists[i] as string) : [];
      } catch {}
      out[ch.slug] = new Set(Array.isArray(ids) ? ids.map(String) : []);
    });
    return out;
  }, [raw]);
}

/**
 * The table of contents and the path in one: parts, then numbered chapters
 * (finished ticked, the one you are reading marked, unwritten ones dashed),
 * and under each written chapter its numbered sections, each a link straight
 * to that section with its read mark. Sections fold away per chapter, with
 * one switch to open them all; the chapter you are reading starts open.
 */
export function ChapterMap({ contents }: { contents: Record<string, Section[]> }) {
  const place = usePlace();
  const done = useTicks(DONE_KEY).ticked;
  const readSections = useReadSections();
  const ready = new Set(Object.keys(contents));
  const [openAll, setOpenAll] = useState<boolean | null>(null);
  return (
    <div className="space-y-14">
      <div className="flex justify-end">
        <button type="button" onClick={() => setOpenAll(!openAll)} className="inline-flex min-h-11 items-center gap-2 border-2 border-ink px-4 font-label text-xs font-bold uppercase tracking-[0.14em] text-ink hover:bg-sticky">
          {openAll ? g.collapseAll : g.expandAll}
        </button>
      </div>
      {aiStack.books.map((part, pi) => (
        <section key={part.n} aria-labelledby={`part-${part.n}`} className="grid gap-6 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-10">
          <div>
            <p className="font-label text-xs font-bold uppercase tracking-[0.16em]">
              {g.part} {ROMAN[pi]}
            </p>
            <h3 id={`part-${part.n}`} className="mt-1 font-aside text-[1.75rem] font-light leading-tight">
              {part.title}
            </h3>
          </div>
          <div>
            <ol className="relative">
              <span aria-hidden className="absolute top-5 bottom-5 left-[1.3125rem] border-l-[3px] border-dotted border-ink/30" />
              {aiStack.chapters
                .filter((ch) => ch.book === part.n)
                .map((ch) => {
                  const isDone = done.has(String(ch.n));
                  const here = place?.chapter === ch.slug && !isDone;
                  const isReady = ready.has(ch.slug);
                  return (
                    <li key={ch.n} className="relative">
                      <Link href={href(ch.slug)} className={`group flex items-start gap-4 py-2.5 pr-3 ${here ? "bg-marker" : "hover:bg-paper"}`}>
                        <span
                          aria-hidden
                          className={`relative z-[1] flex size-11 shrink-0 items-center justify-center rounded-full border-2 font-typed text-sm ${
                            isDone ? "border-ink bg-ink text-paper-white" : isReady ? "border-ink bg-paper-white text-ink" : "border-dashed border-ink/50 bg-paper-white text-ink/70"
                          }`}
                        >
                          {isDone ? (
                            <svg viewBox="0 0 20 20" className="size-5">
                              <path d="M4 10.5 L8.5 15 L16 5" fill="none" stroke="var(--coral-mark)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          ) : (
                            ch.n
                          )}
                        </span>
                        <span className="min-w-0 flex-1 pt-1">
                          <span className="flex flex-wrap items-baseline gap-x-3">
                            <span className={`font-aside text-xl font-light leading-snug ${isReady || isDone ? "" : "text-ink/70"}`}>
                              <span className="desk-hl-hover">{ch.title}</span>
                            </span>
                            {here ? <span className="font-hand text-lg leading-none">{g.here}</span> : null}
                            {isDone ? <span className="font-typed text-xs">{g.finished}</span> : null}
                            {!isReady && !isDone ? <span className="font-typed text-xs text-muted">({g.soon})</span> : null}
                          </span>
                          <span className="mt-0.5 block font-typed text-[0.8125rem] leading-relaxed">{ch.what}</span>
                        </span>
                        <span className="hidden shrink-0 self-center font-label text-xs font-bold uppercase tracking-[0.14em] sm:block">{isReady ? `${g.read} →` : g.preview}</span>
                      </Link>
                      {isReady && contents[ch.slug].length ? (
                        <details
                          key={`${ch.slug}-${openAll}`}
                          open={openAll ?? place?.chapter === ch.slug}
                          className="group/sec ml-[3.75rem] pb-2"
                        >
                          <summary className="inline-flex min-h-9 cursor-pointer list-none items-center gap-2 font-typed text-xs underline-offset-4 hover:underline [&::-webkit-details-marker]:hidden">
                            <span aria-hidden className="inline-block transition-transform group-open/sec:rotate-90 motion-reduce:transition-none">&rsaquo;</span>
                            {contents[ch.slug].length} {g.sections}
                            {(() => {
                              const n = contents[ch.slug].filter((x) => readSections[ch.slug]?.has(x.id)).length;
                              return n ? ` · ${n} ${g.readCount}` : "";
                            })()}
                          </summary>
                          <ol className="mt-1 border-l-2 border-ink/15 pl-3">
                            {contents[ch.slug].map((sec, si) => {
                              const isRead = readSections[ch.slug]?.has(sec.id);
                              const isHere = place?.chapter === ch.slug && place.section === sec.id;
                              return (
                                <li key={sec.id}>
                                  <Link
                                    href={href(ch.slug, sec.id)}
                                    className={`flex min-h-9 items-baseline gap-3 py-1 pr-2 font-typed text-[0.8125rem] leading-snug ${isHere ? "bg-marker" : "hover:bg-paper"}`}
                                  >
                                    <span className="w-9 shrink-0 tabular-nums text-ink/70">
                                      {ch.n}.{si + 1}
                                    </span>
                                    <span className="min-w-0">{sec.text}</span>
                                    <span aria-hidden className="mx-1 min-w-4 flex-1 translate-y-[-0.25em] border-b border-dotted border-ink/25" />
                                    {isRead ? (
                                      <svg viewBox="0 0 20 20" className="size-4 shrink-0" role="img" aria-label={g.readCount}>
                                        <path d="M4 10.5 L8.5 15 L16 5" fill="none" stroke="var(--ink)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                                      </svg>
                                    ) : (
                                      <span aria-hidden className="size-4 shrink-0" />
                                    )}
                                  </Link>
                                </li>
                              );
                            })}
                          </ol>
                        </details>
                      ) : null}
                    </li>
                  );
                })}
            </ol>
            <div className={`desk-object mt-5 px-5 py-4 text-ink ${["bg-sage", "bg-mist", "bg-lavender"][pi]}`}>
              <p className="font-label text-[0.6875rem] font-bold uppercase tracking-[0.14em]">{g.partBuild}</p>
              <p className="mt-1 font-aside text-lg font-light">{aiStack.projects[pi].name}</p>
              <p className="mt-1 font-typed text-xs leading-relaxed">{aiStack.projects[pi].what}</p>
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}

// ------------------------------------------------------------- the shelf

/** The reference pieces as tabs, so they are one click away and do not
 *  compete with the chapters. Panels arrive already rendered. */
export function Shelf({ panels }: { panels: { id: string; label: string; node: React.ReactNode }[] }) {
  const [at, setAt] = useState(panels[0].id);
  const onKey = (e: React.KeyboardEvent) => {
    const i = panels.findIndex((p) => p.id === at);
    const to = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : -2;
    if (to >= 0 && to < panels.length) {
      e.preventDefault();
      setAt(panels[to].id);
      document.getElementById(`shelf-tab-${panels[to].id}`)?.focus();
    }
  };
  return (
    <div>
      <div role="tablist" aria-label={g.shelfLabel} onKeyDown={onKey} className="flex flex-wrap gap-2 border-b-2 border-ink pb-3">
        {panels.map((p) => (
          <button
            key={p.id}
            id={`shelf-tab-${p.id}`}
            role="tab"
            type="button"
            aria-selected={p.id === at}
            aria-controls={`shelf-panel-${p.id}`}
            tabIndex={p.id === at ? 0 : -1}
            onClick={() => setAt(p.id)}
            className={`inline-flex min-h-11 items-center px-4 font-typed text-sm transition-colors ${p.id === at ? "bg-ink text-paper-white" : "bg-paper text-ink hover:bg-sticky"}`}
          >
            {p.label}
          </button>
        ))}
      </div>
      {panels.map((p) => (
        <div key={p.id} id={`shelf-panel-${p.id}`} role="tabpanel" aria-labelledby={`shelf-tab-${p.id}`} hidden={p.id !== at} className="pt-8">
          {p.node}
        </div>
      ))}
    </div>
  );
}

/** The stack as layers of paper; pick one to see the chapters that build it. */
export function StackPanel() {
  const [layer, setLayer] = useState<LayerId>("intelligence");
  const stack = aiStack.layers.filter((l) => l.id !== "engineering");
  const eng = aiStack.layers.find((l) => l.id === "engineering")!;
  const picked = aiStack.layers.find((l) => l.id === layer)!;
  const strip = (id: LayerId) =>
    `desk-object flex w-full items-center px-4 py-3 text-left text-ink transition-transform ${TONE_BG[LAYER_TONE[id]]} ${layer === id ? "-translate-y-0.5 outline-2 outline outline-ink" : "hover:-translate-y-0.5"}`;
  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div>
        <p className="font-typed text-sm leading-relaxed">{g.stackIntro}</p>
        <div className="mt-5 grid grid-cols-[minmax(0,1fr)_8rem] gap-3">
          <ul className="space-y-2">
            {stack.map((l) => (
              <li key={l.id}>
                <button type="button" aria-pressed={layer === l.id} onClick={() => setLayer(l.id)} className={strip(l.id)}>
                  <span className="font-aside text-lg font-light">{l.name}</span>
                </button>
              </li>
            ))}
          </ul>
          <button type="button" aria-pressed={layer === eng.id} onClick={() => setLayer(eng.id)} className={`${strip(eng.id)} !items-start`}>
            <span className="font-aside text-lg font-light leading-tight">{eng.name}</span>
          </button>
        </div>
      </div>
      <div aria-live="polite">
        <p className="font-label text-xs font-bold uppercase tracking-[0.16em]">{picked.name}</p>
        <p className="mt-1 font-typed text-sm">{picked.line}</p>
        <ul className="mt-4 space-y-2">
          {aiStack.chapters
            .filter((ch) => ch.layer === layer)
            .map((ch) => (
              <li key={ch.n}>
                <Link href={href(ch.slug)} className={`desk-object group block px-4 py-3 text-ink ${TONE_BG[LAYER_TONE[ch.layer]]}`}>
                  <span className="font-typed text-xs">
                    {g.chapter} {ch.n}
                  </span>
                  <span className="block font-aside text-lg font-light leading-snug">
                    <span className="desk-hl-hover">{ch.title}</span>
                  </span>
                </Link>
              </li>
            ))}
        </ul>
      </div>
    </div>
  );
}

const DECK_TONES = ["bg-paper-white", "bg-sticky", "bg-mist", "bg-sage", "bg-lavender", "bg-pear", "bg-paper-white", "bg-sticky"];

/**
 * The eight questions to ask of any technology, as a deck you draw from.
 * Drawing is a real motion: the top card flies off the pile with a tilt and
 * the next one rises into its place, so the button visibly does something.
 * With reduced motion the cards simply swap.
 */
export function QuestionsPanel() {
  const qs = aiStack.questions;
  const [n, setN] = useState(0);
  // Cards still in flight; each removes itself when its flight ends, so a
  // quick second draw does not cut the first one short.
  const [flying, setFlying] = useState<{ key: number; at: number }[]>([]);
  const at = (k: number) => k % qs.length;
  const draw = () => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!calm) setFlying((f) => [...f, { key: n, at: at(n) }]);
    setN(n + 1);
  };
  const card = "desk-object absolute inset-0 flex items-center justify-center p-6 text-center text-ink";
  return (
    <div className="grid items-center gap-8 overflow-x-clip py-2 md:grid-cols-2">
      <div>
        <p className="font-typed text-sm leading-relaxed">{g.questionsIntro}</p>
        <button
          type="button"
          onClick={draw}
          className="mt-5 inline-flex min-h-11 items-center bg-marker px-5 font-label text-sm font-bold uppercase tracking-[0.14em] text-ink transition-transform active:translate-y-0.5 active:scale-95 motion-reduce:transition-none"
        >
          {c.askNext}
        </button>
        <p aria-hidden className="mt-2 font-typed text-xs">
          {at(n) + 1} / {qs.length}
        </p>
        {/* One region that stays on the page, so a screen reader announces
            each new question (a region created already full is not read). */}
        <p aria-live="polite" className="sr-only">
          {`${at(n) + 1} of ${qs.length}: ${qs[at(n)]}`}
        </p>
      </div>
      <div className="relative mx-auto h-56 w-[calc(100%-1.5rem)] max-w-md" aria-hidden>
        {/* The two cards underneath, already showing their colour. */}
        <div className={`${card} translate-x-4 translate-y-4 rotate-[4deg] ${DECK_TONES[at(n + 2) % DECK_TONES.length]}`} />
        <div className={`${card} translate-x-2 translate-y-2 rotate-2 ${DECK_TONES[at(n + 1) % DECK_TONES.length]}`} />
        {/* The card on top; a new key each draw replays its rise. */}
        <div key={n} className={`${card} deck-rise ${DECK_TONES[at(n) % DECK_TONES.length]}`}>
          <p className="font-aside text-[1.625rem] font-light italic leading-snug">{qs[at(n)]}</p>
        </div>
        {/* Cards just drawn, flying off the pile, then gone. */}
        {flying.map((f) => (
          <div key={`out-${f.key}`} onAnimationEnd={() => setFlying((all) => all.filter((x) => x.key !== f.key))} className={`${card} deck-fly ${DECK_TONES[f.at % DECK_TONES.length]}`}>
            <p className="font-aside text-[1.625rem] font-light italic leading-snug">{qs[f.at]}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
