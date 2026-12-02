import { describe, expect, it } from "vitest";
import { sectionsOf } from "@/lib/chapter-sections";

describe("chapter sections", () => {
  it("gives the ids rehype-slug puts on the page", async () => {
    const s = await sectionsOf("## Why retrieval, and not training\n\n## Build it: Project 1, a knowledge assistant");
    expect(s.map((x) => x.id)).toEqual(["why-retrieval-and-not-training", "build-it-project-1-a-knowledge-assistant"]);
  });

  it("keeps underscores in code, as the page does", async () => {
    expect((await sectionsOf("## Choosing `top_k`"))[0]).toEqual({ id: "choosing-top_k", text: "Choosing top_k" });
  });

  it("counts # and ## as sections, and shares one slugger with every heading level", async () => {
    const s = await sectionsOf("# Setup\n\n### Try it\n\n## Indexing\n\n## Try it");
    expect(s.map((x) => x.id)).toEqual(["setup", "indexing", "try-it-1"]);
  });

  it("ignores headings inside any code fence", async () => {
    const md = ["## Real", "````md", "```", "## Example", "```", "````", "~~~", "## Also not", "~~~", "## After"].join("\n");
    expect((await sectionsOf(md)).map((x) => x.text)).toEqual(["Real", "After"]);
  });

  it("reads the text inside components and marks", async () => {
    expect((await sectionsOf('## The **first** <Term t="x">part</Term>'))[0]).toEqual({ id: "the-first-part", text: "The first part" });
  });
});
