import Image from "next/image";
import Link from "next/link";
import { site, type TeamMember } from "@/lib/site";
import { formatEventDate, latestEvent, memberBuilds, memberFacts } from "@/lib/team";
import { GitHubIcon, LinkedInIcon, MailIcon } from "@/components/icons";

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0] ?? "")
    .join("")
    .toUpperCase();
}

const icon = "relative z-10 inline-flex size-11 items-center justify-center text-ink/70 transition-colors hover:text-ink";

/**
 * An engineer as an ID card on the desk (refs 106, 109): the portrait taped
 * on with their focus as a tilted sticker, the name in light serif, the role
 * in label caps, facts as typed form lines, builds as small typed pills, and
 * the latest event on a sticky note stuck to the corner. The card is one
 * link to the profile; the social icons sit above it.
 */
export function IdCard({ member, index }: { member: TeamMember; index: number }) {
  const t = site.engineersPage;
  const facts = memberFacts(member);
  const builds = memberBuilds(member);
  const latest = latestEvent(member);
  const summary = member.bio?.[0] ?? member.description;

  return (
    <article
      style={{ "--tilt": index % 2 ? "1.2deg" : "-1.2deg", "--settle": index % 2 ? "-7deg" : "7deg" } as React.CSSProperties}
      className="desk-settle group relative transition-[rotate] duration-300 md:rotate-[var(--tilt)] md:hover:rotate-0"
    >
      <div className="desk-object relative bg-paper-white p-6 text-ink sm:p-8">
        <div className="flex items-start justify-between gap-6">
          <div className="min-w-0">
            <p className="font-label text-[0.6875rem] font-bold uppercase tracking-[0.18em]">
              No. {String(index + 1).padStart(2, "0")} · {member.role}
            </p>
            <h2 className="mt-3 font-aside text-[clamp(2.25rem,4vw,3rem)] font-light leading-none tracking-[-0.02em]">
              <Link href={`/engineers/${member.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
                {member.name}
              </Link>
            </h2>
          </div>
          <div className="relative shrink-0 rotate-3">
            <span aria-hidden className="desk-tape -top-2.5 left-1/2 z-[1] h-5 w-14 -translate-x-1/2 -rotate-6" />
            {member.avatar ? (
              <Image
                src={member.avatar}
                alt={member.avatarAlt ?? member.name}
                width={160}
                height={160}
                className="desk-object size-28 border-4 border-paper-white object-cover sm:size-32"
              />
            ) : (
              <span aria-hidden className="desk-object flex size-28 items-center justify-center border-4 border-paper-white bg-mist font-aside text-4xl sm:size-32">
                {initials(member.name)}
              </span>
            )}
            {member.focus ? (
              <span className="desk-object absolute -bottom-3 -left-6 -rotate-6 whitespace-nowrap rounded-full bg-marker px-3 py-1 font-hand text-lg leading-none">
                {member.focus.toLowerCase()}
              </span>
            ) : null}
          </div>
        </div>

        {summary ? <p className="mt-6 max-w-[56ch] text-[0.9375rem] leading-relaxed text-muted">{summary}</p> : null}

        {facts.length ? (
          <dl className="mt-5">
            {facts.map((f) => (
              <div key={f.label} className="flex items-baseline gap-3 border-b border-ink/40 py-2">
                <dt className="font-label text-[0.6875rem] font-bold uppercase tracking-[0.14em]">{f.label}:</dt>
                <dd className="font-typed text-sm">{f.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}

        {builds.length ? (
          <p className="mt-5 font-typed text-sm">
            <span className="font-label text-[0.6875rem] font-bold uppercase tracking-[0.14em]">{t.builds}: </span>
            {builds.map((b) => b.name).join(", ")}
          </p>
        ) : null}

        <div className="mt-6 flex items-center justify-between gap-4">
          <span aria-hidden className="desk-hl-low font-hand text-2xl">
            {t.profile}
          </span>
          <div className="-mr-3 flex">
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
        <span aria-hidden className="pointer-events-none absolute -inset-1.5 hidden outline-2 outline-ink group-has-[h2_a:focus-visible]:block" />
      </div>

      {latest ? (
        <div style={{ filter: "drop-shadow(0 10px 10px rgb(40 30 10 / 0.25))" }} className="relative z-[2] -mt-6 mr-4 ml-auto w-56 rotate-3 sm:absolute sm:-right-6 sm:-bottom-24 sm:m-0">
          <p className="desk-curl bg-sticky px-4 pt-3 pb-6 text-ink">
            <span className="block font-label text-[0.6875rem] font-bold uppercase tracking-[0.14em]">{t.latest}:</span>
            <span className="mt-1 block font-typed text-sm leading-snug">
              {latest.name}, {formatEventDate(latest)}
            </span>
          </p>
        </div>
      ) : null}
    </article>
  );
}
