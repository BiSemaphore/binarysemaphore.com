"use client";

import { useEffect, useState } from "react";
import { aiStack } from "@/lib/ai-stack";

const g = aiStack.copy.guide;
export const PLACE_KEY = "ai-stack:place";
const readKey = (slug: string) => `ai-stack:read:${slug}`;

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

/**
 * Where the reader is inside a chapter: a thin bar across the top that fills
 * as they go, and the chapter's sections, ticked off once read. It also
 * remembers the section, so the landing page can offer to continue there.
 *
 * It reads the sections from the rendered article (the h2s rehype-slug gave
 * ids), so it needs nothing from the server and works for any chapter.
 */
export function ChapterRail({ slug, n, title }: { slug: string; n: number; title: string }) {
  const [heads, setHeads] = useState<{ id: string; text: string }[]>([]);
  const [current, setCurrent] = useState(-1);
  const [read, setRead] = useState<string[]>([]);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const article = document.querySelector<HTMLElement>("article.thread");
    if (!article) return;
    const hs = Array.from(article.querySelectorAll<HTMLElement>("h2[id]"));
    // A layout effect would block paint for a list nobody sees at first.
    const first = requestAnimationFrame(() => {
      setHeads(hs.map((h) => ({ id: h.id, text: h.textContent ?? "" })));
      setRead(load(readKey(slug)));
    });

    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const line = window.innerHeight * 0.3;
        let cur = -1;
        hs.forEach((h, i) => {
          if (h.getBoundingClientRect().top < line) cur = i;
        });
        setCurrent(cur);
        const r = article.getBoundingClientRect();
        setProgress(Math.min(1, Math.max(0, (line - r.top) / r.height)));
        // A section counts as read once the next one has reached the line,
        // or, for the last, once the end of the article is on screen.
        const done = hs.filter((h, i) => (hs[i + 1] ? hs[i + 1].getBoundingClientRect().top < line : r.bottom < window.innerHeight)).map((h) => h.id);
        if (done.length) {
          setRead((prev) => {
            const next = [...new Set([...prev, ...done])];
            if (next.length !== prev.length) save(readKey(slug), next);
            return next;
          });
        }
        const place: Place = { chapter: slug, n, title, section: cur >= 0 ? hs[cur].id : undefined, sectionTitle: cur >= 0 ? hs[cur].textContent ?? undefined : undefined };
        save(PLACE_KEY, place);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, [slug, n, title]);

  if (!heads.length) return null;
  const doneCount = heads.filter((h) => read.includes(h.id)).length;

  return (
    <>
      <div aria-hidden className="fixed inset-x-0 top-16 z-40 h-1 bg-ink/10">
        <div className="h-full origin-left bg-coral-mark transition-transform duration-150" style={{ transform: `scaleX(${progress})` }} />
      </div>
      <nav aria-label={g.inThis}>
        <p className="font-label text-[0.6875rem] font-bold uppercase tracking-[0.16em]">{g.inThis}</p>
        <p className="mt-1 font-typed text-xs text-muted" aria-live="polite">
          {current >= 0 ? `${g.sectionOf} ${current + 1} ${g.of} ${heads.length}` : `${heads.length} sections`} · {doneCount} read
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
    </>
  );
}
