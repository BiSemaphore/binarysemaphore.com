import Link from "next/link";
import { headers } from "next/headers";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { DeskPage } from "@/components/desk/desk-page";
import { ArrowRightIcon } from "@/components/icons";
import { parseHost } from "@/lib/subdomains";
import { site } from "@/lib/site";

// One soft colour per way out.
const TONE = ["bg-mist", "bg-sage", "bg-lavender", "bg-pear"];

/**
 * The 404, in the new look.
 *
 * Reached by `notFound()` as well as by unmatched URLs, on every host: the
 * apex, and the learn, resume and product subdomains, so it is on the path of
 * every wrong notebook slug, topic and roadmap. On a subdomain the header,
 * footer and ways out point at the apex (the same `linkBase` the product pages
 * use), because a path such as /threads means nothing on learn; on learn
 * and resume a first tile goes back to that app's own home.
 *
 * Rendered per request (it reads the host, and the header reads the session).
 * A request with no session cookie, which is every bot probing paths, does not
 * reach Supabase: getUser() returns early without one.
 */
export default async function NotFound() {
  const host = (await headers()).get("host") ?? "";
  const { root, sub } = parseHost(host);
  const linkBase = sub && root ? `${root === "localhost" ? "http" : "https"}://${root}${host.match(/:\d+$/)?.[0] ?? ""}` : "";
  const t = site.notFoundPage;
  // On learn or resume, the first way out is that app's own home ("/" is
  // right there); everything else is on the apex.
  const back = sub ? t.back[sub] : undefined;
  const ways = [...(back ? [{ ...back, href: "/", local: true }] : []), ...t.go.map((g) => ({ ...g, local: false }))];

  return (
    <DeskPage>
      <Header linkBase={linkBase} />
      <main className="flex-1 pb-16">
        <section className="px-4 pt-10 pb-16 sm:px-8 sm:pt-20">
          <div className="mx-auto max-w-6xl">
            <p className="flex items-center gap-2.5 font-mono text-sm text-subtle">
              <span aria-hidden className="size-2 rounded-full bg-coral-mark" />
              {t.label}
            </p>
            <h1 className="mt-5 text-balance text-[clamp(2.75rem,6.4vw,5.25rem)] leading-[1] text-foreground">
              <span className="soft-emboss font-punch font-extrabold tracking-[-0.05em]">{t.statement}</span>{" "}
              <span className="block font-punch font-light tracking-[-0.035em]">{t.aside}</span>
            </h1>
            <p className="mt-7 max-w-[52ch] text-[1.0625rem] leading-relaxed text-muted">{t.lead}</p>

            <ul className={`mt-12 grid gap-3 sm:grid-cols-2 ${ways.length > 4 ? "lg:grid-cols-3" : "lg:grid-cols-4"}`}>
              {ways.map((g, i) => (
                <li key={`${g.local}${g.href}`}>
                  <Link
                    href={g.local ? g.href : `${linkBase}${g.href}`}
                    className={`group flex h-full flex-col soft-raised soft-tap rounded-app p-6 text-ink transition-transform duration-300 motion-safe:hover:-translate-y-1 sm:p-7 ${TONE[i % TONE.length]}`}
                  >
                    <span className="font-punch text-[1.375rem] font-extrabold leading-tight tracking-[-0.03em]">{g.title}</span>
                    <span className="mt-2 mb-5 text-[0.9375rem] leading-relaxed">{g.body}</span>
                    <ArrowRightIcon aria-hidden className="mt-auto size-5 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <Footer linkBase={linkBase} />
    </DeskPage>
  );
}
