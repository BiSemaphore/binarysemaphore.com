"use client";

import { aiStack } from "@/lib/ai-stack";
import { useBook } from "@/components/ai-stack/book/pager";

/**
 * The chapter's sections on its opening page, each with the page it starts
 * on. The pages are only known once the pager has laid the chapter out, so
 * this reads them from the pager rather than from the source.
 */
export function SectionList() {
  const { headings, goTo } = useBook();
  if (!headings.length) return null;
  return (
    <nav aria-label={aiStack.copy.book.inThis}>
      <h3 className="font-aside text-[1.75rem] font-light tracking-[-0.02em]">{aiStack.copy.book.inThis}</h3>
      <ol className="mt-4 border-l-2 border-coral-mark">
        {headings.map((h) => (
          <li key={h.id}>
            <button type="button" onClick={() => goTo(h.page)} className="flex min-h-9 w-full items-baseline justify-between gap-4 py-1 pl-3 text-left font-typed text-[0.875rem] leading-snug hover:bg-sticky">
              <span>{h.text}</span>
              <span aria-hidden className="mx-1 min-w-4 flex-1 translate-y-[-0.25em] border-b border-dotted border-ink/30" />
              <span className="shrink-0 tabular-nums text-muted">{h.page + 1}</span>
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
