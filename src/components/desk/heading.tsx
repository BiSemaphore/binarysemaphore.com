/**
 * A section heading in the quiet register (principle 3): a small label that
 * names the section, then a light serif line whose second half turns italic.
 * The heavy statement face is kept for the one punch line on a page. One
 * aside per screen may carry the highlighter (principle 4).
 */
export function DeskHeading({
  label,
  statement,
  aside,
  highlight = false,
  id,
  level: H = "h2",
  className = "",
}: {
  label?: string;
  statement: string;
  aside?: string;
  highlight?: boolean;
  id?: string;
  level?: "h1" | "h2";
  className?: string;
}) {
  return (
    <div className={className}>
      {label ? (
        <p className="font-label text-[0.8125rem] font-bold uppercase tracking-[0.14em] text-foreground">{label}</p>
      ) : null}
      <H
        id={id}
        className="mt-2 font-aside text-[clamp(2.25rem,5.4vw,4rem)] font-light leading-[1.04] tracking-[-0.03em] text-balance text-foreground"
      >
        {statement}
        {aside ? (
          <>
            {" "}
            <em className="italic">
              <span className={highlight ? "desk-hl text-ink" : ""}>{aside}</span>
            </em>
          </>
        ) : null}
      </H>
    </div>
  );
}
