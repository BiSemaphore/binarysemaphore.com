"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { MenuIcon, CloseIcon } from "@/components/icons";
import { NavLink } from "@/components/nav-link";
import { isCurrent, NavLabel } from "@/components/header-nav";
import { buttonClass } from "@/components/field/button";
import type { NavLinkItem } from "@/lib/site";

/**
 * The phone's header menu: a button that opens the same sections as a list
 * of rows under the header, the current one marked with the thread. Closes on
 * Escape and on navigation, and locks body scroll while open.
 */
export function MobileMenu({
  items,
  authed = false,
  linkBase = "",
}: {
  items: NavLinkItem[];
  authed?: boolean;
  linkBase?: string;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  const close = () => setOpen(false);
  const row = "flex min-h-14 items-center border-b border-border px-1 text-lg font-semibold";

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-controls="mobile-menu"
        className="inline-flex size-11 items-center justify-center border border-border-strong text-foreground transition-colors hover:bg-inset"
      >
        {open ? <CloseIcon className="size-[18px]" /> : <MenuIcon className="size-[18px]" />}
      </button>

      {open && (
        <div id="mobile-menu" className="fixed inset-x-0 top-16 z-40 h-[calc(100dvh-4rem)] overflow-y-auto bg-background">
          <nav aria-label="Main" className="px-4 sm:px-6">
            <ul className="flex flex-col py-2">
              {items.map((item) => {
                const current = !linkBase && isCurrent(item.href, pathname);
                return (
                  <li key={item.href}>
                    {item.external ? (
                      <a href={item.href} target="_blank" rel="noreferrer noopener" onClick={close} className={`${row} text-foreground`}>
                        {item.label}
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    ) : (
                      <NavLink
                        href={`${linkBase}${item.href}`}
                        onClick={close}
                        aria-current={current ? "page" : undefined}
                        className={`${row} ${current ? "border-l-2 border-l-thread pl-3 text-foreground" : "text-foreground"}`}
                      >
                        <NavLabel item={{ ...item, short: undefined }} />
                      </NavLink>
                    )}
                  </li>
                );
              })}
            </ul>
            <NavLink
              href={`${linkBase}${authed ? "/account" : "/login"}`}
              onClick={close}
              className={buttonClass("default", "mt-4 w-full")}
            >
              {authed ? "Account" : "Sign in"}
            </NavLink>
          </nav>
        </div>
      )}
    </div>
  );
}
