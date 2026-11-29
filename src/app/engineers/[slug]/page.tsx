import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { team, getTeamMember, site, type TeamMember } from "@/lib/site";
import {
  formatEventDate,
  groupStints,
  latestEvent,
  memberBuilds,
  memberFacts,
} from "@/lib/team";
import { Header } from "@/components/header";
import { JsonLd, personJsonLd } from "@/components/json-ld";
import { Footer } from "@/components/footer";
import { DeskPage } from "@/components/desk/desk-page";
import { HandLoop } from "@/components/desk/hand-loop";
import { buttonClass } from "@/components/field/button";
import { Reveal } from "@/components/reveal";
import {
  GitHubIcon,
  LinkedInIcon,
  MailIcon,
} from "@/components/icons";
import { SectionNav } from "@/components/team-member/section-nav";
import { ProfileSection } from "@/components/team-member/section";
import { StudioBuildCard } from "@/components/team-member/studio-build-card";
import { Carousel } from "@/components/team-member/carousel";
import { CardTile, TrayCard } from "@/components/team-member/tray-card";
import { Experience } from "@/components/team-member/experience";
import { Credentials } from "@/components/team-member/credentials";
import { Events } from "@/components/team-member/events";

type Params = { slug: string };

// Only slugs returned here exist; anything else 404s.
export const dynamicParams = false;

export function generateStaticParams() {
  return team.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const member = getTeamMember(slug);
  if (!member) return {};

  const title = `${member.name}, ${member.role}`;
  const description =
    member.bio?.[0] ?? member.description ?? `${member.name} at ${site.wordmark}`;
  return {
    title: member.name,
    description,
    openGraph: { title, description },
    twitter: { card: "summary_large_image", title, description },
    alternates: { canonical: `/engineers/${slug}` },
  };
}

// Static class names so Tailwind sees them; indexed by fact count.
const factCols = ["", "", "sm:grid-cols-2", "sm:grid-cols-3", "sm:grid-cols-4"];

const chip =
  "rounded-full bg-background px-3 py-1.5 font-mono text-xs text-subtle ring-1 ring-inset ring-border";

/** "github.com/shahid-io/beeline" from a URL, for a card's tray footer. */
function repoLabel(href: string | undefined): string {
  if (!href) return "Private";
  try {
    const url = new URL(href);
    return `${url.host.replace(/^www\./, "")}${url.pathname.replace(/\/$/, "")}`;
  } catch {
    return href;
  }
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0] ?? "")
    .join("")
    .toUpperCase();
}

function Hero({ member }: { member: TeamMember }) {
  const [firstName, ...restName] = member.name.split(/\s+/);
  const latest = latestEvent(member);
  return (
    <header className="grid items-center gap-14 lg:grid-cols-[1fr_auto] lg:gap-20">
      <div>
        <p className="font-label text-[0.8125rem] font-bold uppercase tracking-[0.14em]">{member.role}</p>
        <h1 className="mt-4 font-aside text-[clamp(3.25rem,8vw,6rem)] font-light leading-[0.98] tracking-[-0.035em]">
          <HandLoop>{firstName}</HandLoop> {restName.join(" ")}
        </h1>
        {member.description ? (
          <p className="mt-6 max-w-[52ch] font-aside text-[clamp(1.25rem,2.2vw,1.5rem)] font-light italic leading-snug">{member.description}</p>
        ) : null}

        <div className="mt-8 flex flex-wrap gap-3">
          {member.email ? (
            <a href={`mailto:${member.email}`} className={buttonClass("primary", "text-ink")}>
              <MailIcon className="h-4 w-4" />
              Email {firstName}
            </a>
          ) : null}
          {member.linkedin ? (
            <a href={member.linkedin} target="_blank" rel="noreferrer noopener" className={buttonClass("default")}>
              <LinkedInIcon className="h-4 w-4" />
              LinkedIn
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ) : null}
          {member.github ? (
            <a href={member.github} target="_blank" rel="noreferrer noopener" className={buttonClass("default")}>
              <GitHubIcon className="h-4 w-4" />
              GitHub
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ) : null}
        </div>

        {latest ? (
          <a href="#events" className="mt-8 inline-block max-w-full rotate-[-1.5deg]" style={{ filter: "drop-shadow(0 10px 10px rgb(40 30 10 / 0.25))" }}>
            <span className="desk-curl block bg-sticky px-4 pt-3 pb-6 text-ink">
              <span className="block font-label text-[0.6875rem] font-bold uppercase tracking-[0.14em]">{site.engineersPage.latest}:</span>
              <span className="mt-1 block font-typed text-sm">
                {latest.name}, {formatEventDate(latest)} <span aria-hidden>&darr;</span>
              </span>
            </span>
          </a>
        ) : null}
      </div>

      <div className="relative mx-auto w-fit rotate-2 lg:mx-0">
        <span aria-hidden className="desk-tape -top-3 left-1/2 z-[1] -translate-x-1/2 -rotate-6" />
        <div className="desk-object bg-paper-white p-3 pb-12">
          {member.avatar ? (
            <Image
              src={member.avatar}
              alt={member.avatarAlt ?? member.name}
              width={288}
              height={288}
              priority
              className="h-56 w-56 object-cover sm:h-64 sm:w-64"
            />
          ) : (
            <span aria-hidden className="flex h-56 w-56 items-center justify-center bg-mist font-aside text-6xl text-ink sm:h-64 sm:w-64">
              {initials(member.name)}
            </span>
          )}
        </div>
        {member.focus ? (
          <span className="desk-object absolute -bottom-4 -left-8 -rotate-6 rounded-full bg-marker px-4 py-1.5 font-hand text-2xl leading-none text-ink">
            {member.focus.toLowerCase()}
          </span>
        ) : null}
      </div>
    </header>
  );
}

