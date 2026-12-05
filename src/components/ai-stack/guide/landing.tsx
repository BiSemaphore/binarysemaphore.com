"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { aiStack, type LayerId } from "@/lib/ai-stack";
import { ArrowRightIcon, CheckIcon, ChevronDownIcon, PlusIcon } from "@/components/icons";
import { TONE_BG } from "@/components/desk/tones";
import { LAYER_TONE } from "@/components/ai-stack/layer-tone";
import { CHECK_KEY, DONE_KEY, useTicks } from "@/components/ai-stack/store";
import { PLACE_KEY, type Place } from "@/components/ai-stack/guide/chapter-rail";
import type { Section } from "@/lib/chapter-sections";

const c = aiStack.copy;
const g = c.guide;
const ROMAN = ["I", "II", "III"];
// One soft colour per part, behind its written chapters.
const PART_TONE = ["bg-mist", "bg-sage", "bg-lavender"];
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
  // One filled button: continue when there is a place to return to, start
  // when there is not. The other ways in are quiet text buttons beside it.
  const solid =
    "inline-flex min-h-12 items-center gap-2 rounded-full bg-foreground px-6 py-2 text-[0.9375rem] font-semibold text-background transition-transform hover:-translate-y-0.5 motion-reduce:transition-none";
  const quiet = "inline-flex min-h-12 items-center rounded-full sm:px-5 text-[0.9375rem] font-semibold text-foreground transition-colors hover:bg-inset";
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 sm:gap-x-2">
      {place ? (
        <Link href={href(place.chapter, place.section)} className={solid}>
          <span className="flex flex-col">
            <span>{g.continue}</span>
            <span className="text-xs font-normal opacity-80">
              {g.chapter} {place.n}, {place.title}
            </span>
          </span>
          <ArrowRightIcon className="size-4 shrink-0" />
        </Link>
      ) : null}
      <Link href={href(first.slug)} className={place ? quiet : solid}>
        {g.start}
        {place ? null : <ArrowRightIcon className="size-4" />}
      </Link>
      <a href="#chapters" className={quiet}>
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
  const items = aiStack.checklist.flatMap((x) => x.items);
  const explained = items.filter((i) => can.has(i.text)).length;
  const finished = aiStack.chapters.filter((ch) => done.has(String(ch.n))).length;
  // One big number for the screen (mobile ref 06): chapters finished, with
  // the seventeen chapters as a strip of bars under it.
  return (
    <div className="rounded-app bg-mist p-6 text-ink sm:p-8">
      <p className="text-sm font-medium">{g.hereLabel}</p>
      <p className="mt-4 flex items-baseline gap-3">
        <span className="font-punch text-[clamp(4.5rem,9vw,6.5rem)] font-extrabold leading-[0.8] tracking-[-0.06em]">{finished}</span>
        <span className="text-[0.9375rem] font-medium leading-snug">
          {g.of} {aiStack.chapters.length}
          <span className="block">{g.chaptersRead}</span>
        </span>
      </p>
      <ol className="mt-6 flex gap-1" aria-label={`${finished} ${g.of} ${aiStack.chapters.length} ${g.chaptersRead}`}>
        {aiStack.chapters.map((ch) => {
          const isDone = done.has(String(ch.n));
          const here = place?.chapter === ch.slug && !isDone;
          return <li key={ch.n} aria-hidden className={`h-2 flex-1 rounded-full ${isDone ? "bg-ink" : here ? "bg-coral-mark" : "bg-paper-white"}`} />;
        })}
      </ol>
      <p className="mt-5 text-[0.9375rem] leading-relaxed">
        {place ? (
          <>
            {g.chapter} {place.n}, <span className="font-semibold">{place.title}</span>
            {place.sectionTitle ? <span className="block text-sm text-ink/80">{place.sectionTitle}</span> : null}
          </>
        ) : (
          g.notStarted
        )}
      </p>
      <div className="mt-5 flex items-baseline justify-between gap-4 border-t border-ink/15 pt-4 text-sm">
        <span>{g.canExplain}</span>
        <span className="font-punch text-xl font-extrabold tracking-[-0.03em] tabular-nums">
          {explained} / {items.length}
        </span>
      </div>
      <p className="mt-3 text-xs text-ink/80">{g.savedNote}</p>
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
export function ChapterMap({ contents, search }: { contents: Record<string, Section[]>; search: React.ReactNode }) {
  const place = usePlace();
  const done = useTicks(DONE_KEY).ticked;
  const readSections = useReadSections();
  const ready = new Set(Object.keys(contents));
  const [openAll, setOpenAll] = useState<boolean | null>(null);
  return (
    <div className="space-y-12 sm:space-y-20">
      {/* Search, and beside it the one switch for every chapter's sections. */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0 flex-1">{search}</div>
        <button
          type="button"
          onClick={() => setOpenAll(!openAll)}
          aria-pressed={Boolean(openAll)}
          className="inline-flex min-h-11 items-center gap-2 self-start rounded-full text-[0.9375rem] font-semibold text-foreground sm:min-h-14 sm:self-auto sm:px-5 sm:hover:bg-inset"
        >
          <PlusIcon className={`size-4 transition-transform motion-reduce:transition-none ${openAll ? "rotate-45" : ""}`} />
          {openAll ? g.collapseAll : g.expandAll}
        </button>
      </div>
      {aiStack.books.map((part, pi) => (
        <section key={part.n} aria-labelledby={`part-${part.n}`} className="grid gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <p className="flex items-center gap-2.5 text-sm font-medium text-subtle">
                <span aria-hidden className="size-2 rounded-full bg-coral-mark" />
                {g.part} {ROMAN[pi]}
              </p>
              <h3 id={`part-${part.n}`} className="mt-3 font-punch text-[1.75rem] font-extrabold leading-tight tracking-[-0.035em]">
                {part.title}
              </h3>
            </div>
          </div>
          <div className="lg:col-span-8">
            {/* Each chapter is one card (mobile ref 10): the whole head is the
                tap target, its number the object at the right; the sections
                open below it as a separate control. Written chapters take
                the part's colour; the ones still being written are grey. */}
            <ol className="space-y-2">
              {aiStack.chapters
                .filter((ch) => ch.book === part.n)
                .map((ch) => {
                  const isDone = done.has(String(ch.n));
                  const here = place?.chapter === ch.slug && !isDone;
                  const isReady = ready.has(ch.slug);
                  const secs = isReady ? contents[ch.slug] : [];
                  const readHere = secs.filter((x) => readSections[ch.slug]?.has(x.id)).length;
                  return (
                    <li key={ch.n} className={`rounded-app text-ink ${isReady || isDone ? PART_TONE[pi] : "bg-inset"}`}>
                      <Link href={href(ch.slug)} className="group flex items-center gap-4 p-5 sm:gap-6 sm:p-6">
                        <span className="min-w-0 flex-1">
                          <span className="block text-[1.1875rem] font-semibold leading-snug sm:text-[1.3125rem]">{ch.title}</span>
                          <span className={`mt-1 block text-[0.9375rem] leading-relaxed ${isReady || isDone ? "text-ink/80" : "text-muted"}`}>{ch.what}</span>
                          {here || isDone || !isReady ? (
                            <span className="mt-3 flex items-center gap-2 text-sm font-medium">
                              {here ? <span aria-hidden className="size-2 rounded-full bg-coral-mark" /> : null}
                              {isDone ? <CheckIcon className="size-4" /> : null}
                              <span className={!isReady && !isDone ? "text-muted" : ""}>{here ? g.here : isDone ? g.finished : g.soon}</span>
                            </span>
                          ) : null}
                        </span>
                        <span
                          aria-hidden
                          className={`shrink-0 font-punch text-[2.5rem] font-extrabold leading-none tracking-[-0.05em] tabular-nums sm:text-[3.25rem] ${isReady || isDone ? "" : "text-muted"}`}
                        >
                          {String(ch.n).padStart(2, "0")}
                        </span>
                      </Link>
                      {secs.length ? (
                        <details key={`${ch.slug}-${openAll}`} open={openAll ?? place?.chapter === ch.slug} className="group/sec border-t border-ink/10 px-5 sm:px-6">
                          <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 text-sm font-medium [&::-webkit-details-marker]:hidden">
                            <ChevronDownIcon className="size-4 transition-transform group-open/sec:rotate-180 motion-reduce:transition-none" />
                            {secs.length} {g.sections}
                            {readHere ? <span className="text-ink/80">{`, ${readHere} ${g.readCount}`}</span> : null}
                          </summary>
                          <ol className="pb-4">
                            {secs.map((sec, si) => {
                              const isRead = readSections[ch.slug]?.has(sec.id);
                              const isHere = place?.chapter === ch.slug && place.section === sec.id;
                              return (
                                <li key={sec.id}>
                                  <Link
                                    href={href(ch.slug, sec.id)}
                                    className={`-mx-3 flex min-h-11 items-center gap-3 rounded-[0.75rem] px-3 py-1.5 text-[0.9375rem] leading-snug transition-colors ${isHere ? "bg-paper-white/80" : "hover:bg-paper-white/50"}`}
                                  >
                                    <span className="w-9 shrink-0 font-mono text-xs tabular-nums text-ink/80">
                                      {ch.n}.{si + 1}
                                    </span>
                                    <span className="min-w-0 flex-1">{sec.text}</span>
                                    {isRead ? <CheckIcon className="size-4 shrink-0" aria-hidden={false} role="img" aria-label={g.readCount} /> : <span aria-hidden className="size-4 shrink-0" />}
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
            <div className="mt-4 rounded-app border border-border p-5 sm:p-6">
              <p className="text-sm font-medium text-subtle">{g.partBuild}</p>
              <p className="mt-2 font-punch text-[1.25rem] font-extrabold leading-tight tracking-[-0.03em]">{aiStack.projects[pi].name}</p>
              <p className="mt-1 text-[0.9375rem] leading-relaxed text-muted">{aiStack.projects[pi].what}</p>
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}

// ------------------------------------------------------------- the shelf

/** The reference pieces as tabs, so they are one click away and do not
 *  compete with the chapters. Panels arrive already rendered. The tabs are
 *  type, like the tab bar: the current one in ink with a dot under it, the
 *  row scrolling sideways on a phone rather than wrapping. */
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
      <div className="-mx-4 overflow-x-auto border-b border-border px-4 [scrollbar-width:none] sm:mx-0 sm:px-0">
        <div role="tablist" aria-label={g.shelfLabel} onKeyDown={onKey} className="flex gap-7">
          {panels.map((p) => {
            const on = p.id === at;
            return (
              <button
                key={p.id}
                id={`shelf-tab-${p.id}`}
                role="tab"
                type="button"
                aria-selected={on}
                aria-controls={`shelf-panel-${p.id}`}
                tabIndex={on ? 0 : -1}
                onClick={() => setAt(p.id)}
                className={`relative inline-flex min-h-14 shrink-0 items-center whitespace-nowrap text-[0.9375rem] font-semibold transition-colors ${on ? "text-foreground" : "text-subtle hover:text-foreground"}`}
              >
                {p.label}
                {on ? <span aria-hidden className="absolute bottom-1.5 left-1/2 size-1.5 -translate-x-1/2 rounded-full bg-foreground" /> : null}
              </button>
            );
          })}
        </div>
      </div>
      {panels.map((p) => (
        <div key={p.id} id={`shelf-panel-${p.id}`} role="tabpanel" aria-labelledby={`shelf-tab-${p.id}`} hidden={p.id !== at} className="pt-10">
          {p.node}
        </div>
      ))}
    </div>
  );
}

/** The stack as soft layers; pick one to see the chapters that build it. */
export function StackPanel() {
  const [layer, setLayer] = useState<LayerId>("intelligence");
  const stack = aiStack.layers.filter((l) => l.id !== "engineering");
  const eng = aiStack.layers.find((l) => l.id === "engineering")!;
  const picked = aiStack.layers.find((l) => l.id === layer)!;
  // The picked layer carries an ink ring, clear of its edge.
  const strip = (id: LayerId) =>
    `flex w-full min-h-14 items-center rounded-[1rem] px-5 py-3 text-left text-[0.9375rem] font-semibold text-ink transition-shadow ${TONE_BG[LAYER_TONE[id]]} ${layer === id ? "ring-2 ring-ink ring-offset-2 ring-offset-paper-white" : ""}`;
  return (
    <div className="grid gap-10 md:grid-cols-2">
      <div>
        <p className="max-w-[52ch] text-[1rem] leading-relaxed text-muted">{g.stackIntro}</p>
        <div className="mt-6 grid grid-cols-[minmax(0,1fr)_7.5rem] gap-2">
          <ul className="space-y-2">
            {stack.map((l) => (
              <li key={l.id}>
                <button type="button" aria-pressed={layer === l.id} onClick={() => setLayer(l.id)} className={strip(l.id)}>
                  {l.name}
                </button>
              </li>
            ))}
          </ul>
          <button type="button" aria-pressed={layer === eng.id} onClick={() => setLayer(eng.id)} className={`${strip(eng.id)} !items-start pt-4 leading-snug`}>
            {eng.name}
          </button>
        </div>
      </div>
      <div aria-live="polite">
        <p className="font-punch text-[1.5rem] font-extrabold leading-tight tracking-[-0.03em]">{picked.name}</p>
        <p className="mt-1 text-[0.9375rem] text-muted">{picked.line}</p>
        <ul className="mt-5 space-y-2">
          {aiStack.chapters
            .filter((ch) => ch.layer === layer)
            .map((ch) => (
              <li key={ch.n}>
                <Link href={href(ch.slug)} className={`group flex min-h-16 items-center gap-4 rounded-[1.25rem] px-5 py-3 text-ink ${TONE_BG[LAYER_TONE[ch.layer]]}`}>
                  <span className="min-w-0 flex-1">
                    <span className="block font-mono text-xs">
                      {g.chapter} {ch.n}
                    </span>
                    <span className="mt-0.5 block text-[1rem] font-semibold leading-snug">{ch.title}</span>
                  </span>
                  <ArrowRightIcon aria-hidden className="size-4 shrink-0 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
                </Link>
              </li>
            ))}
        </ul>
      </div>
    </div>
  );
}

// Soft colours only: the deck sits on white, so a white card would vanish.
const DECK_TONES = ["bg-mist", "bg-sticky", "bg-sage", "bg-lavender", "bg-pear", "bg-mist", "bg-sage", "bg-sticky"];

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
  const card = "absolute inset-0 flex items-center justify-center rounded-app p-7 text-center text-ink";
  return (
    <div className="grid items-center gap-10 overflow-x-clip py-2 md:grid-cols-2">
      <div>
        <p className="max-w-[48ch] text-[1rem] leading-relaxed text-muted">{g.questionsIntro}</p>
        <div className="mt-6 flex items-center gap-4">
          <button
            type="button"
            onClick={draw}
            className="inline-flex min-h-12 items-center gap-2 rounded-full bg-foreground px-6 text-[0.9375rem] font-semibold text-background transition-transform active:scale-95 motion-reduce:transition-none"
          >
            {c.askNext}
            <ArrowRightIcon className="size-4" />
          </button>
          <p aria-hidden className="font-mono text-sm text-subtle">
            {at(n) + 1} / {qs.length}
          </p>
        </div>
        {/* One region that stays on the page, so a screen reader announces
            each new question (a region created already full is not read). */}
        <p aria-live="polite" className="sr-only">
          {`${at(n) + 1} of ${qs.length}: ${qs[at(n)]}`}
        </p>
      </div>
      <div className="relative mx-auto h-60 w-[calc(100%-1.5rem)] max-w-md" aria-hidden>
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
