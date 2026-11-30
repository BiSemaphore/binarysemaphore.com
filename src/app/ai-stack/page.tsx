import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header } from "@/components/header";
import { DeskPage } from "@/components/desk/desk-page";
import { Pager } from "@/components/ai-stack/book/pager";
import { ChapterPages, chapterHref } from "@/components/ai-stack/book/chapter-pages";
import { FrontPages } from "@/components/ai-stack/book/front-pages";
import { Contents } from "@/components/ai-stack/book/contents";
import { aiStack } from "@/lib/ai-stack";
import { getChapter, getWrittenChapters } from "@/lib/chapters";
// The chapters and the maths track typeset formulas with KaTeX on the server;
// this is the stylesheet that lays them out. Only this route loads it.
import "katex/dist/katex.min.css";

type Search = Promise<{ chapter?: string | string[] }>;

const c = aiStack.copy;

function chapterFor(param: string | string[] | undefined) {
  const slug = Array.isArray(param) ? param[0] : param;
  if (slug === undefined) return undefined;
  return aiStack.chapters.find((ch) => ch.slug === slug) ?? null;
}

// One route, one book: the front of it at /ai-stack, and each chapter at
// /ai-stack?chapter=slug, its own canonical URL so it can be found and linked
// on its own. ?page=N is the page within either, kept by the reader.
export async function generateMetadata({ searchParams }: { searchParams: Search }): Promise<Metadata> {
  const chapter = chapterFor((await searchParams).chapter);
  if (!chapter) {
    return {
      title: "The AI engineering stack",
      description: "A 12-week study track for AI engineering, read as a book: 17 chapters, 3 projects, a maths track and a checklist, on one screen.",
      alternates: { canonical: "/ai-stack" },
    };
  }
  return {
    title: `${chapter.title} · The AI engineering stack`,
    description: `${chapter.what} ${chapter.why}`,
    alternates: { canonical: `/ai-stack?chapter=${chapter.slug}` },
  };
}

// The book fills the screen under the header and never scrolls the page:
// turning pages is the only movement, which is why this route has no footer.
function BookShell({ children }: { children: React.ReactNode }) {
  return (
    <DeskPage>
      <div className="flex h-dvh flex-col overflow-hidden">
        <Header />
        <main className="min-h-0 flex-1">{children}</main>
      </div>
    </DeskPage>
  );
}

export default async function AiStackPage({ searchParams }: { searchParams: Search }) {
  const chapter = chapterFor((await searchParams).chapter);
  if (chapter === null) notFound();

  if (!chapter) {
    const written = await getWrittenChapters();
    return (
      <BookShell>
        <Pager
          key="front"
          section="front"
          label={c.book.front}
          prevHref={null}
          nextHref={chapterHref(aiStack.chapters[0])}
          contents={<Contents current="front" written={written} />}
        >
          <FrontPages written={written} />
        </Pager>
      </BookShell>
    );
  }

  const [body, written] = await Promise.all([getChapter(chapter.slug), getWrittenChapters()]);
  const prev = aiStack.chapters[chapter.n - 2];
  const next = aiStack.chapters[chapter.n];
  return (
    <BookShell>
      <Pager
        key={chapter.slug}
        section={chapter.slug}
        label={`${c.reader.chapter} ${chapter.n} · ${body?.title ?? chapter.title}`}
        prevHref={prev ? `${chapterHref(prev)}&page=end` : "/ai-stack?page=end"}
        nextHref={next ? chapterHref(next) : null}
        contents={<Contents current={chapter.slug} written={written} />}
      >
        <ChapterPages chapter={chapter} body={body} />
      </Pager>
    </BookShell>
  );
}
