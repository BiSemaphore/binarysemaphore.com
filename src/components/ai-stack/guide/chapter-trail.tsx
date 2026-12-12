"use client";

import { useEffect, useRef } from "react";
import { aiStack } from "@/lib/ai-stack";
import { useReadSections } from "@/components/ai-stack/progress";
import { useHere } from "@/components/ai-stack/guide/chapter-rail";
import { ChevronDownIcon, CloseIcon } from "@/components/icons";

const g = aiStack.copy.guide;

/**
 * Where you are in a chapter, on screens too narrow for the rail beside the
 * text (learning tree, phase 3: a reader always knows the parent, the
 * siblings and their own place). A slim bar sticks under the header once the
 * first section is reached and names it, "7.3 Choosing well, 3 of 12"; a tap
 * opens a sheet of every section (the siblings), read ones ticked and the
 * current one marked, with the way back to the chapter's start (the parent).
 *
 * It reads where the reader is from the rail (useHere), which works it out
 * once for both. The sheet is a native <dialog> like the tab bar's More
 * sheet: focus moves in and stays, Escape closes it, the page is inert.
 */
export function ChapterTrail({ slug, n }: { slug: string; n: number }) {
  const { heads, current } = useHere();
  const read = useReadSections()[slug];
  const sheet = useRef<HTMLDialogElement>(null);
  const pressedBackdrop = useRef(false);
  const close = () => sheet.current?.close();

  // The sheet is for narrow screens. If the screen grows past lg while it is
  // open (a tablet turned), close it: a modal dialog hidden by CSS would leave
  // the page locked and inert.
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 64rem)");
    const onChange = () => wide.matches && sheet.current?.close();
    wide.addEventListener("change", onChange);
    return () => wide.removeEventListener("change", onChange);
  }, []);
  // The page cannot scroll while the sheet is open (globals.css locks it), so
  // a link in the sheet closes it first and then goes to its section.
  const go = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    close();
    requestAnimationFrame(() => {
      const target = document.getElementById(id);
      if (!target) return;
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
      history.replaceState(null, "", `#${id}`);
      // Focus goes where the reader went, not back to the trail, which hides
      // (and goes inert) above the first section.
      target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    });
  };

  if (!heads.length) return null;
  const at = heads[current];
  const shown = current >= 0 && at;

  return (
    <>
      {/* Fixed under the header, across the whole width: it takes no room in
          the page, so nothing moves when it appears. */}
      <div
        className={`fixed inset-x-0 top-16 z-30 border-b border-border bg-background px-4 transition-[opacity,transform] duration-200 motion-reduce:transition-none sm:px-8 lg:hidden ${
          shown ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-2 opacity-0"
        }`}
        // Hidden until the reader is inside a section: above the first one,
        // the folded contents at the top already say where they are.
        inert={!shown || undefined}
      >
        <button
          type="button"
          onClick={() => sheet.current?.showModal()}
          aria-haspopup="dialog"
          className="flex min-h-12 w-full items-center gap-3 text-left"
        >
          <span className="shrink-0 font-mono text-xs tabular-nums text-subtle">
            {n}.{current + 1}
          </span>
          <span className="min-w-0 flex-1 truncate text-[0.9375rem] font-semibold text-foreground">{at?.text}</span>
          <span className="shrink-0 text-xs text-subtle">
            {current + 1} {g.of} {heads.length}
          </span>
          <ChevronDownIcon aria-hidden className="size-4 shrink-0 text-subtle" />
          <span className="sr-only">, {g.trailOpen}</span>
        </button>
      </div>

      <dialog
        ref={sheet}
        aria-labelledby="trail-sheet-title"
        onPointerDown={(e) => {
          pressedBackdrop.current = e.target === e.currentTarget;
        }}
        onClick={(e) => {
          // A tap on the backdrop lands on the dialog itself; it closes only
          // if the press began there too (a drag out of the panel does not).
          if (e.target === e.currentTarget && pressedBackdrop.current) close();
        }}
        className="more-sheet lg:hidden"
      >
        <div className="max-h-[80dvh] overflow-y-auto rounded-t-app bg-background px-5 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-2.5">
          <div aria-hidden className="mx-auto mb-2 h-1 w-9 rounded-full bg-border-strong" />
          <div className="flex items-center justify-between">
            <h2 id="trail-sheet-title" className="text-sm font-semibold text-subtle">
              {g.trailOpen}
            </h2>
            <button
              type="button"
              onClick={close}
              aria-label={g.trailClose}
              className="-mr-2 inline-flex size-11 items-center justify-center rounded-full text-subtle hover:text-foreground"
            >
              <CloseIcon className="size-[18px]" />
            </button>
          </div>
          <ol className="divide-y divide-border">
            {heads.map((h, i) => {
              const isRead = read?.has(h.id) ?? false;
              const isHere = i === current;
              return (
                <li key={h.id}>
                  <a
                    href={`#${h.id}`}
                    onClick={(e) => go(e, h.id)}
                    aria-current={isHere ? "location" : undefined}
                    className={`flex min-h-13 items-center gap-3 py-2 text-[1rem] leading-snug ${isHere ? "font-semibold text-foreground" : "text-muted"}`}
                  >
                    <span
                      aria-hidden
                      className={`flex size-4 shrink-0 items-center justify-center rounded-full border-2 ${isRead ? "border-ink bg-ink" : isHere ? "border-ink" : "border-ink/30"}`}
                    >
                      {isRead ? (
                        <svg viewBox="0 0 20 20" className="size-3">
                          <path d="M4 10.5 L8.5 15 L16 5" fill="none" stroke="var(--paper-white)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      ) : null}
                    </span>
                    <span className="w-9 shrink-0 font-mono text-xs tabular-nums text-subtle">
                      {n}.{i + 1}
                    </span>
                    <span className="min-w-0 flex-1">{h.text}</span>
                    {isRead ? <span className="sr-only"> ({g.readCount})</span> : null}
                  </a>
                </li>
              );
            })}
          </ol>
          <a href="#top" onClick={(e) => go(e, "top")} className="mt-3 flex h-11 items-center justify-center rounded-full border border-border-strong text-sm font-semibold text-foreground">
            {g.trailTop}
          </a>
        </div>
      </dialog>
    </>
  );
}
