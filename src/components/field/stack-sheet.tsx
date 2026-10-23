import { site } from "@/lib/site";
import { Sheet, SheetRule } from "@/components/field/sheet";
import { SheetHeading } from "@/components/field/sheet-heading";
import { Reveal } from "@/components/reveal";

/**
 * What we build with, on a sheet, written out as words. Logos do not survive
 * the field: dark marks vanish on green, and as cream silhouettes the filled
 * ones (TypeScript, Node, Next) turn into blank shapes. Tools in cream, the
 * ideas behind them in mint.
 */
export function StackSheet() {
  const { title, lead, tools, concepts } = site.techStack;
  return (
    <section id="stack" aria-labelledby="stack-title" className="scroll-mt-20 px-4 py-10 sm:px-8 sm:py-14">
      <Reveal>
        <Sheet className="mx-auto max-w-6xl px-6 pt-10 pb-10 sm:px-12 sm:pt-12">
          <SheetHeading id="stack-title" title={title} lead={lead} />
          <SheetRule className="-mx-6 mb-8 sm:-mx-12" />
          <ul className="mx-auto flex max-w-4xl flex-wrap justify-center gap-x-5 gap-y-2 font-mono text-[0.9375rem]">
            {tools.map((tool) => (
              <li key={tool.slug}>{tool.name}</li>
            ))}
          </ul>
          <SheetRule className="-mx-6 mt-8 sm:-mx-12" />
          <ul className="mx-auto flex max-w-4xl flex-wrap justify-center gap-x-5 gap-y-2 pt-8 font-mono text-sm text-mint">
            {concepts.map((concept) => (
              <li key={concept}>{concept}</li>
            ))}
          </ul>
        </Sheet>
      </Reveal>
    </section>
  );
}
