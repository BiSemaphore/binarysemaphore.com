import Link from "next/link";
import { projects, site } from "@/lib/site";
import { projectLink } from "@/lib/subdomains";
import { DeskHeading } from "@/components/desk/heading";
import { TONE_BG, tiltFor, type Tone } from "@/components/desk/tones";

const NUMBER_WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
const TONES: Tone[] = ["paper", "white", "sticky"];

/**
 * The work as a pile of cards (refs 99, 108): each product a card with its
 * name, what it does in typed text, its stack, and a hand-marked link. The
 * middle card carries a clip, the last a stamp edge (principle 6). The count
 * is written into the heading (principle 8).
 */
export function WorkPile() {
  const t = site.home.work;
  const featured = projects.filter((p) => p.featured).slice(0, 3);
  const rest = projects.filter((p) => !featured.includes(p));
  const count = NUMBER_WORDS[featured.length] ?? String(featured.length);

  return (
    <section id="projects" aria-labelledby="work-title" className="scroll-mt-20 px-4 py-16 sm:px-8 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <DeskHeading id="work-title" label={t.label} statement={`${count} ${t.statement}`} aside={t.aside} highlight />

        <ul className="mt-12 grid gap-8 sm:mt-16 md:grid-cols-3 md:gap-0">
          {featured.map((project, i) => {
            const { href, internal } = projectLink(project);
            const ext = internal ? {} : { target: "_blank", rel: "noreferrer noopener" };
            const stamp = i === 2;
            return (
              <li
                key={project.name}
                style={{ "--tilt": tiltFor(i, 1), "--settle": ["9deg", "-7deg", "11deg"][i % 3] } as React.CSSProperties}
                className={`desk-settle relative transition-[rotate] duration-300 md:rotate-[var(--tilt)] md:hover:rotate-0 ${i === 1 ? "md:z-[2] md:-mt-6" : "md:mt-4"} ${i === 0 ? "md:mr-[-1rem]" : ""} ${i === 2 ? "md:ml-[-0.5rem]" : ""}`}
              >
                <article
                  className={`group relative flex min-h-[22rem] flex-col p-7 text-ink md:min-h-[25rem] ${TONE_BG[TONES[i % TONES.length]]} ${stamp ? "desk-stamp" : "desk-object"} transition-transform duration-300 hover:-translate-y-1 motion-reduce:transition-none`}
                  style={stamp ? { filter: "drop-shadow(0 14px 14px rgb(40 30 10 / 0.3))" } : undefined}
                >
                  {i === 1 ? (
                    <span aria-hidden className="absolute -top-6 left-10 h-14 w-6 rounded-full border-[3px] border-subtle" />
                  ) : null}
                  <p className="font-label text-xs font-bold uppercase tracking-[0.14em] text-subtle">
                    No. {String(i + 1).padStart(2, "0")}
                    {project.kind ? ` · ${project.kind}` : ""}
                  </p>
                  <h3 className="mt-2 font-punch text-[2.5rem] font-black lowercase leading-none tracking-[-0.04em]">
                    <Link href={href} {...ext} className="after:absolute after:inset-0 focus-visible:outline-none">
                      {project.name}
                      {internal ? null : <span className="sr-only"> (opens in a new tab)</span>}
                    </Link>
                  </h3>
                  <p className="mt-4 font-typed text-base leading-relaxed">{project.tagline}</p>
                  <div className="mt-auto flex items-end justify-between gap-4 pt-10">
                    <p className="font-typed text-[0.8125rem] text-muted">{project.tags.slice(0, 3).join(" · ")}</p>
                    <span aria-hidden className="desk-hl-low shrink-0 font-hand text-[1.75rem] leading-none">
                      {t.see} {project.name.toLowerCase()}
                    </span>
                  </div>
                  {/* The stretched link covers the card; show its focus on the card. */}
                  <span aria-hidden className="pointer-events-none absolute inset-0 hidden outline-2 outline-offset-4 outline-ink group-has-[a:focus-visible]:block" />
                </article>
              </li>
            );
          })}
        </ul>

        {rest.length ? (
          <p className="mt-12 font-label text-sm font-bold uppercase tracking-[0.12em] text-muted">
            {t.bench}:{" "}
            <span className="text-foreground">{rest.map((p) => p.name).join(", ")}</span>
            {" · "}
            <Link href="/projects" className="desk-hl-low text-ink">
              {t.all}
            </Link>
            {" · "}
            <a href={site.org} target="_blank" rel="noreferrer noopener" className="desk-hl-low text-ink">
              {t.github}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
        ) : null}
      </div>
    </section>
  );
}
