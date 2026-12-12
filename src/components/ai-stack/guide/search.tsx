"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, useTransition } from "react";
import { searchBook, type Hit } from "@/app/ai-stack/search";
import { aiStack } from "@/lib/ai-stack";

const s = aiStack.copy.search;

/**
 * Search the written chapters, above the chapter list. Postgres does the
 * matching (see src/app/ai-stack/search.ts); a result shows the sentence it
 * matched in and opens its chapter.
 */
export function BookSearch() {
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Hit[] | null>(null);
  const [pending, start] = useTransition();
  const latest = useRef(0);
  const id = useId();

  useEffect(() => {
    const query = q.trim();
    const t = setTimeout(() => {
      const ticket = ++latest.current;
      if (query.length < 2) {
        setHits(null);
        return;
      }
      start(async () => {
        const res = await searchBook(query);
        if (ticket === latest.current) setHits(res);
      });
    }, 300);
    return () => clearTimeout(t);
  }, [q]);

  return (
    <div className="max-w-xl">
      <label htmlFor={id} className="block text-sm font-medium text-subtle">
        {s.label}
      </label>
      {/* A rounded field on a soft fill, the way an app's search sits. */}
      <div className="relative mt-3">
        <svg aria-hidden viewBox="0 0 20 20" className="pointer-events-none absolute top-1/2 left-5 size-5 -translate-y-1/2 text-subtle">
          <circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <path d="M12.6 12.6 L17 17" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        <input
          id={id}
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={s.placeholder}
          className="block min-h-14 w-full rounded-full bg-inset pr-5 pl-13 text-[1rem] text-foreground placeholder:text-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        />
      </div>
      <div aria-live="polite" className="mt-3">
        {pending ? <p className="px-5 text-sm text-subtle">{s.searching}</p> : null}
        {!pending && hits && hits.length === 0 ? <p className="px-5 text-sm text-subtle">{s.none}</p> : null}
        {hits && hits.length ? (
          <ol data-search-results="" className="space-y-2">
            {hits.map((h) => {
              const ch = aiStack.chapters.find((c) => c.slug === h.slug);
              return (
                <li key={h.slug}>
                  <Link href={`/ai-stack?chapter=${h.slug}`} className="block rounded-[1.25rem] bg-inset px-5 py-4 text-foreground transition-colors hover:bg-mist/60 dark:hover:bg-inset">
                    <span className="block font-mono text-xs text-subtle">
                      {aiStack.copy.reader.chapter} {ch?.n}
                    </span>
                    <span className="mt-1 block text-[1.0625rem] font-semibold leading-snug">{h.title}</span>
                    <span className="mt-1 block text-sm leading-relaxed text-muted">{h.snippet}</span>
                  </Link>
                </li>
              );
            })}
          </ol>
        ) : null}
      </div>
    </div>
  );
}
