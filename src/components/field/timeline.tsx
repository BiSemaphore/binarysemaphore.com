/**
 * Things in order, joined by the red thread down the left edge: a project's
 * history, a roadmap, the steps of a method. Each item hangs a cream ring on
 * the thread, and the thread runs from the first ring to the last, no
 * further. Order matters here, so it is an ordered list.
 */
export function Timeline({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <ol className={`pl-8 ${className}`}>{children}</ol>;
}

export function TimelineItem({
  title,
  meta,
  children,
  headingLevel: H = "h3",
}: {
  title: React.ReactNode;
  meta?: React.ReactNode;
  children?: React.ReactNode;
  headingLevel?: "h2" | "h3" | "h4";
}) {
  return (
    <li className="relative pb-8 last:pb-0">
      {/* The thread to the next ring. The last item has none. */}
      <span aria-hidden className="absolute top-3 -bottom-1 -left-[25px] w-0.5 bg-thread [li:last-child>&]:hidden" />
      <span aria-hidden className="absolute top-1 -left-8 size-4 rounded-full border-2 border-cream bg-field" />
      {meta ? <p className="font-mono text-xs text-subtle">{meta}</p> : null}
      <H className="text-base font-semibold text-foreground">{title}</H>
      {children ? <div className="mt-1 text-sm leading-6 text-muted">{children}</div> : null}
    </li>
  );
}
