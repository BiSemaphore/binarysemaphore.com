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
import { ArrowRightIcon } from "@/components/icons";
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
          <nav className="pt-8" aria-label="Breadcrumb">
            <Link href="/threads" className="-ml-1 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-subtle hover:text-foreground">
              <ArrowRightIcon aria-hidden className="size-4 rotate-180" />
              {t.back}
            </Link>
          </nav>

          {/* The title in the home page's two voices: bold sans, then the
              summary in light serif italic. */}
          <header className="mt-6">
            <p className="flex flex-wrap items-center gap-2.5 text-sm font-medium text-subtle">
              <span aria-hidden className="size-2 rounded-full bg-coral-mark" />
              <time dateTime={thread.date}>{formatDate(thread.date)}</time>
              <span aria-hidden>·</span>
              <span>
                {thread.readingMinutes} {t.minutes}
              </span>
            </p>
            <h1 className="mt-4 text-balance font-punch text-[clamp(2.5rem,6vw,4.25rem)] font-extrabold leading-[1.02] tracking-[-0.045em] text-foreground">{thread.title}</h1>
            {thread.description ? (
              <p className="mt-5 max-w-[48ch] font-aside text-[clamp(1.375rem,2.4vw,1.75rem)] font-light italic leading-snug tracking-[-0.015em] text-muted">{thread.description}</p>
            ) : null}
            {thread.tags.length > 0 ? <p className="mt-5 font-mono text-xs text-subtle">{thread.tags.map((tag) => `#${tag}`).join("  ")}</p> : null}
          </header>

          {cover ? (
            <div className="mt-10 rounded-app border border-border p-2">
              <Photo src={cover} alt="" priority sizes="(min-width: 768px) 720px, 100vw" className="aspect-[2/1] w-full rounded-[1.1rem]" />
            </div>
          ) : null}

          <article className="thread thread-modern mt-10">
            <MdxBody source={body} />
          </article>

          {related.length > 0 ? (
            <section aria-labelledby="related-title" className="mt-20 border-t border-border pt-12">
              <h2 id="related-title" className="font-punch text-[clamp(1.75rem,3.6vw,2.5rem)] font-extrabold tracking-[-0.035em] text-foreground">
                {t.related}
              </h2>
              <ul className="mt-6 grid gap-3">
                {related.map((r) => (
                  <li key={r.slug} className="group relative flex items-center gap-4 rounded-app border border-border p-5 transition-transform duration-300 hover:-translate-y-0.5 motion-reduce:transition-none">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-subtle">
                        {formatDate(r.date)} · {r.readingMinutes} {t.minutes}
                      </p>
                      <h3 className="mt-1 font-punch text-[1.25rem] font-extrabold leading-snug tracking-[-0.025em] text-foreground">
                        <Link href={`/threads/${r.slug}`} className="after:absolute after:inset-0 after:rounded-app focus-visible:outline-none">
                          {r.title}
                        </Link>
                      </h3>
                    </div>
                    <ArrowRightIcon aria-hidden className="size-5 shrink-0 text-subtle transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
                    <span aria-hidden className="pointer-events-none absolute inset-0 hidden rounded-app outline-2 outline-offset-4 outline-ink group-has-[a:focus-visible]:block" />
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <div className="mt-12">
            <Link href="/threads" className="-ml-1 inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-semibold text-foreground">
              <ArrowRightIcon aria-hidden className="size-4 rotate-180" />
              {t.allThreads}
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
