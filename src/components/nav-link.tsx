import Link from "next/link";
import type { MouseEventHandler, ReactNode } from "react";

/**
 * Renders a `<Link>` for in-app (relative) hrefs and a plain `<a>` for absolute
 * URLs. Lets shared chrome (Header, MobileMenu) point links at the apex when a
 * `linkBase` is applied on a product subdomain. Mirrors `FooterLink`.
 */
export function NavLink({
  href,
  className,
  children,
  onClick,
  "aria-label": ariaLabel,
  "aria-current": ariaCurrent,
}: {
  href: string;
  className?: string;
  children: ReactNode;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
  "aria-label"?: string;
  "aria-current"?: "page";
}) {
  const external = /^https?:\/\//.test(href);
  return external ? (
    <a href={href} className={className} onClick={onClick} aria-label={ariaLabel} aria-current={ariaCurrent}>
      {children}
    </a>
  ) : (
    <Link
      href={href}
      className={className}
      onClick={onClick}
      aria-label={ariaLabel}
      aria-current={ariaCurrent}
    >
      {children}
    </Link>
  );
}
