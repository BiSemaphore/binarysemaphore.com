"use client";

import { useMemo, useState } from "react";
import { pathTo, placeId, type TreeNode } from "@/lib/guide-tree";
import { DONE_KEY, useTicks } from "@/components/ai-stack/store";
import { usePlace } from "@/components/ai-stack/guide/reading";

/**
 * Which rows of the guide's tree are open, and where the reader is, shared
 * by the tree and the map so the two views always agree.
 *
 * Precedence: a row the reader flipped, then the contents' one switch
 * (`openAll`: true opens everything; false folds the chapters only, so the
 * parts stay in view), then the view's own starting shape (`startOpen`),
 * told whether the row is on the path down to the reader's place.
 *
 * The parent remounts the view when `openAll` changes, which clears the
 * flipped rows.
 */
export function useGuideFolding(tree: TreeNode, openAll: boolean | null, startOpen: (n: TreeNode, onPath: boolean) => boolean) {
  const place = usePlace();
  const done = useTicks(DONE_KEY).ticked;
  const [flipped, setFlipped] = useState<Record<string, boolean>>({});

  // A remembered section can be renamed away; fall back to its chapter.
  const path = useMemo(() => {
    if (!place) return [];
    const exact = pathTo(tree, placeId(place));
    return exact.length ? exact : pathTo(tree, place.chapter);
  }, [tree, place]);
  const onPath = useMemo(() => new Set(path.map((n) => n.id)), [path]);

  const unflipped = (n: TreeNode) => {
    if (openAll === true) return true;
    if (openAll === false) return n.kind !== "chapter";
    return startOpen(n, onPath.has(n.id));
  };
  const openIn = (f: Record<string, boolean>, n: TreeNode) => (n.id in f ? f[n.id] : unflipped(n));

  return {
    isOpen: (n: TreeNode) => openIn(flipped, n),
    // Read the latest flips, so two quick presses always open and then fold.
    toggle: (n: TreeNode) => setFlipped((f) => ({ ...f, [n.id]: !openIn(f, n) })),
    // A finished chapter is marked finished, not "you are here", as in the cards.
    hereId: place && done.has(String(place.n)) ? "" : (path.at(-1)?.id ?? ""),
    onPath,
    done,
  };
}
