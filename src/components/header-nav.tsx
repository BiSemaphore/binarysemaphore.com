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
 * The header's links, centred in the bar. The section you are in turns brand
 * blue with a blue dot under it (Shahid, 2026-12-12: the current item should
 * change colour, not only gain a dot), and is announced with aria-current.
 * No fills, no underlines. Inter, the headline face, so the bar matches the
 * page.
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
          const cls = `relative flex h-10 shrink-0 items-center whitespace-nowrap px-2 text-sm font-medium tracking-[-0.01em] desk:font-punch lg:px-3 lg:text-[0.9375rem] transition-colors after:absolute after:bottom-0.5 after:left-1/2 after:size-1 after:-translate-x-1/2 after:rounded-full after:bg-brand after:transition-opacity ${
            current ? "text-brand after:opacity-100" : "text-muted after:opacity-0 hover:text-foreground"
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

