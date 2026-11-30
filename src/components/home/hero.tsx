import Link from "next/link";
import { site } from "@/lib/site";
import { Pill } from "@/components/desk/pill";
import { GuideFeature } from "@/components/home/guide-feature";

// Where each pill sits over the punch line, and its tilt (refs 97, 98).
const PILL_SPOTS: { tone: "sage" | "marker"; outline?: boolean; style: React.CSSProperties }[] = [
  { tone: "sage", style: { left: "-3%", top: "26%", rotate: "-9deg" } },
  { tone: "marker", style: { left: "40%", top: "-4%", rotate: "5deg" } },
  { tone: "sage", outline: true, style: { right: "-14%", bottom: "-10%", rotate: "-6deg" } },
];

/**
 * The punch hero on paper: a small setup line, one huge lowercase statement
 * with a full stop, pills laid over it, and the one hand loop on the page
 * round the verb (principle 4).
 */
export function Hero() {
  const { setup, punch, pills, subhead, primary, secondary } = site.hero;
  const [first, ...rest] = punch.split(" ");
  return (
    <section id="top" className="px-4 pt-16 pb-14 text-center sm:pt-24 sm:pb-20">
      <h1 className="flex flex-col items-center">
        <span className="sr-only">{site.wordmark}: </span>
        <span className="font-punch text-[clamp(1.125rem,2.2vw,1.5rem)] font-extrabold tracking-[-0.02em]">{setup}</span>
        <span className="relative mt-3 inline-block whitespace-nowrap font-punch text-[clamp(4.5rem,14vw,12.5rem)] font-black leading-[0.95] tracking-[-0.06em]">
          {first} <span className="relative inline-block">
            {rest.join(" ")}
            <svg aria-hidden viewBox="0 0 400 200" preserveAspectRatio="none" className="desk-loop pointer-events-none absolute -inset-x-[4%] -inset-y-[8%] h-[116%] w-[108%]">
              <path
                d="M30 110 C 20 30, 360 10, 385 90 C 400 170, 90 200, 40 150 C 20 130, 60 95, 120 92"
                fill="none"
                stroke="var(--coral-mark)"
                strokeWidth="5"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </span>
          {pills.map((p, i) => {
            const spot = PILL_SPOTS[i % PILL_SPOTS.length];
            return (
              <Pill key={p} aria-hidden tone={spot.tone} outline={spot.outline} style={{ ...spot.style, "--i": i } as React.CSSProperties} className="desk-pill-in absolute text-sm max-sm:hidden md:text-base">
                {p}
              </Pill>
            );
          })}
        </span>
      </h1>
      <p className="sr-only">{pills.join(", ")}</p>

      {/* On a phone the pills would cover the letters, so they sit in a row. */}
      <ul className="mt-6 flex flex-wrap justify-center gap-2 sm:hidden" aria-hidden>
        {pills.map((p, i) => (
          <li key={p}>
            <Pill tone={PILL_SPOTS[i % 3].tone} outline={PILL_SPOTS[i % 3].outline} className="text-sm">
              {p}
            </Pill>
          </li>
        ))}
      </ul>

      <p className="mx-auto mt-8 max-w-[34ch] text-balance text-[clamp(1rem,1.6vw,1.1875rem)] leading-relaxed text-muted">{subhead}</p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
        <Link href={primary.href} className="inline-flex min-h-11 items-center bg-marker px-5 py-3 font-punch text-lg font-extrabold tracking-[-0.02em] text-ink transition-transform hover:-translate-y-0.5">
          {primary.label}
        </Link>
        <Link href={secondary.href} className="inline-flex min-h-11 items-center font-punch text-base font-extrabold text-foreground underline-offset-4 hover:underline">
          {secondary.label}
        </Link>
      </div>

      <GuideFeature />
    </section>
  );
}
