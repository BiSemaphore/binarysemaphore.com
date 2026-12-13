import Link from "next/link";
import { aiStack, type Chapter } from "@/lib/ai-stack";
import { getWrittenChapters, type ChapterBody } from "@/lib/chapters";
import { MdxBody } from "@/lib/mdx/runtime";
import { TONE_BG } from "@/components/desk/tones";
import { LAYER_TONE } from "@/components/ai-stack/layer-tone";
import { Tex } from "@/components/ai-stack/tex";
import { CheckYourself, DoneToggle } from "@/components/ai-stack/ticks";
import { ChapterRail, ReadingBar } from "@/components/ai-stack/guide/chapter-rail";
import { ChapterTrail } from "@/components/ai-stack/guide/chapter-trail";
import { AskAi } from "@/components/ai-stack/guide/ask-ai";
import { sectionsOf } from "@/lib/chapter-sections";
import { ROMAN } from "@/lib/guide-tree";
import { ArrowRightIcon, ArrowUpRightIcon, ChevronDownIcon } from "@/components/icons";

const c = aiStack.copy;
const g = c.guide;

export const chapterHref = (ch: Chapter) => `/ai-stack?chapter=${ch.slug}`;

/** A small setup line in the home page's voice, with the coral dot. */
function Setup({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={`flex items-center gap-2.5 text-sm font-medium text-subtle ${className}`}>
      <span aria-hidden className="size-2 rounded-full bg-coral-mark" />
      {children}
    </p>
  );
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
  // The next chapter, if a reader can open it; an unwritten one is a stub,
  // so the end of a chapter sends them back to the contents instead.
  const following = aiStack.chapters[chapter.n];
  const next = following && (await getWrittenChapters()).has(following.slug) ? following : undefined;
  const checks = aiStack.checklist.flatMap((x) => x.items).filter((i) => i.chapters.includes(chapter.n));
  const title = body?.title ?? chapter.title;
  const sections = body ? await sectionsOf(body.body) : [];

  return (
    <main className="flex-1 px-4 pb-24 sm:px-8">
      {body ? <ReadingBar /> : null}
      <div className="mx-auto max-w-6xl">
        <nav id="top" aria-label="Breadcrumb" className="scroll-mt-24 pt-8">
          <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-subtle">
            <li>
              <Link href="/ai-stack#chapters" className="underline-offset-4 hover:text-foreground hover:underline">
                {g.crumbHome}
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li>
              {g.part} {ROMAN[part.n - 1]}, {part.title}
            </li>
            <li aria-hidden>/</li>
            <li aria-current="page" className="text-foreground">
              {g.chapterCap} {chapter.n}
            </li>
          </ol>
        </nav>

        {/* The title in the home page's two voices: the chapter in bold sans,
            what it is about in light serif italic. */}
        <header className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-8">
          <div className="lg:col-span-8">
            <Setup>
              {g.part} {ROMAN[part.n - 1]} · {g.chapter} {chapter.n} {g.of} {aiStack.chapters.length}
            </Setup>
            <h1 className="soft-emboss mt-4 text-balance font-punch text-[clamp(2.75rem,6.4vw,5rem)] font-extrabold leading-[0.98] tracking-[-0.05em] text-foreground">{title}</h1>
            <p className="mt-5 max-w-[40ch] font-punch text-[clamp(1.375rem,2.6vw,1.875rem)] font-light leading-snug tracking-[-0.015em] text-muted">{body?.summary || chapter.what}</p>
          </div>
          <div className={`soft-raised rounded-app p-6 text-ink lg:col-span-4 ${TONE_BG[LAYER_TONE[chapter.layer]]}`}>
            <p className="text-sm font-medium">{c.reader.why}</p>
            <p className="mt-2 text-[1rem] leading-relaxed">{chapter.why}</p>
            {prev ? (
              <p className="mt-4 border-t border-ink/15 pt-3 text-sm">
                {g.before}:{" "}
                <Link href={chapterHref(prev)} className="font-semibold underline underline-offset-4">
                  {g.chapter} {prev.n}, {prev.title}
                </Link>
              </p>
            ) : null}
          </div>
        </header>

        <div className="mt-14 grid gap-10 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-14">
          <aside className="hidden lg:block">
            <div className="sticky top-24 max-h-[calc(100dvh-7rem)] overflow-y-auto">{body ? <ChapterRail slug={chapter.slug} n={chapter.n} title={title} /> : null}</div>
          </aside>

          <div className="min-w-0 max-w-3xl">
            {/* The contents, for screens too narrow for the rail beside the
                text: folded until opened, numbered like the headings. */}
            {sections.length ? (
              <details className="group mb-10 rounded-[1.25rem] bg-inset text-foreground lg:hidden">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 text-[0.9375rem] font-semibold [&::-webkit-details-marker]:hidden">
                  <span>
                    {g.inThis} <span className="font-normal text-muted">· {sections.length} {g.sections}</span>
                  </span>
                  <ChevronDownIcon className="size-4 shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none" />
                </summary>
                <ol className="border-t border-border px-5 py-2">
                  {sections.map((sec, i) => (
                    <li key={sec.id}>
                      <a href={`#${sec.id}`} className="flex min-h-11 items-baseline gap-3 py-2 text-[0.9375rem] leading-snug">
                        <span className="w-9 shrink-0 font-mono text-xs tabular-nums text-subtle">
                          {chapter.n}.{i + 1}
                        </span>
                        <span>{sec.text}</span>
                      </a>
                    </li>
                  ))}
                </ol>
              </details>
            ) : null}

            {body ? <ChapterTrail slug={chapter.slug} n={chapter.n} /> : null}

            {body ? (
              <article className="thread chapter-numbered" style={{ "--ch": `"${chapter.n}."` } as React.CSSProperties}>
                <MdxBody source={body.body} math />
              </article>
            ) : (
              <div className="soft-raised rounded-app bg-inset p-7 text-foreground sm:p-9">
                <Setup>{g.soon}</Setup>
                <p className="mt-4 text-[1.0625rem] leading-relaxed">{g.unwritten}</p>
                <ul className="mt-5 space-y-2 text-[1rem] leading-relaxed">
                  {chapter.inside.map((x) => (
                    <li key={x} className="flex gap-3">
                      <span aria-hidden className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-ink" />
                      {x}
                    </li>
                  ))}
                </ul>
                <a href={`${aiStack.repo}/blob/main/ROADMAP.md`} target="_blank" rel="noreferrer noopener" className="mt-6 inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-semibold underline underline-offset-4">
                  {c.reader.notes}
                  <ArrowUpRightIcon className="size-4" />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </div>
            )}

            <section aria-labelledby="end-title" className="mt-24 border-t border-border pt-12">
              <h2 id="end-title" className="text-balance text-[clamp(2rem,4.2vw,3rem)] leading-[1.04] text-foreground">
                <span className="soft-emboss font-punch font-extrabold tracking-[-0.04em]">{g.endTitle[0]}</span>{" "}
                <span className="font-punch font-light tracking-[-0.035em]">{g.endTitle[1]}</span>
              </h2>

              <div className="mt-10 soft-raised rounded-app bg-sticky p-7 text-ink sm:p-9">
                <h3 className="text-sm font-medium">{c.reader.build}</h3>
                <p className="mt-3 max-w-[56ch] text-[1.125rem] leading-relaxed">{chapter.build}</p>
              </div>

              {chapter.maths.length ? (
                <div className="mt-14">
                  <h3 className="font-punch text-[1.5rem] font-extrabold tracking-[-0.03em]">{c.reader.maths}</h3>
                  <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                    {chapter.maths.map((m) => {
                      const x = aiStack.maths[m - 1];
                      return (
                        <li key={m} className="min-w-0 soft-raised rounded-app bg-inset p-6 text-ink">
                          <p className="font-mono text-xs">
                            {g.mathsNote} {m}
                          </p>
                          <p className="mt-2 font-punch text-lg font-extrabold leading-snug tracking-[-0.02em]">{x.title}</p>
                          <span className="block max-w-full overflow-x-auto py-3">
                            <Tex tex={x.formula} display />
                          </span>
                          <p className="text-sm leading-relaxed">{x.why}</p>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ) : null}

              <div className="mt-14">
                <h3 className="font-punch text-[1.5rem] font-extrabold tracking-[-0.03em]">{c.reader.check}</h3>
                <p className="mt-2 max-w-[56ch] text-[1rem] leading-relaxed text-muted">{c.reader.checkHint}</p>
                <div className="mt-5 max-w-2xl soft-raised rounded-app bg-inset px-6 py-5 text-ink">
                  {checks.length ? <CheckYourself items={checks.map((i) => i.text)} /> : null}
                  <div className={checks.length ? "mt-3 border-t border-ink/10 pt-3" : ""}>
                    <DoneToggle slug={chapter.slug} />
                  </div>
                </div>
              </div>

              <div id="ask-ai" className="mt-14 scroll-mt-24">
                <AskAi n={chapter.n} slug={chapter.slug} chapter={title} what={chapter.what} sections={sections} />
              </div>

              <div className="mt-14 grid gap-3 sm:grid-cols-2">
                {next ? (
                  <Link href={chapterHref(next)} className="group order-last flex items-center gap-4 soft-raised rounded-app bg-sage p-6 text-ink sm:order-none">
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium">{g.nextChapter}</span>
                      <span className="mt-1 block font-punch text-[1.375rem] font-extrabold leading-tight tracking-[-0.03em]">
                        {next.n}. {next.title}
                      </span>
                    </span>
                    <ArrowRightIcon className="size-5 shrink-0 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
                  </Link>
                ) : null}
                <Link href="/ai-stack#chapters" className="group flex items-center gap-4 soft-raised rounded-app p-6 text-foreground">
                  <span className="min-w-0 flex-1">
                    <span className="block text-[1.0625rem] font-semibold">{g.backToMap}</span>
                    <span className="mt-1 block text-sm text-muted">{g.backHint}</span>
                  </span>
                </Link>
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
