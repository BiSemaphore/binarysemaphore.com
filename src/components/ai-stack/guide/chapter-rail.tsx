"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { aiStack } from "@/lib/ai-stack";
import { progress, useReadSections } from "@/components/ai-stack/progress";

const g = aiStack.copy.guide;

/** How long a section has to be on screen, in total, before it counts as
 *  read. Long enough that a jump or a fling past does not count. */
const DWELL_MS = 4000;


/**
 * Where the reader is in the open chapter: its sections and the current one.
 * The rail works it out (it is always mounted, hidden on narrow screens) and
 * publishes it here, so the trail and anything else read one answer.
 */
export type Here = { heads: { id: string; text: string }[]; current: number };
const EMPTY_HERE: Here = { heads: [], current: -1 };
let here: Here = EMPTY_HERE;
const hereListeners = new Set<() => void>();
export function setHere(next: Here) {
  if (next.current === here.current && next.heads === here.heads) return;
  here = next;
  hereListeners.forEach((l) => l());
}
export function useHere(): Here {
  return useSyncExternalStore(
    (cb) => {
      hereListeners.add(cb);
      return () => hereListeners.delete(cb);
    },
    () => here,
    () => EMPTY_HERE,
  );
}

/** The line a heading has to cross to become the current section. */
const line = () => window.innerHeight * 0.3;

/**
 * A thin bar across the top of the page that fills as the reader goes
 * through the article. Separate from the section list so it shows at every
 * width; the list only has room beside the text on a wide screen.
 */
export function ReadingBar() {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const article = document.querySelector<HTMLElement>("article.thread");
    if (!article) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = article.getBoundingClientRect();
        setProgress(Math.min(1, Math.max(0, (line() - r.top) / r.height)));
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);
  return (
    <div aria-hidden className="fixed inset-x-0 top-16 z-40 h-1 bg-ink/10">
      <div className="h-full origin-left bg-coral-mark transition-transform duration-150" style={{ transform: `scaleX(${progress})` }} />
    </div>
  );
}

/**
 * The chapter's sections, ticked off once read, with the current one marked.
 * It also remembers the section, so the landing page can offer to continue
 * there.
 *
 * A section counts as read once a real part of it has been on screen for a
 * few seconds in total. Following a link to a later section, or a "continue
 * reading" link that lands mid-chapter, passes the earlier sections without
 * reading them, so it ticks nothing.
 *
 * It reads the sections from the rendered article (the h2s rehype-slug gave
 * ids), so it needs nothing from the server and works for any chapter.
 */
