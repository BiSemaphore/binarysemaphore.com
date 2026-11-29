import Link from "next/link";

export type Crumb = { label: string; href?: string };

/**
 * Where a page sits: "threads / why the cache never invalidated". Every crumb
 * but the last is a link; the last is the page itself, marked aria-current.
 * The slashes are drawn, not read.
 */
export function Breadcrumbs({ items, className = "" }: { items: Crumb[]; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={`${item.label}-${i}`} className="flex min-w-0 items-center gap-2">
              {i > 0 ? (
                <span aria-hidden className="text-subtle">
                  /
                </span>
              ) : null}
              {last || !item.href ? (
                <span aria-current={last ? "page" : undefined} className="truncate font-semibold text-foreground">
                  {item.label}
                </span>
              ) : (
                <Link href={item.href} className="text-muted underline-offset-4 hover:text-foreground hover:underline">
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
