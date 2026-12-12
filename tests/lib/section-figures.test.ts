import { describe, expect, it } from "vitest";
import { SECTION_FIGURES } from "@/lib/section-figures";
import { DIAGRAMS } from "@/components/ai-stack/diagrams";
import { textOf } from "@/components/ai-stack/diagrams/tip";

describe("section figures", () => {
  const text = JSON.stringify(SECTION_FIGURES);

  it("never clashes with a hand-drawn diagram's name", () => {
    for (const name of Object.keys(SECTION_FIGURES)) expect(Object.keys(DIAGRAMS)).not.toContain(name);
  });

  it("are named ch<n>-<topic>", () => {
    for (const name of Object.keys(SECTION_FIGURES)) expect(name).toMatch(/^ch\d{1,2}-[a-z0-9-]+$/);
  });

  it("follow the guide's copy rules: no dashes, no clocks", () => {
    expect(text).not.toMatch(/[\u2013\u2014]/);
    expect(text).not.toMatch(/\b(\d+|twelve|twenty)[- ]weeks?\b|\bweek \d|\bhours? a day|\bmonth \d/);
  });

  it("keep an overlap's centre short enough for the lens", () => {
    for (const f of Object.values(SECTION_FIGURES)) {
      if (f.kind !== "overlap") continue;
      expect(f.centre.length).toBeLessThanOrEqual(24);
      // A set's label sits inside its own circle.
      for (const set of f.sets) expect(textOf(set).length).toBeLessThanOrEqual(f.sets.length === 3 ? 10 : 12);
      for (const w of f.centre.split(" ")) expect(w.length).toBeLessThanOrEqual(11);
    }
  });

  it("give every figure a caption that explains it", () => {
    for (const f of Object.values(SECTION_FIGURES)) expect(f.note.length).toBeGreaterThan(40);
  });

  it("keep tips to a short note", () => {
    const tips = [...text.matchAll(/"(?:tip|centreTip)":"((?:[^"\\]|\\.)*)"/g)].map((m) => m[1]);
    expect(tips.length).toBeGreaterThan(0);
    for (const t of tips) expect(t.length).toBeLessThanOrEqual(160);
  });

  it("give every part of every figure a tip", () => {
    type N = { text: string; tip?: string; children?: N[] };
    const nodes = (n: N): N[] => [n, ...(n.children ?? []).flatMap(nodes)];
    const tipOf = (x: unknown) => (typeof x === "string" ? undefined : (x as { tip?: string }).tip);
    for (const [name, f] of Object.entries(SECTION_FIGURES)) {
      const parts: [string, string | undefined][] =
        f.kind === "path" ? f.moments.map((m) => [m.label, m.tip])
        : f.kind === "compare" ? [...f.left.lines, ...f.right.lines].map((l) => [textOf(l), tipOf(l)])
        : f.kind === "quadrant" ? f.cells.map((c) => [c.text, c.tip])
        : f.kind === "tree" ? nodes(f.root as N).map((n) => [n.text, n.tip])
        : [...f.sets.map((t) => [textOf(t), tipOf(t)] as [string, string | undefined]), [f.centre, f.centreTip]];
      for (const [part, tip] of parts) expect(tip, `${name}: ${part}`).toBeTruthy();
    }
  });
});
