import Link from "next/link";
import { site } from "@/lib/site";
import { PunchScene } from "@/components/field/figures";

/**
 * The punch hero (inode-studio studies/18-inspired.png): flat green with
 * grain, a small setup line, one huge lowercase punch line with a full stop,
 * and a tiny scene that completes it. It covers the leaf light on purpose; the
 * light starts below the fold.
 */
export function Hero() {
  const { setup, punch, subhead, primary, secondary } = site.hero;
  return (
    <section id="top" className="relative bg-punch">
      <div className="mx-auto flex min-h-[calc(100svh-4rem)] w-full max-w-7xl flex-col items-center px-4 pt-[7vh] pb-16 text-center sm:px-6 lg:px-10">
        <h1 className="flex flex-col items-center">
          <span className="sr-only">{site.wordmark}: </span>
          <span className="font-punch text-[clamp(1.125rem,2.2vw,1.625rem)] font-extrabold leading-tight tracking-[-0.02em] text-balance">
            {setup}
          </span>
          <span className="mt-1.5 whitespace-nowrap font-punch text-[clamp(5rem,15vw,13.75rem)] font-black leading-[0.95] tracking-[-0.06em]">
            {punch}
          </span>
        </h1>

        <PunchScene className="mt-[clamp(1.75rem,6vh,4rem)] h-auto w-[min(32.5rem,90vw)]" />

        <p className="mt-7 max-w-[34ch] text-balance font-punch text-[clamp(1rem,1.6vw,1.1875rem)] font-medium leading-normal text-muted">
          {subhead}
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
          <Link
            href={primary.href}
            className="inline-flex min-h-11 items-center bg-marker px-5 py-3.5 font-punch text-lg font-extrabold tracking-[-0.02em] text-field transition-transform duration-200 hover:-translate-y-0.5"
          >
            {primary.label}
          </Link>
          <Link
            href={secondary.href}
            className="inline-flex min-h-11 items-center font-punch text-base font-bold text-muted underline-offset-4 transition-colors hover:text-foreground hover:underline"
          >
            {secondary.label}
          </Link>
        </div>
      </div>
    </section>
  );
}
