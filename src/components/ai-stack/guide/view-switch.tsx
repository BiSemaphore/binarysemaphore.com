"use client";

import { useState } from "react";
import type { ContentsView } from "@/components/ai-stack/guide/reading";

const VIEWS = ["cards", "tree", "map", "links"] as const satisfies readonly ContentsView[];

// Small line drawings of each view, in the icons' 1.6 stroke: a pile of
// cards, an indented outline, a node branching to two, a hub joined to an arc.
function ViewIcon({ view }: { view: ContentsView }) {
  return (
    <svg aria-hidden viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className="size-[1.125rem] shrink-0">
      {view === "cards" ? (
        <>
          <rect x="3" y="3.5" width="14" height="5.5" rx="1.75" />
          <rect x="3" y="11" width="14" height="5.5" rx="1.75" />
        </>
      ) : view === "tree" ? (
        <>
          <path d="M4.5 3.5v10.5a1.5 1.5 0 0 0 1.5 1.5h2.5M4.5 9h4" />
          <path d="M8 3.5h9M11.5 9h5.5M11.5 15.5h5.5" />
        </>
      ) : view === "links" ? (
        <>
          <circle cx="5" cy="10" r="2.25" />
          <circle cx="15" cy="4.5" r="1.75" />
          <circle cx="16.5" cy="10" r="1.75" />
          <circle cx="15" cy="15.5" r="1.75" />
          <path d="M7.2 9.4c3-.6 4.6-3 6.2-4.4M7.25 10h7.5M7.2 10.6c3 .6 4.6 3 6.2 4.4" />
        </>
      ) : (
        <>
          <rect x="2.5" y="8" width="5" height="4" rx="1.25" />
          <rect x="12.5" y="3" width="5" height="4" rx="1.25" />
          <rect x="12.5" y="13" width="5" height="4" rx="1.25" />
          <path d="M7.5 10c2.5 0 2.5-5 5-5M7.5 10c2.5 0 2.5 5 5 5" />
        </>
      )}
    </svg>
  );
}

/**
 * How the contents are shown, as one segmented switch: a soft track the same
 * height and fill as the search field beside it, four equal segments with a
 * drawing and a word, and a white tile under the current one that slides
 * across when it changes (instantly with reduced motion). No filled colour.
 * Each segment is a toggle button, so a screen reader hears which is pressed.
 */
export function ViewSwitch({ view, onChange, labels, label }: { view: ContentsView; onChange: (v: ContentsView) => void; labels: Record<ContentsView, string>; label: string }) {
  const at = VIEWS.indexOf(view);
  // The tile slides only after the reader presses a segment. On load the
  // saved view arrives after hydration, and the tile should simply be there.
  const [pressed, setPressed] = useState(false);
  return (
    <div role="group" aria-label={label} className="relative grid min-h-14 grid-cols-4 rounded-full bg-inset p-1">
      <span
        aria-hidden
        style={{ transform: `translateX(${at * 100}%)` }}
        className={`absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/4)] rounded-full border border-border bg-background ${pressed ? "transition-transform duration-300 ease-out motion-reduce:transition-none" : ""}`}
      />
      {VIEWS.map((v) => (
        <button
          key={v}
          type="button"
          aria-pressed={view === v}
          onClick={() => {
            setPressed(true);
            onChange(v);
          }}
          className={`relative z-10 inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full px-2 text-[0.875rem] sm:text-[0.9375rem] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
            view === v ? "text-foreground" : "text-muted hover:text-foreground"
          }`}
        >
          <ViewIcon view={v} />
          {labels[v]}
        </button>
      ))}
    </div>
  );
}
