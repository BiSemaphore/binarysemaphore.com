import Image from "next/image";
import Link from "next/link";
import { projects } from "@/lib/site";
import { projectLink } from "@/lib/subdomains";
import { tiltFor } from "@/components/desk/tones";

// The off-register colour behind each card (ref 106), one per product.
const PRINTS = ["var(--sticky)", "var(--mist)", "var(--sage)", "var(--lavender)", "var(--marigold)", "var(--pear)"];

/**
 * Every product as a printed card (ref 106): a thin ink outline over a colour
 * block a few millimetres off register, a vertical label naming the object,
 * the name in light serif, what it does typed, and a photo taped on when the
 * product has one. On hover the print slides back toward register.
 */
export function ProductGrid() {
  return (
    <ul className="grid gap-12 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-12 lg:gap-y-16">
      {projects.map((project, i) => {
        const { href, internal } = projectLink(project);
        const ext = internal ? {} : { target: "_blank", rel: "noreferrer noopener" };
        return (
          <li
            key={project.name}
            style={{ "--tilt": tiltFor(i, 1, 1.6), "--settle": i % 2 ? "-6deg" : "6deg" } as React.CSSProperties}
            className="desk-settle group transition-[rotate] duration-300 sm:rotate-[var(--tilt)] sm:hover:rotate-0"
          >
            <article
              style={{ "--print": PRINTS[i % PRINTS.length] } as React.CSSProperties}
              className="desk-misprint flex h-full min-h-[24rem] flex-col p-6 pl-12 text-ink"
            >
              <p
                aria-hidden
                className="absolute top-6 left-3 font-label text-[0.6875rem] font-bold uppercase tracking-[0.18em] [writing-mode:vertical-rl] rotate-180"
              >
                No. {String(i + 1).padStart(2, "0")}
                {project.kind ? ` · ${project.kind}` : ""}
              </p>

              {project.cover ? (
                <div className="relative mb-6 -rotate-1">
                  <span aria-hidden className="desk-tape -top-2.5 left-1/2 z-[1] h-5 w-16 -translate-x-1/2 rotate-3" />
                  <Image
                    src={project.cover}
                    alt=""
                    width={1200}
                    height={627}
                    sizes="(min-width: 1024px) 360px, (min-width: 640px) 45vw, 90vw"
                    className="aspect-[1200/627] w-full border-4 border-paper-white object-cover desk-object"
                  />
                </div>
              ) : null}

              <div className="flex items-baseline justify-between gap-3">
                <h2 className="font-aside text-[2.25rem] font-light leading-none tracking-[-0.02em] lowercase">
                  <Link href={href} {...ext} className="after:absolute after:inset-0 focus-visible:outline-none">
                    {project.name}
                    {internal ? null : <span className="sr-only"> (opens in a new tab)</span>}
                  </Link>
                </h2>
                {project.status ? (
                  <span className="shrink-0 bg-marker px-1.5 font-label text-[0.6875rem] font-bold uppercase tracking-[0.14em]">
                    {project.status}
                  </span>
                ) : null}
              </div>
              <p className="mt-4 font-typed text-[0.9375rem] leading-relaxed">{project.tagline}</p>
              <p className="mt-auto pt-6 font-typed text-xs leading-relaxed text-muted">{project.tags.join(" · ")}</p>
              <span aria-hidden className="pointer-events-none absolute -inset-1.5 hidden outline-2 outline-ink group-has-[a:focus-visible]:block" />
            </article>
          </li>
        );
      })}
    </ul>
  );
}
