"use server";

import { createPublicClient } from "@/utils/supabase/public";
import { BOOK_SCOPE } from "@/lib/chapters";
import { aiStack } from "@/lib/ai-stack";

export type Hit = { slug: string; title: string; snippet: string; term: string };

/** Prose only: what a reader sees, without code, maths or MDX syntax. */
function plain(mdx: string) {
  return mdx
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/\$\$[\s\S]*?\$\$/g, " ")
    .replace(/\$[^$\n]+\$/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*_#>|`]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** The sentence around the first word of the query found in the text. */
function snippet(text: string, words: string[]) {
  const lower = text.toLowerCase();
  let at = -1;
  let term = words[0] ?? "";
  for (const w of words) {
    const i = lower.indexOf(w);
    if (i >= 0 && (at < 0 || i < at)) {
      at = i;
      term = w;
    }
  }
  if (at < 0) return { snippet: text.slice(0, 160), term };
  const start = Math.max(0, text.lastIndexOf(" ", Math.max(0, at - 70)));
  const end = Math.min(text.length, at + 120);
  return { snippet: `${start > 0 ? "..." : ""}${text.slice(start, end).trim()}${end < text.length ? "..." : ""}`, term: text.slice(at, at + term.length) };
}

/**
 * Search the written chapters of the AI stack book.
 *
 * Uses the `search` column `documents` already keeps (title, summary and body,
 * weighted in that order) through `websearch_to_tsquery`, so quotes and minus
 * signs work the way people expect from a search box. Published chapters
 * only, because the select policy says so, not because this filters them.
 */
export async function searchBook(query: string): Promise<Hit[]> {
  const q = query.trim().slice(0, 100);
  if (q.length < 2) return [];

  const { data, error } = await createPublicClient()
    .from("documents")
    .select("slug, title, summary, body_mdx")
    .eq("collection", "chapter")
    .eq("scope", BOOK_SCOPE)
    .textSearch("search", q, { type: "websearch", config: "english" })
    .limit(8);

  if (error || !data) return [];

  const words = q
    .toLowerCase()
    .replace(/["-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2);

  // Only chapters the guide serves: a row with any other slug would link to a
  // page that does not exist.
  const known = new Set(aiStack.chapters.map((ch) => ch.slug));

  // Ranked here rather than by Postgres, which would need an RPC for
  // ts_rank: a word in the title counts most, then the summary, then how
  // often it appears in the text. Eight chapters at most, so this is cheap.
  const count = (text: string, w: string) => text.split(w).length - 1;
  const rank = (row: { title: string; summary: string | null; body_mdx: string | null }) =>
    words.reduce((s, w) => s + 10 * count(row.title.toLowerCase(), w) + 4 * count((row.summary ?? "").toLowerCase(), w) + count((row.body_mdx ?? "").toLowerCase(), w), 0);

  return data
    .filter((row) => known.has(row.slug))
    .sort((a, b) => rank(b) - rank(a))
    .map((row) => ({ slug: row.slug, title: row.title, ...snippet(plain(row.body_mdx ?? ""), words) }));
}
