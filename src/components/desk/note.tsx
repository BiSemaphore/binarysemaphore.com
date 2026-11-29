import { TONE_BG, type Tone } from "@/components/desk/tones";

/**
 * A sticky note (ref 110): a pastel square with a curled corner and a real
 * shadow, a title in condensed caps over a rule, and typed text under it.
 * Tilted a little on a wide screen, straight on a phone (principle 5).
 */
export function Note({
  title,
  children,
  tone = "sticky",
  tilt = "0deg",
  headingLevel: H = "h3",
}: {
  title: string;
  children: React.ReactNode;
  tone?: Tone;
  tilt?: string;
  headingLevel?: "h3" | "h4";
}) {
  return (
    <div style={{ "--tilt": tilt } as React.CSSProperties} className="desk-drop h-full transition-[rotate] duration-300 sm:rotate-[var(--tilt)] sm:hover:rotate-0">
      <div className="h-full transition-transform duration-300 hover:-translate-y-1 motion-reduce:transition-none" style={{ filter: "drop-shadow(0 14px 12px rgb(40 30 10 / 0.28))" }}>
        <div className={`desk-curl h-full px-6 pt-6 pb-10 text-ink ${TONE_BG[tone]}`}>
          <H className="border-b-[1.5px] border-ink pb-2 font-label text-lg font-bold uppercase leading-snug tracking-[0.04em]">{title}</H>
          <div className="mt-3 font-typed text-[0.9375rem] leading-relaxed">{children}</div>
        </div>
      </div>
    </div>
  );
}
