/**
 * A sheet's heading: Bricolage capitals with a pen underline, and the lead
 * written underneath in Caveat. Centred, like the reel covers.
 */
export function SheetHeading({ title, lead, id }: { title: string; lead?: string; id?: string }) {
  return (
    <div className="pb-8 text-center sm:pb-10">
      <h2
        id={id}
        className="inline-block font-sheet text-[clamp(2rem,4.6vw,3.75rem)] font-extrabold uppercase leading-none tracking-[-0.01em]"
      >
        {title}
      </h2>
      <svg aria-hidden viewBox="0 0 320 14" className="field-pen mx-auto mt-2 block h-3.5 w-[min(20rem,70%)]">
        <path d="M 6 8 Q 160 2 314 7" fill="none" stroke="var(--cream)" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      {lead ? (
        <p className="mx-auto mt-3 max-w-[46ch] text-balance font-hand text-2xl leading-snug text-muted">
          {lead}
        </p>
      ) : null}
    </div>
  );
}

/**
 * A small-caps hand note with a drawn arrow curling up at the thing above it.
 * It sits in the flow, under what it annotates, so it can never point at the
 * wrong thing when the layout reflows.
 */
export function HandNote({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={`flex items-end gap-1.5 font-note text-[1.0625rem] tracking-[0.1em] text-marker ${className}`}>
      <svg aria-hidden viewBox="0 0 36 30" className="field-pen h-7 w-8 shrink-0">
        <g fill="none" stroke="var(--marker)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M 32 24 Q 10 24 8 4" />
          <path d="M 3 10 L 8 3 L 13 9" />
        </g>
      </svg>
      <span className="-rotate-2">{children}</span>
    </p>
  );
}
