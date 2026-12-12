/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, beforeEach, vi } from "vitest";
import { aiStack } from "@/lib/ai-stack";
import { LEGACY_KEYS, PROGRESS_KEY, migrateLegacy, parseProgress } from "@/components/ai-stack/progress";

const [first, second] = aiStack.chapters;
const item = aiStack.checklist[0].items[0].text;

describe("parseProgress", () => {
  it("returns the empty record for nothing, junk or another version", () => {
    for (const raw of [null, "", "{", "[]", JSON.stringify({ v: 2, done: [first.slug] })]) {
      expect(parseProgress(raw)).toEqual({ v: 1, done: [], read: {}, explain: [], place: null });
    }
  });

  it("drops chapters, items and places that no longer exist", () => {
    const p = parseProgress(
      JSON.stringify({
        v: 1,
        done: [first.slug, "a-chapter-since-renamed", 7, first.slug],
        read: { [second.slug]: ["intro", "intro", 3], gone: ["x"], [first.slug]: [] },
        explain: [item, "an item since reworded"],
        place: { chapter: "gone", section: "x" },
      }),
    );
    expect(p.done).toEqual([first.slug]);
    expect(p.read).toEqual({ [second.slug]: ["intro"] });
    expect(p.explain).toEqual([item]);
    expect(p.place).toBeNull();
  });
});

describe("migrateLegacy", () => {
  it("turns the old per-thing keys into one record, numbers into slugs", () => {
    const old: Record<string, string> = {
      [LEGACY_KEYS.done]: JSON.stringify([String(second.n)]),
      [LEGACY_KEYS.explain]: JSON.stringify([item]),
      [LEGACY_KEYS.place]: JSON.stringify({ chapter: first.slug, n: first.n, title: "old title", section: "s2", sectionTitle: "Two" }),
      [LEGACY_KEYS.read(first.slug)]: JSON.stringify(["s1", "s2"]),
    };
    expect(migrateLegacy((k) => old[k] ?? null)).toEqual({
      v: 1,
      done: [second.slug],
      read: { [first.slug]: ["s1", "s2"] },
      explain: [item],
      place: { chapter: first.slug, title: "old title", section: "s2", sectionTitle: "Two" },
    });
  });

  it("is null when there was nothing, and survives a broken value", () => {
    expect(migrateLegacy(() => null)).toBeNull();
    expect(migrateLegacy((k) => (k === LEGACY_KEYS.done ? "{broken" : null))).toBeNull();
  });
});

// Node 26 has a global localStorage of its own that shadows jsdom's, so the
// store gets a plain in-memory one.
class MemoryStorage {
  private m = new Map<string, string>();
  getItem(k: string) {
    return this.m.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.m.set(k, String(v));
  }
  removeItem(k: string) {
    this.m.delete(k);
  }
  clear() {
    this.m.clear();
  }
}
let localStorage: MemoryStorage;

describe("the store", () => {
  beforeEach(() => {
    localStorage = new MemoryStorage();
    Object.defineProperty(window, "localStorage", { value: localStorage, configurable: true });
    vi.resetModules(); // a fresh store, so it reads storage again
  });

  it("moves the old keys over once and removes them", async () => {
    localStorage.setItem(LEGACY_KEYS.done, JSON.stringify([String(first.n)]));
    localStorage.setItem(LEGACY_KEYS.read(first.slug), JSON.stringify(["s1"]));
    const { progress } = await import("@/components/ai-stack/progress");
    progress.markRead(first.slug, "s2");
    expect(JSON.parse(localStorage.getItem(PROGRESS_KEY)!)).toMatchObject({ done: [first.slug], read: { [first.slug]: ["s1", "s2"] } });
    expect(localStorage.getItem(LEGACY_KEYS.done)).toBeNull();
    expect(localStorage.getItem(LEGACY_KEYS.read(first.slug))).toBeNull();
  });

  it("toggles, forgets renamed headings, and writes nothing when nothing changed", async () => {
    const { progress } = await import("@/components/ai-stack/progress");
    progress.toggleDone(first.slug);
    progress.markRead(first.slug, "old-heading");
    progress.markRead(first.slug, "kept");
    progress.keepRead(first.slug, ["kept", "new-heading"]);
    progress.setPlace({ chapter: first.slug, section: "kept" });
    const set = vi.spyOn(localStorage, "setItem");
    progress.setPlace({ chapter: first.slug, section: "kept" });
    progress.markRead(first.slug, "kept");
    expect(set).not.toHaveBeenCalled();
    set.mockRestore();
    progress.toggleDone(first.slug);
    expect(JSON.parse(localStorage.getItem(PROGRESS_KEY)!)).toEqual({
      v: 1,
      done: [],
      read: { [first.slug]: ["kept"] },
      explain: [],
      place: { chapter: first.slug, section: "kept" },
    });
  });

  it("never writes over what another tab saved", async () => {
    const { progress } = await import("@/components/ai-stack/progress");
    progress.toggleDone(first.slug);
    // Another tab marks the second chapter done, straight into storage.
    const other = JSON.parse(localStorage.getItem(PROGRESS_KEY)!);
    localStorage.setItem(PROGRESS_KEY, JSON.stringify({ ...other, done: [first.slug, second.slug] }));
    progress.markRead(first.slug, "s1");
    expect(JSON.parse(localStorage.getItem(PROGRESS_KEY)!).done).toEqual([first.slug, second.slug]);
  });

  it("adds old keys a tab on the old code wrote after the first move", async () => {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify({ v: 1, done: [first.slug], read: {}, explain: [], place: null }));
    localStorage.setItem(LEGACY_KEYS.read(second.slug), JSON.stringify(["late"]));
    await import("@/components/ai-stack/progress");
    expect(JSON.parse(localStorage.getItem(PROGRESS_KEY)!)).toMatchObject({ done: [first.slug], read: { [second.slug]: ["late"] } });
    expect(localStorage.getItem(LEGACY_KEYS.read(second.slug))).toBeNull();
  });

  it("keeps the title the chapter page showed", async () => {
    const { progress, parseProgress: parse } = await import("@/components/ai-stack/progress");
    progress.setPlace({ chapter: first.slug, title: "A title edited in the admin" });
    expect(parse(localStorage.getItem(PROGRESS_KEY)).place).toEqual({ chapter: first.slug, title: "A title edited in the admin" });
  });

  it("still works for the visit when storage is blocked", async () => {
    const get = vi.spyOn(localStorage, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    const set = vi.spyOn(localStorage, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    const { progress, useProgress } = await import("@/components/ai-stack/progress");
    expect(() => progress.toggleExplain(item)).not.toThrow();
    expect(useProgress).toBeTypeOf("function");
    get.mockRestore();
    set.mockRestore();
  });
});
