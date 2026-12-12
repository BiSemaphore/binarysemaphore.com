"use client";

import { useMemo, useSyncExternalStore } from "react";
import { aiStack } from "@/lib/ai-stack";

/**
 * The reader's progress through the guide, kept in this browser only: no
 * account, no database. It is a convenience, so losing it costs little
 * (Safari clears a site's storage after seven days of browsing without a
 * visit; a private window keeps it for the visit only).
 *
 * One versioned record under one key, rather than a key per chapter:
 * - chapters are named by slug, never by number, so adding a chapter does
 *   not move a tick onto its neighbour;
 * - the place stores the chapter by slug, and its number is looked up, so
 *   a chapter moved in the order shows its new number;
 * - anything that no longer names a real chapter or checklist item is
 *   dropped on read, so the record cannot fill up with leftovers.
 *
 * Read through useSyncExternalStore: the server renders the empty record and
 * the browser fills it in, and every component on the page shares one
 * snapshot, so a tick in a chapter shows on the overview without a reload.
 * Every read goes to storage itself, never a cached copy, so a write from
 * another tab is never overwritten with an older record.
 */

/** `title` is the chapter's title as its page showed it, which an edit in
 *  the admin can change; the number is always looked up from the slug. */
export type Place = { chapter: string; title?: string; section?: string; sectionTitle?: string };

export type Progress = {
  v: 1;
  /** Chapters marked done, by slug. */
  done: string[];
  /** Sections read, by chapter slug, each a heading id. */
  read: Record<string, string[]>;
  /** Checklist items the reader can explain, by their text. */
  explain: string[];
  /** Where the reader was last. */
  place: Place | null;
};

export const PROGRESS_KEY = "ai-stack:progress";

const EMPTY: Progress = { v: 1, done: [], read: {}, explain: [], place: null };
const EMPTY_RAW = JSON.stringify(EMPTY);

const CHAPTERS = new Set(aiStack.chapters.map((ch) => ch.slug));
const ITEMS = new Set(aiStack.checklist.flatMap((g) => g.items.map((i) => i.text)));

const strings = (v: unknown): string[] => (Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === "string"))] : []);

function asPlace(v: unknown): Place | null {
  if (!v || typeof v !== "object") return null;
  const p = v as Record<string, unknown>;
  if (typeof p.chapter !== "string" || !CHAPTERS.has(p.chapter)) return null;
  return {
    chapter: p.chapter,
    ...(typeof p.title === "string" ? { title: p.title } : {}),
    ...(typeof p.section === "string" ? { section: p.section } : {}),
    ...(typeof p.sectionTitle === "string" ? { sectionTitle: p.sectionTitle } : {}),
  };
}

/** A stored record, checked: anything malformed or stale is left out. */
export function parseProgress(raw: string | null): Progress {
  let v: unknown;
  try {
    v = raw ? JSON.parse(raw) : null;
  } catch {
    return EMPTY;
  }
  if (!v || typeof v !== "object" || (v as { v?: unknown }).v !== 1) return EMPTY;
  const o = v as Record<string, unknown>;
  const read: Record<string, string[]> = {};
  if (o.read && typeof o.read === "object") {
    for (const [slug, ids] of Object.entries(o.read)) {
      const list = strings(ids);
      if (CHAPTERS.has(slug) && list.length) read[slug] = list;
    }
  }
  return {
    v: 1,
    done: strings(o.done).filter((s) => CHAPTERS.has(s)),
    read,
    explain: strings(o.explain).filter((t) => ITEMS.has(t)),
    place: asPlace(o.place),
  };
}

/** The keys the guide used before this record, one per thing. */
export const LEGACY_KEYS = {
  done: "ai-stack:done",
  explain: "ai-stack:can-explain",
  place: "ai-stack:place",
  read: (slug: string) => `ai-stack:read:${slug}`,
};

/**
 * Progress saved under the old keys, as one record, or null when there is
 * none. The old "done" list held chapter numbers; they are turned into slugs
 * here, while the numbers still mean what they meant when they were saved.
 * The old place carried its title, which is kept.
 */
