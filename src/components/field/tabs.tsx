import Link from "next/link";
import { Counter } from "@/components/field/label";

export type Tab = { href: string; label: string; count?: number };

/**
 * Section tabs, the row of links under a page title. The current tab is
 * underlined with the red thread (a line, never text) and marked
 * aria-current, so it is announced as well as drawn. The row scrolls sideways
 * on a phone instead of wrapping into a second line of tabs.
 */
export function Tabs({ tabs, current, label }: { tabs: Tab[]; current: string; label: string }) {
  return (
    <nav aria-label={label} className="-mb-px overflow-x-auto">
      <ul className="flex min-w-max gap-1">
        {tabs.map((tab) => {
          const active = tab.href === current;
          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={`relative flex min-h-11 items-center gap-2 px-3 text-sm transition-colors after:absolute after:inset-x-1 after:bottom-0 after:h-0.5 ${
                  active
                    ? "font-semibold text-foreground after:bg-thread"
                    : "text-muted hover:text-foreground hover:after:bg-border-strong"
                }`}
              >
                {tab.label}
                {tab.count !== undefined ? <Counter count={tab.count} /> : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
