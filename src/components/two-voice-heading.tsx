/**
 * A section heading for the home page and the guide, in the hero's two voices: a small setup line with
 * the coral dot, then a bold sans statement followed by a light serif italic
 * aside.
 */
export function TwoVoiceHeading({
  id,
  label,
  statement,
  aside,
  className = "",
}: {
  id: string;
  label: string;
  statement: string;
  aside: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <p className="flex items-center gap-2.5 font-mono text-sm text-subtle">
        <span aria-hidden className="size-2 rounded-full bg-coral-mark" />
        {label}
      </p>
      <h2
        id={id}
        className="mt-4 text-balance text-[clamp(2rem,4.2vw,3.5rem)] leading-[1.04] text-foreground"
      >
        <span className="soft-emboss font-punch font-extrabold tracking-[-0.04em]">{statement}</span>{" "}
        <span className="font-punch font-light tracking-[-0.035em]">{aside}</span>
      </h2>
    </div>
  );
}
