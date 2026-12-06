import Link from "next/link";
import { site } from "@/lib/site";
import { formatDate, type ThreadMeta } from "@/lib/threads";
import { threadCovers } from "@/lib/thread-covers";
import { Photo } from "@/components/photo";
import { ArrowRightIcon, ArrowUpRightIcon } from "@/components/icons";
import { TopicPicker } from "@/components/threads/topic-picker";

/**
 * The threads as an app's list (.agents/skills/app-feel): one topic picker,
 * then each thread a tappable card with a quiet meta line, a bold title, a
 * two-line summary and its cover photo as the object on the right. The newest
 * thread, when no topic is picked, is a larger card on top.
 */
export function ThreadIndex({ threads, tags, activeTag }: { threads: ThreadMeta[]; tags: string[]; activeTag?: string }) {
  const t = site.threadsPage;
  const [first, ...rest] = threads;
  const featured = !activeTag && first ? first : undefined;
  const list = featured ? rest : threads;

  return (
    <div>
      {tags.length > 0 ? (
        <nav aria-label={t.filterLabel}>
          <TopicPicker tags={tags} active={activeTag} />
          {/* Without script the picker cannot navigate, so the topics are
              plain links too; crawlers read these as well. */}
          <noscript>
            <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
              <li>
                <Link href="/threads" className="underline underline-offset-4">
                  {t.all}
                </Link>
              </li>
              {tags.map((tag) => (
                <li key={tag}>
                  <Link href={`/threads?tag=${encodeURIComponent(tag)}`} className="underline underline-offset-4">
                    {tag}
                  </Link>
                </li>
              ))}
            </ul>
          </noscript>
        </nav>
      ) : null}

      {threads.length === 0 ? (
        <div className="mt-8 rounded-app bg-inset px-6 py-8 text-foreground">
          <p className="text-[1.0625rem] font-semibold">{t.empty.title}</p>
          <Link href="/threads" className="mt-3 inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-semibold underline underline-offset-4">
            {t.empty.body}
            <ArrowRightIcon aria-hidden className="size-4" />
          </Link>
        </div>
      ) : null}

      {featured ? <Featured thread={featured} /> : null}

      {list.length > 0 ? (
        <ol className={`grid gap-3 ${featured ? "mt-3" : "mt-8"}`}>
          {list.map((thread) => (
            <ThreadCard key={thread.slug} thread={thread} />
          ))}
        </ol>
      ) : null}

      <a
        href={site.org}
        target="_blank"
        rel="noreferrer noopener"
        className="group mt-3 flex items-center gap-4 rounded-app bg-inset p-6 text-foreground transition-colors hover:bg-border"
      >
        <span className="min-w-0 flex-1">
          <span className="block text-[1.0625rem] font-semibold">{t.more.title}</span>
          <span className="mt-1 block text-sm text-muted">{t.more.body}</span>
        </span>
        <span className="hidden text-sm font-semibold sm:inline">{t.more.cta}</span>
        <ArrowUpRightIcon aria-hidden className="size-5 shrink-0 transition-transform group-hover:rotate-45 motion-reduce:transition-none" />
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    </div>
  );
}

function Meta({ thread }: { thread: ThreadMeta }) {
  const t = site.threadsPage;
  return (
    <p className="text-sm text-subtle">
      <time dateTime={thread.date}>{formatDate(thread.date)}</time>
      <span aria-hidden> · </span>
      {thread.readingMinutes} {t.minutes}
    </p>
  );
}

/** The newest thread: a larger card, its cover across the top. */
function Featured({ thread }: { thread: ThreadMeta }) {
  const t = site.threadsPage;
  const cover = threadCovers[thread.slug];
  return (
    <article className="group relative mt-8 overflow-hidden rounded-app border border-border bg-background p-2 transition-transform duration-300 hover:-translate-y-1 motion-reduce:transition-none">
      {cover ? <Photo src={cover} alt="" priority sizes="(min-width: 1024px) 960px, 100vw" className="aspect-[21/9] w-full rounded-[1.1rem] object-cover" /> : null}
      <div className="px-4 pt-5 pb-4 sm:px-6">
        <p className="flex items-center gap-2.5 text-sm font-medium text-subtle">
          <span aria-hidden className="size-2 rounded-full bg-coral-mark" />
          {t.newest}
          <span aria-hidden>·</span>
          <time dateTime={thread.date}>{formatDate(thread.date)}</time>
          <span aria-hidden>·</span>
          {thread.readingMinutes} {t.minutes}
        </p>
        <h2 className="mt-3 text-balance font-punch text-[clamp(1.75rem,3.6vw,2.5rem)] font-extrabold leading-[1.08] tracking-[-0.035em] text-foreground">
          <Link href={`/threads/${thread.slug}`} className="after:absolute after:inset-0 after:rounded-app focus-visible:outline-none">
            {thread.title}
          </Link>
        </h2>
        {thread.description ? <p className="mt-3 line-clamp-3 max-w-[64ch] text-[1.0625rem] leading-relaxed text-muted">{thread.description}</p> : null}
      </div>
      <span aria-hidden className="pointer-events-none absolute inset-0 hidden rounded-app outline-2 outline-offset-4 outline-ink group-has-[a:focus-visible]:block" />
    </article>
  );
}

/** One thread as a card: words left, the cover as the object on the right. */
function ThreadCard({ thread }: { thread: ThreadMeta }) {
  const cover = threadCovers[thread.slug];
  return (
    <li className="group relative flex items-center gap-4 rounded-app border border-border bg-background p-4 transition-transform duration-300 hover:-translate-y-0.5 motion-reduce:transition-none sm:gap-6 sm:p-5">
      <div className="min-w-0 flex-1">
        <Meta thread={thread} />
        <h2 className="mt-1.5 font-punch text-[1.25rem] font-extrabold leading-snug tracking-[-0.025em] text-foreground sm:text-[1.5rem]">
          <Link href={`/threads/${thread.slug}`} className="after:absolute after:inset-0 after:rounded-app focus-visible:outline-none">
            {thread.title}
          </Link>
        </h2>
        {thread.description ? <p className="mt-1.5 line-clamp-2 max-w-[64ch] text-[0.9375rem] leading-relaxed text-muted">{thread.description}</p> : null}
        {thread.tags.length ? <p className="mt-2 hidden font-mono text-xs text-subtle sm:block">{thread.tags.slice(0, 4).map((tag) => `#${tag}`).join("  ")}</p> : null}
      </div>
      {cover ? (
        <Photo src={cover} alt="" sizes="160px" className="aspect-square w-20 shrink-0 rounded-[1rem] object-cover sm:aspect-[4/3] sm:w-40" />
      ) : (
        <ArrowRightIcon aria-hidden className="size-5 shrink-0 text-subtle" />
      )}
      <span aria-hidden className="pointer-events-none absolute inset-0 hidden rounded-app outline-2 outline-offset-4 outline-ink group-has-[a:focus-visible]:block" />
    </li>
  );
}
