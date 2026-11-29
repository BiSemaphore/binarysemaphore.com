import type { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { DeskPage } from "@/components/desk/desk-page";
import { HandLoop } from "@/components/desk/hand-loop";
import { countWord } from "@/components/desk/words";
import { InkFigure } from "@/components/field/figures";
import { Roadmap } from "@/components/ai-stack/roadmap";
import { aiStack, totalHours } from "@/lib/ai-stack";

export const metadata: Metadata = {
  title: "The AI engineering stack",
  description: "A 12-week study track for AI engineering: 17 chapters, 3 projects and a maths track, laid out as one interactive page.",
  alternates: { canonical: "/ai-stack" },
};

const c = aiStack.copy;
const wrap = "px-4 py-16 sm:px-8 sm:py-20";
const PROJECT_TONES = ["bg-sage", "bg-mist", "bg-paper-white"];

function Heading({ id, label, title }: { id: string; label: string; title: string[] }) {
  return (
    <div>
      <p className="font-label text-[0.8125rem] font-bold uppercase tracking-[0.14em]">{label}</p>
      <h2 id={id} className="mt-2 font-aside text-[clamp(2rem,4.8vw,3.5rem)] font-light leading-[1.05] tracking-[-0.03em] text-balance">
        {title[0]} <em className="italic">{title[1]}</em>
      </h2>
    </div>
  );
}

// The AI engineering study track as one page (docs/design-principles.md):
// the stack, the weeks and the chapters are interactive (components/ai-stack);
// the projects, the day, and the traps to avoid are objects on the desk.
export default function AiStackPage() {
  const dayTotal = aiStack.day.reduce((s, d) => s + d.minutes, 0);
  return (
    <DeskPage>
      <Header />
      <main className="flex-1 pb-16">
        <section className="px-4 pt-16 pb-6 sm:px-8 sm:pt-24">
          <div className="mx-auto flex max-w-6xl items-end justify-between gap-10">
            <div>
              <p className="font-label text-[0.8125rem] font-bold uppercase tracking-[0.14em]">{c.label}</p>
              <h1 className="mt-3 font-aside text-[clamp(2.75rem,7vw,5.5rem)] font-light leading-[1.02] tracking-[-0.03em] text-balance">
                {c.statement} <em className="italic">{c.aside}</em>
              </h1>
              <p className="mt-6 max-w-[60ch] text-lg leading-relaxed text-muted">{c.lead}</p>
              <p className="mt-6 font-aside text-[clamp(1.375rem,2.4vw,1.75rem)] font-light leading-snug">
                <HandLoop>{countWord(aiStack.chapters.length)}</HandLoop> chapters, {countWord(aiStack.projects.length)} projects, a maths module every week, about{" "}
                <span className="desk-hl text-ink">{totalHours} hours</span>.
              </p>
            </div>
            <InkFigure pose="think" color="var(--ink)" className="hidden h-32 shrink-0 md:block" />
          </div>
        </section>

        <Roadmap />

        <section aria-labelledby="projects-title" className={wrap}>
          <div className="mx-auto max-w-6xl">
            <Heading id="projects-title" label={c.projectsLabel} title={c.projectsTitle} />
            {/* Each project is the one before it, plus more: drawn as papers
                laid inside each other. */}
            <div className="mt-12">
              {aiStack.projects
                .slice()
                .reverse()
                .reduce<React.ReactNode>(
                  (inner, p) => (
                    <div className={`desk-object p-5 text-ink sm:p-7 ${PROJECT_TONES[p.n - 1]} ${p.n === 3 ? "" : "mt-6"}`}>
                      <p className="font-label text-xs font-bold uppercase tracking-[0.16em]">
                        project {p.n} · {p.month}
                      </p>
                      <h3 className="mt-1 font-aside text-[clamp(1.5rem,2.8vw,2.25rem)] font-light">{p.name}</h3>
                      <p className="mt-2 max-w-[62ch] font-typed text-sm leading-relaxed">{p.what}</p>
                      {inner}
                    </div>
                  ),
                  null,
                )}
            </div>
          </div>
        </section>

        <section aria-labelledby="day-title" className={wrap}>
          <div className="mx-auto max-w-6xl">
            <Heading id="day-title" label={c.dayLabel} title={c.dayTitle} />
            <ol className="desk-object mt-10 flex flex-col overflow-hidden bg-paper-white text-ink sm:flex-row">
              {aiStack.day.map((d, i) => (
                <li
                  key={d.what}
                  style={{ flexGrow: d.minutes }}
                  className={`basis-0 border-b border-dashed border-ink/40 p-4 last:border-0 sm:border-r sm:border-b-0 ${["bg-mist", "bg-sage", "bg-sticky", "bg-lavender", "bg-pear"][i]}`}
                >
                  <p className="font-aside text-3xl font-light">{d.minutes}′</p>
                  <p className="mt-1 font-typed text-xs leading-snug">{d.what}</p>
                </li>
              ))}
            </ol>
            <p className="mt-3 font-typed text-xs text-muted">
              {Math.floor(dayTotal / 60)}h {dayTotal % 60}m
            </p>
          </div>
        </section>

        <section aria-labelledby="avoid-title" className={wrap}>
          <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-2">
            <div>
              <Heading id="avoid-title" label={c.avoidLabel} title={c.avoidTitle} />
              <ul className="mt-8 space-y-3">
                {aiStack.avoid.map((a) => (
                  <li key={a} className="font-typed text-[0.9375rem]">
                    <span className="relative inline-block">
                      {a}
                      <span aria-hidden className="absolute inset-x-[-3%] top-[55%] h-[3px] -rotate-1 rounded-full bg-coral-mark" />
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="self-center" style={{ filter: "drop-shadow(0 14px 12px rgb(40 30 10 / 0.28))" }}>
              <p className="desk-curl -rotate-1 bg-sticky px-7 pt-6 pb-12 font-typed text-[0.9375rem] leading-relaxed text-ink">{c.edge}</p>
            </div>
          </div>
        </section>

        <section className={wrap}>
          <div className="mx-auto max-w-3xl bg-coral-mark px-6 py-12 text-center text-ink sm:px-10">
            <p className="desk-torn mx-auto -rotate-2 bg-paper-white px-6 py-5 font-aside text-[clamp(1.5rem,3.2vw,2.25rem)] font-light italic leading-tight">{c.goal}</p>
            <a href={aiStack.repo} target="_blank" rel="noreferrer noopener" className="mt-7 inline-flex min-h-11 items-center font-label text-sm font-bold uppercase tracking-[0.2em] underline underline-offset-4">
              {c.repoCta}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </section>
      </main>
      <Footer />
    </DeskPage>
  );
}
