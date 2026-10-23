import Link from "next/link";
import { site } from "@/lib/site";
import { Sheet, SheetRule } from "@/components/field/sheet";
import { SheetHeading } from "@/components/field/sheet-heading";
import { InkFigure, type InkPose } from "@/components/field/figures";
import { Reveal } from "@/components/reveal";

const POSES: InkPose[] = ["think", "stand", "work"];

/** What we work on: the three areas as cells of one sheet. */
export function ServicesSheet() {
  const { title, lead, items } = site.services;
  return (
    <section id="services" aria-labelledby="services-title" className="scroll-mt-20 px-4 py-10 sm:px-8 sm:py-14">
      <Reveal>
        <Sheet className="mx-auto max-w-6xl px-6 pt-10 sm:px-12 sm:pt-12">
          <SheetHeading id="services-title" title={title} lead={lead} />
          <SheetRule className="-mx-6 sm:-mx-12" />
          <ol className="-mx-6 grid divide-y-2 divide-divide/70 sm:-mx-12 lg:grid-cols-3 lg:divide-x-2 lg:divide-y-0">
            {items.slice(0, 3).map((item, i) => (
              <li key={item.slug} className="flex flex-col px-6 pt-8 pb-10 sm:px-10">
                <h3 className="font-sheet text-[1.75rem] font-extrabold lowercase leading-none">
                  {i + 1} · {item.title}
                </h3>
                <p className="mt-4 text-[0.9375rem] leading-7 text-muted">{item.body}</p>
                <div className="mt-auto flex items-end justify-between gap-4 pt-8">
                  <Link
                    href={`/services/${item.slug}`}
                    className="field-marker inline-flex min-h-11 items-end font-hand text-[1.625rem] font-bold leading-none"
                  >
                    read more<span className="sr-only"> about {item.title}</span>
                  </Link>
                  <InkFigure pose={POSES[i % POSES.length]} className="h-20 shrink-0" />
                </div>
              </li>
            ))}
          </ol>
        </Sheet>
      </Reveal>
    </section>
  );
}
