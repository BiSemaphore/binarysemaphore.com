import Link from "next/link";
import { site } from "@/lib/site";
import { DeskHeading } from "@/components/desk/heading";
import { FolderTabs } from "@/components/desk/folder-tabs";
import { StepsPath } from "@/components/desk/steps-path";
import { Note } from "@/components/desk/note";
import { Pill } from "@/components/desk/pill";
import { tiltFor, type Tone } from "@/components/desk/tones";
import { InkFigure } from "@/components/field/figures";

const wrap = "scroll-mt-20 px-4 py-16 sm:px-8 sm:py-20";

/** What we work on, as folder tabs (refs 92 to 94). */
export function AreasTabs() {
  const t = site.home.areas;
  const items = site.services.items.map((s) => ({ title: s.title, body: s.body, href: `/services/${s.slug}` }));
  return (
    <section id="services" aria-labelledby="areas-title" className={wrap}>
      <div className="mx-auto max-w-6xl">
        <DeskHeading id="areas-title" label={t.label} statement={t.statement} aside={t.aside} />
        <FolderTabs items={items} more={t.more} />
      </div>
    </section>
  );
}

/** How we work, on one dashed path (ref 107). */
export function StepsSection() {
  const t = site.home.steps;
  return (
    <section id="how-we-work" aria-labelledby="steps-title" className={wrap}>
      <div className="mx-auto max-w-6xl">
        <DeskHeading id="steps-title" label={t.label} statement={t.statement} aside={t.aside} />
        <StepsPath steps={site.howWeWork.steps} />
      </div>
    </section>
  );
}

const NOTE_TONES: Tone[] = ["sticky", "mist", "marigold", "sage", "lavender", "pear"];

/** The questions, as sticky notes (ref 110). */
export function FaqNotes() {
  const t = site.home.faq;
  return (
    <section id="faq" aria-labelledby="faq-title" className={wrap}>
      <div className="mx-auto max-w-6xl">
        <div className="flex items-end justify-between gap-6">
          <DeskHeading id="faq-title" label={t.label} statement={t.statement} aside={t.aside} />
          <InkFigure pose="think" color="var(--ink)" className="hidden h-24 shrink-0 md:block" />
        </div>
        <ul className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3 lg:gap-10">
          {site.faq.items.map((item, i) => (
            <li key={item.q}>
              <Note title={item.q} tone={NOTE_TONES[i % NOTE_TONES.length]} tilt={tiltFor(i, 4, 2.5)}>
                {item.a}
              </Note>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// Where each tool pill lands around the word on a wide screen (ref 98).
const SPOTS = [
  { x: "8%", y: "1.5rem", r: "-8deg", tone: "sage" as const },
  { x: "40%", y: "-0.5rem", r: "-3deg", tone: "marker" as const },
  { x: "74%", y: "1.75rem", r: "-6deg", outline: true },
  { x: "2%", y: "8rem", r: "6deg", outline: true },
  { x: "62%", y: "12.25rem", r: "9deg", tone: "lavender" as const },
  { x: "20%", y: "12.25rem", r: "4deg", tone: "mist" as const },
  { x: "86%", y: "8.5rem", r: "-4deg", tone: "pear" as const },
];

/** The stack as pills laid round one word, not a wall of chips. */
export function ToolsWord() {
  const t = site.home.tools;
  const tools = site.builtWith.slice(0, SPOTS.length);
  return (
    <section id="stack" aria-labelledby="tools-title" className={`${wrap} text-center`}>
      <div className="relative mx-auto max-w-4xl md:min-h-[17rem]">
        <h2 id="tools-title" className="font-aside text-[clamp(5rem,15vw,11.25rem)] font-light italic leading-[0.9] tracking-[-0.04em] md:pt-10">
          {t.word}
        </h2>
        <ul className="mt-6 flex flex-wrap justify-center gap-2 md:mt-0">
          {tools.map((tool, i) => {
            const s = SPOTS[i];
            return (
              <li
                key={tool}
                style={{ "--x": s.x, "--y": s.y, "--r": s.r } as React.CSSProperties}
                className="rotate-[var(--r)] md:absolute md:top-[var(--y)] md:left-[var(--x)]"
              >
                <Pill tone={"tone" in s ? s.tone : "sage"} outline={"outline" in s}>
                  {tool}
                </Pill>
              </li>
            );
          })}
        </ul>
        <InkFigure pose="point" color="var(--ink)" className="absolute right-[-4%] bottom-16 hidden h-24 -scale-x-100 lg:block" />
        <p className="mt-8 font-hand text-2xl text-muted md:mt-20">
          {t.aside} {site.techStack.concepts.slice(0, 4).join(", ")}.
        </p>
      </div>
    </section>
  );
}

/** The close: one torn strip on a coral ground (ref 100); ink on coral is 6.6:1. */
export function ClosingStrip() {
  const { cta } = site.closing;
  return (
    <section id="contact" aria-labelledby="closing-title" className={wrap}>
      <div className="mx-auto max-w-3xl bg-coral-mark px-6 py-12 text-center text-ink sm:px-10">
        <h2 id="closing-title" className="desk-torn mx-auto -rotate-2 bg-paper-white px-6 py-5 font-aside text-[clamp(1.75rem,3.6vw,2.5rem)] font-light italic leading-tight">
          {site.home.closing.strip}
        </h2>
        <Link href={cta.href} className="mt-7 inline-flex min-h-11 items-center font-label text-sm font-bold uppercase tracking-[0.2em] underline underline-offset-4">
          {cta.label}
        </Link>
      </div>
    </section>
  );
}
