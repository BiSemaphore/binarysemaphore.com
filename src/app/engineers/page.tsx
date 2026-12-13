import type { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { DeskPage } from "@/components/desk/desk-page";
import { CountWord } from "@/components/desk/words";
import { EngineerCard } from "@/components/engineers/engineer-card";
import { site, team } from "@/lib/site";

export const metadata: Metadata = {
  title: "Engineers",
  description: "The engineers who build Binary Semaphore.",
  alternates: { canonical: "/engineers" },
};

// The engineers in the new look: the hero in two voices (as on about and
// contact), then one card per person, side by side from md.
export default function EngineersPage() {
  const t = site.engineersPage;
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
              <span className="soft-emboss font-punch font-extrabold tracking-[-0.05em]">
                {CountWord(team.length)} {t.statement}
              </span>{" "}
              <span className="block font-punch font-light tracking-[-0.035em]">{t.aside}</span>
            </h1>
            <p className="mt-7 max-w-[56ch] text-[1.0625rem] leading-relaxed text-muted">{t.lead}</p>
          </div>
        </section>
        <section className="px-4 py-10 sm:px-8 sm:py-16">
          <ul className="mx-auto grid max-w-6xl gap-3 md:grid-cols-2">
            {team.map((member, i) => (
              <li key={member.slug}>
                <EngineerCard member={member} index={i} />
              </li>
            ))}
          </ul>
        </section>
      </main>
      <Footer />
    </DeskPage>
  );
}
