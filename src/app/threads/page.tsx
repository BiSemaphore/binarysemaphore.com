import type { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { DeskPage } from "@/components/desk/desk-page";
import { countWord } from "@/components/desk/words";
import { ThreadIndex } from "@/components/threads/thread-index";
import { getAllThreads, getAllTags } from "@/lib/threads";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Threads",
  description: "Notes and deep-dives on backend & systems, Go, developer tools, and learning in public.",
  alternates: { canonical: "/threads" },
};

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// The threads in the home page's language (.agents/skills/app-feel): the
// count and the promise in two voices, then the threads as cards with one
// topic picker (components/threads/thread-index).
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
          <section className="pt-10 pb-10 sm:pt-20 sm:pb-12">
            <p className="flex items-center gap-2.5 text-sm font-medium text-subtle">
              <span aria-hidden className="size-2 rounded-full bg-coral-mark" />
              {t.label}
            </p>
            <h1 className="mt-5 text-balance text-[clamp(2.75rem,6.4vw,5.25rem)] leading-[1] text-foreground">
              <span className="font-punch font-extrabold tracking-[-0.05em]">
                {cap(countWord(allThreads.length))} {t.statement}
              </span>{" "}
              <span className="font-aside font-light italic tracking-[-0.03em]">{t.aside}</span>
            </h1>
            <p className="mt-7 max-w-[52ch] text-[1.0625rem] leading-relaxed text-muted">{t.lead}</p>
          </section>

          <ThreadIndex threads={threads} tags={tags} activeTag={activeTag} />
        </div>
      </main>
      <Footer />
    </DeskPage>
  );
}
