import Link from "next/link";
import { aiStack, type Chapter } from "@/lib/ai-stack";
import type { ChapterBody } from "@/lib/chapters";
import { MdxBody } from "@/lib/mdx/runtime";
import { TableOfContents } from "@/components/table-of-contents";
import { TONE_BG } from "@/components/desk/tones";
import { LAYER_TONE } from "@/components/ai-stack/request-path";
import { Tex } from "@/components/ai-stack/tex";
import { CheckYourself, DoneToggle } from "@/components/ai-stack/ticks";

const c = aiStack.copy;
const r = c.reader;

const href = (ch: Chapter) => `/ai-stack?chapter=${ch.slug}`;

function Label({ children }: { children: React.ReactNode }) {
  return <p className="font-label text-xs font-bold uppercase tracking-[0.16em]">{children}</p>;
}

/**
 * The contents of the whole book: three books, seventeen chapters, the one
 * you are on marked, the ones not written yet still listed (they are part of
 * the track) but quieter. The same list is the sticky rail on a wide screen
 * and a fold-out at the top on a narrow one.
 */
function Contents({ current, written }: { current: Chapter; written: Set<string> }) {
  return (
    <ol className="space-y-6">
      {aiStack.books.map((book) => (
        <li key={book.n}>
          <p className="font-label text-[0.6875rem] font-bold uppercase tracking-[0.16em]">
            {r.book} {book.n} · {book.title}
          </p>
          <ol className="mt-2 border-l-2 border-ink/15">
            {aiStack.chapters
              .filter((ch) => ch.book === book.n)
              .map((ch) => {
                const on = ch.n === current.n;
                const ready = written.has(ch.slug);
                return (
                  <li key={ch.n}>
                    <Link
                      href={href(ch)}
                      aria-current={on ? "page" : undefined}
                      className={`-ml-0.5 flex min-h-9 items-baseline gap-2 border-l-2 py-1.5 pl-3 font-typed text-[0.8125rem] leading-snug transition-colors ${
                        on ? "border-coral-mark text-ink" : "border-transparent hover:border-ink/40"
                      } ${ready || on ? "text-ink" : "text-subtle"}`}
                    >
                      <span className="w-5 shrink-0 tabular-nums text-muted">{ch.n}</span>
                      <span className={on ? "desk-hl" : ""}>
                        {ch.title}
                        {ready ? null : <span className="sr-only">, {r.soon}</span>}
                      </span>
                    </Link>
                  </li>
                );
              })}
          </ol>
        </li>
      ))}
    </ol>
  );
}

/**
 * One chapter of /ai-stack, read like a page of a book.
 *
 * The chapter's prose is a row in Postgres; everything around it (its place
 * in the book, its weeks, what to build, its maths and the checklist items it
 * answers) is configuration, so a chapter that is not written yet still gets
 * a useful page: what it covers and where the notes are.
 */
