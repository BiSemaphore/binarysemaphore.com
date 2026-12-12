/**
 * Which chapter of the guide cites which (the learning tree, phase 4: the
 * chapters' cross-references, drawn as a hub chart on /ai-stack).
 *
 * Chapters point at each other in their prose, nearly always as "(chapter 5)",
 * and sometimes as "(chapters 4 and 6)" or "chapters 3, 7 and 12". Those are
 * the links. A chapter naming itself, or a number past the last chapter, is
 * not one.
 */

export type GuideLink = { from: number; to: number; count: number };

// "chapter 5", "Chapter 5", "chapters 4 and 6", "chapters 3, 7 and 12",
// "chapters 3, 7, and 12", "chapters 2 or 3". Not "chapter 5.3" (a section
// number) and not "chapter 3 of Goodfellow" (another book's chapter).
const CITE = /\b[Cc]hapters?\s+(\d+(?:(?:\s*,\s*|\s+and\s+|\s+or\s+|\s*,\s*and\s+)\d+)*)(?!\.\d|\d|\s+of\b)/g;

/**
 * The prose a citation can be in: not code (a fence or inline backticks),
 * where "chapter 3" is data, and not the further reading list, which names
 * other books' chapters.
 */
export function proseOf(body: string): string {
  const reading = body.search(/^## Further reading\b/m);
  const main = reading === -1 ? body : body.slice(0, reading);
  return main.replace(/```[\s\S]*?```/g, "").replace(/`[^`\n]*`/g, "");
}

/** The numbers one body cites, each as often as it is cited. */
export function citedIn(body: string): number[] {
  const out: number[] = [];
  for (const m of proseOf(body).matchAll(CITE)) {
    for (const n of m[1].match(/\d+/g) ?? []) out.push(Number(n));
  }
  return out;
}

/**
 * Every link between chapters, with how often it is made, ordered by the
 * citing chapter then the cited one.
 */
export function crossRefs(bodies: { n: number; body: string }[], total: number): GuideLink[] {
  const counts = new Map<string, GuideLink>();
  for (const { n, body } of bodies) {
    for (const to of citedIn(body)) {
      if (to === n || to < 1 || to > total) continue;
      const key = `${n}-${to}`;
      const link = counts.get(key) ?? { from: n, to, count: 0 };
      link.count += 1;
      counts.set(key, link);
    }
  }
  return [...counts.values()].sort((a, b) => a.from - b.from || a.to - b.to);
}
