import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { DeskPage } from "@/components/desk/desk-page";
import { ContactForm } from "@/components/contact/contact-form";
import { ArrowUpRightIcon } from "@/components/icons";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: site.contactPage.description,
  alternates: { canonical: "/contact" },
};

/**
 * Contact, in the new look (.claude/skills/app-feel): the hero in two voices,
 * then the form on a white card beside the other ways to reach us as soft
 * colour tiles, and one line on how a message is kept. No sales framing: the
 * form is for questions and problems, never a pitch.
 */
export default function ContactPage() {
  const t = site.contactPage;
  const ways = [
    { ...t.ways.email, href: `mailto:${site.email}`, detail: site.email, tone: "bg-mist", external: false },
    { ...t.ways.github, href: site.org, detail: site.org.replace("https://", ""), tone: "bg-lavender", external: true },
    { ...t.ways.discord, href: "/discord", detail: "binarysemaphore.com/discord", tone: "bg-sage", external: true },
  ];
  return (
    <DeskPage>
      <Header />
      <main className="flex-1 pb-16">
        <section className="px-4 pt-10 pb-6 sm:px-8 sm:pt-20">
          <div className="mx-auto max-w-6xl">
            <p className="flex items-center gap-2.5 font-mono text-sm text-subtle">
              <span aria-hidden className="size-2 rounded-full bg-coral-mark" />
              {t.label}
            </p>
            <h1 className="mt-5 text-balance text-[clamp(2.75rem,6.4vw,5.25rem)] leading-[1] text-foreground">
              <span className="soft-emboss font-punch font-extrabold tracking-[-0.05em]">{t.statement}</span>{" "}
              <span className="block font-punch font-light tracking-[-0.035em]">{t.aside}</span>
            </h1>
            <p className="mt-7 max-w-[56ch] text-[1.0625rem] leading-relaxed text-muted">{t.lead}</p>
          </div>
        </section>

        <section className="px-4 py-10 sm:px-8 sm:py-16">
          <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <ContactForm />
            </div>
            <aside aria-labelledby="ways-title" className="lg:col-span-5">
              <h2 id="ways-title" className="font-punch text-[1.5rem] font-extrabold leading-tight tracking-[-0.03em] text-foreground">
                {t.ways.title}
              </h2>
              <ul className="mt-6 grid gap-3">
                {ways.map((w) => (
                  <li key={w.title}>
                    <a
                      href={w.href}
                      {...(w.external ? { target: "_blank", rel: "noreferrer noopener" } : {})}
                      className={`group flex flex-col soft-raised soft-tap rounded-app p-6 text-ink transition-transform duration-300 hover:-translate-y-1 motion-reduce:transition-none ${w.tone}`}
                    >
                      <span className="flex items-start justify-between gap-4">
                        <span className="font-punch text-[1.5rem] font-extrabold leading-tight tracking-[-0.03em]">{w.title}</span>
                        <ArrowUpRightIcon aria-hidden className="mt-1.5 size-5 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none" />
                      </span>
                      <span className="mt-2 text-[0.9375rem] leading-relaxed">{w.body}</span>
                      <span className="mt-5 break-all font-mono text-[0.8125rem]">{w.detail}</span>
                    </a>
                  </li>
                ))}
              </ul>
              <p className="mt-6 max-w-[44ch] text-sm leading-relaxed text-muted">
                {t.kept}{" "}
                <Link href="/privacy" className="font-medium text-foreground underline underline-offset-4">
                  {t.privacy}
                </Link>
                .
              </p>
            </aside>
          </div>
        </section>
      </main>
      <Footer />
    </DeskPage>
  );
}
