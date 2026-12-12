import Image from "next/image";
import Link from "next/link";
import { site, type TeamMember } from "@/lib/site";
import { formatEventDate, latestEvent, memberBuilds, memberFacts } from "@/lib/team";
import { ArrowRightIcon, GitHubIcon, LinkedInIcon, MailIcon } from "@/components/icons";

// One soft tile per person behind their portrait, as on the about page.
const TONE = ["bg-mist", "bg-sage"];

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0] ?? "")
    .join("")
    .toUpperCase();
}

const icon = "relative z-10 inline-flex size-11 items-center justify-center rounded-full text-muted transition-colors hover:bg-inset hover:text-foreground";

/**
 * An engineer as one card in the new look (about page language): a portrait
 * on a soft tile, the name in the punch voice, the summary, their numbers
 * large with a small label, builds and the latest event as plain lines. The
 * whole card is one link to the profile; the social links sit above it.
 */
export function EngineerCard({ member, index }: { member: TeamMember; index: number }) {
  const t = site.engineersPage;
  const facts = memberFacts(member);
  const builds = memberBuilds(member);
  const latest = latestEvent(member);
  const summary = member.bio?.[0] ?? member.description;

  return (
    <article className="group relative flex h-full flex-col rounded-app border border-border bg-background p-6 transition-transform duration-300 hover:-translate-y-1 motion-reduce:transition-none sm:p-8">
      <div className="flex items-start gap-5">
        <span className={`flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-[1.25rem] text-ink ${TONE[index % TONE.length]}`}>
          {member.avatar ? (
            <Image src={member.avatar} alt={member.avatarAlt ?? member.name} width={160} height={160} className="size-full object-cover" />
          ) : (
            <span aria-hidden className="font-punch text-[1.75rem] font-extrabold tracking-[-0.04em]">
              {initials(member.name)}
            </span>
          )}
        </span>
        <div className="min-w-0 pt-1">
          <h2 className="font-punch text-[1.75rem] font-extrabold leading-tight tracking-[-0.035em] text-foreground">
            <Link href={`/engineers/${member.slug}`} className="after:absolute after:inset-0 after:rounded-app focus-visible:outline-none">
              {member.name}
            </Link>
          </h2>
          <p className="mt-1 text-sm font-medium text-subtle">
            {member.role}
            {member.focus ? `, ${member.focus.toLowerCase()}` : ""}
          </p>
        </div>
      </div>

      {summary ? <p className="mt-6 text-[0.9375rem] leading-relaxed text-muted">{summary}</p> : null}

      {facts.length ? (
        <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-border pt-5 sm:grid-cols-4">
          {facts.map((f) => (
            <div key={f.label} className="flex flex-col-reverse">
              <dt className="mt-1 text-xs leading-snug text-subtle">{f.label}</dt>
              <dd className="font-punch text-[1.75rem] font-extrabold leading-none tracking-[-0.04em] text-foreground">{f.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}

      <div className="mt-6 space-y-1.5 text-sm leading-relaxed text-muted">
        {builds.length ? (
          <p>
            <span className="font-semibold text-foreground">{t.builds}: </span>
            {builds.map((b) => b.name).join(", ")}
          </p>
        ) : null}
        {latest ? (
          <p>
            <span className="font-semibold text-foreground">{t.latest}: </span>
            {latest.name}, {formatEventDate(latest)}
          </p>
        ) : null}
      </div>

      <div className="mt-auto flex items-center justify-between gap-4 pt-6">
        <span aria-hidden className="inline-flex items-center gap-2 text-sm font-semibold text-foreground">
          {t.profile}
          <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
        </span>
        <div className="-mr-2 flex">
          {member.linkedin ? (
            <a href={member.linkedin} target="_blank" rel="noreferrer noopener" className={icon} aria-label={`${member.name} on LinkedIn (opens in a new tab)`}>
              <LinkedInIcon className="size-4" />
            </a>
          ) : null}
          {member.github ? (
            <a href={member.github} target="_blank" rel="noreferrer noopener" className={icon} aria-label={`${member.name} on GitHub (opens in a new tab)`}>
              <GitHubIcon className="size-4" />
            </a>
          ) : null}
          {member.email ? (
            <a href={`mailto:${member.email}`} className={icon} aria-label={`${t.email} ${member.name}`}>
              <MailIcon className="size-4" />
            </a>
          ) : null}
        </div>
      </div>
      <span aria-hidden className="pointer-events-none absolute inset-0 hidden rounded-app outline-2 outline-offset-4 outline-ink group-has-[h2_a:focus-visible]:block" />
    </article>
  );
}
