import Link from "next/link";
import { site } from "@/lib/site";
import { Wordmark } from "@/components/wordmark";
import { productSubdomainUrl } from "@/lib/subdomains";
import { DiscordIcon, GitHubIcon, InstagramIcon, LinkedInIcon, MailIcon } from "@/components/icons";

const linkCls = "text-sm text-muted transition-colors hover:text-foreground hover:underline underline-offset-4";

function FooterLink({ href, label, linkBase }: { href: string; label: string; linkBase: string }) {
  // A footer entry pointing at a product (/projects/<slug>) that has its own
  // subdomain links straight to the subdomain, opened in a new tab.
  const projectMatch = href.match(/^\/projects\/([^/]+)\/?$/);
  const resolved = (projectMatch && productSubdomainUrl(projectMatch[1])) || href;
  if (/^https?:\/\//.test(resolved)) {
    return (
      <a href={resolved} target="_blank" rel="noreferrer noopener" className={linkCls}>
        {label}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  }
  return (
    <Link href={`${linkBase}${resolved}`} className={linkCls}>
      {label}
    </Link>
  );
}

/**
 * The footer, quiet the way GitHub's is: the mark and one line on what we do,
 * three short columns, then a bottom bar with the copyright, the legal pages
 * and the profiles as icons. Tokens only, so it sits on whichever look the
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
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-[1.5fr_repeat(3,1fr)]">
          <div className="col-span-2 sm:col-span-3 lg:col-span-1">
            <Wordmark />
            <p className="mt-4 max-w-xs text-sm leading-6 text-muted">{site.tagline}</p>
          </div>
          {site.footerColumns.map((col) => (
            <nav key={col.title} aria-labelledby={`footer-${col.title}`}>
              <h2 id={`footer-${col.title}`} className="font-mono text-xs uppercase tracking-[0.16em] text-subtle">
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

        <div className="mt-12 flex flex-col-reverse gap-4 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-subtle">
            <span>
              © {year} {site.wordmark}
            </span>
            {site.footerLegal.map((l) => (
              <Link key={l.href} href={`${linkBase}${l.href}`} className="hover:text-foreground hover:underline underline-offset-4">
                {l.label}
              </Link>
            ))}
          </p>
          <ul className="-ml-3 flex items-center sm:ml-0">
            {socials.map(({ href, label, Icon, external }) => (
              <li key={label}>
                <a
                  href={href}
                  aria-label={external ? `${label} (opens in a new tab)` : label}
                  {...(external ? { target: "_blank", rel: "noreferrer noopener" } : {})}
                  className="inline-flex size-11 items-center justify-center text-muted transition-colors hover:text-foreground"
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
