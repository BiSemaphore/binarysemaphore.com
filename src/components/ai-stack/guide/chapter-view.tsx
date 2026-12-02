import Link from "next/link";
import { aiStack, type Chapter } from "@/lib/ai-stack";
import type { ChapterBody } from "@/lib/chapters";
import { MdxBody } from "@/lib/mdx/runtime";
import { TONE_BG } from "@/components/desk/tones";
import { LAYER_TONE } from "@/components/ai-stack/layer-tone";
import { Tex } from "@/components/ai-stack/tex";
import { CheckYourself, DoneToggle } from "@/components/ai-stack/ticks";
import { ChapterRail, ReadingBar } from "@/components/ai-stack/guide/chapter-rail";
import { sectionsOf } from "@/lib/chapter-sections";

const c = aiStack.copy;
const g = c.guide;
const ROMAN = ["I", "II", "III"];

export const chapterHref = (ch: Chapter) => `/ai-stack?chapter=${ch.slug}`;

function Label({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <p className={`font-label text-xs font-bold uppercase tracking-[0.16em] ${className}`}>{children}</p>;
}

/**
 * One chapter, as a focused page to read top to bottom: a breadcrumb that
 * says where it sits in the book, the sections down the side ticking off as
 * they are read, the prose with its diagrams, and an ending that says what
 * to build, what to check, and where to go next. No clocks anywhere: everyone
 * reads at their own pace.
 */
export async function ChapterView({ chapter, body }: { chapter: Chapter; body: ChapterBody | null }) {
  const part = aiStack.books[chapter.book - 1];
  const prev = aiStack.chapters[chapter.n - 2];
  const next = aiStack.chapters[chapter.n];
  const checks = aiStack.checklist.flatMap((x) => x.items).filter((i) => i.chapters.includes(chapter.n));
  const title = body?.title ?? chapter.title;
  const sections = body ? await sectionsOf(body.body) : [];

  return (
    <main className="flex-1 px-4 pb-24 sm:px-8">
      {body ? <ReadingBar /> : null}
      <div className="mx-auto max-w-6xl">
        <nav aria-label="Breadcrumb" className="pt-8">
          <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 font-typed text-xs text-muted">
            <li>
              <Link href="/ai-stack#chapters" className="underline-offset-4 hover:text-ink hover:underline">
                {g.crumbHome}
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li>
              {g.part} {ROMAN[part.n - 1]}: {part.title}
            </li>
            <li aria-hidden>/</li>
            <li aria-current="page" className="text-ink">
              {g.chapter} {chapter.n}
            </li>
          </ol>
        </nav>

        <header className="mt-8 grid gap-8 md:grid-cols-[minmax(0,1fr)_18rem] md:items-end">
          <div>
            <Label>
              {g.part} {ROMAN[part.n - 1]} · {g.chapter} {chapter.n} {g.of} {aiStack.chapters.length}
            </Label>
            <h1 className="mt-3 font-aside text-[clamp(2.5rem,6vw,4.25rem)] font-light leading-[1.04] tracking-[-0.03em] text-balance">{title}</h1>
            <p className="mt-4 max-w-[52ch] font-aside text-[clamp(1.25rem,2.2vw,1.5rem)] font-light italic leading-snug text-muted">{body?.summary || chapter.what}</p>
          </div>
          <div className={`desk-object -rotate-1 px-5 py-4 text-ink ${TONE_BG[LAYER_TONE[chapter.layer]]}`}>
            <Label className="text-[0.6875rem]">{c.reader.why}</Label>
            <p className="mt-1.5 font-typed text-sm leading-relaxed">{chapter.why}</p>
            {prev ? (
              <p className="mt-3 border-t border-dashed border-ink/40 pt-2 font-typed text-xs">
                {g.before}:{" "}
                <Link href={chapterHref(prev)} className="underline underline-offset-4">
                  {g.chapter} {prev.n}, {prev.title}
                </Link>
              </p>
            ) : null}
          </div>
        </header>

        <div className="mt-12 grid gap-10 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-14">
          <aside className="hidden lg:block">
            <div className="sticky top-24 max-h-[calc(100dvh-7rem)] overflow-y-auto">{body ? <ChapterRail slug={chapter.slug} n={chapter.n} title={title} /> : null}</div>
          </aside>

          <div className="min-w-0 max-w-3xl">
            {/* The contents, for screens too narrow for the rail beside the
                text: folded until opened, numbered like the headings. */}
            {sections.length ? (
              <details className="desk-object mb-10 bg-paper-white text-ink lg:hidden">
                <summary className="flex min-h-11 cursor-pointer items-center justify-between px-4 font-label text-xs font-bold uppercase tracking-[0.16em]">
                  {g.inThis} · {sections.length} {g.sections}
                </summary>
                <ol className="border-t border-dashed border-ink/40 px-4 py-2">
                  {sections.map((sec, i) => (
                    <li key={sec.id}>
                      <a href={`#${sec.id}`} className="flex min-h-10 items-baseline gap-3 py-1 font-typed text-[0.8125rem] leading-snug hover:bg-sticky">
                        <span className="w-9 shrink-0 tabular-nums text-ink/70">
                          {chapter.n}.{i + 1}
                        </span>
                        <span>{sec.text}</span>
                      </a>
                    </li>
                  ))}
                </ol>
              </details>
            ) : null}

            {body ? (
              <article className="thread chapter-numbered" style={{ "--ch": `"${chapter.n}."` } as React.CSSProperties}>
                <MdxBody source={body.body} math />
              </article>
            ) : (
              <div className="desk-object bg-paper-white p-6 text-ink sm:p-8">
                <Label>{g.soon}</Label>
                <p className="mt-3 font-typed text-[0.9375rem] leading-relaxed">{g.unwritten}</p>
                <ul className="mt-4 list-inside list-['-_'] space-y-1.5 font-typed text-[0.9375rem]">
                  {chapter.inside.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
                <a href={`${aiStack.repo}/blob/main/ROADMAP.md`} target="_blank" rel="noreferrer noopener" className="mt-5 inline-flex min-h-11 items-center font-typed text-sm underline underline-offset-4">
                  {c.reader.notes}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </div>
            )}

            <section aria-labelledby="end-title" className="mt-20 border-t-2 border-ink pt-10">
              <h2 id="end-title" className="font-aside text-[clamp(1.75rem,3.6vw,2.5rem)] font-light tracking-[-0.02em]">
                {g.endLabel}
              </h2>

              <div className="mt-8" style={{ filter: "drop-shadow(0 12px 10px rgb(40 30 10 / 0.25))" }}>
                <div className="desk-curl max-w-2xl rotate-1 bg-marker px-6 pt-5 pb-10 text-ink">
                  <h3 className="font-label text-xs font-bold uppercase tracking-[0.16em]">{c.reader.build}</h3>
                  <p className="mt-2 font-typed text-base leading-relaxed">{chapter.build}</p>
                </div>
              </div>

              {chapter.maths.length ? (
                <div className="mt-12">
                  <h3 className="font-aside text-2xl font-light">{c.reader.maths}</h3>
                  <ul className="mt-4 grid gap-4 sm:grid-cols-2">
                    {chapter.maths.map((m) => {
                      const x = aiStack.maths[m - 1];
                      return (
                        <li key={m} className="desk-object min-w-0 bg-paper-white p-5 text-ink">
                          <Label className="text-[0.6875rem]">
                            {g.mathsNote} {m}
                          </Label>
                          <p className="mt-1 font-aside text-lg font-light leading-snug">{x.title}</p>
                          <span className="block max-w-full overflow-x-auto py-3">
                            <Tex tex={x.formula} display />
                          </span>
                          <p className="font-typed text-xs leading-relaxed">{x.why}</p>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ) : null}

              <div className="mt-12">
                <h3 className="font-aside text-2xl font-light">{c.reader.check}</h3>
                <p className="mt-1 font-hand text-xl text-muted">{c.reader.checkHint}</p>
                <div className="desk-object mt-4 max-w-2xl bg-paper-white px-6 py-5 text-ink">
                  {checks.length ? <CheckYourself items={checks.map((i) => i.text)} /> : null}
                  <div className={checks.length ? "mt-3 border-t border-dashed border-ink/40 pt-3" : ""}>
                    <DoneToggle n={chapter.n} />
                  </div>
                </div>
              </div>

              <div className="mt-12 grid gap-4 sm:grid-cols-2">
                {next ? (
                  <Link href={chapterHref(next)} className="desk-object group order-last bg-sage p-5 text-ink sm:order-none">
                    <Label className="text-[0.6875rem]">{g.nextChapter} &rarr;</Label>
                    <span className="mt-1 block font-aside text-2xl font-light leading-snug">
                      <span className="desk-hl-hover">
                        {next.n}. {next.title}
                      </span>
                    </span>
                  </Link>
                ) : null}
                <Link href="/ai-stack#chapters" className="desk-object group bg-paper-white p-5 text-ink">
                  <Label className="text-[0.6875rem]">&larr; {g.backToMap}</Label>
                  <span className="mt-1 block font-typed text-sm">{g.backHint}</span>
                </Link>
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
