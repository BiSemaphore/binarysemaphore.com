import Link from "next/link";
import { projects, site } from "@/lib/site";
import { projectLink } from "@/lib/subdomains";
import { Sheet, SheetRule } from "@/components/field/sheet";
import { HandNote, SheetHeading } from "@/components/field/sheet-heading";
import { InkFigure, type InkPose } from "@/components/field/figures";
import { Reveal } from "@/components/reveal";

const POSES: InkPose[] = ["work", "point", "hold"];

/**
 * The work, as one notebook sheet: the featured projects (three at most, the
 * field's limit for one screen), each with its tagline in hand, its stack in
 * mono and a marker link. The rest are named underneath.
 */
export function WorkSheet() {
  const featured = projects.filter((p) => p.featured).slice(0, 3);
  const rest = projects.filter((p) => !featured.includes(p));

  return (
    <section id="projects" aria-labelledby="work-title" className="scroll-mt-20 px-4 py-10 sm:px-8 sm:py-14">
      <Reveal>
        <Sheet className="mx-auto max-w-6xl px-6 pt-10 sm:px-12 sm:pt-12">
          <SheetHeading id="work-title" title="What we've built" lead="everything here is open source" />
          <SheetRule className="-mx-6 sm:-mx-12" />

          <ol className="-mx-6 grid divide-y-2 divide-divide/70 sm:-mx-12 lg:grid-cols-3 lg:divide-x-2 lg:divide-y-0">
            {featured.map((project, i) => {
              const { href, internal } = projectLink(project);
              const linkProps = internal ? {} : { target: "_blank", rel: "noreferrer noopener" };
              return (
                <li key={project.name} className="relative flex flex-col px-6 pt-8 pb-10 sm:px-10">
                  <h3 className="font-sheet text-[1.875rem] font-extrabold lowercase leading-none">
                    {i + 1} · {project.name}
                  </h3>
                  <p className="mt-4 max-w-[20ch] font-hand text-2xl leading-tight font-bold">{project.tagline}</p>
                  <ul className="mt-5 flex flex-wrap gap-x-3.5 gap-y-1 font-mono text-sm">
                    {project.tags.slice(0, 4).map((tag, t) => (
                      <li key={tag} className={t === 0 ? "text-marker" : "text-mint"}>
                        {tag}
                      </li>
                    ))}
                  </ul>
                  {project.note ? <HandNote className="mt-3">{project.note}</HandNote> : null}
                  <div className="mt-auto flex items-end justify-between gap-4 pt-10">
                    <Link
                      href={href}
                      {...linkProps}
                      className="field-marker inline-flex min-h-11 items-end font-hand text-[1.625rem] font-bold lowercase leading-none"
                    >
                      see {project.name}
                      <span className="sr-only">{internal ? "" : " (opens in a new tab)"}</span>
                    </Link>
                    <InkFigure pose={POSES[i % POSES.length]} className="h-20 shrink-0 sm:h-24" />
                  </div>
                </li>
              );
            })}
          </ol>

          {rest.length ? (
            <>
              <SheetRule className="-mx-6 sm:-mx-12" />
              <p className="py-6 font-note text-lg tracking-[0.08em] text-muted">
                also on the bench:{" "}
                {rest.map((p, i) => (
                  <span key={p.name}>
                    {i ? ", " : ""}
                    <span className="text-foreground">{p.name}</span>
                  </span>
                ))}
                {" · "}
                <Link href="/projects" className="field-marker">
                  all products
                </Link>
                {" · "}
                <a href={site.org} target="_blank" rel="noreferrer noopener" className="field-marker">
                  github
                </a>
              </p>
            </>
          ) : null}
        </Sheet>
      </Reveal>
    </section>
  );
}
