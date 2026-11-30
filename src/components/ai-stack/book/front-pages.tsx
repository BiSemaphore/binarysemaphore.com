import Link from "next/link";
import { aiStack, totalHours } from "@/lib/ai-stack";
import { HandLoop } from "@/components/desk/hand-loop";
import { countWord } from "@/components/desk/words";
import { InkFigure } from "@/components/field/figures";
import { Tex } from "@/components/ai-stack/tex";
import { ChecklistSpread } from "@/components/ai-stack/ticks";
import { Leaf } from "@/components/ai-stack/book/pager";
import { AskDeck, ContinueReading, DoneMark, Label, MathsSpread, ProgressNote, RequestSpread, SPREAD, SpreadTitle, StackSpread, WeeksSpread } from "@/components/ai-stack/book/front-parts";

const c = aiStack.copy;
const b = c.book;
const PROJECT_TONES = ["bg-sage", "bg-mist", "bg-paper-white"];
const DAY_TONES = ["bg-mist", "bg-sage", "bg-sticky", "bg-lavender", "bg-pear"];

/** One book's chapters on the contents page. */
function BookList({ n, written }: { n: 1 | 2 | 3; written: Set<string> }) {
  const book = aiStack.books[n - 1];
  return (
    <section>
      <div className="border-b-2 border-ink pb-1.5">
        <Label className="text-[0.6875rem]">
          {c.reader.book} {book.n} · {book.month}
        </Label>
        <h3 className="mt-0.5 font-aside text-xl font-light">{book.title}</h3>
      </div>
      <ol className="mt-1">
        {aiStack.chapters
          .filter((ch) => ch.book === book.n)
          .map((ch) => {
            const ready = written.has(ch.slug);
            return (
              <li key={ch.n}>
                <Link href={`/ai-stack?chapter=${ch.slug}`} className="group flex min-h-8 items-baseline gap-2 py-0.5 font-typed text-[0.8125rem] leading-snug">
                  <span className="w-5 shrink-0 tabular-nums text-muted">{ch.n}</span>
                  <span className={ready ? "text-ink" : "text-subtle"}>
                    <span className="desk-hl-hover">{ch.title}</span>
                    {ready ? null : <span className="ml-1 text-[0.6875rem]">({c.reader.soon})</span>}
                  </span>
                  <span aria-hidden className="mx-1 min-w-4 flex-1 translate-y-[-0.25em] border-b border-dotted border-ink/25" />
                  <span className="shrink-0 font-typed text-[0.6875rem] text-muted">
                    {c.week} {ch.weeks.join(", ")}
                  </span>
                  <DoneMark n={ch.n} />
                </Link>
              </li>
            );
          })}
      </ol>
      <p className="mt-1.5 font-typed text-xs leading-relaxed text-muted">
        {c.deliverable}: {book.deliverable}
      </p>
    </section>
  );
}

/**
 * The front of the book: the cover, how to read it, the contents, and the
 * track itself as spreads (the stack, one request, the weeks, the projects,
 * the day, the maths, the checklist, the questions and the traps). Each is
 * designed to fit one page or one spread; on a small phone a page that does
 * not fit scrolls inside itself rather than the whole screen moving.
 */
