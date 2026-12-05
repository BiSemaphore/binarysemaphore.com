import Link from "next/link";
import { site } from "@/lib/site";
import { Wordmark } from "@/components/wordmark";
import { productSubdomainUrl } from "@/lib/subdomains";
import { ArrowUpRightIcon, ChevronDownIcon, DiscordIcon, GitHubIcon, InstagramIcon, LinkedInIcon, MailIcon } from "@/components/icons";

const linkCls = "text-[0.9375rem] text-muted transition-colors hover:text-foreground hover:underline underline-offset-4";
// A row in the phone footer's list: the whole row is the tap target.
const rowCls = "flex min-h-12 items-center justify-between gap-4 py-3 text-[1rem] text-foreground";

function FooterLink({ href, label, linkBase, row = false }: { href: string; label: string; linkBase: string; row?: boolean }) {
  // A footer entry pointing at a product (/projects/<slug>) that has its own
  // subdomain links straight to the subdomain, opened in a new tab.
  const projectMatch = href.match(/^\/projects\/([^/]+)\/?$/);
  const resolved = (projectMatch && productSubdomainUrl(projectMatch[1])) || href;
  if (/^https?:\/\//.test(resolved)) {
    return (
      <a href={resolved} target="_blank" rel="noreferrer noopener" className={row ? rowCls : linkCls}>
        {label}
        {row ? <ArrowUpRightIcon aria-hidden className="size-4 shrink-0 text-subtle" /> : null}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  }
  return (
    <Link href={`${linkBase}${resolved}`} className={row ? rowCls : linkCls}>
      {label}
    </Link>
  );
}

/**
 * The footer, quiet the way GitHub's is: the mark and one line on what we do,
 * three short columns, then a bottom bar with the copyright, the legal pages
 * and the profiles as icons. On a phone the columns become one rounded list
 * whose groups open in place, the way an app's settings do, so the footer is
 * a short screen instead of a long sitemap (.agents/skills/app-feel). Tokens only, so it sits on whichever look the
 * page wears, and it is opaque, so nothing in it lands on the leaf light.
 */
export function Footer({ linkBase = "" }: { linkBase?: string } = {}) {
  const year = new Date().getFullYear();
  const socials = [
    { href: `mailto:${site.email}`, label: "Email", Icon: MailIcon, external: false },
    { href: site.org, label: "GitHub", Icon: GitHubIcon, external: true },
    site.discord ? { href: "/discord", label: "Discord", Icon: DiscordIcon, external: true } : null,
    site.linkedin ? { href: site.linkedin, label: "LinkedIn", Icon: LinkedInIcon, external: true } : null,
    site.instagram ? { href: site.instagram, label: "Instagram", Icon: InstagramIcon, external: true } : null,
  ].filter((s) => s !== null);

  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-10">
        <div className="grid gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-[1.5fr_repeat(3,1fr)]">
          <div className="sm:col-span-3 lg:col-span-1">
            <Wordmark />
            <p className="mt-4 max-w-xs text-[0.9375rem] leading-6 text-muted">{site.tagline}</p>
          </div>

          {/* Phone: one rounded list, each group a row that opens in place. */}
          <div className="divide-y divide-border rounded-[1.25rem] bg-inset px-5 sm:hidden">
            {site.footerColumns.map((col) => (
              <details key={col.title} className="group">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 text-[1rem] font-semibold text-foreground [&::-webkit-details-marker]:hidden">
                  {col.title}
                  <ChevronDownIcon aria-hidden className="size-4 shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none" />
                </summary>
                <nav aria-label={col.title} className="pb-2">
                  <ul className="divide-y divide-border/70 border-t border-border/70">
                    {col.links.map((link) => (
                      <li key={link.href + link.label}>
                        <FooterLink href={link.href} label={link.label} linkBase={linkBase} row />
                      </li>
                    ))}
                  </ul>
                </nav>
              </details>
            ))}
          </div>

          {site.footerColumns.map((col) => (
            <nav key={col.title} aria-labelledby={`footer-${col.title}`} className="hidden sm:block">
              <h2 id={`footer-${col.title}`} className="text-sm font-semibold text-foreground">
                {col.title}
              </h2>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.href + link.label}>
                    <FooterLink href={link.href} label={link.label} linkBase={linkBase} />
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-8 flex flex-col-reverse gap-5 sm:mt-12 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:border-t sm:border-border sm:pt-6">
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-subtle sm:text-xs">
            <span>
              © {year} {site.wordmark}
            </span>
            {site.footerLegal.map((l) => (
              <Link key={l.href} href={`${linkBase}${l.href}`} className="hover:text-foreground hover:underline underline-offset-4">
                {l.label}
              </Link>
            ))}
          </p>
          {/* Round icon buttons on a phone, bare icons beside the legal line
              on wider screens. */}
          <ul className="flex items-center gap-2 sm:gap-0">
            {socials.map(({ href, label, Icon, external }) => (
              <li key={label}>
                <a
                  href={href}
                  aria-label={external ? `${label} (opens in a new tab)` : label}
                  {...(external ? { target: "_blank", rel: "noreferrer noopener" } : {})}
                  className="inline-flex size-12 items-center justify-center rounded-full bg-inset text-foreground transition-colors hover:text-foreground sm:size-11 sm:bg-transparent sm:text-muted"
                >
                  <Icon className="size-[18px]" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* The oversized wordmark, edge to edge: the footer's signature. It
          rises into place as the footer scrolls in (footer-mark in
          globals.css), and sits still for reduced motion. */}
      <div aria-hidden className="overflow-hidden px-2 pt-2 pb-3 sm:pb-5">
        <div className="footer-mark whitespace-nowrap text-center font-display text-[12.5vw] font-semibold leading-[0.9] tracking-[-0.04em] text-foreground/[0.09]">
          {site.wordmark}
        </div>
      </div>
    </footer>
  );
}
