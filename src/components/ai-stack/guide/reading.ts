"use client";

import { useSyncExternalStore } from "react";

/**
 * How the reader likes the guide's contents shown, remembered in this
 * browser. Progress (place, sections read, ticks) lives in
 * `components/ai-stack/progress.ts`.
 */

// Another tab writing the key fires "storage" here.
function subscribeStorage(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

// How the contents are shown, cards, tree, map or links, remembered across visits. Other
// components on the page hear a change through the event. The server renders
// the cards, so a reader who chose the tree sees the cards for a moment on
// load; a cookie would avoid that, at the cost of a dynamic read per visit.
export type ContentsView = "cards" | "tree" | "map" | "links";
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
    return v === "tree" || v === "map" || v === "links" ? v : "cards";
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
