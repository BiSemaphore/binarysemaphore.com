import type { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { DeskPage } from "@/components/desk/desk-page";
import { HandLoop } from "@/components/desk/hand-loop";
import { countWord } from "@/components/desk/words";
import { IdCard } from "@/components/engineers/id-card";
import { site, team } from "@/lib/site";

export const metadata: Metadata = {
  title: "Engineers",
  description: "The engineers who build Binary Semaphore.",
  alternates: { canonical: "/engineers" },
};

// The engineers in the desk look: the count looped by hand, then each person
// as an ID card on the desk (components/engineers/id-card).
export default function EngineersPage() {
  const t = site.engineersPage;
  return (
    <DeskPage>
      <Header />
      <main className="flex-1 px-4 pb-28 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <section className="pt-16 pb-16 sm:pt-24">
            <p className="font-label text-[0.8125rem] font-bold uppercase tracking-[0.14em]">{t.label}</p>
            <h1 className="mt-3 font-aside text-[clamp(2.75rem,7vw,5.25rem)] font-light leading-[1.02] tracking-[-0.03em] text-balance">
              <HandLoop>{countWord(team.length)}</HandLoop> {t.statement} <em className="italic">{t.aside}</em>
            </h1>
            <p className="mt-6 max-w-[56ch] text-lg leading-relaxed text-muted">{t.lead}</p>
          </section>
          <ul className="grid gap-16 md:grid-cols-2 md:gap-14">
            {team.map((member, i) => (
              <li key={member.slug}>
                <IdCard member={member} index={i} />
              </li>
            ))}
          </ul>
        </div>
      </main>
      <Footer />
    </DeskPage>
  );
}
