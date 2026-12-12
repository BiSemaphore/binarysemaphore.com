import type { ReactNode } from "react";
import { Reveal } from "@/components/reveal";

/** One numbered section of a team member profile. */
export function ProfileSection({
  id,
  index,
  label,
  title,
  children,
}: {
  id: string;
  /** 1-based position, shown as "01", matching the section rail. */
  index: number;
  label: string;
  /** Optional display heading under the mono label. */
  title?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-24">
      <Reveal>
        {/* The mono label is the section heading when there is no display
            title, so the outline reads h1, h2, h3 and not h1, p, h3. */}
        {title ? (
          <>
            <p className="flex items-baseline gap-3 font-label text-[0.8125rem] font-bold uppercase tracking-[0.14em] text-foreground desk:text-ink">
              <span className="font-typed font-normal text-muted">{String(index).padStart(2, "0")}</span>
              {label}
            </p>
            <h2
              id={`${id}-heading`}
              className="mt-3 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl desk:font-aside desk:text-[clamp(2rem,4vw,3rem)] desk:font-light desk:leading-[1.05] desk:tracking-[-0.03em]"
            >
              {title}
            </h2>
          </>
        ) : (
          <h2
            id={`${id}-heading`}
            className="flex items-baseline gap-3 font-punch text-[clamp(1.5rem,3vw,2rem)] font-extrabold leading-tight tracking-[-0.035em] text-foreground"
          >
            <span className="font-mono text-sm font-normal tracking-normal text-subtle">{String(index).padStart(2, "0")}</span>
            {label}
          </h2>
        )}
        <div className="mt-6">{children}</div>
      </Reveal>
    </section>
  );
}
