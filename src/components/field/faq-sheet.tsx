import { site } from "@/lib/site";
import { Sheet } from "@/components/field/sheet";
import { SheetHeading } from "@/components/field/sheet-heading";
import { PlusIcon } from "@/components/icons";
import { Reveal } from "@/components/reveal";

/** The FAQ on a narrow sheet: native <details>, mint section lines. */
export function FaqSheet() {
  const { title, items } = site.faq;
  return (
    <section id="faq" aria-labelledby="faq-title" className="scroll-mt-20 px-4 py-10 sm:px-8 sm:py-14">
      <Reveal>
        <Sheet className="mx-auto max-w-3xl px-6 pt-10 sm:px-12 sm:pt-12">
          <SheetHeading id="faq-title" title={title} />
          <div className="-mx-6 divide-y-2 divide-divide/70 border-t-2 border-divide/70 sm:-mx-12">
            {items.map((item) => (
              <details key={item.q} className="group px-6 py-5 sm:px-12">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <PlusIcon className="h-5 w-5 shrink-0 text-marker transition-transform duration-200 group-open:rotate-45" />
                </summary>
                <p className="mt-2 text-[0.9375rem] leading-7 text-muted">{item.a}</p>
              </details>
            ))}
          </div>
        </Sheet>
      </Reveal>
    </section>
  );
}