export default async function TeamMemberPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const member = getTeamMember(slug);
  if (!member) notFound();

  const builds = memberBuilds(member);
  const facts = memberFacts(member);
  const stints = groupStints(member.experience);
  const certs = member.certifications ?? [];

  // Every section the page can show, in order. Only those with data render,
  // and the rail and the "01" numbering are both derived from this list.
  const sections: { id: string; label: string; title?: string; body: ReactNode }[] = [];

  if (builds.length > 0) {
    sections.push({
      id: "building",
      label: `Building at ${site.wordmark}`,
      body: (
        <>
          <Carousel
            label={`Things ${member.name.split(/\s+/)[0]} builds here`}
            itemClassName="flex-[0_0_20rem] sm:flex-[0_0_24rem]"
            items={builds.map((project) => ({
              key: project.name,
              node: <StudioBuildCard project={project} />,
            }))}
          />
          <p className="mt-4 text-sm leading-6 text-muted">
            How these tools work is written up in{" "}
            <Link
              href="/threads"
              className="font-medium text-accent-strong underline-offset-4 hover:underline"
            >
              threads
            </Link>
            .
          </p>
        </>
      ),
    });
  }

  if (member.bio && member.bio.length > 0) {
    const [lead, ...rest] = member.bio;
    sections.push({
      id: "about",
      label: "About",
      body: (
        <div className="space-y-5">
          <p className="font-display text-xl leading-9 text-foreground sm:text-2xl sm:leading-10">
            {lead}
          </p>
          {rest.map((para, i) => (
            <p key={i} className="text-base leading-8 text-muted">
              {para}
            </p>
          ))}
        </div>
      ),
    });
  }

  if (stints.length > 0) {
    sections.push({
      id: "experience",
      label: "Experience",
      body: <Experience stints={stints} />,
    });
  }

  if (member.events && member.events.length > 0) {
    sections.push({
      id: "events",
      label: "Events & community",
      body: <Events events={member.events} />,
    });
  }

  if (member.projects && member.projects.length > 0) {
    sections.push({
      id: "projects",
      label: builds.length > 0 ? "Other projects" : "Projects",
      body: (
        <Carousel
          label={builds.length > 0 ? "Other projects" : "Projects"}
          itemClassName="flex-[0_0_19rem] sm:flex-[0_0_22rem]"
          items={member.projects.map((proj) => ({
            key: proj.name,
            node: (
              <TrayCard href={proj.href} footer={repoLabel(proj.href)}>
                <div className="flex items-center gap-3">
                  <CardTile label={proj.name} />
                  <h3 className="font-display text-lg font-bold tracking-tight text-foreground">
                    {proj.name}
                  </h3>
                </div>
                {proj.description ? (
                  <p className="mt-3 line-clamp-4 text-sm leading-6 text-muted">
                    {proj.description}
                  </p>
                ) : null}
              </TrayCard>
            ),
          }))}
        />
      ),
    });
  }

  if (member.skillGroups && member.skillGroups.length > 0) {
    sections.push({
      id: "skills",
      label: "Skills",
      body: (
        <dl className="divide-y divide-border rounded-panel border border-border bg-card px-6 shadow-soft">
          {member.skillGroups.map((group) => (
            <div
              key={group.title}
              className="py-5 sm:grid sm:grid-cols-[8.5rem_1fr] sm:gap-6"
            >
              <dt className="pt-1.5 text-sm font-semibold text-foreground">
                {group.title}
              </dt>
              <dd className="mt-3 sm:mt-0">
                <ul className="flex flex-wrap gap-1.5">
                  {group.items.map((skill) => (
                    <li key={skill} className={chip}>
                      {skill}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      ),
    });
  } else if (member.skills && member.skills.length > 0) {
    sections.push({
      id: "skills",
      label: "Focus areas",
      body: (
        <ul className="flex flex-wrap gap-2">
          {member.skills.map((skill) => (
            <li key={skill} className={chip}>
              {skill}
            </li>
          ))}
        </ul>
      ),
    });
  }

  if ((member.education && member.education.length > 0) || certs.length > 0) {
    sections.push({
      id: "education",
      label: certs.length > 0 ? "Education & certifications" : "Education",
      body: <Credentials member={member} />,
    });
  }

  return (
    <DeskPage>
      <JsonLd data={personJsonLd(member)} />
      <Header />

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 pb-20 lg:px-10">
        <nav className="pt-10 pb-10 text-sm" aria-label="Breadcrumb">
          <Link
            href="/engineers"
            className="inline-flex min-h-11 items-center gap-2 font-typed text-muted transition-colors hover:text-ink"
          >
            <span aria-hidden="true">&larr;</span> engineers
          </Link>
        </nav>

        <Hero member={member} />

        {facts.length >= 2 ? (
          <Reveal>
            <dl
              className={`desk-object mt-16 grid grid-cols-2 gap-px bg-ink/20 ${factCols[facts.length] ?? "sm:grid-cols-4"}`}
            >
              {facts.map((fact) => (
                <div key={fact.label} className="flex flex-col-reverse bg-paper-white px-6 py-5 text-ink">
                  <dt className="mt-1 font-label text-[0.6875rem] font-bold uppercase tracking-[0.14em]">{fact.label}</dt>
                  <dd className="font-aside text-4xl font-light tracking-[-0.02em] sm:text-5xl">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        ) : null}

        <div className="mt-16 grid gap-12 lg:grid-cols-[13rem_1fr] lg:gap-16">
          <aside className="hidden lg:block">
            <div className="sticky top-24">
              <SectionNav items={sections.map(({ id, label }) => ({ id, label }))} />
            </div>
          </aside>

          <div className="min-w-0 space-y-20">
            {sections.map((section, i) => (
              <ProfileSection
                key={section.id}
                id={section.id}
                index={i + 1}
                label={section.label}
                title={section.title}
              >
                {section.body}
              </ProfileSection>
            ))}

            <Reveal>
              <section className="bg-coral-mark px-6 py-10 text-ink sm:px-10">
                <h2 className="desk-torn -rotate-1 bg-paper-white px-6 py-5 font-aside text-[clamp(1.5rem,3vw,2.25rem)] font-light italic leading-tight">
                  Need a hand with something?
                </h2>
                <p className="mt-6 max-w-2xl text-base leading-7">{site.services.lead}</p>
                <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
                  <Link href="/#contact" className="inline-flex min-h-11 items-center font-label text-sm font-bold uppercase tracking-[0.2em] underline underline-offset-4">
                    Write to us
                  </Link>
                  <Link href="/#projects" className="inline-flex min-h-11 items-center font-label text-sm font-bold uppercase tracking-[0.2em] underline underline-offset-4">
                    See what we have built
                  </Link>
                </div>
              </section>
            </Reveal>

            <div className="border-t border-border pt-8">
              <Link
                href="/engineers"
                className="inline-flex min-h-11 items-center gap-2 font-typed text-sm text-muted transition-colors hover:text-ink"
              >
                <span aria-hidden="true">&larr;</span> the other engineers
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </DeskPage>
  );
}
