import { Header } from "@/components/header";
import { Hero } from "@/components/hero";
import { Footer } from "@/components/footer";
import { FieldPage } from "@/components/field/field-page";
import { WorkSheet } from "@/components/field/work-sheet";
import { HomeBoard } from "@/components/field/home-board";
import { Closing } from "@/components/field/closing";

// The home page in the field look (styles/field.css), laid out like a GitHub
// repository: the punch hero on flat green, the work as the page's one sheet,
// then a main column and a sidebar of boxes, and flat green again for the close.
export default function Home() {
  return (
    <FieldPage>
      <Header />
      <main className="flex-1">
        <Hero />
        <WorkSheet />
        <HomeBoard />
        <Closing />
      </main>
      <Footer />
    </FieldPage>
  );
}
