import { ArrowUpRightIcon } from "@/components/icons";
import { site } from "@/lib/site";

// One soft colour per place, the same pair as on the sign-in page.
// Providers by their own spelling, not CSS capitalisation ("Github").
const PROVIDER: Record<string, string> = { github: "GitHub", google: "Google" };
const GO_TONE = ["bg-lavender", "bg-sage"];

/**
 * The signed-in account: who you are, a way out, and where an account takes
 * you. Separate from the page so the page only decides whether you are signed
 * in, and this can be drawn and tested without a session.
 */
export function AccountView({ name, email, provider }: { name: string | null; email: string | null; provider?: string | null }) {
  const t = site.accountPage;
  const first = name?.split(" ")[0];
  return (
    <section className="px-4 pt-10 pb-16 sm:px-8 sm:pt-20">
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
        <div className="lg:col-span-7">
          <p className="flex items-center gap-2.5 font-mono text-sm text-subtle">
            <span aria-hidden className="size-2 rounded-full bg-coral-mark" />
            {t.label}
          </p>
          <h1 className="mt-5 text-balance text-[clamp(2.75rem,6.4vw,5.25rem)] leading-[1] text-foreground">
            <span className="soft-emboss font-punch font-extrabold tracking-[-0.05em]">{first ? `${t.hello} ${first},` : t.hello}</span>{" "}
            <span className="block font-punch font-light tracking-[-0.035em]">{t.aside}</span>
          </h1>
          <p className="mt-7 max-w-[52ch] text-[1.0625rem] leading-relaxed text-muted">{t.lead}</p>
        </div>

        <div className="soft-raised rounded-app bg-mist p-6 text-ink sm:p-8 lg:col-span-5 lg:mt-12">
          {name ? <p className="font-punch text-[1.375rem] font-extrabold leading-tight tracking-[-0.03em]">{name}</p> : null}
          {email ? <p className="mt-1 break-all text-[0.9375rem]">{email}</p> : null}
          {provider ? (
            <p className="mt-3 text-sm text-ink/80">
              {t.signedInWith} {PROVIDER[provider] ?? provider}
            </p>
          ) : null}
          <form action="/auth/signout" method="post" className="mt-6">
            <button
              type="submit"
              className="inline-flex min-h-12 items-center rounded-full border border-ink/15 bg-paper-white px-6 text-[0.9375rem] font-semibold text-ink transition-colors hover:border-ink/40"
            >
              {t.signOut}
            </button>
          </form>
        </div>
      </div>

      <div className="mx-auto mt-14 max-w-6xl sm:mt-20">
        <h2 className="font-punch text-[1.5rem] font-extrabold leading-tight tracking-[-0.03em] text-foreground">{t.goTitle}</h2>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {t.go.map((g, i) => (
            <li key={g.title}>
              <a
                href={g.href}
                target="_blank"
                rel="noreferrer noopener"
                className={`group flex h-full items-start justify-between gap-4 soft-raised soft-tap rounded-app p-6 text-ink transition-transform duration-300 motion-safe:hover:-translate-y-1 sm:p-7 ${GO_TONE[i % GO_TONE.length]}`}
              >
                <span>
                  <span className="block font-punch text-[1.375rem] font-extrabold leading-tight tracking-[-0.03em]">{g.title}</span>
                  <span className="mt-2 block text-[0.9375rem] leading-relaxed">{g.body}</span>
                  <span className="sr-only">{site.tabs.more.newTab}</span>
                </span>
                <ArrowUpRightIcon aria-hidden className="mt-1 size-5 shrink-0 transition-transform group-hover:rotate-45 motion-reduce:transition-none" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
