import Link from "next/link";
import { site } from "@/lib/site";
import { formatDate, type ThreadMeta } from "@/lib/threads";
import { threadCovers } from "@/lib/thread-covers";
import { Photo } from "@/components/photo";

/**
 * The threads as the contents page of a notebook (refs 66, 109, 114): one
 * ruled sheet on a small stack of papers, a coral margin line, the date
 * written in the margin, each title in a light serif with the highlighter
 * sweeping behind it on hover, the summary typed underneath, and a taped
 * photo in the right margin when the thread has one. A `TAGS:` form line at
 * the top filters the list.
 */
export function ThreadIndex({
  threads,
  tags,
  activeTag,
}: {
  threads: ThreadMeta[];
  tags: string[];
  activeTag?: string;
}) {
  const t = site.threadsPage;
  return (
    <div className="relative">
      {/* The papers under the sheet, peeking out at the edges. */}
      <div aria-hidden className="desk-object absolute inset-0 hidden translate-x-3 translate-y-2 rotate-[1.4deg] bg-sticky sm:block" />
      <div aria-hidden className="desk-object absolute inset-0 hidden -translate-x-2 translate-y-3 -rotate-[0.8deg] bg-lavender sm:block" />
      <span aria-hidden className="absolute -top-6 right-12 z-[2] h-14 w-6 rounded-full border-[3px] border-subtle" />

      <div className="desk-object relative bg-paper-white text-ink">
        {/* The margin line. */}
        <span aria-hidden className="absolute inset-y-0 left-[8.5rem] hidden w-px bg-coral-mark sm:block" />

        {tags.length > 0 ? (
          <nav aria-label={t.filterLabel} className="relative border-b-2 border-ink/80 py-5 pl-5 sm:pr-8 sm:pl-[9.75rem]">
            <span className="mb-1 block font-label text-xs font-bold uppercase tracking-[0.16em] sm:absolute sm:top-6 sm:left-6 sm:mb-0">{t.tagsField}:</span>
            <ul className="flex gap-x-1 gap-y-0.5 overflow-x-auto pr-5 font-typed text-sm whitespace-nowrap sm:flex-wrap sm:overflow-visible sm:pr-0 sm:whitespace-normal">
              <li>
                <TagLink href="/threads" current={!activeTag}>
                  {t.all}
                </TagLink>
              </li>
              {tags.map((x) => (
                <li key={x}>
                  <TagLink href={`/threads?tag=${encodeURIComponent(x)}`} current={activeTag === x}>
                    {x}
                  </TagLink>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}

        {threads.length > 0 ? (
          <ol>
            {threads.map((thread, i) => (
              <ThreadRow key={thread.slug} thread={thread} newest={i === 0 && !activeTag} index={i} />
            ))}
          </ol>
        ) : (
          <p className="py-10 pr-6 pl-5 font-typed sm:pl-[9.75rem]">
            {t.empty.title}.{" "}
            <Link href="/threads" className="underline underline-offset-4">
              {t.empty.body}
            </Link>
          </p>
        )}

        <p className="relative flex flex-wrap items-center gap-x-3 border-t border-mist py-6 pr-6 pl-5 font-hand text-2xl sm:pl-[9.75rem]">
          {t.more.title}
          <svg aria-hidden viewBox="0 0 48 20" className="h-5 w-12">
            <path d="M2 12 C 14 4, 30 18, 44 9 M 37 4 L 45 9 L 38 15" fill="none" stroke="var(--coral-mark)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <a href={site.org} target="_blank" rel="noreferrer noopener" className="desk-hl-low inline-flex min-h-11 items-center">
            {t.more.cta.toLowerCase()}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </p>
      </div>
    </div>
  );
}

function TagLink({ href, current, children }: { href: string; current: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className={`inline-flex min-h-11 items-center px-1.5 sm:min-h-9 underline-offset-4 ${current ? "bg-marker" : "text-muted hover:text-ink hover:underline"}`}
    >
      {children}
    </Link>
  );
}

function ThreadRow({ thread, newest, index }: { thread: ThreadMeta; newest: boolean; index: number }) {
  const t = site.threadsPage;
  const cover = threadCovers[thread.slug];
  return (
    <li className="desk-slide group relative grid grid-cols-[minmax(0,1fr)] gap-x-8 border-b border-mist py-7 pr-5 pl-5 last:border-b-0 sm:pr-8 sm:pl-[9.75rem] md:grid-cols-[minmax(0,1fr)_9rem]">
      {/* Written in the margin: the date, and "newest" on the first. */}
      <div className="mb-2 flex items-center gap-2 font-typed text-xs leading-snug text-muted sm:absolute sm:top-8 sm:left-5 sm:mb-0 sm:block sm:w-[7rem]">
        <time dateTime={thread.date}>{formatDate(thread.date)}</time>
        {newest ? <span className="w-fit bg-marker sm:mt-2 sm:block px-1 font-label text-[0.6875rem] font-bold uppercase tracking-[0.14em] text-ink">{t.newest}</span> : null}
      </div>

      <div className="min-w-0">
        <h2 className="font-aside text-[1.5rem] font-light leading-snug tracking-[-0.01em] sm:text-[1.75rem]">
          <Link href={`/threads/${thread.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
            <span className="desk-hl-hover">{thread.title}</span>
          </Link>
        </h2>
        {thread.description ? (
          <p className="mt-2 line-clamp-3 max-w-[64ch] font-typed text-sm leading-relaxed text-muted">{thread.description}</p>
        ) : null}
        <p className="mt-3 font-typed text-xs text-muted">
          {thread.readingMinutes} {t.minutes}
          {thread.tags.length ? <span aria-hidden> · </span> : null}
          {thread.tags.slice(0, 4).map((tag) => `#${tag}`).join(" ")}
        </p>
      </div>

      {cover ? (
        <div aria-hidden className="relative hidden self-start md:block" style={{ rotate: index % 2 ? "2.5deg" : "-2deg" }}>
          <span className="desk-tape -top-2.5 left-1/2 z-[1] h-5 w-16 -translate-x-1/2 -rotate-6" />
          <Photo src={cover} alt="" sizes="144px" className="desk-object aspect-[4/3] w-36 border-4 border-paper-white" />
        </div>
      ) : null}
      <span aria-hidden className="pointer-events-none absolute inset-1 hidden outline-2 outline-ink group-has-[a:focus-visible]:block" />
    </li>
  );
}
