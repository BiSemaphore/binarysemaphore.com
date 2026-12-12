import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { projects } from "@/lib/site";
import { productSubdomainUrl } from "@/lib/subdomains";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { DeskPage } from "@/components/desk/desk-page";
import { ProductDetail } from "@/components/products/product-detail";

type Params = { slug: string };

// Prerender a static page for every project that has detail content.
export function generateStaticParams() {
  return projects
    .filter((p) => p.slug && p.detail)
    .map((p) => ({ slug: p.slug as string }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project?.detail) return {};

  const title = `${project.name}: ${project.tagline}`;
  return {
    title: project.name,
    description: project.detail.lede,
    // Its own logo in the tab and on a home screen, where it has one. Setting
    // icons here replaces the site's file icons for this page, so the apple
    // icon is given too: a square PNG beside the SVG (the system rounds it).
    ...(project.mark
      ? { icons: { icon: [{ url: project.mark, type: "image/svg+xml" }], apple: project.mark.replace(/\.svg$/, ".png") } }
      : {}),
    openGraph: {
      title,
      description: project.detail.lede,
      images: project.image ? [{ url: project.image }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: project.detail.lede,
      images: project.image ? [project.image] : undefined,
    },
    // Products with a subdomain are canonical there; otherwise the path is.
    alternates: {
      canonical: productSubdomainUrl(slug) ?? `/products/${slug}`,
    },
  };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project?.detail) notFound();

  const { detail } = project;

  // When served from a product subdomain (set by the proxy), point the shared
  // chrome's internal links back at the apex.
  const onSubdomain = Boolean((await headers()).get("x-product-subdomain"));
  const linkBase = onSubdomain ? "https://binarysemaphore.com" : "";

  // From the apex, offer a "visit live" link to the product subdomain (new tab).
  const liveUrl = onSubdomain ? null : productSubdomainUrl(slug);

  return (
    <DeskPage>
      <Header linkBase={linkBase} />
      <main className="flex-1 pb-10">
        <ProductDetail project={project} detail={detail} linkBase={linkBase} liveUrl={liveUrl} />
      </main>
      <Footer linkBase={linkBase} />
    </DeskPage>
  );
}
