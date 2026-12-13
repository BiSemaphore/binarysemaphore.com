"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { NavLink } from "@/components/nav-link";
import { isCurrent } from "@/components/header-nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { ArrowUpRightIcon, CloseIcon, HomeIcon, MoreIcon } from "@/components/icons";
import { NAV_ICONS } from "@/components/nav-icons";
import type { NavLinkItem } from "@/lib/site";
import type { SiteConfig } from "@/lib/site/types";


function current(href: string, pathname: string | null) {
  return href === "/" ? pathname === "/" : isCurrent(href, pathname);
}

/** One slot in the bar: a line icon with its tiny name under it. */
function Slot({ on, icon: Icon, label }: { on: boolean; icon: typeof HomeIcon; label: string }) {
  return (
    <span className="flex h-[3.25rem] w-[3.5rem] flex-col items-center justify-center gap-1">
      <Icon className="size-[21px]" strokeWidth={on ? 2 : 1.6} />
      <span className={`text-[0.5625rem] leading-none tracking-[0.02em] ${on ? "font-semibold" : "font-medium"}`}>{label}</span>
    </span>
  );
}

const slotLink = (on: boolean) =>
  `flex items-center justify-center rounded-[0.7rem] transition-colors ${on ? "nav-key text-foreground" : "text-subtle hover:text-foreground"}`;

/**
 * The phone's app shell (below md): the same white bar as the desktop header,
 * floating above the page with the four main places and More, each a line
 * icon with a very tiny name, the current place a grey key with a darker
 * bottom edge (Shahid's navbar reference, 2026-12-14). Replaces
 * the header menu on phones.
 *
 * The sheet is a native <dialog> opened with showModal(): focus moves into it
 * and stays there, Escape closes it, and the page behind is inert, with no
 * focus-trap code of our own.
 */
export function TabBar({
  tabs,
  nav,
  authed = false,
  linkBase = "",
}: {
  // Passed in by the server Header, so the copy file never ships to the browser.
  tabs: SiteConfig["tabs"];
  nav: NavLinkItem[];
  authed?: boolean;
  linkBase?: string;
}) {
  const pathname = usePathname();
  const sheet = useRef<HTMLDialogElement>(null);
  // Where the last press began: a drag from the panel that ends on the
  // backdrop (selecting text) must not close the sheet.
  const pressedBackdrop = useRef(false);
  const [open, setOpen] = useState(false);
  const tabHrefs = new Set(tabs.items.map((t) => t.href));
  const rest = nav.filter((item) => !tabHrefs.has(item.href));
  const moreIsCurrent = !linkBase && rest.some((item) => !item.external && isCurrent(item.href, pathname));
  const { more } = tabs;

  const close = () => sheet.current?.close();

  // A navigation from inside the sheet lands on a new page: close it there.
  useEffect(() => {
    sheet.current?.close();
  }, [pathname]);

  // The sheet is phone-only. If the window grows past md while it is open (a
  // tablet rotating), close it: a modal dialog hidden by CSS would still make
  // the whole page inert.
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 48rem)");
    const onChange = () => wide.matches && sheet.current?.close();
    wide.addEventListener("change", onChange);
    return () => wide.removeEventListener("change", onChange);
  }, []);

  return (
    <>
      <nav aria-label="Main" className="tab-bar fixed inset-x-0 z-50 flex justify-center md:hidden">
        <ul className="nav-bar flex items-center gap-1.5 rounded-[1.1rem] p-1.5">
          {tabs.items.map((tab) => {
            const on = !linkBase && current(tab.href, pathname);
            const Icon = NAV_ICONS[tab.icon];
            return (
              <li key={tab.href}>
                <NavLink
                  href={`${linkBase}${tab.href}`}
                  aria-current={on ? "page" : undefined}
                  className={slotLink(on)}
                >
                  <Slot on={on} icon={Icon} label={tab.label} />
                </NavLink>
              </li>
            );
          })}
          <li>
            <button
              type="button"
              onClick={() => {
                sheet.current?.showModal();
                setOpen(true);
              }}
              aria-haspopup="dialog"
              aria-expanded={open}
              aria-controls="more-sheet"
              className={slotLink(moreIsCurrent)}
            >
              <Slot on={moreIsCurrent} icon={MoreIcon} label={more.label} />
            </button>
          </li>
        </ul>
      </nav>

      <dialog
        ref={sheet}
        id="more-sheet"
        aria-labelledby="more-sheet-title"
        onClose={() => setOpen(false)}
        onPointerDown={(e) => {
          pressedBackdrop.current = e.target === e.currentTarget;
        }}
        onClick={(e) => {
          // A tap on the backdrop lands on the dialog itself, outside the
          // panel; it closes only if the press began there too.
          if (e.target === e.currentTarget && pressedBackdrop.current) close();
        }}
        className="more-sheet md:hidden"
      >
        <div className="rounded-t-app bg-background px-5 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-2.5">
          <div aria-hidden className="mx-auto mb-2 h-1 w-9 rounded-full bg-border-strong" />
          <div className="flex items-center justify-between">
            <h2 id="more-sheet-title" className="text-sm font-semibold text-subtle">
              {more.title}
            </h2>
            <button
              type="button"
              onClick={close}
              aria-label={more.close}
              className="-mr-2 inline-flex size-11 items-center justify-center rounded-full text-subtle hover:text-foreground"
            >
              <CloseIcon className="size-[18px]" />
            </button>
          </div>

          <ul className="divide-y divide-border">
            {rest.map((item) => {
              const on = !linkBase && !item.external && isCurrent(item.href, pathname);
              const row = "flex min-h-13 items-center justify-between text-[1.0625rem] font-medium text-foreground";
              return (
                <li key={item.href}>
                  {item.external ? (
                    <a href={item.href} target="_blank" rel="noreferrer noopener" onClick={close} className={row}>
                      {item.label}
                      <span className="sr-only">{more.newTab}</span>
                      <ArrowUpRightIcon className="size-4 text-subtle" />
                    </a>
                  ) : (
                    <NavLink href={`${linkBase}${item.href}`} onClick={close} aria-current={on ? "page" : undefined} className={row}>
                      {item.label}
                      {on && <span aria-hidden className="size-1.5 rounded-full bg-foreground" />}
                    </NavLink>
                  )}
                </li>
              );
            })}
          </ul>

          <div className="mt-3 flex items-center gap-2">
            <NavLink
              href={`${linkBase}${authed ? "/account" : "/login"}`}
              onClick={close}
              className="flex h-11 flex-1 items-center justify-center rounded-full border border-border-strong text-sm font-semibold text-foreground"
            >
              {authed ? more.account : more.signIn}
            </NavLink>
            <ThemeToggle tooltip={false} />
          </div>
        </div>
      </dialog>
    </>
  );
}
