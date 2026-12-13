import Image from "next/image";
import Link from "next/link";
import { site, type Project, type ProjectDetail } from "@/lib/site";
import { ArrowRightIcon, ArrowUpRightIcon } from "@/components/icons";
import { PRODUCT_TONE, ProductArt } from "@/components/product-art";
import { TwoVoiceHeading } from "@/components/two-voice-heading";

const wrap = "px-4 py-14 sm:px-8 sm:py-20";
// Soft colours for the feature cards and the steps, in turn.
const TONES = ["bg-sticky", "bg-mist", "bg-sage", "bg-lavender", "bg-pear", "bg-inset"];

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
// A kind as people write it: acronyms and brand casing kept (site.ts).
const kindLabel = (k: string) => site.home.work.kinds[k.toLowerCase()] ?? cap(k);
// "live" reads "Live"; a version stays as written ("v0.3").
const statusLabel = (s: string) => (/^v\d/.test(s) ? s : cap(s));

/**
 * A product page in the home page's language (.agents/skills/app-feel): the
 * name in bold sans with its lede in light serif italic and the product's
 * drawing beside it; its statements on one soft block (or its picture); what
 * it is beside a quiet list of facts; screenshots in rounded frames; how it
 * works as numbered colour blocks; what it does as soft cards; commands on
 * code slips; and a coral close. No tilt, tape, stamps or shadows.
 */
