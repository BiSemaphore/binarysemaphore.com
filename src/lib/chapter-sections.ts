import { createProcessor } from "@mdx-js/mdx";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeSlug from "rehype-slug";

/**
 * The sections of a chapter, read from its MDX: every heading the page shows
 * as a section (a `#` or `##`, both rendered as h2), with the id the page
 * gives it.
 *
 * Not reimplemented: the body goes through the same parser and the same
 * rehype-slug the page uses, and the ids are read off the resulting tree. So
 * repeats, underscores, code fences of any kind, components inside headings
 * and every other edge case match the page by construction, which a copy of
 * the slug rules could not promise. tests/lib/chapter-sections.test.ts pins it.
 */
export type Section = { id: string; text: string };

type Node = { type: string; tagName?: string; value?: string; properties?: { id?: string }; children?: Node[] };

/** The visible text of a heading, components and marks included. */
function textOf(node: Node): string {
  if (node.type === "text") return node.value ?? "";
  return (node.children ?? []).map(textOf).join("");
}

export async function sectionsOf(mdx: string): Promise<Section[]> {
  const out: Section[] = [];
  // Runs after rehype-slug, so every heading already carries its page id.
  const collect = () => (tree: Node) => {
    const walk = (node: Node) => {
      if (node.type === "element" && (node.tagName === "h1" || node.tagName === "h2") && node.properties?.id) {
        out.push({ id: node.properties.id, text: textOf(node).replace(/\s+/g, " ").trim() });
      }
      node.children?.forEach(walk);
    };
    walk(tree);
  };
  const processor = createProcessor({ remarkPlugins: [remarkGfm, remarkMath], rehypePlugins: [rehypeSlug, collect] });
  try {
    // run() is typed for the final estree, but walks the whole chain from the
    // parsed markdown, which is what the collector needs.
    await processor.run(processor.parse(mdx) as never);
  } catch {
    // A body that does not compile shows no contents rather than breaking
    // the page; the page itself reports the compile error.
    return [];
  }
  return out;
}
