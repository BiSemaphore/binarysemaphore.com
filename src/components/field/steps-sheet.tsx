import { site } from "@/lib/site";
import { Sheet, SheetRule } from "@/components/field/sheet";
import { SheetHeading } from "@/components/field/sheet-heading";
import { Reveal } from "@/components/reveal";

/**
 * How we work: the steps in order, joined by the one red thread. The thread
 * runs across the row on a wide screen and down the left edge on a phone.
 */
export function StepsSheet() {
  const { title, lead, steps } = site.howWeWork;
  return (
    <section id="how-we-work" aria-labelledby="steps-title" className="scroll-mt-20 px-4 py-10 sm:px-8 sm:py-14">
      <Reveal>
        <Sheet className="mx-auto max-w-6xl px-6 pt-10 pb-12 sm:px-12 sm:pt-12">
          <SheetHeading id="steps-title" title={title} lead={lead} />
          <SheetRule className="-mx-6 mb-10 sm:-mx-12" />
          <ol className="relative grid gap-10 pl-9 lg:grid-cols-4 lg:gap-8 lg:pl-0 lg:pt-10">
            <span
              aria-hidden
              className="absolute top-2 bottom-2 left-[7px] w-[3px] rounded-full bg-thread lg:top-[7px] lg:bottom-auto lg:left-[7px] lg:right-[calc(25%-1.5rem)] lg:h-[3px] lg:w-auto"
            />
            {steps.map((step, i) => (
              <li key={step.title} className="relative">
                <span
                  aria-hidden
                  className="absolute top-1 -left-9 size-[17px] rounded-full border-[3px] border-cream bg-field lg:-top-10 lg:left-0"
                />
                <h3 className="font-sheet text-2xl font-extrabold lowercase leading-tight">
                  {i + 1} · {step.title}
                </h3>
                <p className="mt-3 text-[0.9375rem] leading-7 text-muted">{step.body}</p>
              </li>
            ))}
          </ol>
        </Sheet>
      </Reveal>
    </section>
  );
}
