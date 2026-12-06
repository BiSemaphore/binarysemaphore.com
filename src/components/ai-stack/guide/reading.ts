"use client";

import { useMemo, useSyncExternalStore } from "react";
import { aiStack } from "@/lib/ai-stack";
import { PLACE_KEY, type Place } from "@/components/ai-stack/guide/chapter-rail";

/**
 * What this browser remembers about the reader, read for the guide's landing
 * page: where they were, which sections they have read, and how they like
 * the contents shown. All of it lives in localStorage; the server renders
 * the empty state and the browser fills it in.
 */

// Another tab writing the same keys fires "storage" here, so a reader who
// reads on in one tab and comes back to the contents sees it up to date.
function subscribeStorage(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

function readPlace() {
  try {
    return window.localStorage.getItem(PLACE_KEY) ?? "";
  } catch {
    return "";
  }
}
export function usePlace(): Place | null {
  const raw = useSyncExternalStore(subscribeStorage, readPlace, () => "");
  return useMemo(() => {
    try {
      const p = JSON.parse(raw);
      return p && typeof p.chapter === "string" ? p : null;
    } catch {
      return null;
    }
  }, [raw]);
}

// Which sections of each chapter this browser has read, kept by the chapter
// rail under ai-stack:read:<slug>. Read as one snapshot so the contents and
// the rail agree.
function readAll() {
  try {
    return JSON.stringify(aiStack.chapters.map((ch) => window.localStorage.getItem(`ai-stack:read:${ch.slug}`) ?? "[]"));
  } catch {
    return "";
  }
}
export function useReadSections() {
  const raw = useSyncExternalStore(subscribeStorage, readAll, () => "");
  return useMemo(() => {
    const out: Record<string, Set<string>> = {};
    let lists: unknown[] = [];
    try {
      lists = raw ? JSON.parse(raw) : [];
    } catch {}
    // Each chapter on its own: one bad stored value costs only its own marks.
    aiStack.chapters.forEach((ch, i) => {
      let ids: unknown = [];
      try {
        ids = typeof lists[i] === "string" ? JSON.parse(lists[i] as string) : [];
      } catch {}
      out[ch.slug] = new Set(Array.isArray(ids) ? ids.map(String) : []);
    });
    return out;
  }, [raw]);
}

// How the contents are shown, cards, tree or map, remembered across visits. Other
// components on the page hear a change through the event. The server renders
// the cards, so a reader who chose the tree sees the cards for a moment on
// load; a cookie would avoid that, at the cost of a dynamic read per visit.
export type ContentsView = "cards" | "tree" | "map";
const VIEW_KEY = "ai-stack:contents-view";
const VIEW_EVENT = "ai-stack:contents-view";

function subscribeView(onChange: () => void) {
  const unsubscribe = subscribeStorage(onChange);
  window.addEventListener(VIEW_EVENT, onChange);
  return () => {
    unsubscribe();
    window.removeEventListener(VIEW_EVENT, onChange);
  };
}
function readView(): ContentsView {
  try {
    const v = window.localStorage.getItem(VIEW_KEY);
    return v === "tree" || v === "map" ? v : "cards";
  } catch {
    return "cards";
  }
}
export function useContentsView(): [ContentsView, (v: ContentsView) => void] {
  const view = useSyncExternalStore(subscribeView, readView, () => "cards" as const);
  const set = (v: ContentsView) => {
    try {
      window.localStorage.setItem(VIEW_KEY, v);
    } catch {}
    window.dispatchEvent(new Event(VIEW_EVENT));
  };
  return [view, set];
}
