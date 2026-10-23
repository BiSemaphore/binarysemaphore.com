import { Header } from "@/components/header";
import { Hero } from "@/components/hero";
import { Footer } from "@/components/footer";
import { FieldPage } from "@/components/field/field-page";
import { StatsLine } from "@/components/field/stats-line";
import { ServicesSheet } from "@/components/field/services-sheet";
import { WorkSheet } from "@/components/field/work-sheet";
import { StackSheet } from "@/components/field/stack-sheet";
import { StepsSheet } from "@/components/field/steps-sheet";
import { FaqSheet } from "@/components/field/faq-sheet";
import { Closing } from "@/components/field/closing";

// The home page is the first page in the field look (styles/field.css): the
// punch hero on flat green, notebook sheets over the leaf light, flat green
// again for the close.
export default function Home() {
  return (
    <FieldPage>
      <Header />
      <main className="flex-1">
        <Hero />
        <StatsLine />
        <WorkSheet />
        <ServicesSheet />
        <StackSheet />
        <StepsSheet />
        <FaqSheet />
        <Closing />
      </main>
      <Footer />
    </FieldPage>
  );
}
