"use client";

import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import { aiStack } from "@/lib/ai-stack";

const b = aiStack.copy.book;
const noop = () => () => {};
function readPlace() {
  try {
    return window.localStorage.getItem("ai-stack:place") ?? "";
  } catch {
    return "";
  }
}

/** "Continue where you left off", when this browser has read a chapter. */
export function ContinueReading() {
  const raw = useSyncExternalStore(noop, readPlace, () => "");
  const place = useMemo<{ section: string; page: number; label: string } | null>(() => {
    try {
      const p = JSON.parse(raw);
      return p && typeof p.page === "number" && p.section !== "front" ? p : null;
    } catch {
      return null;
    }
  }, [raw]);
  const first = `/ai-stack?chapter=${aiStack.chapters[0].slug}#book`;
  return (
    <div className="flex flex-wrap gap-3">
      {place ? (
        <Link href={`/ai-stack?chapter=${place.section}&page=${place.page + 1}#book`} className="inline-flex min-h-11 flex-col justify-center bg-marker px-5 py-2 text-ink">
          <span className="font-label text-xs font-bold uppercase tracking-[0.14em]">{b.continue}</span>
          <span className="font-typed text-xs">
            {place.label}, {b.page} {place.page + 1}
          </span>
        </Link>
      ) : null}
      <Link href={first} className={`inline-flex min-h-11 items-center px-5 font-label text-xs font-bold uppercase tracking-[0.14em] text-ink ${place ? "border-2 border-ink" : "bg-marker"}`}>
        {b.begin} &rarr;
      </Link>
    </div>
  );
}
