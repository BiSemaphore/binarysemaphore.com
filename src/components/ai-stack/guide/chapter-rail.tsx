"use client";

import { useEffect, useState } from "react";
import { aiStack } from "@/lib/ai-stack";

const g = aiStack.copy.guide;
export const PLACE_KEY = "ai-stack:place";
const readKey = (slug: string) => `ai-stack:read:${slug}`;

/** How long a section has to be on screen, in total, before it counts as
 *  read. Long enough that a jump or a fling past does not count. */
const DWELL_MS = 4000;

export type Place = { chapter: string; n: number; title: string; section?: string; sectionTitle?: string };

function load(key: string): string[] {
  try {
    const v = JSON.parse(window.localStorage.getItem(key) ?? "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}
function save(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {}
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
  const [read, setRead] = useState<string[]>([]);

  useEffect(() => {
    const article = document.querySelector<HTMLElement>("article.thread");
    if (!article) return;
    const hs = Array.from(article.querySelectorAll<HTMLElement>("h2[id]"));
    // Not a layout effect: this list is beside the text, never above it.
    const first = requestAnimationFrame(() => {
      setHeads(hs.map((h) => ({ id: h.id, text: h.textContent ?? "" })));
      setRead(load(readKey(slug)));
    });

    const markRead = (id: string) =>
      setRead((prev) => {
        if (prev.includes(id)) return prev;
        const next = [...prev, id];
        save(readKey(slug), next);
        return next;
      });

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
        const place: Place = { chapter: slug, n, title, section: now >= 0 ? hs[now].id : undefined, sectionTitle: now >= 0 ? (hs[now].textContent ?? undefined) : undefined };
        save(PLACE_KEY, place);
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
      const top = 64; // under the sticky header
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
    };
  }, [slug, n, title]);

  if (!heads.length) return null;
  const doneCount = heads.filter((h) => read.includes(h.id)).length;

  return (
    <nav aria-label={g.inThis}>
      <p className="text-sm font-semibold text-foreground">{g.inThis}</p>
      <p className="mt-1 text-sm text-subtle" aria-live="polite">
        {current >= 0 ? `${g.sectionOf} ${current + 1} ${g.of} ${heads.length}` : `${heads.length} ${g.sections}`}, {doneCount} {g.readCount}
      </p>
      <ol className="mt-4 space-y-0.5">
        {heads.map((h, i) => {
          const isRead = read.includes(h.id);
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
