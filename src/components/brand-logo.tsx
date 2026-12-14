"use client";

import { useEffect, useId, useState } from "react";
import { site } from "@/lib/site";
import { B, B_DOT, BINARY, DOT, SEMAPHORE } from "@/components/brand-shapes";

/*
 * The Binary Semaphore logo, drawn inline so it can move: the "b." tile and
 * the "binary.semaphore" wordmark, the same shapes as public/brand/*.svg, in
 * the colours of the `logo-*` tokens (globals.css). On a visit or a refresh it
 * plays once (Shahid, 2026-12-14): the tile pops in, the b rises, the dot
 * drops in with a small bounce (the semaphore signalling), the wordmark types
 * in left to right and its own dot lands last. Moving between pages does not
 * replay it, and with reduced motion it is simply there (globals.css).
 */


// Played once per page load: a full load resets this module, moving between
// pages keeps it, so the header that mounts again stays still.
let played = false;

export function BrandLogo({ textClassName = "", play = false }: { textClassName?: string; play?: boolean }) {
  // Only the header plays it; the footer and app bars show it still.
  const [animate] = useState(() => play && !played);
  useEffect(() => {
    if (play) played = true;
  }, [play]);
  const clip = `logo-type-${useId().replace(/:/g, "")}`;
  return (
    <span className={`inline-flex items-center gap-2.5 ${animate ? "logo-play" : ""}`}>
      <svg viewBox="0 0 512 512" aria-hidden className="logo-tile h-7 w-7 shrink-0 overflow-visible">
        <rect width="512" height="512" rx="140" fill="var(--logo-tile)" />
        <g transform="translate(108.40 365.80)">
          <path className="logo-b" d={B} fill="var(--logo-b)" />
          <g transform="translate(203.70 0)">
            <path className="logo-b-dot" d={B_DOT} fill="var(--logo-dot)" />
          </g>
        </g>
      </svg>
      <span className={`inline-flex items-center ${textClassName}`}>
        <svg viewBox="0 0 1036.28 150" role="img" aria-label={site.wordmark} className="h-[18px] w-auto overflow-visible">
          <defs>
            <clipPath id={clip}>
              <rect className="logo-type-rect" x="-10" y="-120" width="1060" height="160" />
            </clipPath>
          </defs>
          <g transform="translate(-7.59 103.60)" clipPath={`url(#${clip})`}>
            <path d={BINARY} fill="var(--logo-text)" />
            <g transform="translate(392.04 0)">
              <path d={SEMAPHORE} fill="var(--logo-text)" />
            </g>
          </g>
          <g transform="translate(-7.59 103.60)">
            <g transform="translate(363.44 0)">
              <path className="logo-text-dot" d={DOT} fill="var(--logo-text-dot)" />
            </g>
          </g>
        </svg>
      </span>
    </span>
  );
}
