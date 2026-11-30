import Link from "next/link";
import { aiStack, type Chapter } from "@/lib/ai-stack";
import type { ChapterBody } from "@/lib/chapters";
import { MdxBody } from "@/lib/mdx/runtime";
import { TONE_BG } from "@/components/desk/tones";
import { LAYER_TONE } from "@/components/ai-stack/layer-tone";
import { Tex } from "@/components/ai-stack/tex";
import { CheckYourself, DoneToggle } from "@/components/ai-stack/ticks";
import { Flow, Leaf } from "@/components/ai-stack/book/pager";
import { SectionList } from "@/components/ai-stack/book/section-list";

const c = aiStack.copy;
const r = c.reader;

/** A chapter in the book on /ai-stack; the #book keeps the book in view. */
export const chapterHref = (ch: Chapter, page?: "end") => `/ai-stack?chapter=${ch.slug}${page ? `&page=${page}` : ""}#book`;

function Label({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <p className={`font-label text-xs font-bold uppercase tracking-[0.16em] ${className}`}>{children}</p>;
}

/**
 * One chapter as pages: an opening page, the prose flowing over as many
 * pages as it needs, then the pages a chapter ends with (what to build, the
 * maths, and the checklist items it answers). A chapter that is not written
 * yet keeps the same frame, with what it will cover in place of the prose.
 */
export function ChapterPages({ chapter, body }: { chapter: Chapter; body: ChapterBody | null }) {
  const book = aiStack.books[chapter.book - 1];
  const next = aiStack.chapters[chapter.n];
  const checks = aiStack.checklist.flatMap((g) => g.items).filter((i) => i.chapters.includes(chapter.n));

  return (
    <>
      <Leaf label={`${r.chapter} ${chapter.n}`}>
        <div className="flex h-full flex-col justify-center">
          <Label>
            {r.book} {book.n} · {book.title}
          </Label>
          <p aria-hidden className="mt-8 font-aside text-[clamp(4rem,10vh,7rem)] font-light leading-none text-ink/25">
            {String(chapter.n).padStart(2, "0")}
          </p>
          <h2 className="mt-2 font-aside text-[clamp(2.25rem,5vh,3.25rem)] font-light leading-[1.05] tracking-[-0.03em] text-balance">{body?.title ?? chapter.title}</h2>
          <p className="mt-4 font-aside text-[1.25rem] font-light italic leading-snug text-muted">{body?.summary || chapter.what}</p>
          <p className="mt-4 font-typed text-xs text-muted">
            {chapter.weeks.length > 1 ? r.weeks : c.week} {chapter.weeks.join(" and ")} · {chapter.hours}
            {c.hours} · {chapter.depth}
            {body ? ` · ${body.readingMinutes} ${r.minutes}` : ""}
          </p>
          <div className={`desk-object mt-6 -rotate-1 px-5 py-4 text-ink ${TONE_BG[LAYER_TONE[chapter.layer]]}`}>
            <Label>{r.why}</Label>
            <p className="mt-1.5 font-typed text-sm leading-relaxed">{chapter.why}</p>
          </div>
        </div>
      </Leaf>

      {body ? (
        <Leaf label={aiStack.copy.book.inThis}>
          <SectionList />
        </Leaf>
      ) : null}

      {body ? (
        <Flow>
          <article className="thread">
            <MdxBody source={body.body} math />
          </article>
        </Flow>
      ) : (
        <Leaf>
          <Label>{r.soon}</Label>
          <p className="mt-4 font-typed text-[0.9375rem] leading-relaxed">{r.unwritten}</p>
          <ul className="mt-5 list-inside list-['-_'] space-y-1.5 font-typed text-[0.9375rem]">
            {chapter.inside.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <a href={`${aiStack.repo}/blob/main/ROADMAP.md`} target="_blank" rel="noreferrer noopener" className="mt-6 inline-flex min-h-11 items-center font-typed text-sm underline underline-offset-4">
            {r.notes}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </Leaf>
      )}

      <Leaf label={r.build}>
        <div style={{ filter: "drop-shadow(0 10px 8px rgb(40 30 10 / 0.25))" }}>
          <div className="desk-curl rotate-1 bg-marker px-6 pt-5 pb-10 text-ink">
            <h3 className="font-label text-xs font-bold uppercase tracking-[0.16em]">{r.build}</h3>
            <p className="mt-2 font-typed text-[0.9375rem] leading-relaxed">{chapter.build}</p>
          </div>
        </div>
        {chapter.maths.length ? (
          <>
            <h3 className="mt-8 font-aside text-[1.75rem] font-light tracking-[-0.02em]">{r.maths}</h3>
            <ul className="mt-3 space-y-3">
              {chapter.maths.map((n) => {
                const m = aiStack.maths[n - 1];
                return (
                  <li key={n} className="border-t border-dashed border-ink/30 pt-3">
                    <p className="font-label text-[0.6875rem] font-bold uppercase tracking-[0.16em]">
                      {r.mathsWeek} {n} · {m.title}
                    </p>
                    <span className="block max-w-full overflow-x-auto py-1 text-[0.95rem]">
                      <Tex tex={m.formula} display />
                    </span>
                    <p className="font-typed text-xs leading-relaxed text-muted">{m.why}</p>
                  </li>
                );
              })}
            </ul>
          </>
        ) : null}
      </Leaf>

      <Leaf label={r.check}>
        <h3 className="font-aside text-[1.75rem] font-light tracking-[-0.02em]">{r.check}</h3>
        <p className="mt-1 font-hand text-xl text-muted">{r.checkHint}</p>
        <div className="mt-4">
          {checks.length ? <CheckYourself items={checks.map((i) => i.text)} /> : null}
          <div className={checks.length ? "mt-3 border-t border-dashed border-ink/40 pt-3" : ""}>
            <DoneToggle n={chapter.n} />
          </div>
        </div>
        {next ? (
          <Link href={chapterHref(next)} className="desk-object group mt-8 block bg-paper p-5 text-ink">
            <Label>
              {r.next} &rarr; {r.chapter} {next.n}
            </Label>
            <span className="mt-1 block font-aside text-2xl font-light">
              <span className="desk-hl-hover">{next.title}</span>
            </span>
          </Link>
        ) : null}
      </Leaf>
    </>
  );
}
