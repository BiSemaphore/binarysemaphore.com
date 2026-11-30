"use client";

import { useEffect, useId, useRef, useState } from "react";
import { aiStack } from "@/lib/ai-stack";

/**
 * A word a newcomer may not know, with its plain meaning one tap away:
 * <Term t="embedding">embeddings</Term> in chapter MDX. The meanings live in
 * `aiStack.glossary`, so a word is explained the same way in every chapter.
 */
export function Term({ t, children }: { t: string; children: React.ReactNode }) {
  const def = aiStack.glossary[t as keyof typeof aiStack.glossary];
  const [open, setOpen] = useState(false);
  // Where the note sits relative to the word, so it never runs off either
  // edge of the screen: measured when it opens.
  const [place, setPlace] = useState({ left: 0, width: 256 });
  const id = useId();
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    // A rotation or a window resize would leave the note where the old screen
    // had room for it, so it closes. Only a width change counts: phones fire
    // resize when the address bar hides during a scroll.
    const width = window.innerWidth;
    const onResize = () => {
      if (window.innerWidth !== width) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);
  if (!def) return <>{children}</>;
  return (
    <span ref={ref} className="relative inline">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={(e) => {
          if (open) return setOpen(false);
          // Measured when it opens. The first line box: a term that wraps has
          // a bounding box starting at the second line's left edge, but the
          // note hangs off the first.
          const r = e.currentTarget.getClientRects()[0] ?? e.currentTarget.getBoundingClientRect();
          const gutter = 16;
          const width = Math.min(256, window.innerWidth - gutter * 2);
          // Start at the word, then pull back left just enough to fit.
          const left = Math.max(gutter - r.left, Math.min(0, window.innerWidth - gutter - r.left - width));
          setPlace({ left, width });
          setOpen(true);
        }}
        className="cursor-help border-b-2 border-dotted border-ink/60 text-inherit hover:bg-marker/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      >
        {children}
      </button>
      {open ? (
        <span id={id} role="note" style={{ left: place.left, width: place.width }}
          className={`desk-object absolute top-full z-20 mt-2 block bg-sticky px-4 py-3 font-typed text-xs leading-relaxed text-ink not-italic`}>
          <span className="block font-label text-[0.625rem] font-bold uppercase tracking-[0.14em]">{t}</span>
          {def}
        </span>
      ) : null}
    </span>
  );
}
