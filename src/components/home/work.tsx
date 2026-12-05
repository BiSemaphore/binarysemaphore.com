import Link from "next/link";
import { projects, site } from "@/lib/site";
import { projectLink } from "@/lib/subdomains";
import { countWord } from "@/components/desk/words";
import { ArrowRightIcon, ArrowUpRightIcon } from "@/components/icons";
import { HomeHeading } from "@/components/home/heading";
import { ProductArt } from "@/components/home/art";

// One soft panel colour per product, behind its drawing.
const PANEL: Record<string, string> = { resume: "bg-lavender", inode: "bg-sage", notchify: "bg-sticky" };

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// A kind as people write it: acronyms and brand casing kept.
const KIND: Record<string, string> = { cli: "CLI", macos: "macOS", saas: "SaaS" };
const kindLabel = (k: string) => KIND[k.toLowerCase()] ?? cap(k);

/**
 * What we've built (design ref 03, illustration ref 06): each product a clean
 * card whose top is a soft colour panel with a drawing of what the product
 * does, then its name, one line, and its stack. The whole card is the link.
 * On a phone a card is a row, drawing left and words right, the way an app
 * lists its items.
 */
export function WorkShelf() {
  const t = site.home.work;
  const featured = projects.filter((p) => p.featured).slice(0, 3);
  const rest = projects.filter((p) => !featured.includes(p));

  return (
    <section id="projects" aria-labelledby="work-title" className="scroll-mt-20 px-4 py-16 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <HomeHeading id="work-title" label={t.label} statement={`${cap(countWord(featured.length))} ${t.statement}`} aside={t.aside} />

        <ul className="mt-10 grid gap-3 sm:mt-14 sm:gap-4 md:grid-cols-3">
          {featured.map((project) => {
            const { href, internal } = projectLink(project);
            const ext = internal ? {} : { target: "_blank", rel: "noreferrer noopener" };
            const key = project.name.toLowerCase();
            return (
              <li key={project.name}>
                <article className="group relative flex h-full items-center gap-4 rounded-app border border-border bg-background p-2 transition-transform duration-300 hover:-translate-y-1 motion-reduce:transition-none md:flex-col md:items-stretch md:gap-0">
                  <div className={`flex size-24 shrink-0 items-center overflow-hidden rounded-[1.1rem] sm:size-28 md:aspect-[16/11] md:size-auto ${PANEL[key] ?? "bg-mist"}`}>
                    <ProductArt name={key} className="size-full" />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col py-2 pr-2 md:px-4 md:pt-5 md:pb-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        {project.kind ? <p className="text-xs font-medium text-subtle sm:text-sm">{kindLabel(project.kind)}</p> : null}
                        <h3 className="mt-0.5 font-punch text-[1.375rem] font-extrabold leading-tight tracking-[-0.03em] sm:text-[1.625rem]">
                          <Link href={href} {...ext} className="after:absolute after:inset-0 after:rounded-app focus-visible:outline-none">
                            {project.name}
                            {internal ? null : <span className="sr-only"> (opens in a new tab)</span>}
                          </Link>
                        </h3>
                      </div>
                      <span aria-hidden className="hidden size-9 shrink-0 items-center justify-center rounded-full bg-inset transition-transform group-hover:rotate-45 md:inline-flex">
                        <ArrowUpRightIcon className="size-4" />
                      </span>
                    </div>
                    <p className="mt-1.5 text-[0.9375rem] leading-snug text-muted md:mt-2">{project.tagline}</p>
                    <p className="mt-auto hidden pt-6 text-sm text-subtle md:block">{project.tags.slice(0, 3).join("  ·  ")}</p>
                  </div>
                  <ArrowRightIcon aria-hidden className="mr-3 size-5 shrink-0 md:hidden" />
                  {/* The stretched link covers the card; show its focus on the card. */}
                  <span aria-hidden className="pointer-events-none absolute inset-0 hidden rounded-app outline-2 outline-offset-4 outline-ink group-has-[a:focus-visible]:block" />
                </article>
              </li>
            );
          })}
        </ul>

        <div className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-3 sm:mt-8">
          {rest.length ? (
            <p className="mr-auto text-[0.9375rem] text-muted">
              {t.bench}: <span className="font-medium text-foreground">{rest.map((p) => p.name).join(", ")}</span>
            </p>
          ) : null}
          <Link href="/projects" className="inline-flex h-11 items-center gap-2 rounded-full bg-inset px-5 text-sm font-semibold text-foreground transition-colors hover:bg-border">
            {t.all}
            <ArrowRightIcon className="size-4" />
          </Link>
          <a
            href={site.org}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold text-foreground transition-colors hover:bg-inset"
          >
            {t.github}
            <ArrowUpRightIcon className="size-4" />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      </div>
    </section>
  );
}
