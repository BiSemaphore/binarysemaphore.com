import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { PageIntro } from "@/components/page-intro";
import { DeskPage } from "@/components/desk/desk-page";
import { Reveal } from "@/components/reveal";
import { ArrowRightIcon } from "@/components/icons";
import { site, getService } from "@/lib/site";

type Params = { slug: string };

// Only the service slugs returned here exist; anything else 404s.
export const dynamicParams = false;

export function generateStaticParams() {
  return site.services.items.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) return {};
  return {
    title: service.title,
    description: service.lede,
    alternates: { canonical: `/services/${slug}` },
  };
}

export default async function ServicePage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) notFound();

  return (
    <DeskPage>
      <Header />
      <main className="flex-1 pb-16">
        <PageIntro label="Services" title={service.title} lead={service.lede} />

        <section className="px-4 py-10 sm:px-8 sm:py-14">
          <div className="mx-auto max-w-6xl">
            <div className="max-w-2xl space-y-4 text-lg leading-8 text-muted">
              {service.overview.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>

            <h2 className="mt-14 font-punch text-[clamp(1.75rem,3.4vw,2.5rem)] font-extrabold leading-tight tracking-[-0.04em] text-foreground">
              What this involves
            </h2>
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {service.offerings.map((offering, i) => (
                <Reveal
                  key={offering.title}
                  delay={(i % 3) * 80}
                  className="flex"
                >
                  <div className="flex w-full flex-col rounded-app border border-border bg-background p-6">
                    <h3 className="font-punch text-lg font-extrabold leading-snug tracking-[-0.02em] text-foreground">
                      {offering.title}
                    </h3>
                    <p className="mt-2 text-[15px] leading-7 text-muted">
                      {offering.body}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>

            <div className="mt-12 flex flex-wrap items-center gap-4">
              <Link
                href="/contact"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-foreground px-6 text-[0.9375rem] font-semibold text-background transition-colors hover:bg-foreground/85"
              >
                Start a conversation
                <ArrowRightIcon className="size-4" />
              </Link>
              <Link
                href="/services"
                className="text-sm font-medium text-muted underline-offset-4 hover:text-foreground hover:underline"
              >
                All services
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </DeskPage>
  );
}
