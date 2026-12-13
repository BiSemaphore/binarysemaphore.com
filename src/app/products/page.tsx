import type { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { DeskPage } from "@/components/desk/desk-page";
import { CountWord } from "@/components/desk/words";
import { ProductGrid } from "@/components/products/product-grid";
import { projects, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Products",
  description: "Open-source tools and products Binary Semaphore develops and maintains.",
  alternates: { canonical: "/products" },
};

// The products in the home page's language (.agents/skills/app-feel): the
// count and the promise in two voices, then every product as a card with a
// drawing of what it does (components/products).
export default function ProductsPage() {
  const t = site.productsPage;
  return (
    <DeskPage>
      <Header />
      <main className="flex-1 px-4 pb-24 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <section className="pt-10 pb-12 sm:pt-20 sm:pb-16">
            <p className="flex items-center gap-2.5 font-mono text-sm text-subtle">
              <span aria-hidden className="size-2 rounded-full bg-coral-mark" />
              {t.label}
            </p>
            <h1 className="mt-5 text-balance text-[clamp(2.75rem,6.4vw,5.25rem)] leading-[1] text-foreground">
              <span className="soft-emboss font-punch font-extrabold tracking-[-0.05em]">
                {CountWord(projects.length)} {t.statement}
              </span>{" "}
              <span className="block font-punch font-light tracking-[-0.035em]">{t.aside}</span>
            </h1>
            <p className="mt-7 max-w-[52ch] text-[1.0625rem] leading-relaxed text-muted">{t.lead}</p>
          </section>
          <ProductGrid />
        </div>
      </main>
      <Footer />
    </DeskPage>
  );
}
