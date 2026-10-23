import { site } from "@/lib/site";
import { Sheet } from "@/components/field/sheet";

/** The at-a-glance facts, as one ruled line under the hero. */
export function StatsLine() {
  if (site.stats.length === 0) return null;
  return (
    <section aria-label="At a glance" className="px-4 pt-14 sm:px-8 sm:pt-20">
      <Sheet className="mx-auto max-w-6xl">
        <dl className="grid grid-cols-2 divide-divide/70 sm:grid-cols-4 sm:divide-x-2 [&>div:nth-child(-n+2)]:max-sm:border-b-2 [&>div:nth-child(-n+2)]:max-sm:border-divide/70 [&>div:nth-child(odd)]:max-sm:border-r-2 [&>div:nth-child(odd)]:max-sm:border-divide/70">
          {site.stats.map((s) => (
            <div key={s.label} className="flex flex-col-reverse px-6 py-6 sm:px-8">
              <dt className="mt-1.5 font-note text-base tracking-[0.1em] text-muted">{s.label}</dt>
              <dd className="font-sheet text-4xl font-extrabold leading-none sm:text-5xl">{s.value}</dd>
            </div>
          ))}
        </dl>
      </Sheet>
    </section>
  );
}