export function ChapterRail({ slug, n, title }: { slug: string; n: number; title: string }) {
  const [heads, setHeads] = useState<{ id: string; text: string }[]>([]);
  const [current, setCurrent] = useState(-1);
  const readHere = useReadSections()[slug];

  useEffect(() => {
    const article = document.querySelector<HTMLElement>("article.thread");
    if (!article) return;
    const hs = Array.from(article.querySelectorAll<HTMLElement>("h2[id]"));
    const list = hs.map((h) => ({ id: h.id, text: h.textContent ?? "" }));
    // Not a layout effect: this list is beside the text, never above it.
    const first = requestAnimationFrame(() => {
      setHeads(list);
      // Marks for headings this chapter no longer has would count forever.
      if (hs.length) progress.keepRead(slug, hs.map((h) => h.id));
    });
    const markRead = (id: string) => progress.markRead(slug, id);

    // Which section the reader is in: the last heading above the line, or
    // the last section once the end of the article is on screen (short last
    // sections never reach the line). Also where "continue reading" points,
    // saved even for a chapter with no sections at all.
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        let now = -1;
        hs.forEach((h, i) => {
          if (h.getBoundingClientRect().top < line()) now = i;
        });
        // (Only after the reader has scrolled: a short chapter that fits on
        // the screen when it opens is at its start, not its end.)
        if (hs.length && window.scrollY > 0 && article.getBoundingClientRect().bottom < window.innerHeight) now = hs.length - 1;
        setCurrent(now);
        setHere({ heads: list, current: now });
        // Written only when it differs from what is stored (update() checks),
        // so a scroll writes once per section, and the tab being read always
        // wins over another tab's place.
        progress.setPlace(now >= 0 ? { chapter: slug, title, section: hs[now].id, sectionTitle: hs[now].textContent ?? undefined } : { chapter: slug, title });
      });
    };

    // Whether each section has been read: it builds up time while a real part
    // of it is on screen, and counts once that reaches DWELL_MS. A jump or a
    // fling past adds almost nothing; scrolling back does not reset what was
    // built up; short sections seen together all build up together.
    const seen = new Map<number, number>();
    const TICK = 500;
    const tick = () => {
      if (document.visibilityState !== "visible") return;
      // Under the sticky header, and on narrow screens under the section
      // trail too (64px + 48px): text behind either is not being read.
      const top = window.innerWidth < 1024 ? 112 : 64;
      const view = window.innerHeight - top;
      const end = article.getBoundingClientRect().bottom;
      hs.forEach((h, i) => {
        const a = h.getBoundingClientRect().top;
        const b = hs[i + 1] ? hs[i + 1].getBoundingClientRect().top : end;
        const visible = Math.min(b, window.innerHeight) - Math.max(a, top);
        if (visible <= 0 || visible < Math.min((b - a) * 0.6, view * 0.4)) return;
        const t = (seen.get(i) ?? 0) + TICK;
        seen.set(i, t);
        if (t >= DWELL_MS) markRead(h.id);
      });
    };
    const timer = hs.length ? setInterval(tick, TICK) : undefined;

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(raf);
      clearInterval(timer);
      window.removeEventListener("scroll", onScroll);
      setHere(EMPTY_HERE);
    };
  }, [slug, title]);

  if (!heads.length) return null;
  const doneCount = heads.filter((h) => readHere?.has(h.id)).length;

  return (
    <nav aria-label={g.inThis}>
      <p className="text-sm font-semibold text-foreground">{g.inThis}</p>
      <p className="mt-1 text-sm text-subtle" aria-live="polite">
        {current >= 0 ? `${g.sectionOf} ${current + 1} ${g.of} ${heads.length}` : `${heads.length} ${g.sections}`}, {doneCount} {g.readCount}
      </p>
      <ol className="mt-4 space-y-0.5">
        {heads.map((h, i) => {
          const isRead = readHere?.has(h.id) ?? false;
          const here = i === current;
          return (
            <li key={h.id}>
              <a href={`#${h.id}`} aria-current={here ? "location" : undefined} className={`-ml-2 flex min-h-10 items-start gap-2.5 rounded-[0.75rem] py-2 pr-2 pl-2 text-sm leading-snug transition-colors ${here ? "bg-inset font-semibold text-foreground" : "text-muted hover:text-foreground"}`}>
                <span aria-hidden className={`mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border-2 ${isRead ? "border-ink bg-ink" : here ? "border-ink" : "border-ink/30"}`}>
                  {isRead ? (
                    <svg viewBox="0 0 20 20" className="size-3">
                      <path d="M4 10.5 L8.5 15 L16 5" fill="none" stroke="var(--paper-white)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : null}
                </span>
                <span>
                  <span className="mr-1 font-mono text-xs font-normal tabular-nums text-subtle">
                    {n}.{i + 1}
                  </span>{" "}
                  {h.text}
                  {isRead ? <span className="sr-only"> (read)</span> : null}
                </span>
              </a>
            </li>
          );
        })}
      </ol>
      <a href="#ask-ai" className="mt-5 flex min-h-11 items-center gap-2 border-t border-border pt-4 text-sm font-semibold text-foreground underline-offset-4 hover:underline">
        {aiStack.copy.ask.title}
      </a>
    </nav>
  );
}
