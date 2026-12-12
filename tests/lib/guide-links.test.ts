import { describe, it, expect } from "vitest";
import { citedIn, crossRefs } from "@/lib/guide-links";

describe("citedIn", () => {
  it("reads every way the guide cites a chapter", () => {
    expect(citedIn("as tokens showed (chapter 2), and")).toEqual([2]);
    expect(citedIn("Chapter 5 builds it.")).toEqual([5]);
    expect(citedIn("(chapters 4 and 6)")).toEqual([4, 6]);
    expect(citedIn("chapters 3, 7 and 12 return to it")).toEqual([3, 7, 12]);
    expect(citedIn("chapters 3, 7, and 12")).toEqual([3, 7, 12]);
    expect(citedIn("chapters 2 or 3")).toEqual([2, 3]);
  });

  it("ignores another book's chapters, section numbers, code and the reading list", () => {
    expect(citedIn("see chapter 7 of Sutton and Barto")).toEqual([]);
    expect(citedIn("as in chapter 5.3, then")).toEqual([]);
    expect(citedIn("run `chapter 4` here\n```python\n# chapter 9\n```\nok")).toEqual([]);
    expect(citedIn("text (chapter 2)\n\n## Further reading\n\n- Goodfellow, Chapter 6.")).toEqual([2]);
  });

  it("ignores numbers that are not chapters", () => {
    expect(citedIn("a context of 128 tokens, 4 heads and 2 layers")).toEqual([]);
    expect(citedIn("the chapter's end")).toEqual([]);
  });
});

describe("crossRefs", () => {
  it("counts links between chapters, never a chapter to itself or past the end", () => {
    const links = crossRefs(
      [
        { n: 7, body: "(chapter 2) and again (chapter 2), then chapter 7 itself and chapter 40" },
        { n: 9, body: "(chapters 2 and 7)" },
      ],
      17,
    );
    expect(links).toEqual([
      { from: 7, to: 2, count: 2 },
      { from: 9, to: 2, count: 1 },
      { from: 9, to: 7, count: 1 },
    ]);
  });
});
