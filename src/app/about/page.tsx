import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { DeskPage } from "@/components/desk/desk-page";
import { CountWord } from "@/components/desk/words";
import { TwoVoiceHeading } from "@/components/two-voice-heading";
import { SemaphoreFigure } from "@/components/about/semaphore-figure";
import { ArrowRightIcon } from "@/components/icons";
import { site, team } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: "Two engineers showing what they build across applied AI, distributed systems and developer tools, and where the name Binary Semaphore comes from.",
  alternates: { canonical: "/about" },
};

const wrap = "px-4 py-16 sm:px-8 sm:py-24";
// One soft tile per person, behind their portrait or initials.
const PERSON_TONE = ["bg-mist", "bg-sage"];

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0] ?? "")
    .join("");
}

/**
 * About, in the home page's language (.agents/skills/app-feel): who "we" is
 * in two voices, where the name comes from with a drawing of the mechanism
 * itself, the two people as cards, and the ideas we keep coming back to as
 * type. The steps of how we work and the counted places are on the home
 * page, so they are not repeated here.
 */
export default function AboutPage() {
  const t = site.aboutPage;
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

        <section aria-labelledby="name-title" className={wrap}>
          <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
            <div className="lg:col-span-6">
              <TwoVoiceHeading id="name-title" label={t.name.label} statement={t.name.statement} aside={t.name.aside} />
              <div className="mt-6 max-w-[54ch] space-y-4 text-[1.0625rem] leading-relaxed text-muted">
                {t.name.body.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </div>
            <div className="soft-raised rounded-app bg-pear p-5 text-ink sm:p-8 lg:col-span-6">
              <SemaphoreFigure />
            </div>
          </div>
        </section>

        <section aria-labelledby="people-title" className={wrap}>
          <div className="mx-auto max-w-6xl">
            <TwoVoiceHeading id="people-title" label={t.people.label} statement={`${CountWord(team.length)} ${t.people.statement}`} aside={t.people.aside} />
            <ul className="mt-10 grid gap-3 sm:mt-14 md:grid-cols-2">
              {team.map((m, i) => (
                <li key={m.slug} className="group relative flex flex-col soft-raised soft-tap rounded-app bg-background p-6 transition-transform duration-300 hover:-translate-y-1 motion-reduce:transition-none sm:p-8">
                  <span className={`flex size-20 items-center justify-center overflow-hidden rounded-[1.25rem] text-ink ${PERSON_TONE[i % PERSON_TONE.length]}`}>
                    {m.avatar ? (
                      <Image src={m.avatar} alt={m.avatarAlt ?? m.name} width={160} height={160} className="size-full object-cover" />
                    ) : (
                      <span aria-hidden className="font-punch text-[1.75rem] font-extrabold tracking-[-0.04em]">
                        {initials(m.name)}
                      </span>
                    )}
                  </span>
                  <h3 className="mt-6 font-punch text-[1.75rem] font-extrabold leading-tight tracking-[-0.035em] text-foreground">
                    <Link href={`/engineers/${m.slug}`} className="after:absolute after:inset-0 after:rounded-app focus-visible:outline-none">
                      {m.name}
                    </Link>
                  </h3>
                  <p className="mt-1 text-sm font-medium text-subtle">{m.role}</p>
                  <p className="mt-4 text-[0.9375rem] leading-relaxed text-muted">{m.description}</p>
                  <span aria-hidden className="mt-auto inline-flex items-center gap-2 pt-6 text-sm font-semibold text-foreground">
                    {t.people.more}
                    <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
                  </span>
                  <span aria-hidden className="pointer-events-none absolute inset-0 hidden rounded-app outline-2 outline-offset-4 outline-ink group-has-[a:focus-visible]:block" />
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section aria-labelledby="think-title" className={wrap}>
          <div className="mx-auto max-w-6xl">
            <TwoVoiceHeading id="think-title" label={t.think.label} statement={t.think.statement} aside={t.think.aside} />
            <ol className="mt-10 grid gap-x-12 sm:mt-14 md:grid-cols-2">
              {t.think.items.map((item, i) => (
                <li key={item.title} className="border-t border-border py-7">
                  <span className="font-mono text-xs text-subtle">{`// ${String(i + 1).padStart(2, "0")}`}</span>
                  <h3 className="mt-3 font-punch text-[1.5rem] font-extrabold leading-tight tracking-[-0.03em] text-foreground">{item.title}</h3>
                  <p className="mt-2 max-w-[48ch] text-[0.9375rem] leading-relaxed text-muted">{item.body}</p>
                </li>
              ))}
            </ol>
            <Link
              href={t.work.href}
              className="mt-10 soft-btn inline-flex h-12 items-center gap-2 rounded-full bg-foreground px-6 text-[0.9375rem] font-semibold text-background transition-transform hover:-translate-y-0.5 motion-reduce:transition-none"
            >
              {t.work.label}
              <ArrowRightIcon className="size-4" />
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </DeskPage>
  );
}
