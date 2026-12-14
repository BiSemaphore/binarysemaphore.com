import Link from "next/link";
import { site } from "@/lib/site";
import { ArrowRightIcon } from "@/components/icons";

// Soft colour blocks, one per area (design refs 03 and 04), in turn.
const TONE = ["bg-mist", "bg-sage", "bg-lavender", "bg-sticky", "bg-pear"];

/**
 * The areas we work in, as soft colour tiles with a numbered label, a short
 * heading and two lines of body; each tile is one link to its page. Used on
 * /services, where PageIntro supplies the title and lead.
 */
export function Services() {
  const { items } = site.services;
  return (
    <section id="services" className="scroll-mt-20 px-4 py-10 sm:px-8 sm:py-14">
      <ul className="mx-auto grid max-w-6xl gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, i) => (
          <li key={item.slug} className="flex">
            <Link
              href={`/services/${item.slug}`}
              className={`group flex w-full flex-col soft-raised soft-tap rounded-app p-6 text-ink transition-transform duration-300 hover:-translate-y-1 motion-reduce:transition-none sm:p-7 ${TONE[i % TONE.length]}`}
            >
              <span className="font-mono text-xs">{`// ${String(i + 1).padStart(2, "0")}`}</span>
              <h2 className="mt-4 font-punch text-[1.5rem] font-extrabold leading-tight tracking-[-0.03em]">{item.title}</h2>
              <p className="mt-2 text-[0.9375rem] leading-relaxed">{item.body}</p>
              <span className="mt-auto flex justify-end pt-5">
                <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
