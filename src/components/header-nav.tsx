"use client";

import { usePathname } from "next/navigation";
import { NavLink } from "@/components/nav-link";
import type { NavLinkItem } from "@/lib/site";

/** True when `pathname` is this section or a page inside it. */
export function isCurrent(href: string, pathname: string | null) {
  if (!pathname || /^https?:\/\//.test(href)) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * A link's text. A featured item carries a hand-drawn coral underline that is
 * always there (not only when it is the current page) and a small tag, so the
 * newest thing on the site is the first thing the eye finds in the bar.
 */
export function NavLabel({ item }: { item: NavLinkItem }) {
  const text = item.short ? (
    <>
      <span className="hidden xl:inline">{item.label}</span>
      <span className="xl:hidden">{item.short}</span>
    </>
  ) : (
    item.label
  );
  if (!item.featured) return text;
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="relative text-foreground">
        {text}
        <svg aria-hidden viewBox="0 0 100 10" preserveAspectRatio="none" className="pointer-events-none absolute -bottom-1.5 left-[-4%] h-2 w-[108%]">
          <path d="M2 6 C 20 2, 40 9, 60 5 S 90 3, 98 6" fill="none" stroke="var(--coral-mark)" strokeWidth="2.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
      </span>
      {item.badge ? <span className="rounded-full bg-marker px-1.5 py-px font-hand text-[0.8125rem] leading-tight text-ink">{item.badge}</span> : null}
    </span>
  );
}

/**
 * The header's links, left beside the wordmark as on GitHub. The section you
 * are in is underlined with the red thread and announced with aria-current.
 * The only client code in the header: it needs the pathname to know where you
 * are.
 */
export function HeaderNav({ items, linkBase = "" }: { items: NavLinkItem[]; linkBase?: string }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="hidden md:block">
      <ul className="flex items-center">
        {items.map((item) => {
          const current = !linkBase && isCurrent(item.href, pathname);
          const cls = `relative flex h-16 items-center px-3 text-sm font-semibold transition-colors after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 ${
            current ? "text-foreground after:bg-thread" : "text-muted hover:text-foreground"
          }`;
          return (
            <li key={item.href}>
              {item.external ? (
                <a href={item.href} target="_blank" rel="noreferrer noopener" className={cls}>
                  {item.label}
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

