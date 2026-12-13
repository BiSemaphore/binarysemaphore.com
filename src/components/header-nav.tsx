"use client";

import { usePathname } from "next/navigation";
import { NavLink } from "@/components/nav-link";
import type { NavLinkItem } from "@/lib/site";
import { NAV_ICONS } from "@/components/nav-icons";

/** True when `pathname` is this section or a page inside it. */
export function isCurrent(href: string, pathname: string | null) {
  if (!pathname || /^https?:\/\//.test(href)) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * The header's places as plain line icons with very tiny names, straight in
 * the bar with nothing around them (Shahid, 2026-12-14: the icons of his
 * navbar reference; no pill, no bar, no effect on any item). The current
 * place is a heavier icon with its name in full ink; announced with
 * aria-current.
 * The only client code in the header: it needs the pathname to know where you
 * are.
 */
export function HeaderNav({ items, linkBase = "" }: { items: NavLinkItem[]; linkBase?: string }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="hidden md:block">
      <ul className="flex items-center gap-2 lg:gap-5 xl:gap-7">
        {items.map((item) => {
          const current = !linkBase && isCurrent(item.href, pathname);
          const Icon = item.icon ? NAV_ICONS[item.icon] : null;
          const cls = `flex h-14 min-w-[3.25rem] flex-col items-center justify-center gap-1 transition-colors ${
            current ? "text-foreground" : "text-subtle hover:text-foreground"
          }`;
          const inner = (
            <>
              {Icon ? <Icon className="size-[21px]" strokeWidth={current ? 2 : 1.6} /> : null}
              <span className={`text-[0.5625rem] leading-none tracking-[0.02em] ${current ? "font-semibold" : "font-medium"}`}>
                {item.short ?? item.label}
              </span>
            </>
          );
          return (
            <li key={item.href}>
              {item.external ? (
                <a href={item.href} target="_blank" rel="noreferrer noopener" className={cls}>
                  {inner}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : (
                <NavLink href={`${linkBase}${item.href}`} className={cls} aria-current={current ? "page" : undefined}>
                  {inner}
                </NavLink>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