export function migrateLegacy(get: (key: string) => string | null): Progress | null {
  const json = (key: string): unknown => {
    try {
      const raw = get(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  };
  const byNumber = new Map(aiStack.chapters.map((ch) => [String(ch.n), ch.slug]));
  const read: Record<string, string[]> = {};
  for (const slug of CHAPTERS) {
    const ids = strings(json(LEGACY_KEYS.read(slug)));
    if (ids.length) read[slug] = ids;
  }
  const record = parseProgress(
    JSON.stringify({
      v: 1,
      done: strings(json(LEGACY_KEYS.done)).map((n) => byNumber.get(n) ?? ""),
      read,
      explain: json(LEGACY_KEYS.explain),
      place: json(LEGACY_KEYS.place),
    }),
  );
  const empty = !record.done.length && !record.explain.length && !record.place && !Object.keys(record.read).length;
  return empty ? null : record;
}

// ------------------------------------------------------------- the store

const listeners = new Set<() => void>();
// Where the record lives when storage is blocked (a private window, say).
let fallback: string | null = null;

function storage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** The record as one canonical string: the same progress, the same string. */
const canonical = (p: Progress) => JSON.stringify(parseProgress(JSON.stringify(p)));

/** Two records as one: everything either has, the newer place first. */
export function mergeProgress(a: Progress, b: Progress): Progress {
  const read: Record<string, string[]> = { ...a.read };
  for (const [slug, ids] of Object.entries(b.read)) read[slug] = [...new Set([...(read[slug] ?? []), ...ids])];
  return { v: 1, done: [...new Set([...a.done, ...b.done])], read, explain: [...new Set([...a.explain, ...b.explain])], place: a.place ?? b.place };
}

const legacyKeys = () => [LEGACY_KEYS.done, LEGACY_KEYS.explain, LEGACY_KEYS.place, ...[...CHAPTERS].map(LEGACY_KEYS.read)];

/**
 * Moves anything under the old keys into the record, then removes them.
 * Runs when this module loads in the browser, never during a render. It runs
 * on every load, not once: a tab still open on the old code can write the
 * old keys after the first move, and those marks are added on the next load
 * rather than lost.
 */
function moveLegacy() {
  const s = storage();
  if (!s) return;
  try {
    const old = migrateLegacy((k) => s.getItem(k));
    if (old) s.setItem(PROGRESS_KEY, canonical(mergeProgress(parseProgress(s.getItem(PROGRESS_KEY)), old)));
    legacyKeys().forEach((k) => s.removeItem(k));
  } catch {}
}
if (typeof window !== "undefined") moveLegacy();

function snapshot(): string {
  let raw: string | null = null;
  try {
    raw = storage()?.getItem(PROGRESS_KEY) ?? null;
  } catch {
    raw = fallback;
  }
  // A string, so React sees the same snapshot until the stored text changes.
  return raw ?? fallback ?? EMPTY_RAW;
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  const onStorage = (e: StorageEvent) => {
    if (e.key === PROGRESS_KEY || e.key === null) onChange();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}

function update(change: (p: Progress) => Progress) {
  const before = parseProgress(snapshot());
  const next = canonical(change(before));
  if (next === canonical(before)) return; // nothing changed, nothing written
  fallback = next;
  try {
    storage()?.setItem(PROGRESS_KEY, next);
  } catch {}
  listeners.forEach((l) => l());
}

const toggle = (list: string[], item: string) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);

/** Every way the guide changes the record. */
export const progress = {
  toggleDone: (slug: string) => update((p) => ({ ...p, done: toggle(p.done, slug) })),
  toggleExplain: (text: string) => update((p) => ({ ...p, explain: toggle(p.explain, text) })),
  clearExplain: () => update((p) => ({ ...p, explain: [] })),
  markRead: (slug: string, id: string) =>
    update((p) => ((p.read[slug] ?? []).includes(id) ? p : { ...p, read: { ...p.read, [slug]: [...(p.read[slug] ?? []), id] } })),
  /** Forget read marks for headings the chapter no longer has (renamed or cut). */
  keepRead: (slug: string, ids: string[]) =>
    update((p) => {
      const kept = (p.read[slug] ?? []).filter((id) => ids.includes(id));
      if (kept.length === (p.read[slug] ?? []).length) return p;
      const read = { ...p.read };
      if (kept.length) read[slug] = kept;
      else delete read[slug];
      return { ...p, read };
    }),
  setPlace: (place: Place) => update((p) => ({ ...p, place })),
};

// ------------------------------------------------------------- hooks

export function useProgress(): Progress {
  const raw = useSyncExternalStore(subscribe, snapshot, () => EMPTY_RAW);
  return useMemo(() => parseProgress(raw), [raw]);
}

/** Chapters marked done, by slug. */
export function useDone(): Set<string> {
  const { done } = useProgress();
  return useMemo(() => new Set(done), [done]);
}

/** Checklist items the reader can explain. */
export function useExplained(): Set<string> {
  const { explain } = useProgress();
  return useMemo(() => new Set(explain), [explain]);
}

/** Sections read, per chapter slug. */
export function useReadSections(): Record<string, Set<string>> {
  const { read } = useProgress();
  return useMemo(() => Object.fromEntries(aiStack.chapters.map((ch) => [ch.slug, new Set(read[ch.slug] ?? [])])), [read]);
}

/** Where the reader was, with the chapter's current number. */
export function usePlace(): (Place & { n: number; title: string }) | null {
  const { place } = useProgress();
  return useMemo(() => {
    const ch = place && aiStack.chapters.find((c) => c.slug === place.chapter);
    return place && ch ? { ...place, n: ch.n, title: place.title ?? ch.title } : null;
  }, [place]);
}
