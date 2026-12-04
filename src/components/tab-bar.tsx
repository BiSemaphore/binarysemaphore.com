"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { NavLink } from "@/components/nav-link";
import { isCurrent } from "@/components/header-nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { ArrowUpRightIcon, BookIcon, CloseIcon, GridIcon, HomeIcon, MoreIcon, ThreadsIcon } from "@/components/icons";
import { site } from "@/lib/site";
import type { TabItem } from "@/lib/site/types";

const glyph: Record<TabItem["icon"], typeof HomeIcon> = {
  home: HomeIcon,
  guide: BookIcon,
  products: GridIcon,
  threads: ThreadsIcon,
};

// One paper per row in the More sheet, in nav order, so each place keeps the
// same colour every time the sheet opens.
const papers = ["bg-mist", "bg-sage", "bg-sticky", "bg-lavender", "bg-pear"];

function current(href: string, pathname: string | null) {
  return href === "/" ? pathname === "/" : isCurrent(href, pathname);
}

/**
 * The phone's app shell (below md): a pill that floats above the page with
 * the four main places, and a More sheet for the rest. The current place is a
 * black pill with its label; the others are icons a thumb can reach. Replaces
 * the header menu on phones (.agents/skills/app-feel, mobile refs 10 and 12).
 *
 * The sheet is a native <dialog> opened with showModal(): focus moves into it
 * and stays there, Escape closes it, and the page behind is inert, with no
 * focus-trap code of our own.
 */
export function TabBar({ authed = false, linkBase = "" }: { authed?: boolean; linkBase?: string }) {
  const pathname = usePathname();
  const sheet = useRef<HTMLDialogElement>(null);
  const tabHrefs = new Set(site.tabs.items.map((t) => t.href));
  const rest = site.nav.filter((item) => !tabHrefs.has(item.href));
  const moreIsCurrent = !linkBase && rest.some((item) => !item.external && isCurrent(item.href, pathname));

  const close = () => sheet.current?.close();

  // A navigation from inside the sheet lands on a new page: close it there.
  useEffect(() => {
    sheet.current?.close();
  }, [pathname]);

  const { more } = site.tabs;

  return (
    <>
      <nav aria-label="Main" className="tab-bar fixed inset-x-3 z-50 md:hidden">
        <ul className="mx-auto flex max-w-md items-center justify-between gap-1 rounded-full border border-border bg-background/90 p-1.5 shadow-soft backdrop-blur-md">
          {site.tabs.items.map((tab) => {
            const on = !linkBase && current(tab.href, pathname);
            const Icon = glyph[tab.icon];
            return (
              <li key={tab.href} className={on ? "shrink-0" : "flex-1"}>
                <NavLink
                  href={`${linkBase}${tab.href}`}
                  aria-current={on ? "page" : undefined}
                  aria-label={on ? undefined : tab.label}
                  className={
                    on
                      ? "flex h-12 items-center gap-2 rounded-full bg-foreground px-4 text-sm font-semibold text-background"
                      : "flex h-12 items-center justify-center rounded-full text-muted transition-colors hover:bg-inset hover:text-foreground"
                  }
                >
                  <Icon className="size-[22px] shrink-0" />
                  {on && <span>{tab.label}</span>}
                </NavLink>
              </li>
            );
          })}
          <li className={moreIsCurrent ? "shrink-0" : "flex-1"}>
            <button
              type="button"
              onClick={() => sheet.current?.showModal()}
              aria-haspopup="dialog"
              aria-label={moreIsCurrent ? undefined : more.label}
              className={
                moreIsCurrent
                  ? "flex h-12 items-center gap-2 rounded-full bg-foreground px-4 text-sm font-semibold text-background"
                  : "flex h-12 w-full items-center justify-center rounded-full text-muted transition-colors hover:bg-inset hover:text-foreground"
              }
            >
              <MoreIcon className="size-[22px] shrink-0" />
              {moreIsCurrent && <span>{more.label}</span>}
            </button>
          </li>
        </ul>
      </nav>

      <dialog
        ref={sheet}
        aria-labelledby="more-sheet-title"
        onClick={(e) => {
          // A tap on the backdrop lands on the dialog itself, outside the panel.
          if (e.target === e.currentTarget) close();
        }}
        className="more-sheet md:hidden"
      >
        <div className="rounded-t-app bg-background px-4 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-3">
          <div aria-hidden className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-border-strong" />
          <div className="flex items-center justify-between">
            <h2 id="more-sheet-title" className="font-display text-2xl font-semibold tracking-tight text-foreground">
              {more.title}
            </h2>
            <button
              type="button"
              onClick={close}
              aria-label={more.close}
              className="inline-flex size-11 items-center justify-center rounded-full text-muted hover:bg-inset hover:text-foreground"
            >
              <CloseIcon className="size-5" />
            </button>
          </div>

          <ul className="mt-4 flex flex-col gap-2">
            {rest.map((item, i) => {
              const on = !linkBase && !item.external && isCurrent(item.href, pathname);
              const card = `flex min-h-16 items-center justify-between rounded-app px-5 text-lg font-semibold text-ink ${papers[i % papers.length]}`;
              return (
                <li key={item.href}>
                  {item.external ? (
                    <a href={item.href} target="_blank" rel="noreferrer noopener" onClick={close} className={card}>
                      {item.label}
                      <span className="sr-only"> (opens in a new tab)</span>
                      <ArrowUpRightIcon className="size-5" />
                    </a>
                  ) : (
                    <NavLink
                      href={`${linkBase}${item.href}`}
                      onClick={close}
                      aria-current={on ? "page" : undefined}
                      className={`${card} ${on ? "ring-2 ring-ink ring-inset" : ""}`}
                    >
                      {item.label}
                    </NavLink>
                  )}
                </li>
              );
            })}
          </ul>

          <div className="mt-4 flex items-center gap-2">
            <NavLink
              href={`${linkBase}${authed ? "/account" : "/login"}`}
              onClick={close}
              className="flex h-12 flex-1 items-center justify-center rounded-full bg-foreground text-base font-semibold text-background"
            >
              {authed ? more.account : more.signIn}
            </NavLink>
            <ThemeToggle />
          </div>
        </div>
      </dialog>
    </>
  );
}
