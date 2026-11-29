import Link from "next/link";
import { site } from "@/lib/site";
import { BorderBox, BorderBoxHeader, BorderBoxRow } from "@/components/field/border-box";
import { Label, Counter } from "@/components/field/label";
import { Timeline, TimelineItem } from "@/components/field/timeline";
import { PlusIcon } from "@/components/icons";
import { Reveal } from "@/components/reveal";

/**
 * Everything on the home page under the work, laid out the way a GitHub
 * repository is: a main column read top to bottom (what we work on, how, the
 * questions) and a narrow sidebar of facts (at a glance, the stack). All of it
 * in boxes, so the only sheet on the page stays the work.
 */
export function HomeBoard() {
  return (
    <div className="px-4 pb-16 sm:px-8">
      <div className="mx-auto grid w-full max-w-6xl gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-8">
      <div className="flex min-w-0 flex-col gap-6">
        <FocusBox />
        <StepsBox />
        <FaqBox />
      </div>
      <aside aria-label={site.statsTitle} className="flex flex-col gap-6">
        <GlanceBox />
        <StackBox />
      </aside>
      </div>
    </div>
  );
}

function BoxTitle({ id, children, count }: { id: string; children: React.ReactNode; count?: number }) {
  return (
    <BorderBoxHeader>
      <h2 id={id} className="flex items-center gap-2 font-sheet text-lg font-extrabold">
        {children}
        {count !== undefined ? <Counter count={count} /> : null}
      </h2>
    </BorderBoxHeader>
  );
}

function FocusBox() {
  const { title, lead, items } = site.services;
  return (
    <Reveal>
      <BorderBox as="section" id="services" aria-labelledby="services-title" className="scroll-mt-20">
        <BoxTitle id="services-title" count={items.length}>
          {title}
        </BoxTitle>
        <p className="border-b border-border px-4 py-3 text-sm leading-6 text-muted">{lead}</p>
        <ul>
          {items.map((item) => (
            <BorderBoxRow key={item.slug}>
              <h3 className="text-base font-semibold">
                <Link href={`/services/${item.slug}`} className="hover:text-marker hover:underline underline-offset-4">
                  {item.title}
                </Link>
              </h3>
              <p className="mt-1 max-w-[70ch] text-sm leading-6 text-muted">{item.body}</p>
            </BorderBoxRow>
          ))}
        </ul>
      </BorderBox>
    </Reveal>
  );
}

function StepsBox() {
  const { title, lead, steps } = site.howWeWork;
  return (
    <Reveal>
      <BorderBox as="section" id="how-we-work" aria-labelledby="steps-title" className="scroll-mt-20">
        <BoxTitle id="steps-title">{title}</BoxTitle>
        <div className="px-4 py-5">
          <p className="mb-6 max-w-[70ch] text-sm leading-6 text-muted">{lead}</p>
          <Timeline>
            {steps.map((step, i) => (
              <TimelineItem key={step.title} meta={`step ${i + 1}`} title={step.title}>
                {step.body}
              </TimelineItem>
            ))}
          </Timeline>
        </div>
      </BorderBox>
    </Reveal>
  );
}

function FaqBox() {
  const { title, items } = site.faq;
  return (
    <Reveal>
      <BorderBox as="section" id="faq" aria-labelledby="faq-title" className="scroll-mt-20">
        <BoxTitle id="faq-title">{title}</BoxTitle>
        <div>
          {items.map((item) => (
            <details key={item.q} className="group border-t border-border px-4 first:border-t-0">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-2 text-sm font-semibold [&::-webkit-details-marker]:hidden">
                {item.q}
                <PlusIcon className="size-4 shrink-0 text-marker transition-transform duration-200 group-open:rotate-45" />
              </summary>
              <p className="max-w-[70ch] pb-4 text-sm leading-6 text-muted">{item.a}</p>
            </details>
          ))}
        </div>
      </BorderBox>
    </Reveal>
  );
}

function GlanceBox() {
  if (site.stats.length === 0) return null;
  return (
    <BorderBox as="section" aria-labelledby="glance-title">
      <BoxTitle id="glance-title">{site.statsTitle}</BoxTitle>
      <dl>
        {site.stats.map((s) => (
          <div key={s.label} className="flex items-baseline justify-between gap-4 border-t border-border px-4 py-3 first:border-t-0">
            <dt className="text-sm text-muted">{s.label}</dt>
            <dd className="font-sheet text-xl font-extrabold">{s.value}</dd>
          </div>
        ))}
      </dl>
    </BorderBox>
  );
}

function StackBox() {
  const { title, tools, concepts, toolsLabel, conceptsLabel } = site.techStack;
  return (
    <BorderBox as="section" id="stack" aria-labelledby="stack-title" className="scroll-mt-20">
      <BoxTitle id="stack-title">{title}</BoxTitle>
      <div className="px-4 py-4">
        <h3 className="text-xs font-semibold text-subtle">{toolsLabel}</h3>
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {tools.map((tool) => (
            <li key={tool.slug}>
              <Label>{tool.name}</Label>
            </li>
          ))}
        </ul>
        <h3 className="mt-5 text-xs font-semibold text-subtle">{conceptsLabel}</h3>
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {concepts.map((c) => (
            <li key={c}>
              <Label tone="success">{c}</Label>
            </li>
          ))}
        </ul>
      </div>
    </BorderBox>
  );
}
