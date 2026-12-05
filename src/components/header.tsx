import { site } from "@/lib/site";
import { ThemeToggle } from "@/components/theme-toggle";
import { Wordmark } from "@/components/wordmark";
import { TabBar } from "@/components/tab-bar";
import { UserIcon } from "@/components/icons";
import { NavLink } from "@/components/nav-link";
import { HeaderNav } from "@/components/header-nav";
import { getCurrentUser } from "@/utils/supabase/auth";

/**
 * The global header, laid out the way GitHub's is: the mark and the sections
 * on the left, the account on the right, one solid bar with a hairline under
 * it. Below md the sections move to the floating tab bar at the bottom
 * (TabBar), so the phone's header is only the mark and the account. There is no contact button here on purpose; the ask on this site is to
 * see the work (docs/brand.md), and contact lives in the footer.
 */
export async function Header({ linkBase = "" }: { linkBase?: string } = {}) {
  const user = await getCurrentUser();
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-10">
        <div className="flex min-w-0 items-center gap-4 lg:gap-6">
          <NavLink href={`${linkBase}/`} aria-label="Binary Semaphore home">
            <Wordmark />
          </NavLink>
          <HeaderNav items={site.nav} linkBase={linkBase} />
        </div>

        <div className="flex items-center gap-2">
          {/* Wrappers do the hiding, since each control's own inline-flex
              would outrank `hidden` in the stylesheet. The phone finds the
              theme toggle in the tab bar's More sheet. */}
          <div className="hidden md:block">
            <ThemeToggle />
          </div>
          <div className="hidden md:block">
            <NavLink
              href={`${linkBase}${user ? "/account" : "/login"}`}
              className="inline-flex h-10 items-center whitespace-nowrap rounded-full border border-border-strong px-5 text-sm font-semibold text-foreground transition-colors hover:bg-inset"
            >
              {user ? site.tabs.more.account : site.tabs.more.signIn}
            </NavLink>
          </div>
          <NavLink
            href={`${linkBase}${user ? "/account" : "/login"}`}
            aria-label={user ? site.tabs.more.account : site.tabs.more.signIn}
            className="-mr-2 inline-flex size-11 items-center justify-center rounded-full text-foreground transition-colors hover:bg-inset md:hidden"
          >
            <UserIcon className="size-[22px]" />
          </NavLink>
        </div>
      </div>
      <TabBar tabs={site.tabs} nav={site.nav} authed={Boolean(user)} linkBase={linkBase} />
    </header>
  );
}
