import { Header } from "@/components/header";
import { site } from "@/lib/site";
import { Footer } from "@/components/footer";
import { DeskPage } from "@/components/desk/desk-page";
import { Hero } from "@/components/home/hero";
import { GuideFeature } from "@/components/home/guide-feature";
import { WorkPile } from "@/components/home/work-pile";
import { AreasTabs, ClosingStrip, FaqNotes, StepsSection, ToolsWord } from "@/components/home/sections";

// The home page in the desk look (docs/design-principles.md): paper ground,
// the punch hero with one hand loop, then each list as a real object: the work
// as a card pile, the areas as folder tabs, the steps on a dashed path, the
// questions as notes, the stack as pills round a word, and a torn strip to close.
export default function Home() {
  return (
    <DeskPage>
      <Header />
      <main className="flex-1">
        <Hero />
        {/* Its own section under the hero, so the hero keeps one call to
            action and the guide still sits on the first scroll. */}
        <section aria-label={site.hero.feature.label} className="px-4 pb-10">
          <GuideFeature />
        </section>
        <WorkPile />
        <AreasTabs />
        <StepsSection />
        <FaqNotes />
        <ToolsWord />
        <ClosingStrip />
      </main>
      <Footer />
    </DeskPage>
  );
}
