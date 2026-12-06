"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { aiStack } from "@/lib/ai-stack";

/** A figure part that can carry a note: plain words, or words with a tip. */
export type Tipped = string | { text: string; tip: string };
export const textOf = (t: Tipped) => (typeof t === "string" ? t : t.text);
export const tipOf = (t: Tipped) => (typeof t === "string" ? undefined : t.tip);

const GAP = 8;
const EDGE = 8;
const MAX_W = 288; // 18rem
const HEADER = 72; // the sticky site header; a note never opens under it

type Place = { top: number; left: number; below: boolean; partBottom: number };

/**
 * A short note on one part of a diagram, for the detail a drawing has no room
 * for (Shahid, 2026-12-06: hovering a figure should tell you more).
 *
 * The part gets a dotted underline. A mouse opens the note on hover; the
 * keyboard on focus, with Enter or Space to close and reopen it; a touch on
 * tap, and a second tap (or a tap anywhere else) closes it. Escape and
 * scrolling close it too. The note is portalled to the body, opens above the
 * part unless it would run under the header (measured, so long notes flip
 * too), and stays inside the screen.
 *
 * The part is a real button described by the tip, so a screen reader hears
 * the note and the keyboard can reach it. `as="g"` is the same for a part
 * inside an SVG, with `label` as its name.
 */
export function Tip({ tip, label, children, as = "button", className = "" }: { tip?: string; label?: string; children: ReactNode; as?: "button" | "g"; className?: string }) {
  const id = useId();
  const ref = useRef<Element | null>(null);
  const bubbleRef = useRef<HTMLSpanElement>(null);
  const setRef = (el: Element | null) => {
    ref.current = el;
  };
  const [place, setPlace] = useState<Place | null>(null);
  // How the current press arrived. Only a touch or a pen toggles on click: a
  // mouse already opened the note by hovering, and the keyboard has its own
  // handler, so neither should close it again.
  const via = useRef<string | null>(null);

  const open = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const half = Math.min(MAX_W, window.innerWidth - 2 * EDGE) / 2;
    const left = Math.min(Math.max(r.left + r.width / 2, EDGE + half), window.innerWidth - EDGE - half);
    const below = r.top < HEADER + 48;
    setPlace({ top: below ? r.bottom + GAP : r.top - GAP, left, below, partBottom: r.bottom });
  }, []);
  const close = useCallback(() => setPlace(null), []);
  const toggle = () => (place ? close() : open());

  // Once the note is drawn its real height is known: if it would reach under
  // the header or off the top of the screen, put it below the part instead.
  useLayoutEffect(() => {
    const b = bubbleRef.current;
    if (!place || place.below || !b) return;
    if (place.top - b.offsetHeight < HEADER) setPlace({ ...place, below: true, top: place.partBottom + GAP });
  }, [place]);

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
      if (via.current === "touch" || via.current === "pen") toggle();
    },
    onKeyDown: (e: React.KeyboardEvent) => {
      via.current = null;
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggle();
      }
    },
    onFocus: () => via.current === null && open(),
    onBlur: () => {
      via.current = null;
      close();
    },
  };

  const bubble = place
    ? createPortal(
        <span
          ref={bubbleRef}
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
      <g
        ref={setRef}
        role="button"
        tabIndex={0}
        aria-label={label}
        aria-describedby={id}
        {...handlers}
        className={`cursor-help outline-none [&_text]:underline [&_text]:decoration-dotted focus-visible:[&_text]:decoration-solid focus-visible:[&_text]:decoration-2 ${className}`}
      >
        <desc id={id}>{tip}</desc>
        {children}
        {bubble}
      </g>
    );
  }
  return (
    <>
      <button
        ref={setRef}
        type="button"
        aria-describedby={id}
        {...handlers}
        className={`cursor-help text-left underline decoration-ink/45 decoration-dotted decoration-[1.5px] underline-offset-[5px] transition-colors hover:decoration-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${className}`}
      >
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
