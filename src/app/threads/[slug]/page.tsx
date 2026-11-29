import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  getThread,
  getThreadBody,
  getRelatedThreads,
  formatDate,
} from "@/lib/threads";
import { MdxBody } from "@/lib/mdx/runtime";
import { threadCovers } from "@/lib/thread-covers";
import { Photo } from "@/components/photo";
import { Header } from "@/components/header";
import { JsonLd, articleJsonLd } from "@/components/json-ld";
import { Footer } from "@/components/footer";
import { DeskPage } from "@/components/desk/desk-page";
import { site } from "@/lib/site";
import { TableOfContents } from "@/components/table-of-contents";

type Params = { slug: string };

// No generateStaticParams: threads render on request, never at build time.
// Content lives in Postgres and is read on every request anyway (no cache
// layer, see src/lib/threads.ts), so prerendering bought a few milliseconds on
// the first hit after a deploy and, in exchange, failed the build whenever the
// database had a bad minute. getThread() returns undefined for an unknown slug
// and the page calls notFound().

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const thread = await getThread(slug);
  if (!thread) return {};

  return {
    title: thread.title,
    description: thread.description,
    keywords: thread.tags,
    openGraph: {
      type: "article",
      title: thread.title,
      description: thread.description,
      publishedTime: thread.date,
      tags: thread.tags,
    },
    twitter: {
      card: "summary_large_image",
      title: thread.title,
      description: thread.description,
    },
    alternates: { canonical: `/threads/${slug}` },
  };
}

export default async function ThreadPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const [thread, body, related] = await Promise.all([
    getThread(slug),
    getThreadBody(slug),
    getRelatedThreads(slug),
  ]);
  if (!thread || !body) notFound();

  const t = site.threadsPage;
  const cover = threadCovers[slug];

  return (
    <DeskPage>
      <JsonLd data={articleJsonLd(thread)} />
      <Header />

      <main className="flex-1 px-4 pb-24 sm:px-8">
        <div className="relative mx-auto max-w-3xl">
          <nav className="pt-10 pb-8" aria-label="Breadcrumb">
            <Link href="/threads" className="inline-flex min-h-11 items-center gap-2 font-typed text-sm text-muted transition-colors hover:text-ink">
              <span aria-hidden="true">&larr;</span> {t.back}
            </Link>
          </nav>

          <header>
            <p className="flex flex-wrap items-center gap-x-2 font-label text-xs font-bold uppercase tracking-[0.14em]">
              <time dateTime={thread.date}>{formatDate(thread.date)}</time>
              <span aria-hidden="true">·</span>
              <span>
                {thread.readingMinutes} {t.minutes}
              </span>
            </p>
            <h1 className="mt-4 font-aside text-[clamp(2.5rem,6vw,4.25rem)] font-light leading-[1.05] tracking-[-0.03em] text-balance">{thread.title}</h1>
            {thread.description ? (
              <p className="mt-5 max-w-[56ch] font-aside text-[clamp(1.25rem,2.2vw,1.5rem)] font-light italic leading-snug text-muted">{thread.description}</p>
            ) : null}
            {thread.tags.length > 0 ? (
              <p className="mt-5 font-typed text-sm text-muted">{thread.tags.map((tag) => `#${tag}`).join("  ")}</p>
            ) : null}
          </header>

          {/* The thread is one long sheet, on a small stack of papers. */}
          <div className="relative mt-12">
            <div aria-hidden className="desk-object absolute inset-0 hidden translate-x-3 translate-y-3 rotate-[0.8deg] bg-sticky sm:block" />
            <div className="desk-object relative bg-paper-white px-6 pt-10 pb-12 text-ink sm:px-14 sm:pt-14 sm:pb-16">
              {cover ? (
                <div className="relative mb-10 -rotate-1">
                  <span aria-hidden className="desk-tape -top-3 left-1/2 z-[1] -translate-x-1/2 -rotate-3" />
                  <Photo src={cover} alt="" priority sizes="(min-width: 768px) 640px, 100vw" className="desk-object aspect-[2/1] w-full border-[6px] border-paper-white" />
                </div>
              ) : null}
              <article className="thread">
                <MdxBody source={body} />
              </article>
            </div>
          </div>

          {related.length > 0 ? (
            <section aria-labelledby="related-title" className="mt-20">
              <h2 id="related-title" className="font-aside text-[clamp(1.75rem,3.6vw,2.5rem)] font-light tracking-[-0.02em]">
                {t.related}
              </h2>
              <ul className="mt-6 border-t-2 border-ink">
                {related.map((r) => (
                  <li key={r.slug} className="group relative border-b border-ink/30 py-5">
                    <p className="font-typed text-xs text-muted">
                      {formatDate(r.date)} · {r.readingMinutes} {t.minutes}
                    </p>
                    <h3 className="mt-1 font-aside text-2xl font-light leading-snug">
                      <Link href={`/threads/${r.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
                        <span className="desk-hl-hover">{r.title}</span>
                      </Link>
                    </h3>
                    <span aria-hidden className="pointer-events-none absolute inset-0 hidden outline-2 outline-ink group-has-[a:focus-visible]:block" />
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <div className="mt-12">
            <Link href="/threads" className="inline-flex min-h-11 items-center gap-2 font-typed text-sm text-muted transition-colors hover:text-ink">
              <span aria-hidden="true">&larr;</span> {t.allThreads}
            </Link>
          </div>

          <aside className="absolute top-0 left-full hidden h-full pl-12 min-[1300px]:block">
            <div className="sticky top-24 w-52">
              <TableOfContents />
            </div>
          </aside>
        </div>
      </main>

      <Footer />
    </DeskPage>
  );
}
