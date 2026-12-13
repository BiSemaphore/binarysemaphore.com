import { site } from "@/lib/site";
import { ThemeToggle } from "@/components/theme-toggle";
import { BrandLogo } from "@/components/brand-logo";
import { TabBar } from "@/components/tab-bar";
import { UserIcon } from "@/components/icons";
import { NavLink } from "@/components/nav-link";
import { Tooltip } from "@/components/tooltip";
import { HeaderNav } from "@/components/header-nav";
import { getCurrentUser } from "@/utils/supabase/auth";

/**
 * The global header in three zones: the mark on the left, the places centred
 * as icons with tiny names (HeaderNav), the theme switch and the account as
 * plain icons on the right, after Shahid's navbar reference (2026-12-14). Below md the sections move to the floating tab bar at the bottom
 * (TabBar), so the phone's header is only the mark and the account. There is no contact button here on purpose; the ask on this site is to
 * see the work (docs/brand.md), and contact lives in the footer.
 */
export async function Header({ linkBase = "" }: { linkBase?: string } = {}) {
  const user = await getCurrentUser();
  return (
    <>
    <header className="sticky top-0 z-50 border-b border-border bg-background">
      {/* Three zones, after design ref 03: the mark on the left, the places
          centred, the actions on the right. Below md the places move to the
          floating tab bar, so the bar is the mark and the account. */}
      <div className="mx-auto grid h-16 w-full md:h-20 max-w-7xl grid-cols-[1fr_auto] items-center gap-6 px-4 sm:px-6 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:px-10">
        <NavLink href={`${linkBase}/`} aria-label="Binary Semaphore home" className="justify-self-start">
          {/* Between md and lg the places need the room: the mark alone. */}
          <BrandLogo play textClassName="md:max-lg:hidden" />
        </NavLink>
        <HeaderNav items={site.nav} linkBase={linkBase} />

        <div className="flex items-center justify-self-end gap-1">
          {/* Wrappers do the hiding, since each control's own inline-flex
              would outrank `hidden` in the stylesheet. The phone finds the
              theme toggle in the tab bar's More sheet. */}
          <div className="hidden md:block">
            <ThemeToggle className="size-10 border-transparent text-subtle hover:text-foreground" />
          </div>
          {/* The account as one round control, not a wide pill: it is a
              secondary action on a site whose ask is to see the work. */}
          <Tooltip label={user ? site.tabs.more.account : site.tabs.more.signIn} side="bottom">
            <NavLink
              href={`${linkBase}${user ? "/account" : "/login"}`}
              aria-label={user ? site.tabs.more.account : site.tabs.more.signIn}
              className="-mr-2 inline-flex size-11 items-center justify-center text-subtle transition-colors hover:text-foreground md:mr-0 md:size-10"
            >
              <UserIcon className="size-[20px]" />
            </NavLink>
          </Tooltip>
        </div>
      </div>
    </header>
    {/* Outside <header> on purpose: a backdrop filter on the header (it had
        one) makes it the containing block for the bar's position: fixed,
        pinning the phone tab bar to the header instead of the bottom of the
        screen. The header is solid now: the blur never showed (the page
        layer is isolated), so text only ghosted through it. */}
    <TabBar tabs={site.tabs} nav={site.nav} authed={Boolean(user)} linkBase={linkBase} />
    </>
  );
}
