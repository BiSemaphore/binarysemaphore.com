import Link from "next/link";
import { projects, site } from "@/lib/site";
import { projectLink } from "@/lib/subdomains";
import { ArrowRightIcon, ArrowUpRightIcon } from "@/components/icons";
import { PRODUCT_TONE, ProductArt } from "@/components/product-art";

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
// A kind as people write it: acronyms and brand casing kept (site.ts).
const kindLabel = (k: string) => site.home.work.kinds[k.toLowerCase()] ?? cap(k);
// "live" reads "Live"; a version stays as written ("v0.3").
const statusLabel = (s: string) => (/^v\d/.test(s) ? s : cap(s));

/**
 * Every product as a card in the home page's language (.agents/skills/
 * app-feel, design ref 03): a soft colour panel with a drawing of what the
 * product does, then the kind and status as one quiet line, the name, what it
 * does and its stack. The whole card is the link. On a phone a card is a row,
 * drawing left and words right, the way an app lists its items. The last cell
 * points at everything else, on GitHub.
 */
export function ProductGrid() {
  const t = site.productsPage;
  return (
    <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
      {projects.map((project) => {
        const { href, internal } = projectLink(project);
        const ext = internal ? {} : { target: "_blank", rel: "noreferrer noopener" };
        const key = project.slug ?? project.name.toLowerCase();
        const meta = [project.kind ? kindLabel(project.kind) : null, project.status ? statusLabel(project.status) : null].filter(Boolean).join("  ·  ");
        return (
          <li key={project.name}>
            <article className="group relative flex h-full items-center gap-4 soft-raised soft-tap rounded-app bg-background p-2 transition-transform duration-300 hover:-translate-y-1 motion-reduce:transition-none sm:flex-col sm:items-stretch sm:gap-0">
              <div className={`flex size-24 shrink-0 items-center overflow-hidden rounded-[1.1rem] sm:aspect-[16/11] sm:size-auto ${PRODUCT_TONE[key] ?? "bg-mist"}`}>
                <ProductArt name={key} className="size-full" />
              </div>
              <div className="flex min-w-0 flex-1 flex-col py-2 pr-2 sm:px-4 sm:pt-5 sm:pb-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    {meta ? <p className="text-xs font-medium text-subtle sm:text-sm">{meta}</p> : null}
                    <h2 className="mt-0.5 font-punch text-[1.375rem] font-extrabold leading-tight tracking-[-0.03em] sm:text-[1.625rem]">
                      <Link href={href} {...ext} className="inline-flex items-center gap-2.5 after:absolute after:inset-0 after:rounded-app focus-visible:outline-none">
                        {project.mark ? (
                          // eslint-disable-next-line @next/next/no-img-element -- a tiny local SVG; next/image adds nothing here
                          <img src={project.mark} alt="" aria-hidden width={28} height={28} className="size-7 rounded-[0.5rem]" />
                        ) : null}
                        {project.name}
                        {internal ? null : <span className="sr-only">{t.newTab}</span>}
                      </Link>
                    </h2>
                  </div>
                  {/* Up-right only for a link that leaves the site in a new tab. */}
                  <span aria-hidden className={`hidden size-9 shrink-0 items-center justify-center rounded-full bg-inset transition-transform sm:inline-flex ${internal ? "group-hover:translate-x-0.5" : "group-hover:rotate-45"}`}>
                    {internal ? <ArrowRightIcon className="size-4" /> : <ArrowUpRightIcon className="size-4" />}
                  </span>
                </div>
                <p className="mt-1.5 text-[0.9375rem] leading-snug text-muted sm:mt-2">{project.tagline}</p>
                <p className="mt-auto hidden pt-6 text-sm text-subtle sm:block">{project.tags.slice(0, 4).join("  ·  ")}</p>
              </div>
              <ArrowRightIcon aria-hidden className="mr-3 size-5 shrink-0 sm:hidden" />
              {/* The stretched link covers the card; show its focus on the card. */}
              <span aria-hidden className="pointer-events-none absolute inset-0 hidden rounded-app outline-2 outline-offset-4 outline-ink group-has-[a:focus-visible]:block" />
            </article>
          </li>
        );
      })}
      <li>
        <a
          href={site.org}
          target="_blank"
          rel="noreferrer noopener"
          className="group flex h-full min-h-28 flex-col justify-between gap-6 soft-raised rounded-app bg-inset p-6 text-foreground transition-colors hover:bg-border sm:min-h-[22rem] sm:p-7"
        >
          <span className="flex items-start justify-between gap-4">
            <span className="text-sm font-medium text-subtle">{t.moreLabel}</span>
            <ArrowUpRightIcon aria-hidden className="size-5 shrink-0 transition-transform group-hover:rotate-45 motion-reduce:transition-none" />
          </span>
          <span>
            <span className="block font-punch text-[1.5rem] font-extrabold leading-tight tracking-[-0.03em] sm:text-[1.875rem]">{t.moreTitle}</span>
            <span className="mt-2 block text-[0.9375rem] leading-snug text-muted">{t.moreLine}</span>
          </span>
          <span className="sr-only">{t.newTab}</span>
        </a>
      </li>
    </ul>
  );
}
