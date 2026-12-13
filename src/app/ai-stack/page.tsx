import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { DeskPage } from "@/components/desk/desk-page";
import { TwoVoiceHeading } from "@/components/two-voice-heading";
import { RequestPath } from "@/components/ai-stack/request-path";
import { Checklist } from "@/components/ai-stack/ticks";
import { ChapterView } from "@/components/ai-stack/guide/chapter-view";
import { ChapterMap, QuestionsPanel, Shelf, StackPanel, StartButtons, WhereYouAre } from "@/components/ai-stack/guide/landing";
import { MathsPanel, TrapsPanel } from "@/components/ai-stack/guide/panels";
import { BookSearch } from "@/components/ai-stack/guide/search";
import { aiStack } from "@/lib/ai-stack";
import { getChapter, getGuideIndex } from "@/lib/chapters";
// Chapters and the maths notes typeset formulas with KaTeX on the server;
// this is the stylesheet that lays them out. Only this route loads it.
import "katex/dist/katex.min.css";

type Search = Promise<{ chapter?: string | string[] }>;

const c = aiStack.copy;
const g = c.guide;

// The three how-to blocks: one soft colour each, and only the strip's outer
// corners round (phone: a column; from sm: a row).
const HOW_TONE = ["bg-sage", "bg-lavender", "bg-pear"];
const HOW_CORNERS = ["rounded-t-app sm:rounded-tr-none sm:rounded-l-app", "", "rounded-b-app sm:rounded-bl-none sm:rounded-r-app"];

function chapterFor(param: string | string[] | undefined) {
  const slug = Array.isArray(param) ? param[0] : param;
  if (slug === undefined) return undefined;
  return aiStack.chapters.find((ch) => ch.slug === slug) ?? null;
}

// One route: the guide at /ai-stack, and each chapter at
// /ai-stack?chapter=slug, its own canonical URL so it can be found and linked.
export async function generateMetadata({ searchParams }: { searchParams: Search }): Promise<Metadata> {
  const chapter = chapterFor((await searchParams).chapter);
  if (!chapter) {
    return {
      title: `${g.title} ${g.aside.replace(/\.$/, "")} · ${g.label}`,
      description: "A field guide to building software with a model inside it: twenty-two chapters in four parts (the fourth being written), with diagrams you can click through. Read at your own pace.",
      alternates: { canonical: "/ai-stack" },
    };
  }
  return {
    title: `${chapter.title} · ${g.title} ${g.aside.replace(/\.$/, "")}`,
    description: `${chapter.what} ${chapter.why}`,
    alternates: { canonical: `/ai-stack?chapter=${chapter.slug}` },
  };
}

// A section heading in the home page's two voices, with its one-line hint.
function Heading({ id, label, title, hint }: { id: string; label: string; title: string[]; hint?: string }) {
  return (
    <div>
      <TwoVoiceHeading id={id} label={label} statement={title[0]} aside={title[1]} />
      {hint ? <p className="mt-4 max-w-[52ch] text-[1.0625rem] leading-relaxed text-muted">{hint}</p> : null}
    </div>
  );
}

/**
 * The AI engineering stack as a guide a newcomer can follow: what this is and
 * how to use it, where you are, then the chapters in order (the path), then a
 * shelf of reference pieces to come back to. Organised like a book (parts,
 * chapters, sections, read in order) without pretending to be one, and with
 * no clocks: everyone reads at their own pace.
 */
export default async function AiStackPage({ searchParams }: { searchParams: Search }) {
  const chapter = chapterFor((await searchParams).chapter);
  if (chapter === null) notFound();

  if (chapter) {
    const body = await getChapter(chapter.slug);
    return (
      <DeskPage>
        <Header />
        <ChapterView chapter={chapter} body={body} />
        <Footer />
      </DeskPage>
    );
  }

  const { contents, links } = await getGuideIndex();
  return (
    <DeskPage>
      <Header />
      <main className="flex-1 pb-16">
        <section className="px-4 pt-10 pb-10 sm:px-8 sm:pt-20">
          <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-12 lg:items-center lg:gap-8">
            {/* The home hero's two voices (.agents/skills/app-feel): the
                subject in bold sans, the promise in light serif italic. */}
            <div className="lg:col-span-7">
              <p className="flex items-center gap-2.5 text-sm font-medium text-subtle">
                <span aria-hidden className="size-2 rounded-full bg-coral-mark" />
                {g.label}
              </p>
              <h1 className="mt-5 text-[clamp(3rem,6.4vw,5.5rem)] leading-[0.98] text-foreground">
                <span className="font-punch font-extrabold tracking-[-0.05em]">{g.title}</span>{" "}
                <span className="block font-aside font-light italic tracking-[-0.03em]">{g.aside}</span>
              </h1>
              <p className="mt-7 max-w-[48ch] text-[1.0625rem] leading-relaxed text-muted">{g.lead}</p>
              <p className="mt-3 max-w-[52ch] text-sm leading-relaxed text-subtle">{g.who}</p>
              <div className="mt-8">
                <StartButtons />
              </div>
            </div>
            <div className="lg:col-span-5">
              <WhereYouAre />
            </div>
          </div>

          {/* How to use it: three colour blocks that touch, one strip of
              distinct steps (design ref 04), as the home page's steps. */}
          <div className="mx-auto mt-16 max-w-6xl sm:mt-24">
            <p className="flex items-center gap-2.5 text-sm font-medium text-subtle">
              <span aria-hidden className="size-2 rounded-full bg-coral-mark" />
              {g.howLabel}
            </p>
            <ol className="mt-5 grid sm:grid-cols-3">
              {g.how.map((s, i) => (
                <li key={s.title} className={`flex flex-col p-6 text-ink sm:min-h-[13rem] ${HOW_TONE[i]} ${HOW_CORNERS[i]}`}>
                  <span className="font-mono text-xs">{`// ${String(i + 1).padStart(2, "0")}`}</span>
                  <p className="mt-6 font-punch text-[1.375rem] font-extrabold leading-tight tracking-[-0.03em] sm:mt-auto">{s.title}</p>
                  <p className="mt-2 text-[0.9375rem] leading-relaxed">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="chapters" aria-labelledby="chapters-title" className="scroll-mt-20 px-4 py-16 sm:px-8 sm:py-20">
          <div className="mx-auto max-w-6xl">
            <Heading id="chapters-title" label={g.mapLabel} title={g.mapTitle} hint={g.mapHint} />
            <div className="mt-10">
              <ChapterMap contents={contents} links={links} search={<BookSearch />} />
            </div>
          </div>
        </section>

        <section aria-labelledby="shelf-title" className="px-4 py-16 sm:px-8 sm:py-20">
          <div className="mx-auto max-w-6xl">
            <Heading id="shelf-title" label={g.shelfLabel} title={g.shelfTitle} hint={g.shelfHint} />
            <div className="mt-10">
              <Shelf
                panels={[
                  { id: "stack", label: g.tabs.stack, node: <StackPanel /> },
                  { id: "request", label: g.tabs.request, node: <RequestPath /> },
                  { id: "maths", label: g.tabs.maths, node: <MathsPanel /> },
                  { id: "checklist", label: g.tabs.checklist, node: <Checklist /> },
                  { id: "questions", label: g.tabs.questions, node: <QuestionsPanel /> },
                  { id: "traps", label: g.tabs.traps, node: <TrapsPanel /> },
                ]}
              />
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </DeskPage>
  );
}
