import { aiStack } from "@/lib/ai-stack";
import type { Section } from "@/lib/chapter-sections";

/**
 * The guide as one tree: the guide, its three parts, their chapters, and each
 * written chapter's sections. Every node has a parent, siblings and children,
 * which is what the contents tree (and, later, the map) draws.
 *
 * Nothing here is stored: parts and chapters are configuration in
 * `ai-stack.ts`, sections are the headings `getGuideIndex()` reads from the
 * bodies. So the tree can never disagree with the pages it points at.
 */
export type TreeKind = "guide" | "part" | "chapter" | "section";

export type TreeNode = {
  /** Unique across the tree: "guide", "part-2", a chapter slug, or "slug#section". */
  id: string;
  kind: TreeKind;
  label: string;
  /** What the guide calls it: "II", "7", "7.3". None for the guide itself. */
  number?: string;
  href?: string;
  /** Chapters only: false while it is being written (it then has no sections). */
  written?: boolean;
  children: TreeNode[];
};

export const ROMAN = ["I", "II", "III", "IV"];
/** A chapter's URL, or one of its sections'. The one place that shape lives. */
export const chapterHref = (slug: string, section?: string) => `/ai-stack?chapter=${slug}${section ? `#${section}` : ""}`;

export function buildGuideTree(contents: Record<string, Section[]>): TreeNode {
  return {
    id: "guide",
    kind: "guide",
    label: aiStack.copy.guide.crumbHome,
    children: aiStack.books.map((part, pi) => ({
      id: `part-${part.n}`,
      kind: "part",
      label: part.title,
      number: ROMAN[pi],
      children: aiStack.chapters
        .filter((ch) => ch.book === part.n)
        .map((ch) => ({
          id: ch.slug,
          kind: "chapter",
          label: ch.title,
          number: String(ch.n),
          href: chapterHref(ch.slug),
          written: ch.slug in contents,
          children: (contents[ch.slug] ?? []).map((sec, si) => ({
            id: `${ch.slug}#${sec.id}`,
            kind: "section",
            label: sec.text,
            number: `${ch.n}.${si + 1}`,
            href: chapterHref(ch.slug, sec.id),
            children: [],
          })),
        })),
    })),
  };
}

/** The node with this id and every node above it, root first; empty when absent. */
export function pathTo(root: TreeNode, id: string): TreeNode[] {
  if (root.id === id) return [root];
  for (const child of root.children) {
    const path = pathTo(child, id);
    if (path.length) return [root, ...path];
  }
  return [];
}

/** The tree id of a reader's place: their section when known, else their chapter. */
export function placeId(place: { chapter: string; section?: string }): string {
  return place.section ? `${place.chapter}#${place.section}` : place.chapter;
}
