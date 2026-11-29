import type { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { DeskPage } from "@/components/desk/desk-page";
import { HandLoop } from "@/components/desk/hand-loop";
import { countWord } from "@/components/desk/words";
import { InkFigure } from "@/components/field/figures";
import { ThreadIndex } from "@/components/threads/thread-index";
import { getAllThreads, getAllTags } from "@/lib/threads";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Threads",
  description: "Notes and deep-dives on backend & systems, Go, developer tools, and learning in public.",
  alternates: { canonical: "/threads" },
};

// The threads list in the desk look, in its quiet register: a light serif
// heading with the count looped by hand, then the threads as the contents
// page of a notebook (components/threads/thread-index).
export default async function ThreadsPage({ searchParams }: { searchParams: Promise<{ tag?: string }> }) {
  const t = site.threadsPage;
  const { tag } = await searchParams;
  const tags = await getAllTags();
  const activeTag = tag && tags.includes(tag) ? tag : undefined;
  const allThreads = await getAllThreads();
  const threads = activeTag ? allThreads.filter((x) => x.tags.includes(activeTag)) : allThreads;

  return (
    <DeskPage>
      <Header />
      <main className="flex-1 px-4 pb-24 sm:px-8">
        <div className="mx-auto max-w-5xl">
          <section className="flex items-end justify-between gap-8 pt-16 pb-14 sm:pt-24">
            <div>
              <p className="font-label text-[0.8125rem] font-bold uppercase tracking-[0.14em]">{t.label}</p>
              <h1 className="mt-3 font-aside text-[clamp(2.75rem,7vw,5.25rem)] font-light leading-[1.02] tracking-[-0.03em] text-balance">
                <HandLoop>{countWord(allThreads.length)}</HandLoop> {t.statement} <em className="italic">{t.aside}</em>
              </h1>
              <p className="mt-6 max-w-[56ch] text-lg leading-relaxed text-muted">{t.lead}</p>
            </div>
            <InkFigure pose="work" color="var(--ink)" className="hidden h-28 shrink-0 md:block" />
          </section>

          <ThreadIndex threads={threads} tags={tags} activeTag={activeTag} />
        </div>
      </main>
      <Footer />
    </DeskPage>
  );
}
