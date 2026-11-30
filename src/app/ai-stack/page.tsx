import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { DeskPage } from "@/components/desk/desk-page";
import { RequestPath } from "@/components/ai-stack/request-path";
import { Checklist } from "@/components/ai-stack/ticks";
import { ChapterView } from "@/components/ai-stack/guide/chapter-view";
import { ChapterMap, QuestionsPanel, Shelf, StackPanel, StartButtons, WhereYouAre } from "@/components/ai-stack/guide/landing";
import { MathsPanel, TrapsPanel } from "@/components/ai-stack/guide/panels";
import { BookSearch } from "@/components/ai-stack/guide/search";
import { aiStack } from "@/lib/ai-stack";
import { getChapter, getWrittenChapters } from "@/lib/chapters";
// Chapters and the maths notes typeset formulas with KaTeX on the server;
// this is the stylesheet that lays them out. Only this route loads it.
import "katex/dist/katex.min.css";

type Search = Promise<{ chapter?: string | string[] }>;

const c = aiStack.copy;
const g = c.guide;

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
      description: "A field guide to building software with a model inside it: seventeen chapters in three parts, with diagrams you can click through. Read at your own pace.",
      alternates: { canonical: "/ai-stack" },
    };
  }
  return {
    title: `${chapter.title} · ${g.title} ${g.aside.replace(/\.$/, "")}`,
    description: `${chapter.what} ${chapter.why}`,
    alternates: { canonical: `/ai-stack?chapter=${chapter.slug}` },
  };
}

function Heading({ id, label, title, hint }: { id: string; label: string; title: string[]; hint?: string }) {
  return (
    <div>
      <p className="font-label text-[0.8125rem] font-bold uppercase tracking-[0.14em]">{label}</p>
      <h2 id={id} className="mt-2 font-aside text-[clamp(2rem,4.8vw,3.5rem)] font-light leading-[1.05] tracking-[-0.03em] text-balance">
        {title[0]} <em className="italic">{title[1]}</em>
      </h2>
      {hint ? <p className="mt-3 font-hand text-2xl text-muted">{hint}</p> : null}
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

  const written = [...(await getWrittenChapters())];
  return (
    <DeskPage>
      <Header />
      <main className="flex-1 pb-16">
        <section className="px-4 pt-14 pb-10 sm:px-8 sm:pt-20">
          <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-[minmax(0,1fr)_20rem] md:items-start">
            <div>
              <p className="font-label text-[0.8125rem] font-bold uppercase tracking-[0.14em]">{g.label}</p>
              <h1 className="mt-3 font-aside text-[clamp(2.75rem,7vw,5.25rem)] font-light leading-[1.02] tracking-[-0.03em] text-balance">
                {g.title} <em className="italic">{g.aside}</em>
              </h1>
              <p className="mt-6 max-w-[58ch] text-lg leading-relaxed text-ink/80">{g.lead}</p>
              <p className="mt-3 max-w-[58ch] font-typed text-sm leading-relaxed">{g.who}</p>
              <div className="mt-8">
                <StartButtons />
              </div>
            </div>
            <WhereYouAre />
          </div>

          <div className="mx-auto mt-14 max-w-6xl">
            <p className="font-label text-xs font-bold uppercase tracking-[0.16em]">{g.howLabel}</p>
            <ol className="mt-4 grid gap-4 sm:grid-cols-3">
              {g.how.map((s, i) => (
                <li key={s.title} className={`desk-object flex gap-4 p-5 text-ink ${["bg-mist", "bg-sage", "bg-lavender"][i]}`}>
                  <span className="font-aside text-4xl font-light leading-none">{i + 1}</span>
                  <span>
                    <span className="block font-aside text-xl font-light">{s.title}</span>
                    <span className="mt-1 block font-typed text-xs leading-relaxed">{s.text}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="chapters" aria-labelledby="chapters-title" className="scroll-mt-20 px-4 py-16 sm:px-8 sm:py-20">
          <div className="mx-auto max-w-6xl">
            <Heading id="chapters-title" label={g.mapLabel} title={g.mapTitle} hint={g.mapHint} />
            <div className="mt-8">
              <BookSearch />
            </div>
            <div className="mt-12">
              <ChapterMap written={written} />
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
                  { id: "request", label: g.tabs.request, node: <RequestPath bare /> },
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
