"use client";

import { useEffect, useState } from "react";
import { aiStack } from "@/lib/ai-stack";

const g = aiStack.copy.guide;
export const PLACE_KEY = "ai-stack:place";
const readKey = (slug: string) => `ai-stack:read:${slug}`;

/** How long a reader has to stay in a section before leaving it counts as
 *  having read it. Long enough that a jump or a fling past does not count. */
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
 * A section counts as read only when the reader stayed in it for a few
 * seconds and then moved on to the very next one. Following a link to a later
 * section, or a "continue reading" link that lands mid-chapter, passes the
 * earlier sections without reading them, so it ticks nothing.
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
    // A chapter with no sections has nothing to tick or list.
    if (!hs.length) return;
    // Not a layout effect: this list is beside the text, never above it.
    const first = requestAnimationFrame(() => {
      setHeads(hs.map((h) => ({ id: h.id, text: h.textContent ?? "" })));
      setRead(load(readKey(slug)));
    });

    let raf = 0;
    let cur = -1;
    let since = Date.now();
    // The last section has no next one to scroll into, and a reader who stops
    // at the end sends no more scroll events, so a timer checks it instead.
    let lastTimer: ReturnType<typeof setTimeout> | undefined;
    const markRead = (id: string) =>
      setRead((prev) => {
        if (prev.includes(id)) return prev;
        const next = [...prev, id];
        save(readKey(slug), next);
        return next;
      });

    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        let now = -1;
        hs.forEach((h, i) => {
          if (h.getBoundingClientRect().top < line()) now = i;
        });
        // Short last sections never reach the line, so being at the end of
        // the article means being in the last one.
        const atEnd = article.getBoundingClientRect().bottom < window.innerHeight;
        if (atEnd) now = hs.length - 1;
        const dwelled = Date.now() - since >= DWELL_MS;
        if (now !== cur) {
          // Moving on after reading this one: to the next section, or straight
          // to the end when the sections after it are too short to cross the
          // line. A jump backwards or over sections unread ticks nothing.
          if (cur >= 0 && dwelled && (now === cur + 1 || (atEnd && now > cur))) markRead(hs[cur].id);
          cur = now;
          since = Date.now();
          setCurrent(now);
          clearTimeout(lastTimer);
          if (now === hs.length - 1) {
            const last = now;
            lastTimer = setTimeout(() => {
              // Still there, with the end of the article on screen: read.
              if (cur === last && article.getBoundingClientRect().bottom < window.innerHeight) markRead(hs[last].id);
            }, DWELL_MS);
          }
        } else if (now === hs.length - 1 && dwelled && article.getBoundingClientRect().bottom < window.innerHeight) {
          // Reaching the end after staying in the last section is reading it.
          markRead(hs[now].id);
        }
        const place: Place = { chapter: slug, n, title, section: now >= 0 ? hs[now].id : undefined, sectionTitle: now >= 0 ? (hs[now].textContent ?? undefined) : undefined };
        save(PLACE_KEY, place);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(raf);
      clearTimeout(lastTimer);
      window.removeEventListener("scroll", onScroll);
    };
  }, [slug, n, title]);

  if (!heads.length) return null;
  const doneCount = heads.filter((h) => read.includes(h.id)).length;

  return (
    <nav aria-label={g.inThis}>
      <p className="font-label text-[0.6875rem] font-bold uppercase tracking-[0.16em]">{g.inThis}</p>
      <p className="mt-1 font-typed text-xs text-muted" aria-live="polite">
        {current >= 0 ? `${g.sectionOf} ${current + 1} ${g.of} ${heads.length}` : `${heads.length} ${g.sections}`} · {doneCount} {g.readCount}
      </p>
      <ol className="mt-3 space-y-0.5">
        {heads.map((h, i) => {
          const isRead = read.includes(h.id);
          const here = i === current;
          return (
            <li key={h.id}>
              <a href={`#${h.id}`} aria-current={here ? "location" : undefined} className={`flex min-h-9 items-start gap-2.5 py-1 pr-2 font-typed text-[0.8125rem] leading-snug ${here ? "bg-marker" : "hover:bg-sticky"}`}>
                <span aria-hidden className={`mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border-2 ${isRead ? "border-ink bg-ink" : here ? "border-ink" : "border-ink/30"}`}>
                  {isRead ? (
                    <svg viewBox="0 0 20 20" className="size-3">
                      <path d="M4 10.5 L8.5 15 L16 5" fill="none" stroke="var(--paper-white)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : null}
                </span>
                <span>
                  {h.text}
                  {isRead ? <span className="sr-only"> (read)</span> : null}
                </span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
