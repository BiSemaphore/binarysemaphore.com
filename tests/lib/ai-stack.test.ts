import { describe, it, expect } from "vitest";
import { aiStack, totalHours } from "@/lib/ai-stack";

describe("the AI engineering stack data", () => {
  it("adds up to the 240 hours the track promises", () => {
    expect(totalHours).toBe(240);
  });

  it("numbers the chapters 1 to 17 in order", () => {
    expect(aiStack.chapters.map((c) => c.n)).toEqual(Array.from({ length: 17 }, (_, i) => i + 1));
  });

  it("has twelve weeks, a maths module for each, and every week names real chapters", () => {
    expect(aiStack.weeks).toHaveLength(12);
    expect(aiStack.maths).toHaveLength(12);
    for (const w of aiStack.weeks) for (const n of w.chapters) expect(aiStack.chapters[n - 1]).toBeDefined();
  });

  it("agrees with itself: a chapter's weeks list it, and its maths weeks exist", () => {
    for (const c of aiStack.chapters) {
      for (const w of c.weeks) expect(aiStack.weeks[w - 1].chapters).toContain(c.n);
      for (const m of c.maths) {
        expect(m).toBeGreaterThanOrEqual(1);
        expect(m).toBeLessThanOrEqual(12);
      }
    }
  });

  it("puts every chapter in a layer the stack draws", () => {
    const ids = new Set(aiStack.layers.map((l) => l.id));
    for (const c of aiStack.chapters) expect(ids.has(c.layer)).toBe(true);
  });

  it("ships a deliverable at the end of each month", () => {
    expect(aiStack.weeks.filter((w) => w.deliverable).map((w) => w.n)).toEqual([4, 8, 12]);
  });

  it("never mentions where the list first came from", () => {
    expect(JSON.stringify(aiStack).toLowerCase()).not.toContain("reel");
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

  it("writes no em or en dashes", () => {
    expect(JSON.stringify(aiStack)).not.toMatch(/[\u2013\u2014]/);
  });
});
