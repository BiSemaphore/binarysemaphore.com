import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { DeskPage } from "@/components/desk/desk-page";
import { Hero } from "@/components/home/hero";
import { WorkPile } from "@/components/home/work-pile";
import { AreasTabs, ClosingStrip, FaqNotes, StepsSection, ToolsWord } from "@/components/home/sections";

// The home page in the desk look (docs/design-principles.md): white ground,
// the hero with its launcher of the main places (components/home/hero.tsx),
// then each list as a real object: the work
// as a card pile, the areas as folder tabs, the steps on a dashed path, the
// questions as notes, the stack as pills round a word, and a torn strip to close.
export default function Home() {
  return (
    <DeskPage>
      <Header />
      <main className="flex-1">
        <Hero />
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