export function ProductDetail({
  project,
  detail,
  linkBase,
  liveUrl,
}: {
  project: Project;
  detail: ProjectDetail;
  linkBase: string;
  liveUrl: string | null;
}) {
  const t = site.productsPage;
  const isRepo = /^https?:\/\/(www\.)?github\.com\//.test(project.href);
  const key = project.slug ?? project.name.toLowerCase();
  const meta = [project.kind ? kindLabel(project.kind) : null, project.status ? statusLabel(project.status) : null].filter(Boolean).join("  ·  ");
  const close = isRepo ? t.close.repo : t.close.live;
  const solid = "soft-btn inline-flex min-h-12 items-center gap-2 rounded-full bg-foreground px-6 text-[0.9375rem] font-semibold text-background transition-transform hover:-translate-y-0.5 motion-reduce:transition-none";
  const quiet = "inline-flex min-h-12 items-center gap-2 rounded-full bg-inset px-6 text-[0.9375rem] font-semibold text-foreground transition-colors hover:bg-border";

  return (
    <>
      <header className="px-4 pt-8 pb-10 sm:px-8 sm:pt-12 sm:pb-14">
        <div className="mx-auto max-w-6xl">
          <Link href={`${linkBase}/products`} className="-ml-1 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-subtle hover:text-foreground">
            <ArrowRightIcon aria-hidden className="size-4 rotate-180" />
            {t.back}
          </Link>
          <div className="mt-6 grid items-center gap-10 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-7">
              {project.mark ? (
                // eslint-disable-next-line @next/next/no-img-element -- a tiny local SVG; next/image adds nothing here
                <img src={project.mark} alt="" aria-hidden width={64} height={64} className="mb-5 size-14 rounded-[1rem] sm:size-16" />
              ) : null}
              {meta ? (
                <p className="flex items-center gap-2.5 font-mono text-sm text-subtle">
                  <span aria-hidden className="size-2 rounded-full bg-coral-mark" />
                  {meta}
                </p>
              ) : null}
              <h1 className="soft-emboss mt-4 font-punch text-[clamp(3rem,8vw,6rem)] font-extrabold leading-[0.95] tracking-[-0.05em] text-foreground">{project.name}</h1>
              <p className="mt-5 max-w-[40ch] font-punch text-[clamp(1.375rem,2.6vw,1.875rem)] font-light leading-snug tracking-[-0.015em] text-muted">{detail.lede}</p>
              <div className="mt-8 flex flex-wrap items-center gap-2">
                {liveUrl ? (
                  <a href={liveUrl} target="_blank" rel="noreferrer noopener" className={solid}>
                    {t.visit} {project.name}
                    <ArrowUpRightIcon aria-hidden className="size-4" />
                    <span className="sr-only">{t.newTab}</span>
                  </a>
                ) : null}
                <a href={project.href} target="_blank" rel="noreferrer noopener" className={liveUrl ? quiet : solid}>
                  {isRepo ? t.github : `${t.open} ${project.name}`}
                  <ArrowUpRightIcon aria-hidden className="size-4" />
                  <span className="sr-only">{t.newTab}</span>
                </a>
              </div>
              <p className="mt-5 text-sm text-subtle">{project.tags.join("  ·  ")}</p>
            </div>
            <div className={`soft-raised hidden aspect-[16/11] overflow-hidden rounded-app sm:block lg:col-span-5 ${PRODUCT_TONE[key] ?? "bg-mist"}`}>
              <ProductArt name={key} className="size-full" />
            </div>
          </div>
        </div>
      </header>

      {detail.statements?.length ? (
        // The statements as type on white: the drawing above already carries
        // the product's colour, so a second block of it would only repeat it.
        <section aria-label={project.name} className={wrap}>
          <div className="mx-auto max-w-6xl border-t border-border pt-12 sm:pt-16">
            {detail.statements.map((s) => (
              <p key={s} className="max-w-[26ch] text-balance font-punch text-[clamp(1.75rem,4.4vw,3.25rem)] font-extrabold leading-[1.08] tracking-[-0.035em] text-foreground">
                {s}
              </p>
            ))}
            {project.slug && t.install[project.slug] ? (
              <p className="mt-8 inline-block max-w-full rounded-full bg-inset px-5 py-2.5 font-mono text-sm break-all text-foreground">
                <span aria-hidden className="select-none text-subtle">$ </span>
                {t.install[project.slug]}
              </p>
            ) : null}
          </div>
        </section>
      ) : project.image ? (
        <section aria-label={project.name} className={wrap}>
          <div className="mx-auto max-w-5xl overflow-hidden soft-raised rounded-app">
            <Image src={project.image} alt={`${project.name} preview`} width={1200} height={627} priority sizes="(max-width: 768px) 100vw, 1024px" className="aspect-[1200/627] w-full object-cover" />
          </div>
        </section>
      ) : null}

      <section aria-labelledby="overview-title" className={wrap}>
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-8">
            <p className="flex items-center gap-2.5 font-mono text-sm text-subtle">
              <span aria-hidden className="size-2 rounded-full bg-coral-mark" />
              {t.overview}
            </p>
            <h2 id="overview-title" className="mt-4 max-w-[26ch] text-balance font-punch text-[clamp(1.75rem,3.6vw,2.75rem)] font-extrabold leading-[1.08] tracking-[-0.035em] text-foreground">
              {project.tagline}
            </h2>
            <div className="mt-6 space-y-4">
              {detail.overview.map((para, i) => (
                <p key={i} className="max-w-[64ch] text-[1.0625rem] leading-relaxed text-muted">
                  {para}
                </p>
              ))}
            </div>
          </div>
          <aside aria-label={t.facts} className="self-start lg:col-span-4 lg:mt-10">
            <div className="soft-raised rounded-app bg-inset px-6 py-5 text-foreground">
              <p className="text-sm font-semibold">{t.facts}</p>
              <dl className="mt-2 divide-y divide-border">
                {detail.facts.map((f) => (
                  <div key={f.label} className="py-3">
                    <dt className="text-sm text-subtle">{f.label}</dt>
                    <dd className="mt-0.5 text-[0.9375rem] font-medium">{f.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </aside>
        </div>
      </section>

      {detail.screenshots?.length ? (
        <section aria-labelledby="shots-title" className={wrap}>
          <div className="mx-auto max-w-6xl">
            <TwoVoiceHeading id="shots-title" label={t.screenshots} statement={`${project.name},`} aside={t.asides.shots} />
            <ul className="mt-10 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
              {detail.screenshots.map((shot) => (
                <li key={shot.src} className="soft-raised rounded-app bg-inset p-2">
                  <div className="relative aspect-square overflow-hidden rounded-[1.1rem]">
                    <Image src={shot.src} alt={shot.alt} fill sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 360px" className="object-cover" />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {detail.howItWorks?.length ? (
        <section aria-labelledby="how-title" className={wrap}>
          <div className="mx-auto max-w-6xl">
            <TwoVoiceHeading id="how-title" label={t.howItWorks} statement={t.asides.how[0]} aside={t.asides.how[1]} />
            <ol className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {detail.howItWorks.map((s, i) => (
                <li key={s.step} className={`flex flex-col soft-raised rounded-app p-6 text-ink ${TONES[i % TONES.length]}`}>
                  <span className="font-mono text-xs">{`// ${String(i + 1).padStart(2, "0")}`}</span>
                  <h3 className="mt-6 font-punch text-[1.25rem] font-extrabold leading-tight tracking-[-0.03em]">{s.step}</h3>
                  <p className="mt-2 text-[0.9375rem] leading-relaxed">{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      <section aria-labelledby="does-title" className={wrap}>
        <div className="mx-auto max-w-6xl">
          <TwoVoiceHeading id="does-title" label={t.capabilities} statement={t.asides.does[0]} aside={t.asides.does[1]} />
          <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {detail.features.map((f, i) => (
              <li key={f.title} className={`soft-raised rounded-app p-6 text-ink ${TONES[(i + 1) % TONES.length]}`}>
                <h3 className="font-punch text-[1.25rem] font-extrabold leading-tight tracking-[-0.03em]">{f.title}</h3>
                <p className="mt-3 text-[0.9375rem] leading-relaxed">{f.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {detail.usage?.length ? (
        <section aria-labelledby="try-title" className={wrap}>
          <div className="mx-auto max-w-6xl">
            <TwoVoiceHeading id="try-title" label={t.usage} statement={t.asides.usage[0]} aside={t.asides.usage[1]} />
            <ul className="mt-10 space-y-3">
              {detail.usage.map((u) => (
                <li key={u.command} className="overflow-hidden soft-raised rounded-app bg-inset text-foreground">
                  <pre className="overflow-x-auto border-b border-border px-6 py-4 font-mono text-[0.8125rem]">
                    <code>
                      <span aria-hidden className="select-none text-subtle">$ </span>
                      {u.command}
                    </code>
                  </pre>
                  <p className="px-6 py-4 text-[0.9375rem] leading-relaxed text-muted">{u.description}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* The close, as the home page's: one coral block, one statement, one
          way on. Ink on coral is 6.6:1. */}
      <section className={wrap}>
        <div className="mx-auto flex max-w-6xl flex-col gap-8 soft-raised rounded-app bg-coral-mark px-6 py-10 text-ink sm:px-12 sm:py-14 md:flex-row md:items-end md:justify-between">
          <h2 className="text-balance text-[clamp(2rem,4.2vw,3.25rem)] leading-[1.04]">
            <span className="soft-emboss font-punch font-extrabold tracking-[-0.04em]">{close[0]}</span>{" "}
            <span className="block font-punch font-light tracking-[-0.035em]">{close[1]}</span>
          </h2>
          <a
            href={project.href}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex min-h-12 max-w-full shrink-0 items-center gap-2 self-start rounded-full bg-ink px-6 text-[0.9375rem] font-semibold text-paper-white transition-transform hover:-translate-y-0.5 motion-reduce:transition-none md:self-auto"
          >
            <span className="truncate">{project.href.replace(/^https?:\/\//, "")}</span>
            <ArrowUpRightIcon aria-hidden className="size-4 shrink-0" />
            <span className="sr-only">{t.newTab}</span>
          </a>
        </div>
      </section>
    </>
  );
}
