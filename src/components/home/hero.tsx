import Link from "next/link";
import { Underline } from "@/components/annotate";
import { projects, site, team } from "@/lib/site";
import { ArrowRightIcon, ArrowUpRightIcon } from "@/components/icons";
import { SignalFigure } from "@/components/home/signal-figure";

type Tile = { key: string; title: string; line: string; href: string; tone: string; big: React.ReactNode; unit?: string };

/**
 * The home hero (.agents/skills/app-feel; design refs 02, 03, 09, illustration
 * ref 01). A headline in two voices, bold sans then the areas handwritten,
 * each in its own ink; one line of substance; one button. Beside it, the signal
 * figure. Under it, a launcher: the main places as soft tiles, each with one
 * true number taken from the data, never typed. On a phone the tiles stack
 * as rows, the way an app's home screen lists its places.
 */
// Literal classes so Tailwind sees them.
const INK = { ai: "text-area-ai", systems: "text-area-systems", tools: "text-area-tools" } as const;

/** Which mark this is, counting marked parts only, for staggering the pen. */
function markOrder(parts: readonly (string | object)[], index: number) {
  return parts.slice(0, index).filter((p) => typeof p !== "string").length;
}

export function Hero({ writtenChapters }: { writtenChapters: number }) {
  const { setup, lead, areas, subhead, primary, secondary, launcher } = site.hero;

  const tiles: Tile[] = [
    { key: "guide", ...launcher.guide, tone: "bg-mist", big: writtenChapters, unit: launcher.guide.unit },
    { key: "products", ...launcher.products, tone: "bg-sage", big: projects.length, unit: launcher.products.unit },
    {
      key: "threads",
      ...launcher.threads,
      tone: "bg-sticky",
      // A quotation mark for the writing: a count of posts would mean a
      // database read on the home page.
      big: (
        <span className="relative top-[0.32em] font-aside text-[1.9em] font-light italic leading-[0]">&ldquo;</span>
      ),
    },
    { key: "engineers", ...launcher.engineers, tone: "bg-lavender", big: team.length, unit: launcher.engineers.unit },
  ];

  return (
    <section id="top" className="px-4 pt-10 pb-14 sm:px-8 sm:pt-20 sm:pb-20">
      <div className="mx-auto max-w-6xl">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <p className="flex items-center gap-2.5 text-sm font-medium text-subtle">
              <span aria-hidden className="size-2 rounded-full bg-coral-mark" />
              {setup}
            </p>
            {/* Three lines on wide screens, each kept whole; on a phone the
                sans line balances so no word is left alone. */}
            <h1 className="mt-5 text-[clamp(2.5rem,4.6vw,4.25rem)] leading-[1.02] text-foreground">
              <span className="sr-only">{site.wordmark}: </span>
              <span className="hero-lift block text-balance font-punch font-extrabold tracking-[-0.015em] lg:whitespace-nowrap">{lead}</span>{" "}
              {areas.map((line, i) => (
                <span key={i} className="block text-balance font-hand text-[0.84em] font-normal tracking-[-0.01em] sm:text-[1em] lg:whitespace-nowrap">
                  {line.map((part, j) =>
                    typeof part === "string" ? (
                      part
                    ) : (
                      <span key={j} className={INK[part.tone]}>
                        {part.text}
                      </span>
                    ),
                  )}{" "}
                </span>
              ))}
            </h1>
            <p className="mt-7 max-w-[44ch] text-[1.0625rem] leading-relaxed text-muted">
              {subhead.map((part, i) =>
                typeof part === "string" ? (
                  part
                ) : (
                  // Drawn one after another, the way a pen would go along the line.
                  <Underline key={i} color="var(--coral-mark)" delay={300 + markOrder(subhead, i) * 350}>
                    <span className="font-semibold text-foreground">{part.text}</span>
                  </Underline>
                ),
              )}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-2 gap-y-3">
              <Link
                href={primary.href}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-foreground px-6 text-[0.9375rem] font-semibold text-background transition-transform hover:-translate-y-0.5 motion-reduce:transition-none"
              >
                {primary.label}
                <ArrowRightIcon className="size-4" />
              </Link>
              <Link
                href={secondary.href}
                className="inline-flex h-12 items-center rounded-full px-5 text-[0.9375rem] font-semibold text-foreground transition-colors hover:bg-inset"
              >
                {secondary.label}
              </Link>
            </div>
          </div>
          <div className="hidden sm:block lg:col-span-5">
            <SignalFigure className="mx-auto w-full max-w-[24rem] lg:ml-auto lg:mr-6 lg:max-w-[26rem]" />
          </div>
        </div>

        <nav aria-label={launcher.label} className="mt-12 sm:mt-20">
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {tiles.map((t) => (
              <li key={t.key}>
                <Link
                  href={t.href}
                  className={`group flex h-full items-center gap-5 rounded-app p-5 text-ink transition-transform hover:-translate-y-1 motion-reduce:transition-none sm:min-h-[15.5rem] sm:flex-col sm:items-stretch sm:gap-0 sm:p-6 ${t.tone}`}
                >
                  <span className="flex w-16 shrink-0 flex-col items-start font-punch sm:flex-row sm:items-baseline text-[2.75rem] font-extrabold leading-none tracking-[-0.05em] sm:order-2 sm:mt-auto sm:w-auto sm:text-[4.25rem]">
                    {t.big}
                    {t.unit ? <span className="mt-1 font-sans text-xs font-medium tracking-normal sm:mt-0 sm:ml-2 sm:text-base">{t.unit}</span> : null}
                  </span>
                  <span className="min-w-0 flex-1 sm:order-1 sm:flex sm:flex-none sm:items-start sm:justify-between">
                    <span className="block text-[1.0625rem] font-semibold leading-tight">{t.title}</span>
                    <span aria-hidden className="hidden size-9 shrink-0 items-center justify-center rounded-full bg-paper-white/70 transition-transform group-hover:rotate-45 sm:inline-flex">
                      <ArrowUpRightIcon className="size-4" />
                    </span>
                    <span className="mt-1 block text-sm leading-snug text-ink/80 sm:hidden">{t.line}</span>
                  </span>
                  <span className="hidden text-[0.9375rem] leading-snug text-ink/80 sm:order-3 sm:mt-3 sm:block">{t.line}</span>
                  <ArrowRightIcon aria-hidden className="size-5 shrink-0 sm:hidden" />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}
