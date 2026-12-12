import Image from "next/image";
import { site } from "@/lib/site";

/**
 * The tools we use, as a wall of logos (faded until hovered), with the ideas
 * behind them as one plain line rather than a cloud of chips. Used on
 * /services.
 */
export function TechStack() {
  const { label, title, lead, toolsLabel, conceptsLabel, tools, concepts } = site.techStack;
  return (
    <section id="stack" aria-labelledby="stack-title" className="scroll-mt-20 px-4 py-10 sm:px-8 sm:py-14">
      <div className="mx-auto max-w-6xl">
        <p className="flex items-center gap-2.5 text-sm font-medium text-subtle">
          <span aria-hidden className="size-2 rounded-full bg-coral-mark" />
          {label}
        </p>
        <h2 id="stack-title" className="mt-4 font-punch text-[clamp(1.75rem,3.4vw,2.5rem)] font-extrabold leading-tight tracking-[-0.04em] text-foreground">
          {title}
        </h2>
        <p className="mt-4 max-w-[60ch] text-[1.0625rem] leading-relaxed text-muted">{lead}</p>
        <h3 className="mt-10 text-sm font-semibold text-foreground">{toolsLabel}</h3>
        <div className="mt-5 flex flex-wrap items-center gap-x-9 gap-y-8">
          {tools.map((tool) => (
            <Image
              key={tool.slug}
              src={`/tech/${tool.slug}.svg`}
              alt={tool.name}
              title={tool.name}
              width={48}
              height={48}
              unoptimized
              className="h-10 w-10 opacity-55 grayscale transition duration-300 ease-out hover:scale-110 hover:opacity-100 hover:grayscale-0 sm:h-12 sm:w-12"
            />
          ))}
        </div>
        <h3 className="mt-12 text-sm font-semibold text-foreground">{conceptsLabel}</h3>
        {/* A real list, drawn as one plain line: commas come from CSS. */}
        <ul className="mt-3 max-w-3xl font-mono text-sm leading-relaxed text-subtle">
          {concepts.map((c) => (
            <li key={c} className="inline after:content-[',_'] last:after:content-none">
              {c}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
