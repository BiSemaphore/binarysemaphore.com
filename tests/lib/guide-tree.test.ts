import { describe, it, expect } from "vitest";
import { aiStack } from "@/lib/ai-stack";
import { buildGuideTree, pathTo, placeId, type TreeNode } from "@/lib/guide-tree";

const all = (n: TreeNode): TreeNode[] => [n, ...n.children.flatMap(all)];

describe("guide tree", () => {
  const first = aiStack.chapters[0];
  const tree = buildGuideTree({
    [first.slug]: [
      { id: "tokens", text: "Tokens" },
      { id: "vectors", text: "Vectors" },
    ],
  });

  it("holds the guide, every part, every chapter, and the sections of written ones", () => {
    expect(tree.kind).toBe("guide");
    expect(tree.children).toHaveLength(aiStack.books.length);
    const chapters = all(tree).filter((n) => n.kind === "chapter");
    expect(chapters.map((c) => c.id)).toEqual(aiStack.chapters.map((c) => c.slug));
    expect(chapters[0].children.map((s) => s.number)).toEqual([`${first.n}.1`, `${first.n}.2`]);
    expect(chapters[0].written).toBe(true);
    expect(chapters[1].written).toBe(false);
    expect(chapters[1].children).toHaveLength(0);
  });

  it("gives every node an id no other node has", () => {
    const ids = all(tree).map((n) => n.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("keeps two chapters' sections apart when their headings match", () => {
    const [a, b] = aiStack.chapters;
    const t = buildGuideTree({ [a.slug]: [{ id: "build-it", text: "Build it" }], [b.slug]: [{ id: "build-it", text: "Build it" }] });
    const ids = all(t).map((n) => n.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("finds the path from the guide down to a section, and nothing for an unknown id", () => {
    const path = pathTo(tree, placeId({ chapter: first.slug, section: "vectors" }));
    expect(path.map((n) => n.kind)).toEqual(["guide", "part", "chapter", "section"]);
    expect(path.at(-1)?.href).toBe(`/ai-stack?chapter=${first.slug}#vectors`);
    expect(pathTo(tree, placeId({ chapter: first.slug })).map((n) => n.kind)).toEqual(["guide", "part", "chapter"]);
    expect(pathTo(tree, "no-such-chapter")).toEqual([]);
  });
});
