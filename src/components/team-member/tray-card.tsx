import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRightIcon } from "@/components/icons";

/*
 * One bordered card with a ruled footer line (where the thing lives). `tray`
 * is the page ink mixed a few percent into the background, now used only by
 * CardTile's letter tile.
 */
const tray =
  "border-border bg-[color-mix(in_oklab,var(--foreground)_4%,var(--background))]";

export function TrayCard({
  href,
  internal = false,
  footer,
  children,
}: {
  href?: string;
  /** Internal routes use next/link; everything else opens in a new tab. */
  internal?: boolean;
  /** Short line printed on the tray under the card, e.g. where it lives. */
  footer: ReactNode;
  children: ReactNode;
}) {
  const body = (
    <div
      className="flex h-full flex-col soft-raised soft-tap rounded-app bg-background transition-transform duration-300 motion-safe:group-hover:-translate-y-1"
    >
      <div className="flex flex-1 flex-col p-6">
        {children}
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-border px-6 py-3.5 text-xs font-medium text-subtle transition-colors duration-300 group-hover:text-foreground">
        <span className="min-w-0 truncate">{footer}</span>
        {href ? (
          <ArrowUpRightIcon className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5" />
        ) : null}
      </div>
    </div>
  );

  const wrap =
    "group block h-full min-w-0 rounded-app focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink";

  if (!href) return <div className="h-full">{body}</div>;
  return internal ? (
    <Link href={href} className={wrap}>
      {body}
    </Link>
  ) : (
    <a href={href} target="_blank" rel="noreferrer noopener" className={wrap}>
      {body}
    </a>
  );
}

/** The initial-letter tile standing in for a logo. */
export function CardTile({ label, mark }: { label: string; mark?: string }) {
  // A product's own logo when it has one; decorative, as the name is beside it.
  if (mark) {
    // eslint-disable-next-line @next/next/no-img-element -- a tiny local SVG; next/image adds nothing here
    return <img src={mark} alt="" aria-hidden width={36} height={36} className="size-9 shrink-0 rounded-[0.75rem]" />;
  }
  return (
    <span
      aria-hidden
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[0.75rem] font-punch text-base font-extrabold text-foreground ring-1 ring-inset ring-border ${tray}`}
    >
      {label.trim()[0]?.toUpperCase()}
    </span>
  );
}

/** Small tag chip. */
export function CardChip({ children }: { children: ReactNode }) {
  return (
    <span className="inline-block rounded-[0.5rem] border border-border bg-background px-2.5 py-1 text-xs font-medium text-muted">
      {children}
    </span>
  );
}