export function FrontPages({ written }: { written: Set<string> }) {
  const dayTotal = aiStack.day.reduce((s, d) => s + d.minutes, 0);
  return (
    <>
      <Leaf label={b.cover} className="bg-mist">
        <div className="flex h-full flex-col">
          <Label>{c.label}</Label>
          <h1 className="mt-6 font-aside text-[clamp(2.75rem,7vh,4.5rem)] font-light leading-[1.02] tracking-[-0.03em] text-balance">
            {c.statement} <em className="italic">{c.aside}</em>
          </h1>
          <p className="mt-6 font-aside text-[1.375rem] font-light leading-snug">
            <HandLoop>{countWord(aiStack.chapters.length)}</HandLoop> chapters, {countWord(aiStack.projects.length)} projects, a maths module every week, about{" "}
            <span className="desk-hl text-ink">{totalHours} hours</span>.
          </p>
          <div className="mt-auto flex items-end justify-between gap-6">
            <p className="font-typed text-xs">binary semaphore</p>
            <InkFigure pose="think" color="var(--ink)" className="h-28 shrink-0" />
          </div>
        </div>
      </Leaf>

      <Leaf label={b.front}>
        <div className="flex h-full flex-col">
          <p className="font-typed text-[0.9375rem] leading-relaxed">{c.lead}</p>
          <p className="mt-6 font-aside text-[1.375rem] font-light italic leading-snug">{c.goal}</p>
          <p className="mt-6 font-typed text-xs leading-relaxed text-muted">{b.keys}</p>
          <div className="mt-8">
            <ContinueReading />
          </div>
        </div>
      </Leaf>

      <Leaf span={2} label={b.contents}>
        <div className={SPREAD}>
          <div>
            <SpreadTitle label={b.contents} title={c.chaptersTitle} />
            <div className="mt-4 space-y-5">
              <BookList n={1} written={written} />
              <BookList n={2} written={written} />
            </div>
          </div>
          <div className="flex flex-col gap-6">
            <BookList n={3} written={written} />
            <ProgressNote />
          </div>
        </div>
      </Leaf>

      <Leaf span={2} label={c.stackLabel}>
        <StackSpread />
      </Leaf>

      <Leaf span={2} label={c.requestLabel}>
        <RequestSpread />
      </Leaf>

      <Leaf span={2} label={c.weeksLabel}>
        <WeeksSpread />
      </Leaf>

      <Leaf label={c.projectsLabel}>
        <SpreadTitle label={c.projectsLabel} title={c.projectsTitle} />
        {/* Each project is the one before it, plus more: papers laid inside
            each other. */}
        <div className="mt-6">
          {aiStack.projects
            .slice()
            .reverse()
            .reduce<React.ReactNode>(
              (inner, p) => (
                <div className={`desk-object p-4 text-ink ${PROJECT_TONES[p.n - 1]} ${p.n === 3 ? "" : "mt-4"}`}>
                  <Label className="text-[0.6875rem]">
                    project {p.n} · {p.month}
                  </Label>
                  <h3 className="mt-1 font-aside text-xl font-light">{p.name}</h3>
                  <p className="mt-1 font-typed text-xs leading-relaxed">{p.what}</p>
                  {inner}
                </div>
              ),
              null,
            )}
        </div>
      </Leaf>

      <Leaf label={c.dayLabel}>
        <SpreadTitle label={c.dayLabel} title={c.dayTitle} />
        <ol className="desk-object mt-6 flex flex-col overflow-hidden bg-paper-white text-ink">
          {aiStack.day.map((d, i) => (
            <li key={d.what} style={{ minHeight: `${d.minutes * 0.11}rem` }} className={`flex items-baseline gap-4 border-b border-dashed border-ink/40 px-4 py-3 last:border-0 ${DAY_TONES[i]}`}>
              <span className="w-12 shrink-0 font-aside text-2xl font-light">{d.minutes}′</span>
              <span className="font-typed text-sm leading-snug">{d.what}</span>
            </li>
          ))}
        </ol>
        <p className="mt-2 font-typed text-xs text-muted">
          {Math.floor(dayTotal / 60)}h {dayTotal % 60}m
        </p>
      </Leaf>

      <Leaf span={2} label={c.mathsLabel}>
        <MathsSpread formulas={aiStack.maths.map((m) => <Tex key={m.n} tex={m.formula} display />)} />
      </Leaf>

      <Leaf span={2} label={c.checkLabel}>
        <ChecklistSpread />
      </Leaf>

      <Leaf label={c.askLabel}>
        <AskDeck />
      </Leaf>

      <Leaf label={c.avoidLabel}>
        <div className="flex h-full flex-col">
          <SpreadTitle label={c.avoidLabel} title={c.avoidTitle} />
          <ul className="mt-6 space-y-3">
            {aiStack.avoid.map((a) => (
              <li key={a} className="font-typed text-[0.9375rem]">
                <span className="relative inline-block">
                  {a}
                  <span aria-hidden className="absolute inset-x-[-3%] top-[55%] h-[3px] -rotate-1 rounded-full bg-coral-mark" />
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-auto pt-8" style={{ filter: "drop-shadow(0 10px 8px rgb(40 30 10 / 0.25))" }}>
            <p className="desk-curl -rotate-1 bg-sticky px-6 pt-5 pb-10 font-typed text-sm leading-relaxed text-ink">{c.edge}</p>
          </div>
          <div className="pt-6">
            <a href={aiStack.repo} target="_blank" rel="noreferrer noopener" className="inline-flex min-h-11 items-center font-typed text-sm underline underline-offset-4">
              {c.repoCta}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </div>
      </Leaf>
    </>
  );
}

