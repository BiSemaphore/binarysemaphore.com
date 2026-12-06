"use client";

import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { aiStack } from "@/lib/ai-stack";

/** A figure part that can carry a note: plain words, or words with a tip. */
export type Tipped = string | { text: string; tip: string };
export const textOf = (t: Tipped) => (typeof t === "string" ? t : t.text);
export const tipOf = (t: Tipped) => (typeof t === "string" ? undefined : t.tip);

const GAP = 8;
const EDGE = 8;
const MAX_W = 288; // 18rem

type Place = { top: number; left: number; below: boolean };

/**
 * A short note on one part of a diagram, for the detail a drawing has no room
 * for (Shahid, 2026-12-06: hovering a figure should tell you more).
 *
 * The part gets a dotted underline. A mouse opens the note on hover; a
 * keyboard on focus; a touch on tap, and a second tap (or a tap anywhere
 * else) closes it. Escape and scrolling close it too. The note is portalled
 * to the body, flips below the part when there is no room above, and stays
 * inside the screen.
 *
 * Inside a drawing that is hidden from screen readers (the figure carries a
 * text version of itself), pass `focusable={false}`: the part becomes a plain
 * span that still opens on hover and tap, and the text version should carry
 * the tip. Everywhere else the part is a real button described by the tip.
 * `as="g"` is for parts inside an SVG.
 */
export function Tip({ tip, children, focusable = true, as = "button", className = "" }: { tip?: string; children: ReactNode; focusable?: boolean; as?: "button" | "g"; className?: string }) {
  const id = useId();
  const ref = useRef<Element | null>(null);
  const setRef = (el: Element | null) => {
    ref.current = el;
  };
  const [place, setPlace] = useState<Place | null>(null);
  // How the last press arrived, so a tap toggles while a mouse click (which
  // also focuses) does not close what hovering just opened.
  const via = useRef<string | null>(null);

  const open = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const half = Math.min(MAX_W, window.innerWidth - 2 * EDGE) / 2;
    const left = Math.min(Math.max(r.left + r.width / 2, EDGE + half), window.innerWidth - EDGE - half);
    const below = r.top < 120;
    setPlace({ top: below ? r.bottom + GAP : r.top - GAP, left, below });
  }, []);
  const close = useCallback(() => setPlace(null), []);

  useEffect(() => {
    if (!place) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) close();
    };
    window.addEventListener("scroll", close, true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [place, close]);

  if (!tip) return <>{children}</>;

  const handlers = {
    onPointerDown: (e: React.PointerEvent) => {
      via.current = e.pointerType;
    },
    onPointerEnter: (e: React.PointerEvent) => e.pointerType === "mouse" && open(),
    onPointerLeave: (e: React.PointerEvent) => e.pointerType === "mouse" && close(),
    onClick: () => {
      if (via.current !== "mouse") (place ? close : open)();
    },
    onFocus: () => via.current === null && open(),
    onBlur: () => {
      via.current = null;
      close();
    },
  };
  const mark = "cursor-help underline decoration-ink/45 decoration-dotted decoration-[1.5px] underline-offset-[5px] transition-colors hover:decoration-ink";

  const bubble = place
    ? createPortal(
        <span
          aria-hidden
          style={{ top: place.top, left: place.left, maxWidth: `min(${MAX_W}px, calc(100vw - ${2 * EDGE}px))`, transform: `translate(-50%, ${place.below ? "0" : "-100%"})` }}
          className="pointer-events-none fixed z-[100] w-max rounded-[0.75rem] border border-border bg-background px-3.5 py-2.5 text-left font-sans text-[0.8125rem] leading-snug font-normal tracking-normal normal-case text-foreground shadow-[0_8px_24px_rgba(0,0,0,0.10)]"
        >
          {tip}
        </span>,
        document.body,
      )
    : null;

  if (as === "g") {
    return (
      <g ref={setRef} {...handlers} className={`cursor-help [&_text]:underline [&_text]:decoration-dotted ${className}`}>
        {children}
        {bubble}
      </g>
    );
  }
  if (!focusable) {
    return (
      <span ref={setRef} {...handlers} className={`${mark} ${className}`}>
        {children}
        {bubble}
      </span>
    );
  }
  return (
    <>
      <button ref={setRef} type="button" aria-describedby={id} {...handlers} className={`${mark} text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${className}`}>
        {children}
      </button>
      <span id={id} hidden>
        {tip}
      </span>
      {bubble}
    </>
  );
}

/** The line under a figure's title that says its parts can be opened. */
export function TipHint({ show }: { show: boolean }) {
  return show ? <p className="mt-1 text-xs text-subtle">{aiStack.copy.figures.hint}</p> : null;
}
