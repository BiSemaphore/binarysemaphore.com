import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { PageIntro } from "@/components/page-intro";
import { DeskPage } from "@/components/desk/desk-page";
import Image from "next/image";
import { Diagram } from "@/components/ai-stack/diagrams";
import { PathFigure, type Moment } from "@/components/ai-stack/diagrams/figure-kinds";
import { aiStack } from "@/lib/ai-stack";
import { ArrowRightIcon } from "@/components/icons";
import { site, getService, projects } from "@/lib/site";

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

// One soft tile per offering, as on /services (design refs 03 and 04).
const TONE = ["bg-mist", "bg-sage", "bg-lavender", "bg-sticky", "bg-pear"];

/**
 * A service in the new look, with something to look at in every section
 * (Shahid, 2026-12-12: a text-only page is not good enough): the overview
 * beside a working figure from the guide, the offerings as numbered colour
 * tiles, the products that show the work with their own pictures, and the
 * guide chapters that go deeper.
 */
export default async function ServicePage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) notFound();
  const t = site.services.detail;
  const built = service.products.map((p) => projects.find((x) => x.slug === p)).filter((p) => p !== undefined);
  const chapters = service.chapters
    .map((c) => aiStack.chapters.find((ch) => ch.slug === c))
    .filter((c) => c !== undefined);
  const figure = service.figure;

  return (
    <DeskPage>
      <Header />
      <main className="flex-1 pb-16">
        <PageIntro label={site.services.label} title={service.title} lead={service.lede} />

        {/* The overview beside a figure: words on the left, the mechanism on the right. */}
        <section className="px-4 py-8 sm:px-8 sm:py-12">
          <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-12 lg:items-start lg:gap-12">
            <div className="space-y-5 text-[1.0625rem] leading-relaxed text-muted lg:col-span-5 lg:pt-10">
              {service.overview.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>
            <div className="min-w-0 lg:col-span-7 [&>figure]:my-0">
              {"diagram" in figure ? (
                <Diagram name={figure.diagram} />
              ) : (
                <PathFigure title={figure.title} note={figure.note} moments={figure.moments as [Moment, ...Moment[]]} />
              )}
            </div>
          </div>
        </section>

        <section aria-labelledby="offerings-title" className="px-4 py-10 sm:px-8 sm:py-14">
          <div className="mx-auto max-w-6xl">
            <h2 id="offerings-title" className="font-punch text-[clamp(1.75rem,3.4vw,2.5rem)] font-extrabold leading-tight tracking-[-0.04em] text-foreground">
              {t.offerings}
            </h2>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {service.offerings.map((offering, i) => (
                <li key={offering.title} className={`flex flex-col rounded-app p-6 text-ink sm:p-7 ${TONE[i % TONE.length]}`}>
                  <span className="font-mono text-xs">{`// ${String(i + 1).padStart(2, "0")}`}</span>
                  <h3 className="mt-4 font-punch text-[1.375rem] font-extrabold leading-tight tracking-[-0.03em]">{offering.title}</h3>
                  <p className="mt-2 text-[0.9375rem] leading-relaxed">{offering.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {built.length ? (
          <section aria-labelledby="built-title" className="px-4 py-10 sm:px-8 sm:py-14">
            <div className="mx-auto max-w-6xl">
              <h2 id="built-title" className="font-punch text-[clamp(1.75rem,3.4vw,2.5rem)] font-extrabold leading-tight tracking-[-0.04em] text-foreground">
                {t.built}
              </h2>
              {/* One product runs the full width, picture beside its words;
                  two or more sit side by side. */}
              <ul className={`mt-6 grid gap-3 ${built.length > 1 ? "md:grid-cols-2" : ""}`}>
                {built.map((p, i) => (
                  <li key={p.slug}>
                    <Link
                      href={`/products/${p.slug}`}
                      className={`group flex h-full flex-col overflow-hidden rounded-app border border-border bg-background transition-transform duration-300 motion-safe:hover:-translate-y-1 ${
                        built.length === 1 ? "md:grid md:grid-cols-2" : ""
                      }`}
                    >
                      {p.cover ? (
                        <span className={`relative block aspect-[1200/627] overflow-hidden border-border bg-inset ${built.length === 1 ? "border-b md:border-r md:border-b-0" : "border-b"}`}>
                          <Image src={p.cover} alt="" fill sizes="(min-width: 768px) 34rem, 100vw" className="object-cover" />
                        </span>
                      ) : (
                        // No screenshot yet: the name on a soft tile, with what it is built from.
                        <span className={`flex aspect-[1200/627] flex-col justify-end p-6 text-ink ${TONE[(i + 2) % TONE.length]}`}>
                          <span className="font-punch text-[clamp(2.25rem,5vw,3.5rem)] font-extrabold leading-none tracking-[-0.05em]">{p.name}</span>
                          <span className="mt-3 font-mono text-xs">{p.tags.join(", ")}</span>
                        </span>
                      )}
                      <span className={`flex flex-1 flex-col p-6 ${built.length === 1 ? "md:justify-center md:p-10" : ""}`}>
                        <span className="font-punch text-[1.375rem] font-extrabold leading-tight tracking-[-0.03em] text-foreground">{p.name}</span>
                        <span className="mt-2 text-[0.9375rem] leading-relaxed text-muted">{p.tagline}</span>
                        <span aria-hidden className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-semibold text-foreground">
                          {site.productsPage.open} {p.name}
                          <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ) : null}

        {chapters.length ? (
          <section aria-labelledby="deeper-title" className="px-4 py-10 sm:px-8 sm:py-14">
            <div className="mx-auto max-w-6xl">
              <h2 id="deeper-title" className="font-punch text-[clamp(1.75rem,3.4vw,2.5rem)] font-extrabold leading-tight tracking-[-0.04em] text-foreground">
                {t.deeper}
              </h2>
              <ul className="mt-6 grid gap-3 sm:grid-cols-3">
                {chapters.map((ch) => (
                  <li key={ch.slug}>
                    <Link
                      href={`/ai-stack?chapter=${ch.slug}`}
                      className="group flex h-full flex-col rounded-app border border-border p-6 transition-colors hover:border-foreground"
                    >
                      <span className="font-punch text-[3rem] font-extrabold leading-none tracking-[-0.05em] text-foreground">
                        {String(ch.n).padStart(2, "0")}
                      </span>
                      <span className="mt-4 font-punch text-[1.25rem] font-extrabold leading-tight tracking-[-0.03em] text-foreground">{ch.title}</span>
                      <span className="mt-2 text-sm leading-relaxed text-muted">{ch.what}</span>
                      <span aria-hidden className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-semibold text-brand">
                        {t.readChapter}
                        <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ) : null}

        <section className="px-4 pt-6 sm:px-8">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4">
            <Link
              href="/contact"
              className="inline-flex h-12 items-center gap-2 rounded-full bg-foreground px-6 text-[0.9375rem] font-semibold text-background transition-colors hover:bg-foreground/85"
            >
              {t.cta}
              <ArrowRightIcon className="size-4" />
            </Link>
            <Link href="/services" className="inline-flex min-h-11 items-center text-sm font-medium text-muted underline-offset-4 hover:text-foreground hover:underline">
              {t.all}
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </DeskPage>
  );
}
