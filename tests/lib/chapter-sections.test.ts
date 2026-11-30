import { describe, expect, it } from "vitest";
import { sectionsOf, slugify } from "@/lib/chapter-sections";

describe("chapter sections", () => {
  it("gives the same ids rehype-slug puts on the page", () => {
    expect(slugify("Why retrieval, and not training")).toBe("why-retrieval-and-not-training");
    expect(slugify("Ingestion: getting clean text out of real documents")).toBe("ingestion-getting-clean-text-out-of-real-documents");
    expect(slugify("Build it: Project 1, a knowledge assistant")).toBe("build-it-project-1-a-knowledge-assistant");
    expect(slugify("The maths underneath")).toBe("the-maths-underneath");
  });

  it("reads only top-level sections, skips code blocks, strips marks, numbers repeats", () => {
    const mdx = ["Intro.", "## The **first** part", "text", "```sql", "## not a heading", "```", "### a subsection", "## The <Term t=\"x\">first</Term> part", "## Done"].join("\n");
    expect(sectionsOf(mdx)).toEqual([
      { id: "the-first-part", text: "The first part" },
      { id: "the-first-part-1", text: "The first part" },
      { id: "done", text: "Done" },
    ]);
  });
});
