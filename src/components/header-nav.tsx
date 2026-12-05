"use client";

import { usePathname } from "next/navigation";
import { NavLink } from "@/components/nav-link";
import type { NavLinkItem } from "@/lib/site";

/** True when `pathname` is this section or a page inside it. */
export function isCurrent(href: string, pathname: string | null) {
  if (!pathname || /^https?:\/\//.test(href)) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** A link's text: the short label where the bar is tight, the full one at xl. */
export function NavLabel({ item }: { item: NavLinkItem }) {
  if (!item.short) return item.label;
  return (
    <>
      <span className="hidden xl:inline">{item.label}</span>
      <span className="xl:hidden">{item.short}</span>
    </>
  );
}

/**
 * The header's links, left beside the wordmark. The section you are in is
 * darker ink with a dot under it, the same mark as the phone tab bar's current
 * place, and is announced with aria-current. No fills, no underlines.
 * The only client code in the header: it needs the pathname to know where you
 * are.
 */
export function HeaderNav({ items, linkBase = "" }: { items: NavLinkItem[]; linkBase?: string }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="hidden md:block">
      <ul className="flex items-center gap-0.5">
        {items.map((item) => {
          const current = !linkBase && isCurrent(item.href, pathname);
          const cls = `relative flex h-9 shrink-0 items-center whitespace-nowrap px-3 text-sm font-medium transition-colors after:absolute after:bottom-0 after:left-1/2 after:size-1 after:-translate-x-1/2 after:rounded-full after:bg-foreground after:transition-opacity ${
            current ? "text-foreground after:opacity-100" : "text-subtle after:opacity-0 hover:text-foreground"
          }`;
          return (
            <li key={item.href}>
              {item.external ? (
                <a href={item.href} target="_blank" rel="noreferrer noopener" className={cls}>
                  <NavLabel item={item} />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : (
                <NavLink
                  href={`${linkBase}${item.href}`}
                  className={cls}
                  aria-current={current ? "page" : undefined}
                >
                  <NavLabel item={item} />
                </NavLink>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

