import Image from "next/image";
import Link from "next/link";
import { site, type Project, type ProjectDetail } from "@/lib/site";
import { DeskHeading } from "@/components/desk/heading";
import { HandLoop } from "@/components/desk/hand-loop";
import { Note } from "@/components/desk/note";
import { StepsPath } from "@/components/desk/steps-path";
import { buttonClass } from "@/components/field/button";
import { tiltFor, type Tone } from "@/components/desk/tones";

const wrap = "px-4 py-14 sm:px-8 sm:py-16";
const NOTE_TONES: Tone[] = ["sticky", "mist", "sage", "lavender", "marigold", "pear"];

/**
 * A product page in the desk look: the product named in light serif with one
 * hand loop, its statements on a pastel sheet (or its picture taped up), what
 * it is next to a typed index card of facts, screenshots as taped polaroids,
 * how it works on the dashed path, what it does as notes, commands as typed
 * slips, and a torn strip to close.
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

  return (
    <>
      <header className="px-4 pt-10 pb-12 sm:px-8 sm:pt-14">
        <div className="mx-auto max-w-5xl">
          <Link href={`${linkBase}/projects`} className="inline-flex min-h-11 items-center gap-2 font-typed text-sm text-muted hover:text-ink">
            <span aria-hidden>&larr;</span> {t.back}
          </Link>
          <p className="mt-6 font-label text-[0.8125rem] font-bold uppercase tracking-[0.14em]">
            {project.kind ?? t.label}
            {project.status ? <span className="ml-3 bg-marker px-1.5">{project.status}</span> : null}
          </p>
          <h1 className="mt-3 font-aside text-[clamp(3.5rem,10vw,7.5rem)] font-light lowercase leading-[0.95] tracking-[-0.04em]">
            <HandLoop>{project.name}</HandLoop>
          </h1>
          <p className="mt-6 max-w-[52ch] font-aside text-[clamp(1.375rem,2.4vw,1.75rem)] font-light italic leading-snug">{detail.lede}</p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            {liveUrl ? (
              <a href={liveUrl} target="_blank" rel="noreferrer noopener" className={buttonClass("primary", "text-ink")}>
                {t.visit} {project.name}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : null}
            <a href={project.href} target="_blank" rel="noreferrer noopener" className={buttonClass(liveUrl ? "default" : "primary", liveUrl ? "" : "text-ink")}>
              {isRepo ? t.github : `${t.open} ${project.name}`}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            <p className="font-typed text-xs text-muted">{project.tags.join(" · ")}</p>
          </div>
        </div>
      </header>

      {detail.statements?.length ? (
        <section aria-label={project.name} className={wrap}>
          <div className="mx-auto max-w-5xl">
            <div className="desk-object relative -rotate-1 bg-sticky px-8 py-10 text-ink sm:px-14 sm:py-14">
              <span aria-hidden className="desk-tape -top-3 left-12 -rotate-6" />
              {detail.statements.map((s) => (
                <p key={s} className="font-aside text-[clamp(1.75rem,4vw,3rem)] font-light leading-tight tracking-[-0.02em]">
                  {s}
                </p>
              ))}
              {project.slug === "inode" ? (
                <p className="desk-object mt-8 inline-block max-w-full rotate-1 bg-paper-white px-4 py-2 font-mono text-sm break-all">
                  $ go install github.com/shahid-io/inode@latest
                </p>
              ) : null}
            </div>
          </div>
        </section>
      ) : project.image ? (
        <section aria-label={project.name} className={wrap}>
          <div className="relative mx-auto max-w-4xl rotate-1">
            <span aria-hidden className="desk-tape -top-3 left-1/2 z-[1] -translate-x-1/2 -rotate-3" />
            <Image
              src={project.image}
              alt={`${project.name} preview`}
              width={1200}
              height={627}
              priority
              sizes="(max-width: 768px) 100vw, 896px"
              className="desk-object aspect-[1200/627] w-full border-8 border-paper-white object-cover"
            />
          </div>
        </section>
      ) : null}

      <section aria-labelledby="overview-title" className={wrap}>
        <div className="mx-auto grid max-w-5xl gap-12 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div>
            <DeskHeading id="overview-title" label={t.overview} statement={project.tagline} />
            <div className="mt-6 space-y-4">
              {detail.overview.map((para, i) => (
                <p key={i} className="max-w-[64ch] text-[1.0625rem] leading-relaxed text-muted">
                  {para}
                </p>
              ))}
            </div>
          </div>
          <aside aria-label={t.facts} className="self-start lg:mt-8">
            <div className="desk-object rotate-1 bg-paper-white p-6 text-ink">
              <p className="font-label text-sm font-bold uppercase tracking-[0.16em]">{t.facts}</p>
              <dl className="mt-3">
                {detail.facts.map((f) => (
                  <div key={f.label} className="border-b border-ink/60 py-2.5 last:border-b-0">
                    <dt className="font-label text-[0.6875rem] font-bold uppercase tracking-[0.14em]">{f.label}:</dt>
                    <dd className="mt-0.5 font-typed text-sm">{f.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </aside>
        </div>
      </section>

      {detail.screenshots?.length ? (
        <section aria-labelledby="shots-title" className={wrap}>
          <div className="mx-auto max-w-5xl">
            <DeskHeading id="shots-title" label={t.screenshots} statement={`${project.name},`} aside={t.asides.shots} />
            <ul className="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
              {detail.screenshots.map((shot, i) => (
                <li key={shot.src} style={{ rotate: tiltFor(i, 1, 2.5) }} className="desk-settle relative">
                  <span aria-hidden className="desk-tape -top-3 left-1/2 z-[1] h-5 w-16 -translate-x-1/2 -rotate-3" />
                  <div className="desk-object bg-paper-white p-3 pb-10">
                    <div className="relative aspect-square">
                      <Image src={shot.src} alt={shot.alt} fill sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 300px" className="object-cover" />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {detail.howItWorks?.length ? (
        <section aria-labelledby="how-title" className={wrap}>
          <div className="mx-auto max-w-5xl">
            <DeskHeading id="how-title" label={t.howItWorks} statement={t.asides.how[0]} aside={t.asides.how[1]} />
            <StepsPath steps={detail.howItWorks.map((s) => ({ title: s.step, body: s.body }))} />
          </div>
        </section>
      ) : null}

      <section aria-labelledby="does-title" className={wrap}>
        <div className="mx-auto max-w-5xl">
          <DeskHeading id="does-title" label={t.capabilities} statement={t.asides.does[0]} aside={t.asides.does[1]} />
          <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {detail.features.map((f, i) => (
              <li key={f.title}>
                <Note title={f.title} tone={NOTE_TONES[i % NOTE_TONES.length]} tilt={tiltFor(i, 4, 2)}>
                  {f.body}
                </Note>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {detail.usage?.length ? (
        <section aria-labelledby="try-title" className={wrap}>
          <div className="mx-auto max-w-5xl">
            <DeskHeading id="try-title" label={t.usage} statement={t.asides.usage[0]} aside={t.asides.usage[1]} />
            <ul className="mt-10 space-y-6">
              {detail.usage.map((u, i) => (
                <li key={u.command} style={{ rotate: i % 2 ? "0.4deg" : "-0.4deg" }} className="desk-slide desk-object bg-paper-white text-ink">
                  <pre className="overflow-x-auto border-b border-dashed border-ink/40 px-5 py-4 font-mono text-[0.8125rem]">
                    <code>
                      <span aria-hidden className="select-none text-muted">$ </span>
                      {u.command}
                    </code>
                  </pre>
                  <p className="px-5 py-3 font-typed text-sm leading-relaxed">{u.description}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <section className={wrap}>
        <div className="mx-auto max-w-3xl bg-coral-mark px-6 py-12 text-center text-ink sm:px-10">
          <p className="desk-torn mx-auto -rotate-2 bg-paper-white px-6 py-5 font-aside text-[clamp(1.5rem,3.2vw,2.25rem)] font-light italic leading-tight">
            {isRepo ? t.close.repo : t.close.live}
          </p>
          <a href={project.href} target="_blank" rel="noreferrer noopener" className="mt-7 inline-flex min-h-11 items-center font-label text-sm font-bold uppercase tracking-[0.2em] break-all underline underline-offset-4">
            {project.href.replace(/^https?:\/\//, "")}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      </section>
    </>
  );
}
