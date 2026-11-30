import type { Metadata } from "next";
import Link from "next/link";
import { listDocuments } from "@/lib/admin/documents";
import { adminBase } from "@/lib/admin/paths";
import { aiStack } from "@/lib/ai-stack";
import { PageHead, StatusChip, When } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Chapters" };

/**
 * The /ai-stack book, in its own order.
 *
 * The list is the seventeen chapters from `src/lib/ai-stack.ts`, not the rows:
 * the book's order, numbers and weeks are configuration, and a row only holds
 * what is written. A chapter with no row shows as not started, so the page
 * answers "what is left to write", which is the question it gets opened for.
 *
 * There is no "new chapter" form. A chapter starts as a row inserted with its
 * slug from the config; one typed into a form here would have no place in the
 * book and would never be shown.
 */
export default async function AdminChapters() {
  const [rows, base] = await Promise.all([listDocuments("chapter"), adminBase()]);
  const bySlug = new Map(rows.map((r) => [r.slug, r]));
  const written = rows.filter((r) => r.status === "published").length;

  return (
    <div className="max-w-4xl">
      <PageHead title="Chapters">
        {written} of {aiStack.chapters.length} chapters of the AI stack book are
        published. Read at /ai-stack?chapter=slug; one written here is live on
        the next request.
      </PageHead>

      {aiStack.books.map((book) => (
        <section key={book.n} className="mt-8">
          <h2 className="font-mono text-[0.65rem] uppercase tracking-[0.18em] text-muted">
            Book {book.n} · {book.title}
          </h2>
          <ul className="mt-3 divide-y divide-border border-y border-border">
            {aiStack.chapters
              .filter((ch) => ch.book === book.n)
              .map((ch) => {
                const row = bySlug.get(ch.slug);
                const label = (
                  <>
                    <span className="min-w-0">
                      <span className="block truncate text-sm text-foreground">
                        {ch.n}. {row?.title ?? ch.title}
                      </span>
                      <span className="mt-0.5 block truncate font-mono text-xs text-subtle">
                        ?chapter={ch.slug}
                      </span>
                    </span>
                    <span className="hidden justify-self-end text-xs tabular-nums text-subtle sm:block">
                      {row ? `${row.reading_minutes} min` : ""}
                    </span>
                    <span className="hidden justify-self-end text-xs text-subtle sm:block">
                      {row ? <When iso={row.updated_at} /> : null}
                    </span>
                    <span className="justify-self-end">
                      {row ? (
                        <StatusChip status={row.status} />
                      ) : (
                        <span className="text-xs text-subtle">not started</span>
                      )}
                    </span>
                  </>
                );
                const grid =
                  "grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1 px-1 py-3.5 sm:grid-cols-[1fr_4rem_7rem_6.5rem]";
                return (
                  <li key={ch.slug}>
                    {row ? (
                      <Link
                        href={`${base}/documents/${row.id}`}
                        className={`${grid} transition-colors hover:bg-card-hover`}
                      >
                        {label}
                      </Link>
                    ) : (
                      <div className={grid}>{label}</div>
                    )}
                  </li>
                );
              })}
          </ul>
        </section>
      ))}
    </div>
  );
}
