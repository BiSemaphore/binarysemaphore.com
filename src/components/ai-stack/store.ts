"use client";

import { useMemo, useSyncExternalStore } from "react";

/**
 * Ticks kept in this browser: chapters done, and checklist items you can now
 * explain. A per-viewer convenience, so browser storage rather than an
 * account; read through useSyncExternalStore so the server render (nothing
 * ticked) and the client agree. When storage is blocked (a private window) it
 * lives in memory for the visit.
 *
 * One store per key, shared by every component that reads it, so ticking an
 * item in a chapter shows on the overview's checklist without a reload.
 */
type Store = { read: () => string; write: (v: string[]) => void; subscribe: (cb: () => void) => () => void };

const stores = new Map<string, Store>();

function storeFor(key: string): Store {
  const found = stores.get(key);
  if (found) return found;

  const listeners = new Set<() => void>();
  let memory = "[]";
  const store: Store = {
    read() {
      try {
        return window.localStorage.getItem(key) ?? memory;
      } catch {
        return memory;
      }
    },
    write(values) {
      memory = JSON.stringify(values);
      try {
        if (values.length) window.localStorage.setItem(key, memory);
        else window.localStorage.removeItem(key);
      } catch {}
      listeners.forEach((l) => l());
    },
    subscribe(cb) {
      listeners.add(cb);
      const onStorage = (e: StorageEvent) => {
        if (e.key === key) cb();
      };
      window.addEventListener("storage", onStorage);
      return () => {
        listeners.delete(cb);
        window.removeEventListener("storage", onStorage);
      };
    },
  };
  stores.set(key, store);
  return store;
}

function parse(raw: string): string[] {
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) ? v.map(String) : [];
  } catch {
    return [];
  }
}

export function useTicks(key: string) {
  const store = storeFor(key);
  const raw = useSyncExternalStore(store.subscribe, store.read, () => "[]");
  const ticked = useMemo(() => new Set(parse(raw)), [raw]);
  return {
    ticked,
    toggle: (id: string) => store.write(ticked.has(id) ? [...ticked].filter((x) => x !== id) : [...ticked, id]),
    clear: () => store.write([]),
  };
}

/** Chapters marked done; the ids are chapter numbers as strings. */
export const DONE_KEY = "ai-stack:done";
/** Checklist items you can explain; the ids are the item's text. */
export const CHECK_KEY = "ai-stack:can-explain";
