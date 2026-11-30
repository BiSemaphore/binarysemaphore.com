/**
 * The sections of a chapter, read from its MDX: every `## heading` outside a
 * code block, with the id the rendered page gives it.
 *
 * The id has to match what rehype-slug (github-slugger) puts on the h2, or a
 * link from the contents lands nowhere: lowercase, drop everything that is
 * not a letter, number, space, hyphen or underscore, turn each space into a
 * hyphen, and number repeats (-1, -2). tests/lib/chapter-sections.test.ts
 * pins it against real headings.
 */
export type Section = { id: string; text: string };

/** The text a reader sees in a heading: no MDX tags, no markdown marks. */
function plainHeading(raw: string) {
  return raw
    .replace(/<[^>]+>/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*_`]/g, "")
    .trim();
}

export function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, "")
    .replace(/\s/g, "-");
}

export function sectionsOf(mdx: string): Section[] {
  const out: Section[] = [];
  const seen = new Map<string, number>();
  let fenced = false;
  for (const line of mdx.split("\n")) {
    if (/^\s*```/.test(line)) fenced = !fenced;
    if (fenced) continue;
    const m = /^##\s+(.+?)\s*#*\s*$/.exec(line);
    if (!m) continue;
    const text = plainHeading(m[1]);
    const base = slugify(text);
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    out.push({ id: n ? `${base}-${n}` : base, text });
  }
  return out;
}
