import Link from "next/link";
import { site } from "@/lib/site";
import { ArrowRightIcon } from "@/components/icons";
import { HomeHeading } from "@/components/home/heading";
import { AreaGlyph } from "@/components/home/art";

const wrap = "scroll-mt-20 px-4 py-16 sm:px-8 sm:py-24";

// One soft tile colour per area, behind its drawing.
const AREA_TILE = ["bg-mist", "bg-sage", "bg-sticky"];

/**
 * What we work on: the three areas side by side on white, each with a small
 * drawing of its mechanism on a soft tile (illustration ref 01), split by
 * hairlines. On a phone they stack, divided the same way.
 */
export function AreasPanel() {
  const t = site.home.areas;
  return (
    <section id="services" aria-labelledby="areas-title" className={wrap}>
      <div className="mx-auto max-w-6xl">
        <HomeHeading id="areas-title" label={t.label} statement={t.statement} aside={t.aside} />
        <ul className="mt-8 grid divide-y divide-border sm:mt-14 md:grid-cols-3 md:divide-x md:divide-y-0">
          {site.services.items.map((s, i) => (
            <li key={s.slug} className="py-7 first:pt-0 last:pb-0 md:px-8 md:py-0 md:first:pl-0 md:last:pr-0">
              <Link href={`/services/${s.slug}`} className="group flex h-full flex-col text-foreground">
                <div className="flex items-start justify-between">
                  <span className={`flex size-20 items-center justify-center rounded-[1.25rem] sm:size-24 ${AREA_TILE[i % AREA_TILE.length]}`}>
                    <AreaGlyph slug={s.slug} className="w-[4.25rem] sm:w-20" />
                  </span>
                  <span className="font-mono text-xs text-subtle">{`// ${String(i + 1).padStart(2, "0")}`}</span>
                </div>
                <h3 className="mt-6 font-punch text-[1.5rem] font-extrabold leading-tight tracking-[-0.03em]">{s.title}</h3>
                <p className="mt-2 text-[0.9375rem] leading-relaxed text-muted">{s.body}</p>
                <span className="mt-auto inline-flex items-center gap-2 pt-6 text-sm font-semibold">
                  {t.more}
                  <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// Each step's colour, and its corners: the blocks touch, and the corners
// that round alternate, so the row reads as one strip of distinct steps
// (design ref 04). Phone corners first, then the four-across row from lg.
const STEP_TONE = ["bg-sage", "bg-inset", "bg-lavender", "bg-pear"];
const STEP_CORNERS = [
  "rounded-t-app lg:rounded-tr-none lg:rounded-bl-app",
  "rounded-bl-app lg:rounded-bl-none lg:rounded-tr-app",
  "rounded-tr-app lg:rounded-tr-none lg:rounded-bl-app",
  "rounded-b-app lg:rounded-bl-none lg:rounded-r-app",
];

/** How we work: four colour blocks in one strip, numbered in order. */
export function StepsBlocks() {
  const t = site.home.steps;
  return (
    <section id="how-we-work" aria-labelledby="steps-title" className={wrap}>
      <div className="mx-auto max-w-6xl">
        <HomeHeading id="steps-title" label={t.label} statement={t.statement} aside={t.aside} />
        <p aria-hidden className="mt-10 flex items-center gap-2 font-mono text-xs text-subtle sm:mt-14">
          {t.start}
          <svg viewBox="0 0 64 10" className="h-2.5 w-16">
            <path d="M0 5 H60 M55 1 L61 5 L55 9" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </p>
        <ol className="mt-3 grid sm:grid-cols-2 lg:grid-cols-4">
          {site.howWeWork.steps.map((step, i) => (
            <li key={step.title} className={`flex flex-col p-6 text-ink sm:min-h-[17rem] lg:min-h-[19rem] ${STEP_TONE[i % 4]} ${STEP_CORNERS[i % 4]}`}>
              <span className="font-mono text-xs">{`// ${String(i + 1).padStart(2, "0")}`}</span>
              <h3 className="mt-8 font-punch text-[1.375rem] font-extrabold leading-tight tracking-[-0.03em] sm:mt-auto">{step.title}</h3>
              <p className="mt-2 text-[0.9375rem] leading-relaxed">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/**
 * The questions, as an app's settings list: each a rounded row that opens in
 * place (native <details>, so it works without script and with a keyboard).
 */
export function FaqList() {
  const t = site.home.faq;
  return (
    <section id="faq" aria-labelledby="faq-title" className={wrap}>
      <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-12 lg:gap-10">
        <HomeHeading id="faq-title" label={t.label} statement={t.statement} aside={t.aside} className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start" />
        <ul className="space-y-2 lg:col-span-8">
          {site.faq.items.map((item) => (
            <li key={item.q}>
              <details className="group rounded-[1.25rem] bg-inset transition-colors open:bg-mist/60">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-[1.0625rem] font-semibold text-foreground [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <span aria-hidden className="relative size-5 shrink-0">
                    <span className="absolute inset-x-0.5 top-1/2 h-[1.5px] -translate-y-1/2 rounded-full bg-current" />
                    <span className="absolute inset-y-0.5 left-1/2 w-[1.5px] -translate-x-1/2 rounded-full bg-current transition-transform group-open:rotate-90 motion-reduce:transition-none" />
                  </span>
                </summary>
                <p className="max-w-[62ch] px-5 pb-5 text-[0.9375rem] leading-relaxed text-muted">{item.a}</p>
              </details>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}


/** Where `n` chips sit along an arc of radius `r` (in a 800x400 box centred at the bottom), as percentages. */
function onArc(n: number, r: number, from: number, to: number) {
  return Array.from({ length: n }, (_, i) => {
    const a = ((from + ((to - from) * i) / Math.max(1, n - 1)) * Math.PI) / 180;
    return { left: `${((400 + r * Math.cos(a)) / 800) * 100}%`, top: `${((400 - r * Math.sin(a)) / 400) * 100}%` };
  });
}

// One dot colour per group, so the dot says something: ink for a tool,
// coral for an idea.
const DOT = { tool: "bg-ink", idea: "bg-coral-mark" } as const;

function Chip({ name, kind }: { name: string; kind: keyof typeof DOT }) {
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-border bg-background px-3.5 py-1.5 text-sm font-medium text-foreground shadow-[0_6px_16px_-10px_rgb(17_17_17/0.3)]">
      <span aria-hidden className={`size-1.5 rounded-full ${DOT[kind]}`} />
      {name}
    </span>
  );
}

/**
 * The stack (illustration ref 07): the tools we reach for first on an outer
 * arc, the ideas behind them on an inner one, and the two real counts in the
 * middle. On a phone the arcs give way to the two groups wrapped under
 * small labels, all on the content margin.
 */
export function StackArcs() {
  const t = site.home.tools;
  const { tools, concepts } = site.techStack;
  const outer = site.builtWith;
  const inner = concepts.slice(0, 5);
  const outerAt = onArc(outer.length, 372, 166, 14);
  const innerAt = onArc(inner.length, 268, 154, 26);
  const counts = (align: "start" | "center") => (
    <dl className={`grid grid-cols-2 gap-6 ${align === "center" ? "mx-auto max-w-sm text-center" : ""}`}>
      {[
        [tools.length, t.tools],
        [concepts.length, t.ideas],
      ].map(([n, label]) => (
        <div key={label} className="flex flex-col-reverse">
          <dt className="mt-1 text-sm text-subtle">{label}</dt>
          <dd className="font-punch text-[clamp(2.5rem,5vw,3.75rem)] font-extrabold leading-none tracking-[-0.05em] text-foreground">{n}</dd>
        </div>
      ))}
    </dl>
  );

  return (
    <section id="stack" aria-labelledby="tools-title" className={wrap}>
      <div className="mx-auto max-w-6xl">
        <HomeHeading id="tools-title" label={t.label} statement={t.statement} aside={t.aside} className="sm:text-center sm:[&>p]:justify-center" />

        {/* Phone: everything on the content margin. The counts, then each
            group of chips wrapped under its own small label. */}
        <div className="sm:hidden">
          <div className="mt-8">{counts("start")}</div>
          {(
            [
              [t.toolsGroup, outer, "tool"],
              [t.ideasGroup, inner, "idea"],
            ] as const
          ).map(([label, names, kind]) => (
            <div key={kind} className="mt-8">
              <p className="text-sm font-medium text-subtle">{label}</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {names.map((name) => (
                  <li key={name}>
                    <Chip name={name} kind={kind} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Wider: the chips on two arcs, the counts inside them. */}
        <div className="relative mx-auto mt-14 hidden aspect-[2/1] max-w-4xl sm:block">
          <svg aria-hidden viewBox="0 0 800 400" className="absolute inset-0 size-full">
            <path d="M28 400 A372 372 0 0 1 772 400" fill="none" stroke="var(--border)" strokeWidth="1.25" />
            <path d="M132 400 A268 268 0 0 1 668 400" fill="none" stroke="var(--border)" strokeWidth="1.25" />
          </svg>
          {(
            [
              [outer, outerAt, "tool"],
              [inner, innerAt, "idea"],
            ] as const
          ).map(([names, at, kind]) => (
            <ul key={kind} className="contents">
              {names.map((name, i) => (
                <li key={name} className="absolute -translate-x-1/2 -translate-y-1/2" style={at[i]}>
                  <Chip name={name} kind={kind} />
                </li>
              ))}
            </ul>
          ))}
          <div className="absolute inset-x-0 bottom-2">{counts("center")}</div>
        </div>
      </div>
    </section>
  );
}

/** The close: one coral block, one sentence, one way to reach us. Ink on coral is 6.6:1. */
export function ClosingBlock() {
  const t = site.home.closing;
  const { body, cta } = site.closing;
  return (
    <section id="contact" aria-labelledby="closing-title" className={wrap}>
      <div className="mx-auto flex max-w-6xl flex-col gap-8 rounded-app bg-coral-mark px-6 py-10 text-ink sm:px-12 sm:py-14 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 id="closing-title" className="text-balance text-[clamp(2rem,4.2vw,3.5rem)] leading-[1.04]">
            <span className="font-punch font-extrabold tracking-[-0.04em]">{t.statement}</span>{" "}
            <span className="block font-aside font-light italic tracking-[-0.02em]">{t.aside}</span>
          </h2>
          <p className="mt-4 max-w-[46ch] text-[1.0625rem] leading-relaxed">{body}</p>
        </div>
        <Link
          href={cta.href}
          className="inline-flex h-12 shrink-0 items-center gap-2 self-start rounded-full bg-ink px-6 text-[0.9375rem] font-semibold text-paper-white transition-transform hover:-translate-y-0.5 motion-reduce:transition-none md:self-auto"
        >
          {cta.label}
          <ArrowRightIcon className="size-4" />
        </Link>
      </div>
    </section>
  );
}
