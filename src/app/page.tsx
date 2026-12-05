import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { DeskPage } from "@/components/desk/desk-page";
import { Hero } from "@/components/home/hero";
import { WorkShelf } from "@/components/home/work";
import { AreasPanel, ClosingBlock, FaqList, StackType, StepsBlocks } from "@/components/home/sections";

// The home page on white (.agents/skills/app-feel): the hero and its launcher,
// then the work as cards with a drawing of each product, the areas on one ink
// panel, the steps as a strip of colour blocks, the questions as a list that
// opens in place, the stack set as type, and a coral block to close.
export default function Home() {
  return (
    <DeskPage>
      <Header />
      <main className="flex-1">
        <Hero />
        <WorkShelf />
        <AreasPanel />
        <StepsBlocks />
        <FaqList />
        <StackType />
        <ClosingBlock />
      </main>
      <Footer />
    </DeskPage>
  );
}
