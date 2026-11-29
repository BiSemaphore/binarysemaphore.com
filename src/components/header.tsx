import { site } from "@/lib/site";
import { ThemeToggle } from "@/components/theme-toggle";
import { Wordmark } from "@/components/wordmark";
import { MobileMenu } from "@/components/mobile-menu";
import { NavLink } from "@/components/nav-link";
import { HeaderNav } from "@/components/header-nav";
import { buttonClass } from "@/components/field/button";
import { getCurrentUser } from "@/utils/supabase/auth";

/**
 * The global header, laid out the way GitHub's is: the mark and the sections
 * on the left, the account on the right, one solid bar with a hairline under
 * it. There is no contact button here on purpose; the ask on this site is to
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
          <ThemeToggle />
          {/* The phone reaches the account from the menu instead. A wrapper does
              the hiding, since the button's own inline-flex would outrank
              `hidden` in the stylesheet. */}
          <div className="hidden md:block">
            <NavLink href={`${linkBase}${user ? "/account" : "/login"}`} className={buttonClass("default")}>
              {user ? "Account" : "Sign in"}
            </NavLink>
          </div>
          <MobileMenu items={site.nav} authed={Boolean(user)} linkBase={linkBase} />
        </div>
      </div>
    </header>
  );
}