export function ChapterReader({ chapter, body, written }: { chapter: Chapter; body: ChapterBody | null; written: Set<string> }) {
  const book = aiStack.books[chapter.book - 1];
  const prev = aiStack.chapters[chapter.n - 2];
  const next = aiStack.chapters[chapter.n];
  const checks = aiStack.checklist.flatMap((g) => g.items).filter((i) => i.chapters.includes(chapter.n));

  return (
    <main className="flex-1 px-4 pb-24 sm:px-8">
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[15rem_minmax(0,1fr)] xl:grid-cols-[15rem_minmax(0,1fr)_12rem] xl:gap-12">
        <aside className="hidden lg:block">
          <nav aria-label={r.contents} className="sticky top-24 max-h-[calc(100dvh-7rem)] overflow-y-auto pt-12 pr-2 pb-8">
            <Link href="/ai-stack" className="mb-6 inline-flex min-h-11 items-center gap-2 font-typed text-sm text-muted hover:text-ink">
              <span aria-hidden>&larr;</span> {r.back}
            </Link>
            <Contents current={chapter} written={written} />
          </nav>
        </aside>

        <div className="min-w-0">
          <div className="pt-10 lg:hidden">
            <Link href="/ai-stack" className="inline-flex min-h-11 items-center gap-2 font-typed text-sm text-muted hover:text-ink">
              <span aria-hidden>&larr;</span> {r.back}
            </Link>
            <details className="desk-object mt-4 bg-paper-white text-ink">
              <summary className="flex min-h-11 cursor-pointer items-center px-4 font-label text-xs font-bold uppercase tracking-[0.16em]">{r.contents}</summary>
              <nav aria-label={r.contents} className="border-t border-dashed border-ink/40 p-4">
                <Contents current={chapter} written={written} />
              </nav>
            </details>
          </div>

          <header className="pt-10 lg:pt-16">
            <Label>
              {r.book} {book.n} · {r.chapter} {chapter.n} · {chapter.weeks.length > 1 ? r.weeks : c.week} {chapter.weeks.join(" and ")} · {chapter.hours}
              {c.hours} · {chapter.depth}
            </Label>
            <h1 className="mt-4 font-aside text-[clamp(2.5rem,6vw,4.25rem)] font-light leading-[1.05] tracking-[-0.03em] text-balance">{body?.title ?? chapter.title}</h1>
            <p className="mt-5 max-w-[56ch] font-aside text-[clamp(1.25rem,2.2vw,1.5rem)] font-light italic leading-snug text-muted">{body?.summary || chapter.what}</p>
            <div className="mt-8 flex flex-wrap items-start gap-6">
              <div className={`desk-object max-w-xl -rotate-1 px-6 py-5 text-ink ${TONE_BG[LAYER_TONE[chapter.layer]]}`}>
                <Label>{r.why}</Label>
                <p className="mt-2 font-typed text-[0.9375rem] leading-relaxed">{chapter.why}</p>
              </div>
              {body ? (
                <p className="font-typed text-xs text-muted">
                  {body.readingMinutes} {r.minutes}
                </p>
              ) : null}
            </div>
          </header>

          <div className="relative mt-12">
            <div aria-hidden className="desk-object absolute inset-0 hidden translate-x-3 translate-y-3 rotate-[0.8deg] bg-sticky sm:block" />
            <div className="desk-object relative bg-paper-white px-6 pt-10 pb-12 text-ink sm:px-14 sm:pt-14 sm:pb-16">
              {body ? (
                <article className="thread">
                  <MdxBody source={body.body} math />
                </article>
              ) : (
                <div className="font-typed text-[0.9375rem] leading-relaxed">
                  <p>{r.unwritten}</p>
                  <ul className="mt-5 list-inside list-['-_'] space-y-1">
                    {chapter.inside.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                  <a href={`${aiStack.repo}/blob/main/ROADMAP.md`} target="_blank" rel="noreferrer noopener" className="mt-6 inline-flex min-h-11 items-center underline underline-offset-4">
                    {r.notes}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </div>
              )}
            </div>
          </div>

          <section aria-labelledby="build-title" className="mt-16" style={{ filter: "drop-shadow(0 12px 10px rgb(40 30 10 / 0.28))" }}>
            <div className="desk-curl max-w-2xl rotate-1 bg-marker px-7 pt-6 pb-12 text-ink">
              <h2 id="build-title" className="font-label text-xs font-bold uppercase tracking-[0.16em]">
                {r.build}
              </h2>
              <p className="mt-2 font-typed text-base leading-relaxed">{chapter.build}</p>
            </div>
          </section>

          {chapter.maths.length ? (
            <section aria-labelledby="ch-maths-title" className="mt-16">
              <h2 id="ch-maths-title" className="font-aside text-[clamp(1.75rem,3.6vw,2.5rem)] font-light tracking-[-0.02em]">
                {r.maths}
              </h2>
              <ul className="mt-6 grid gap-5 sm:grid-cols-2">
                {chapter.maths.map((n) => {
                  const m = aiStack.maths[n - 1];
                  return (
                    <li key={n} className="desk-object bg-paper-white p-5 text-ink">
                      <Label>
                        {r.mathsWeek} {n}
                      </Label>
                      <p className="mt-1 font-aside text-xl font-light leading-snug">{m.title}</p>
                      <span className="block overflow-x-auto py-3">
                        <Tex tex={m.formula} display />
                      </span>
                      <p className="font-typed text-sm leading-relaxed">{m.why}</p>
                      <Link href={`/ai-stack#maths-${n}`} className="mt-3 inline-flex min-h-11 items-center font-typed text-sm underline underline-offset-4">
                        {c.mathsPractice}: {c.week} {n}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ) : null}

          <section aria-labelledby="check-title" className="mt-16">
            <h2 id="check-title" className="font-aside text-[clamp(1.75rem,3.6vw,2.5rem)] font-light tracking-[-0.02em]">
              {r.check}
            </h2>
            <p className="mt-2 font-hand text-2xl text-muted">{r.checkHint}</p>
            <div className="desk-object mt-6 max-w-2xl bg-paper-white px-6 py-5 text-ink">
              {checks.length ? <CheckYourself items={checks.map((i) => i.text)} /> : null}
              <div className={checks.length ? "mt-3 border-t border-dashed border-ink/40 pt-3" : ""}>
                <DoneToggle n={chapter.n} />
              </div>
            </div>
          </section>

          <nav aria-label={`${r.prev} / ${r.next}`} className="mt-16 grid gap-4 sm:grid-cols-2">
            {prev ? (
              <Link href={href(prev)} className="desk-object group bg-paper-white p-5 text-ink">
                <Label>&larr; {r.prev}</Label>
                <span className="mt-1 block font-aside text-xl font-light">
                  <span className="desk-hl-hover">
                    {prev.n}. {prev.title}
                  </span>
                </span>
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link href={href(next)} className="desk-object group bg-paper-white p-5 text-right text-ink">
                <Label>{r.next} &rarr;</Label>
                <span className="mt-1 block font-aside text-xl font-light">
                  <span className="desk-hl-hover">
                    {next.n}. {next.title}
                  </span>
                </span>
              </Link>
            ) : null}
          </nav>
        </div>

        <aside className="hidden xl:block">
          <div className="sticky top-24 pt-16">
            <TableOfContents />
          </div>
        </aside>
      </div>
    </main>
  );
}
