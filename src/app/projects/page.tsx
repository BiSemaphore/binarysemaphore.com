import type { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { DeskPage } from "@/components/desk/desk-page";
import { HandLoop } from "@/components/desk/hand-loop";
import { countWord } from "@/components/desk/words";
import { InkFigure } from "@/components/field/figures";
import { ProductGrid } from "@/components/projects/product-grid";
import { projects, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Products",
  description: "Open-source tools and products Binary Semaphore develops and maintains.",
  alternates: { canonical: "/projects" },
};

// The products in the desk look: a light serif heading with the count looped
// by hand, then every product as a printed card (components/projects).
export default function ProjectsPage() {
  const t = site.productsPage;
  return (
    <DeskPage>
      <Header />
      <main className="flex-1 px-4 pb-24 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <section className="flex items-end justify-between gap-8 pt-16 pb-16 sm:pt-24">
            <div>
              <p className="font-label text-[0.8125rem] font-bold uppercase tracking-[0.14em]">{t.label}</p>
              <h1 className="mt-3 font-aside text-[clamp(2.75rem,7vw,5.25rem)] font-light leading-[1.02] tracking-[-0.03em] text-balance">
                <HandLoop>{countWord(projects.length)}</HandLoop> {t.statement} <em className="italic">{t.aside}</em>
              </h1>
              <p className="mt-6 max-w-[56ch] text-lg leading-relaxed text-muted">{t.lead}</p>
            </div>
            <InkFigure pose="hold" color="var(--ink)" className="hidden h-28 shrink-0 md:block" />
          </section>
          <ProductGrid />
        </div>
      </main>
      <Footer />
    </DeskPage>
  );
}
