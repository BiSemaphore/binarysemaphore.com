/**
 * The heading block for plain pages (privacy, terms, services) in the new
 * look, matching about, contact and the engineers: a small setup line with
 * the coral dot, the title in the punch voice with an optional light italic
 * aside, and a lead.
 */
export function PageIntro({
  label,
  title,
  aside,
  lead,
}: {
  label: string;
  title: string;
  aside?: string;
  lead?: string;
}) {
  return (
    <section className="px-4 pt-10 pb-6 sm:px-8 sm:pt-20">
      <div className="mx-auto max-w-6xl">
        <p className="flex items-center gap-2.5 font-mono text-sm text-subtle">
          <span aria-hidden className="size-2 rounded-full bg-coral-mark" />
          {label}
        </p>
        <h1 className="mt-5 max-w-4xl text-balance text-[clamp(2.5rem,5.6vw,4.5rem)] leading-[1.02] text-foreground">
          <span className="soft-emboss font-punch font-extrabold tracking-[-0.05em]">{title}</span>
          {aside ? (
            <>
              {" "}
              <span className="block font-punch font-light tracking-[-0.035em]">{aside}</span>
            </>
          ) : null}
        </h1>
        {lead ? <p className="mt-7 max-w-[56ch] text-[1.0625rem] leading-relaxed text-muted">{lead}</p> : null}
      </div>
    </section>
  );
}
