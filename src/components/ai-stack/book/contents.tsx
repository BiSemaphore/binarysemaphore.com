import Link from "next/link";
import { aiStack } from "@/lib/ai-stack";
import { chapterHref } from "@/components/ai-stack/book/chapter-pages";

const b = aiStack.copy.book;

/**
 * The whole book's contents, for the drawer: the front matter, then the
 * three books and their chapters, with the open one marked and the ones not
 * written yet quieter (they are part of the track, so they stay listed).
 */
export function Contents({ current, written }: { current: string; written: Set<string> }) {
  return (
    <div className="space-y-6">
      <Link
        href="/ai-stack?page=1"
        aria-current={current === "front" ? "page" : undefined}
        className={`flex min-h-9 items-center border-l-2 pl-3 font-typed text-[0.8125rem] ${current === "front" ? "border-coral-mark" : "border-transparent hover:border-ink/40"}`}
      >
        <span className={current === "front" ? "desk-hl" : ""}>{b.front}</span>
      </Link>
      {aiStack.books.map((book) => (
        <div key={book.n}>
          <p className="font-label text-[0.6875rem] font-bold uppercase tracking-[0.16em]">
            {aiStack.copy.reader.book} {book.n} · {book.title}
          </p>
          <ol className="mt-2 border-l-2 border-ink/15">
            {aiStack.chapters
              .filter((ch) => ch.book === book.n)
              .map((ch) => {
                const on = ch.slug === current;
                const ready = written.has(ch.slug);
                return (
                  <li key={ch.n}>
                    <Link
                      href={chapterHref(ch)}
                      aria-current={on ? "page" : undefined}
                      className={`-ml-0.5 flex min-h-9 items-baseline gap-2 border-l-2 py-1.5 pl-3 font-typed text-[0.8125rem] leading-snug ${
                        on ? "border-coral-mark" : "border-transparent hover:border-ink/40"
                      } ${ready || on ? "text-ink" : "text-subtle"}`}
                    >
                      <span className="w-5 shrink-0 tabular-nums text-muted">{ch.n}</span>
                      <span className={on ? "desk-hl" : ""}>
                        {ch.title}
                        {ready ? null : <span className="sr-only">, {aiStack.copy.reader.soon}</span>}
                      </span>
                    </Link>
                  </li>
                );
              })}
          </ol>
        </div>
      ))}
    </div>
  );
}
