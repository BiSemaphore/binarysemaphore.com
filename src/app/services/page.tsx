import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { PageIntro } from "@/components/page-intro";
import { DeskPage } from "@/components/desk/desk-page";
import { Services } from "@/components/services";
import { TechStack } from "@/components/tech-stack";
import { ArrowRightIcon } from "@/components/icons";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Services",
  description:
    "What Binary Semaphore works on: applied AI, distributed systems, and developer tools.",
  alternates: { canonical: "/services" },
};

export default function ServicesPage() {
  const { label, title, lead } = site.services;
  return (
    <DeskPage>
      <Header />
      <main className="flex-1 pb-16">
        <PageIntro label={label} title={title} lead={lead} />

        <Services />

        <TechStack />

        <section className="px-4 sm:px-8">
          <div className="mx-auto max-w-6xl">
            <Link
              href="/contact"
              className="soft-btn inline-flex h-12 items-center gap-2 rounded-full bg-foreground px-6 text-[0.9375rem] font-semibold text-background transition-colors hover:bg-foreground/85"
            >
              Start a conversation
              <ArrowRightIcon className="size-4" />
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </DeskPage>
  );
}
