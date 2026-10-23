import Link from "next/link";
import { site } from "@/lib/site";
import { InkFigure } from "@/components/field/figures";

/**
 * The close: flat green again, a bookend to the hero, with the page's one line
 * in brush capitals and a single way forward.
 */
export function Closing() {
  const { title, body, cta } = site.closing;
  return (
    <section id="contact" aria-labelledby="closing-title" className="scroll-mt-20 bg-punch px-4 py-20 text-center sm:py-28">
      <h2
        id="closing-title"
        className="field-pen mx-auto max-w-[14ch] font-brush text-[clamp(3rem,8vw,7.5rem)] font-normal uppercase leading-[0.95] tracking-[0.02em]"
      >
        {title}.
      </h2>
      <InkFigure pose="point" className="mx-auto mt-10 h-24" />
      <p className="mx-auto mt-8 max-w-[44ch] text-balance text-lg leading-8 text-muted">{body}</p>
      <Link
        href={cta.href}
        className="mt-8 inline-flex min-h-11 items-center bg-marker px-5 py-3.5 font-punch text-lg font-extrabold tracking-[-0.02em] text-field transition-transform duration-200 hover:-translate-y-0.5"
      >
        {cta.label}
      </Link>
    </section>
  );
}
