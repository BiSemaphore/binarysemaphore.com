/**
 * The drawing kit for the AI stack's diagrams, in the home page's language
 * (.agents/skills/app-feel): ink on a soft rounded panel, one accent (coral
 * for the line that matters, yellow marker for what is selected), short sans
 * labels and mono for values.
 *
 * A diagram explains the mechanism the text describes, with real values: it
 * is never decoration. Every one is a <figure> with a caption, and every
 * control is a real button.
 */

export const INK = "var(--ink)";
export const CORAL = "var(--coral-mark)";
export const MARKER = "var(--marker)";

export function Figure({ title, caption, children, controls }: { title: string; caption?: string; children: React.ReactNode; controls?: React.ReactNode }) {
  return (
    <figure className="not-prose my-10 rounded-app border border-border bg-paper-white px-4 py-5 text-ink sm:px-6 sm:py-6">
      <p className="text-sm font-semibold">{title.charAt(0).toUpperCase() + title.slice(1)}</p>
      {controls ? <div className="mt-3 flex flex-wrap gap-2">{controls}</div> : null}
      <div className="mt-4">{children}</div>
      {caption ? <figcaption className="mt-4 border-t border-border pt-3 text-sm leading-relaxed text-muted">{caption}</figcaption> : null}
    </figure>
  );
}

/** A choice inside a diagram: a labelled button, pressed when it is shown
 *  (an ink ring, never a filled block). */
export function Choice({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`inline-flex min-h-11 items-center rounded-[0.875rem] px-3.5 text-sm transition-colors ${on ? "bg-paper-white font-semibold text-ink ring-2 ring-ink" : "bg-inset text-ink hover:bg-border"}`}
    >
      {children}
    </button>
  );
}

/** An arrowhead marker; reference it with markerEnd="url(#id)". */
export function ArrowHead({ id, color = INK }: { id: string; color?: string }) {
  return (
    <marker id={id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1 L 9 5 L 0 9" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </marker>
  );
}
