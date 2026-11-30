import Link from "next/link";
import { site } from "@/lib/site";

/**
 * The card under the hero that points at the guide: a sheet of paper taped to
 * the desk, a hand note above it, a small drawing of the stack it teaches,
 * and one link. The whole card is the link, so it is one tab stop and a big
 * target on a phone.
 */
export function GuideFeature() {
  const f = site.hero.feature;
  return (
    <div className="mx-auto mt-14 max-w-2xl px-2 text-left sm:mt-16">
      <p aria-hidden className="ml-6 -rotate-2 font-hand text-2xl leading-none">
        {f.note}
        <svg viewBox="0 0 60 40" className="ml-1 inline-block h-7 w-10 align-top">
          <path d="M4 6 C 20 4, 40 12, 46 30" fill="none" stroke="var(--coral-mark)" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M38 26 L 46 32 L 50 22" fill="none" stroke="var(--coral-mark)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </p>
      <Link href={f.href} className="group relative mt-2 block -rotate-1 transition-transform duration-300 hover:rotate-0 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink motion-reduce:transition-none motion-reduce:hover:-rotate-1 motion-reduce:hover:translate-y-0">
        <span aria-hidden className="desk-tape -top-3 left-1/2 z-[1] -translate-x-1/2 rotate-2" />
        <span className="desk-object flex items-center gap-6 bg-mist px-6 py-6 text-ink sm:px-8">
          <span className="min-w-0 flex-1">
            <span className="block font-label text-xs font-bold uppercase tracking-[0.16em]">{f.label}</span>
            <span className="mt-2 block font-aside text-[clamp(1.75rem,4vw,2.5rem)] font-light leading-[1.05] tracking-[-0.02em]">
              {f.title} <em className="italic">{f.aside}</em>
            </span>
            <span className="mt-3 block font-typed text-sm leading-relaxed">{f.line}</span>
            {/* A secondary link, not a second yellow button: the hero keeps one
                primary call to action. */}
            <span className="mt-4 inline-flex min-h-11 items-center gap-2 font-label text-sm font-bold uppercase tracking-[0.14em] underline decoration-2 underline-offset-4">
              {f.cta}
              <span aria-hidden className="transition-transform group-hover:translate-x-1 motion-reduce:transition-none">
                &rarr;
              </span>
            </span>
          </span>
          {/* The stack it teaches, drawn as layers of paper. */}
          <svg aria-hidden viewBox="0 0 120 140" className="hidden h-36 w-32 shrink-0 sm:block">
            <g fill="var(--paper-white)" stroke="var(--ink)" strokeWidth="2" strokeLinejoin="round">
              <path d="M14 104 L 106 100 L 108 124 L 12 128 Z" />
              <path d="M18 74 L 102 72 L 104 94 L 16 97 Z" fill="var(--sage)" />
              <path d="M20 46 L 100 44 L 101 66 L 19 68 Z" fill="var(--marker)" />
              <path d="M24 18 L 96 17 L 97 38 L 23 40 Z" fill="var(--lavender)" />
            </g>
            <g fontFamily="var(--font-hand)" fontSize="14" fill="var(--ink)" textAnchor="middle">
              {f.layers.map((l, i) => (
                <text key={l} x="60" y={33 + i * 28.5}>
                  {l}
                </text>
              ))}
            </g>
          </svg>
        </span>
      </Link>
    </div>
  );
}
