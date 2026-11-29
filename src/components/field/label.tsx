/**
 * Labels and counters. A label names a kind (a tag, a stack, a status); a
 * counter says how many. Square like everything else in the field, small
 * mono type, and never in the thread red: red text is `warn`.
 */
export type LabelTone = "default" | "accent" | "success" | "danger";

const TONE: Record<LabelTone, string> = {
  default: "border-border-strong text-muted",
  accent: "border-marker/60 text-marker",
  success: "border-mint/60 text-mint",
  danger: "border-warn/60 text-warn",
};

export function Label({
  tone = "default",
  className = "",
  children,
}: {
  tone?: LabelTone;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center border px-2 py-0.5 font-mono text-xs leading-5 whitespace-nowrap ${TONE[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

/**
 * A count beside a heading or a tab. `label` is what a screen reader hears
 * ("12 threads"), since a bare number out of context says nothing.
 */
export function Counter({ count, label, className = "" }: { count: number; label?: string; className?: string }) {
  return (
    <span
      className={`inline-flex min-w-5 items-center justify-center bg-foreground/15 px-1.5 font-mono text-xs leading-5 text-foreground ${className}`}
    >
      <span aria-hidden={label ? true : undefined}>{count}</span>
      {label ? <span className="sr-only">{`${count} ${label}`}</span> : null}
    </span>
  );
}
