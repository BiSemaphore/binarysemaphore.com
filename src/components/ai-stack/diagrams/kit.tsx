/**
 * The drawing kit for the AI stack's diagrams: whiteboard sketches in ink on
 * white paper, one accent (coral for the line that matters, yellow marker for
 * what is selected), short labels in the typed voice. The pen filter from
 * <FieldDefs> gives the strokes a drawn edge.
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
    <figure className="not-prose desk-object my-10 bg-paper-white px-4 py-5 text-ink sm:px-6">
      <p className="font-label text-xs font-bold uppercase tracking-[0.16em]">{title}</p>
      {controls ? <div className="mt-3 flex flex-wrap gap-2">{controls}</div> : null}
      <div className="mt-4">{children}</div>
      {caption ? <figcaption className="mt-4 border-t border-dashed border-ink/30 pt-3 font-typed text-xs leading-relaxed text-ink/80">{caption}</figcaption> : null}
    </figure>
  );
}

/** A choice inside a diagram: a labelled button, pressed when it is shown. */
export function Choice({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`inline-flex min-h-11 items-center border-2 border-ink px-3 font-typed text-xs transition-colors ${on ? "bg-ink text-paper-white" : "bg-paper-white text-ink hover:bg-sticky"}`}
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
