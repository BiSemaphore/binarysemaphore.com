import Link from "next/link";
import { site } from "@/lib/site";
import { ArrowRightIcon } from "@/components/icons";
import { TwoVoiceHeading } from "@/components/two-voice-heading";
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
        <TwoVoiceHeading id="areas-title" label={t.label} statement={t.statement} aside={t.aside} />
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
        <TwoVoiceHeading id="steps-title" label={t.label} statement={t.statement} aside={t.aside} />
        <p aria-hidden className="mt-10 flex items-center gap-2 font-mono text-xs text-subtle sm:mt-14">
          {t.start}
          <svg viewBox="0 0 64 10" className="h-2.5 w-16">
            <path d="M0 5 H60 M55 1 L61 5 L55 9" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </p>
        <ol className="mt-3 grid lg:grid-cols-4">
          {site.howWeWork.steps.map((step, i) => (
            <li key={step.title} className={`flex flex-col p-6 text-ink lg:min-h-[19rem] ${STEP_TONE[i % 4]} ${STEP_CORNERS[i % 4]}`}>
              <span className="font-mono text-xs">{`// ${String(i + 1).padStart(2, "0")}`}</span>
              <h3 className="mt-8 font-punch text-[1.375rem] font-extrabold leading-tight tracking-[-0.03em] lg:mt-auto">{step.title}</h3>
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
        <TwoVoiceHeading id="faq-title" label={t.label} statement={t.statement} aside={t.aside} className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start" />
        <ul className="space-y-2 lg:col-span-8">
          {site.faq.items.map((item) => (
            <li key={item.q}>
              <details className="group rounded-[1.25rem] bg-inset transition-colors open:bg-mist/60 dark:open:bg-inset">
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


/**
 * The stack, set as type (the hero's two voices, design ref 09): the tools
 * we reach for first as one bold sentence, punctuated like one so no line
 * starts or ends on an ornament, with a coral full stop; then the ideas
 * behind them in light serif italic, and the two real counts in a quiet row
 * under a hairline.
 */
export function StackType() {
  const t = site.home.tools;
  const { tools, concepts } = site.techStack;
  const ideas = concepts.slice(0, 4);
  return (
    <section id="stack" aria-labelledby="tools-title" className={wrap}>
      <div className="mx-auto max-w-6xl">
        <h2 id="tools-title" className="flex items-center gap-2.5 text-sm font-medium tracking-normal text-subtle">
          <span aria-hidden className="size-2 rounded-full bg-coral-mark" />
          {t.label}
        </h2>
        <ul className="mt-6 text-balance font-punch text-[clamp(2rem,5.6vw,4.5rem)] font-extrabold leading-[1.08] tracking-[-0.04em] text-foreground">
          {site.builtWith.map((name, i, all) => {
            const last = i === all.length - 1;
            return (
              <li key={name} className="inline">
                {last ? `${t.and} ` : null}
                <span className="whitespace-nowrap">
                  {name}
                  {last ? <span className="text-coral-mark">.</span> : i === all.length - 2 ? null : ","}
                </span>
                {last ? null : " "}
              </li>
            );
          })}
        </ul>
        <p className="mt-3 max-w-[30ch] font-punch text-[clamp(1.625rem,4vw,3rem)] font-light leading-[1.12] tracking-[-0.02em] text-muted">
          {t.ideasLead} {ideas.slice(0, -1).join(", ")} {t.and} {ideas[ideas.length - 1]}.
        </p>
        <dl className="mt-10 flex gap-10 border-t border-border pt-6 sm:mt-14">
          {(
            [
              [tools.length, t.tools],
              [concepts.length, t.ideas],
            ] as const
          ).map(([n, label]) => (
            <div key={label} className="flex items-baseline gap-2">
              <dd className="font-punch text-2xl font-extrabold tracking-[-0.04em] text-foreground">{n}</dd>
              <dt className="text-sm text-subtle">{label}</dt>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

/** The close: one coral block, one sentence, one way to reach us. Navy heading on coral 4.59:1, ink body 5.97:1. */
export function ClosingBlock() {
  const t = site.home.closing;
  const { body, cta } = site.closing;
  return (
    <section id="contact" aria-labelledby="closing-title" className={wrap}>
      <div className="mx-auto flex max-w-6xl flex-col gap-8 soft-raised rounded-app bg-coral-mark px-6 py-10 text-ink sm:px-12 sm:py-14 md:flex-row md:items-end md:justify-between">
        <div>
          {/* The heading in the logo's navy (Shahid, 2026-12-12: not black);
              navy on coral is 4.59:1, white would be 2.79:1. */}
          <h2 id="closing-title" className="text-balance text-[clamp(2rem,4.2vw,3.5rem)] leading-[1.04] text-brand-deep">
            <span className="soft-emboss font-punch font-extrabold tracking-[-0.04em]">{t.statement}</span>{" "}
            <span className="block font-punch font-light tracking-[-0.035em]">{t.aside}</span>
          </h2>
          <p className="mt-4 max-w-[46ch] text-[1.0625rem] leading-relaxed">{body}</p>
        </div>
        <Link
          href={cta.href}
          className="inline-flex h-12 shrink-0 items-center gap-2 self-start rounded-full bg-brand-deep px-6 text-[0.9375rem] font-semibold text-paper-white transition-transform hover:-translate-y-0.5 motion-reduce:transition-none md:self-auto"
        >
          {cta.label}
          <ArrowRightIcon className="size-4" />
        </Link>
      </div>
    </section>
  );
}
