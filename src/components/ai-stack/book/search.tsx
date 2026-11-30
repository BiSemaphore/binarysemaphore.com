"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, useTransition } from "react";
import { searchBook, type Hit } from "@/app/ai-stack/search";
import { aiStack } from "@/lib/ai-stack";

const s = aiStack.copy.search;

/**
 * Search the written chapters, at the top of the contents drawer. A result
 * opens its chapter on the page where the words first appear, with every
 * match marked (see `find` in the pager).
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
    <div className="mb-8">
      <label htmlFor={id} className="font-label text-[0.6875rem] font-bold uppercase tracking-[0.16em]">
        {s.label}
      </label>
      <input
        id={id}
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={s.placeholder}
        className="mt-2 block min-h-11 w-full border-2 border-ink bg-paper-white px-3 font-typed text-sm text-ink placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      />
      <div aria-live="polite" className="mt-3">
        {pending ? <p className="font-typed text-xs text-muted">{s.searching}</p> : null}
        {!pending && hits && hits.length === 0 ? <p className="font-typed text-xs text-muted">{s.none}</p> : null}
        {hits && hits.length ? (
          <ol data-search-results="" className="space-y-2">
            {hits.map((h) => {
              const ch = aiStack.chapters.find((c) => c.slug === h.slug);
              return (
                <li key={h.slug}>
                  <Link href={`/ai-stack?chapter=${h.slug}&find=${encodeURIComponent(h.term)}`} className="block bg-paper px-3 py-2 text-ink hover:bg-sticky">
                    <span className="block font-label text-[0.625rem] font-bold uppercase tracking-[0.16em]">
                      {aiStack.copy.reader.chapter} {ch?.n}
                    </span>
                    <span className="block font-aside text-lg font-light leading-snug">{h.title}</span>
                    <span className="mt-0.5 block font-typed text-xs leading-relaxed text-muted">{h.snippet}</span>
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
