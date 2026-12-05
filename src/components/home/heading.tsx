/**
 * A home section's heading, in the hero's two voices: a small setup line with
 * the coral dot, then a bold sans statement followed by a light serif italic
 * aside. `invert` is for headings on the ink panel.
 */
export function HomeHeading({
  id,
  label,
  statement,
  aside,
  invert = false,
  className = "",
}: {
  id: string;
  label: string;
  statement: string;
  aside: string;
  invert?: boolean;
  className?: string;
}) {
  return (
    <div className={className}>
      <p className={`flex items-center gap-2.5 text-sm font-medium ${invert ? "text-paper-white/70" : "text-subtle"}`}>
        <span aria-hidden className="size-2 rounded-full bg-coral-mark" />
        {label}
      </p>
      <h2
        id={id}
        className={`mt-4 text-balance text-[clamp(2rem,4.2vw,3.5rem)] leading-[1.04] ${invert ? "text-paper-white" : "text-foreground"}`}
      >
        <span className="font-punch font-extrabold tracking-[-0.04em]">{statement}</span>{" "}
        <span className="font-aside font-light italic tracking-[-0.02em]">{aside}</span>
      </h2>
    </div>
  );
}
