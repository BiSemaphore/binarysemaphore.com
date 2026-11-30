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

/**
 * A query word as it appears in prose, even next to symbols like c++. Short
 * words must match whole (plurals allowed), so "ai" does not count inside
 * "said"; longer words also match their forms, so "embed" finds "embedding"
 * and "train" finds "training", close to what Postgres's stemming matched.
 */
function wordRe(w: string, flags = "g") {
  // Match from the stem for longer words: "queries" counts "query", and
  // "training" counts "trained".
  if (w.length >= 5) w = w.replace(/(ies|ing|ed|es|s)$/, "");
  const e = w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(w.length >= 4 ? `(?<![\\w])${e}\\w*` : `(?<![\\w])${e}(?:s|es)?(?![\\w])`, flags);
}

/** Words the english search configuration ignores; scoring them would rank
 *  the longest chapter first. */
const STOP = new Set(
  "a about above after again all am an and any are as at be been before being below between both but by can could did do does doing down during each few for from further had has have having he her here hers him his how i if in into is it its just me more most my no nor not now of off on once only or other our ours out over own same she should so some such than that the their them then there these they this those through to too under until up very was we were what when where which while who whom why will with would you your yours".split(" "),
);

/** The sentence around the first word of the query found in the text. */
function snippet(text: string, words: string[]) {
  const lower = text.toLowerCase();
  let at = -1;
  let term = words[0] ?? "";
  for (const w of words) {
    const i = lower.search(wordRe(w, ""));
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
    // Every match, not the first eight: the ranking below decides which
    // eight to show, and there are only ever a handful of chapters.
    .limit(50);

  if (error || !data) return [];

  // Words as a reader typed them, minus punctuation ("attention?" is
  // "attention"), keeping + and # so c++ and c# survive.
  const words = q
    .toLowerCase()
    .replace(/["-]/g, " ")
    .split(/\s+/)
    .map((w) => w.replace(/[^\w+#]/g, ""))
    .filter((w) => w.length >= 2 && !STOP.has(w));

  // Only chapters the guide serves: a row with any other slug would link to a
  // page that does not exist.
  const known = new Set(aiStack.chapters.map((ch) => ch.slug));

  // Ranked here rather than by Postgres, which would need an RPC for
  // ts_rank: a word in the title counts most, then the summary, then how
  // often it appears in the prose a reader sees. Whole words (plurals
  // allowed), so "ai" does not count inside "said" but "model" finds "models".
  const count = (text: string, w: string) => (text.match(wordRe(w)) ?? []).length;
  const rows = data
    .filter((row) => known.has(row.slug))
    .map((row) => {
      const body = plain(row.body_mdx ?? "");
      const lower = { title: row.title.toLowerCase(), summary: (row.summary ?? "").toLowerCase(), body: body.toLowerCase() };
      const score = words.reduce((s, w) => s + 10 * count(lower.title, w) + 4 * count(lower.summary, w) + count(lower.body, w), 0);
      return { row, body, score };
    });

  return rows
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .map(({ row, body }) => ({ slug: row.slug, title: row.title, ...snippet(body, words) }));
}
