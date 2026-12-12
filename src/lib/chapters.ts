import { createPublicClient } from "@/utils/supabase/public";
import { sectionsOf, type Section } from "@/lib/chapter-sections";
import { aiStack } from "@/lib/ai-stack";
import { crossRefs, type GuideLink } from "@/lib/guide-links";

/**
 * The chapters of /ai-stack, read from Postgres.
 *
 * A chapter is a row in `documents` (collection `chapter`, scope `ai-stack`)
 * holding only what is written: a title, a one-line summary and an MDX body.
 * Its number, part and order are configuration in `src/lib/ai-stack.ts`,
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

/**
 * The table of contents and the links between chapters, from one read of the
 * bodies: each written chapter's sections by slug, and which chapter cites
 * which (`guide-links.ts`).
 */
export async function getGuideIndex(): Promise<{ contents: Record<string, Section[]>; links: GuideLink[] }> {
  const rows = await readBodies();
  const lists = await Promise.all(rows.map((r) => sectionsOf(r.body)));
  const number = new Map(aiStack.chapters.map((ch) => [ch.slug, ch.n]));
  return {
    contents: Object.fromEntries(rows.map((r, i) => [r.slug, lists[i]])),
    links: crossRefs(
      rows.filter((r) => number.has(r.slug)).map((r) => ({ n: number.get(r.slug)!, body: r.body })),
      aiStack.chapters.length,
    ),
  };
}

async function readBodies(): Promise<{ slug: string; body: string }[]> {
  const { data, error } = await createPublicClient()
    .from("documents")
    .select("slug, body_mdx")
    .eq("collection", "chapter")
    .eq("scope", BOOK_SCOPE);
  if (error) throw new Error(`Could not read the contents: ${error.message}`);
  return (data ?? []).filter((r) => r.body_mdx).map((r) => ({ slug: r.slug as string, body: r.body_mdx as string }));
}

/**
 * The table of contents: every written chapter's sections, by slug. Reads the
 * bodies (the headings live in them), which is a few hundred KB at most for
 * the whole guide; nothing here is cached, as for every other read.
 */
export async function getContents(): Promise<Record<string, Section[]>> {
  return (await getGuideIndex()).contents;
}
