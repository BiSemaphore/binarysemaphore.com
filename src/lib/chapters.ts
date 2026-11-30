import { createPublicClient } from "@/utils/supabase/public";

/**
 * The chapters of /ai-stack, read from Postgres.
 *
 * A chapter is a row in `documents` (collection `chapter`, scope `ai-stack`)
 * holding only what is written: a title, a one-line summary and an MDX body.
 * Its number, book, weeks and hours are configuration in `src/lib/ai-stack.ts`,
 * which is why the reader can list all seventeen while only some are written.
 *
 * Drafts are invisible for the same reason they are for threads: the select
 * policy on `documents` is `status = 'published'`. No cache layer either; the
 * note at the top of `src/lib/threads.ts` has the measurements.
 */

export const BOOK_SCOPE = "ai-stack";

export type ChapterBody = {
  slug: string;
  title: string;
  summary: string;
  body: string;
  readingMinutes: number;
  /** ISO timestamp of the last edit. */
  updatedAt: string;
};

/** The slugs that have been written and published. Never selects a body. */
export async function getWrittenChapters(): Promise<Set<string>> {
  const { data, error } = await createPublicClient()
    .from("documents")
    .select("slug")
    .eq("collection", "chapter")
    .eq("scope", BOOK_SCOPE);

  if (error) throw new Error(`Could not read chapters: ${error.message}`);
  return new Set((data ?? []).map((r) => r.slug as string));
}

/** One chapter with its body, or null when it is not written yet. */
export async function getChapter(slug: string): Promise<ChapterBody | null> {
  const { data, error } = await createPublicClient()
    .from("documents")
    .select("slug, title, summary, body_mdx, reading_minutes, updated_at")
    .eq("collection", "chapter")
    .eq("scope", BOOK_SCOPE)
    .eq("slug", slug)
    .maybeSingle();

  if (error) throw new Error(`Could not read chapter ${slug}: ${error.message}`);
  if (!data?.body_mdx) return null;

  return {
    slug: data.slug,
    title: data.title,
    summary: data.summary ?? "",
    body: data.body_mdx,
    readingMinutes: data.reading_minutes,
    updatedAt: data.updated_at,
  };
}
