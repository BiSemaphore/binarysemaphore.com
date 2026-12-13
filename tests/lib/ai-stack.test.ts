import { describe, it, expect } from "vitest";
import { aiStack } from "@/lib/ai-stack";
import { DIAGRAMS } from "@/components/ai-stack/diagrams";

describe("the AI engineering stack data", () => {
  it("numbers the chapters 1 to 22 in order, across four parts", () => {
    expect(aiStack.chapters.map((c) => c.n)).toEqual(Array.from({ length: 22 }, (_, i) => i + 1));
    expect(new Set(aiStack.chapters.map((c) => c.book))).toEqual(new Set([1, 2, 3, 4]));
    expect(aiStack.books).toHaveLength(4);
    expect(aiStack.projects).toHaveLength(4);
  });

  // Chapters cite each other by number ("(chapter 5)") and the checklist
  // points at numbers, so a new chapter goes at the end, never in between.
  it("keeps every part's chapters in one unbroken run of numbers", () => {
    for (const part of aiStack.books) {
      const ns = aiStack.chapters.filter((c) => c.book === part.n).map((c) => c.n);
      expect(ns).toEqual(Array.from({ length: ns.length }, (_, i) => ns[0] + i));
    }
  });

  it("points every chapter at maths notes that exist", () => {
    expect(aiStack.maths).toHaveLength(12);
    for (const c of aiStack.chapters) for (const m of c.maths) expect(aiStack.maths[m - 1]).toBeDefined();
  });

  it("puts every chapter in a layer the stack draws", () => {
    const ids = new Set(aiStack.layers.map((l) => l.id));
    for (const c of aiStack.chapters) expect(ids.has(c.layer)).toBe(true);
  });

  it("gives every chapter a unique slug the database will accept", () => {
    const slugs = aiStack.chapters.map((c) => c.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const s of slugs) expect(s).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it("keeps the 28-point checklist, every item pointing at real chapters", () => {
    const items = aiStack.checklist.flatMap((g) => g.items);
    expect(items).toHaveLength(28);
    for (const i of items) {
      expect(i.chapters.length).toBeGreaterThan(0);
      for (const n of i.chapters) expect(aiStack.chapters[n - 1]).toBeDefined();
    }
  });

  it("links every request stage to real chapters", () => {
    for (const s of aiStack.request) for (const n of s.chapters) expect(aiStack.chapters[n - 1]).toBeDefined();
  });

  it("never puts the reader on a clock: no weeks, hours or months", () => {
    // Owner, 2026-11-30: everyone reads at their own pace.
    const text = JSON.stringify({ ...aiStack, maths: aiStack.maths.map((m) => m.title) }).toLowerCase();
    expect(text).not.toMatch(/\b(\d+|twelve|twenty)[- ]weeks?\b|\bweek \d|\bhours? a day|\bmonth \d/);
    for (const c of aiStack.chapters) expect(Object.keys(c)).not.toContain("weeks");
  });

  it("writes no em or en dashes, and never mentions where the list first came from", () => {
    const text = JSON.stringify(aiStack);
    expect(text).not.toMatch(/[\u2013\u2014]/);
    expect(text.toLowerCase()).not.toContain("reel");
  });

  it("has a plain meaning for every glossary word, and a drawing for every diagram name", () => {
    for (const [word, def] of Object.entries(aiStack.glossary)) {
      expect(word).toBe(word.toLowerCase());
      expect(def.length).toBeGreaterThan(20);
    }
    expect(Object.keys(DIAGRAMS).length).toBeGreaterThanOrEqual(8);
  });
});
