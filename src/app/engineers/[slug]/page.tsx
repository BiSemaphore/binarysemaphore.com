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

// One soft tile behind the portrait, as on the about page and the list.
const TONE = ["bg-mist", "bg-sage"];

const pill =
  "inline-flex h-12 items-center gap-2 rounded-full px-5 text-[0.9375rem] font-semibold transition-colors";

function Hero({ member, index }: { member: TeamMember; index: number }) {
  const [firstName] = member.name.split(/\s+/);
  const latest = latestEvent(member);
  return (
    <header className="grid items-center gap-8 lg:grid-cols-[1fr_auto] lg:gap-16">
      <div>
        <p className="flex items-center gap-2.5 font-mono text-sm text-subtle">
          <span aria-hidden className="size-2 rounded-full bg-coral-mark" />
          {member.role}
          {member.focus ? `, ${member.focus.toLowerCase()}` : ""}
        </p>
        {/* The name alone is the heading; the description is its second
            voice, drawn beside it but read as its own paragraph. */}
        <h1 className="soft-emboss mt-5 text-balance font-punch text-[clamp(2.75rem,6.4vw,5.25rem)] font-extrabold leading-[1] tracking-[-0.05em] text-foreground">
          {member.name}
          {member.description ? <span aria-hidden>,</span> : null}
        </h1>
        {member.description ? (
          <p className="mt-1 max-w-[30ch] text-balance font-punch text-[clamp(1.5rem,3vw,2.5rem)] font-light leading-[1.15] tracking-[-0.02em] text-foreground">
            {member.description}
          </p>
        ) : null}

        <div className="mt-8 flex flex-wrap gap-3">
          {member.email ? (
            <a href={`mailto:${member.email}`} className={`${pill} bg-foreground text-background hover:bg-foreground/85`}>
              <MailIcon className="size-4" />
              Email {firstName}
            </a>
          ) : null}
          {member.linkedin ? (
            <a href={member.linkedin} target="_blank" rel="noreferrer noopener" className={`${pill} border border-border text-foreground hover:bg-inset`}>
              <LinkedInIcon className="size-4" />
              LinkedIn
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ) : null}
          {member.github ? (
            <a href={member.github} target="_blank" rel="noreferrer noopener" className={`${pill} border border-border text-foreground hover:bg-inset`}>
              <GitHubIcon className="size-4" />
              GitHub
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ) : null}
        </div>

        {latest ? (
          <p className="mt-6 text-sm text-muted">
            <span className="font-semibold text-foreground">{site.engineersPage.latest}: </span>
            <a href="#events" className="underline decoration-border underline-offset-4 hover:decoration-foreground">
              {latest.name}, {formatEventDate(latest)}
            </a>
          </p>
        ) : null}
      </div>

      {/* On a phone the portrait comes first and small, so the screen opens on
          who this is; from lg it sits beside the name, large. */}
      <div className={`order-first flex size-24 items-center justify-center overflow-hidden rounded-[1.25rem] text-ink sm:size-40 lg:order-none lg:size-64 lg:soft-raised rounded-app ${TONE[index % TONE.length]}`}>
        {member.avatar ? (
          <Image src={member.avatar} alt={member.avatarAlt ?? member.name} width={288} height={288} priority className="size-full object-cover" />
        ) : (
          <span aria-hidden className="font-punch text-3xl font-extrabold tracking-[-0.04em] lg:text-6xl">
            {initials(member.name)}
          </span>
        )}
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
        // Plain lists, not chip clouds: a group's skills read as one line.
        <dl className="divide-y divide-border border-y border-border">
          {member.skillGroups.map((group) => (
            <div key={group.title} className="py-4 sm:grid sm:grid-cols-[9rem_1fr] sm:gap-6">
              <dt className="text-sm font-semibold text-foreground">{group.title}</dt>
              <dd className="mt-1 text-[0.9375rem] leading-relaxed text-muted sm:mt-0">{group.items.join(", ")}</dd>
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
        <p className="text-[0.9375rem] leading-relaxed text-muted">{member.skills.join(", ")}</p>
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
            className="inline-flex min-h-11 items-center gap-2 font-medium text-muted transition-colors hover:text-foreground"
          >
            <span aria-hidden="true">&larr;</span> Engineers
          </Link>
        </nav>

        <Hero member={member} index={Math.max(0, team.findIndex((m) => m.slug === member.slug))} />

        {facts.length >= 2 ? (
          <Reveal>
            <dl className={`mt-14 grid grid-cols-2 gap-x-6 gap-y-6 border-y border-border py-8 ${factCols[facts.length] ?? "sm:grid-cols-4"}`}>
              {facts.map((fact) => (
                <div key={fact.label} className="flex flex-col-reverse">
                  <dt className="mt-1 text-sm text-subtle">{fact.label}</dt>
                  <dd className="font-punch text-[clamp(2.25rem,5vw,3.25rem)] font-extrabold leading-none tracking-[-0.05em] text-foreground">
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

            {/* Help on request, as a quiet card: a consequence of the work, never a pitch. */}
            <section aria-labelledby="hand-title" className="soft-raised rounded-app p-6 sm:p-10">
              <h2 id="hand-title" className="text-balance text-[clamp(1.75rem,3.4vw,2.5rem)] leading-[1.05] text-foreground">
                <span className="soft-emboss font-punch font-extrabold tracking-[-0.04em]">Need a hand</span>{" "}
                <span className="font-punch font-light tracking-[-0.035em]">with something?</span>
              </h2>
              <p className="mt-4 max-w-2xl text-[0.9375rem] leading-relaxed text-muted">{site.services.lead}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/contact" className={`${pill} bg-foreground text-background hover:bg-foreground/85`}>
                  Write to us
                </Link>
                <Link href="/products" className={`${pill} border border-border text-foreground hover:bg-inset`}>
                  See what we have built
                </Link>
              </div>
            </section>

            <div className="border-t border-border pt-8">
              <Link
                href="/engineers"
                className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-foreground"
              >
                <span aria-hidden="true">&larr;</span> The other engineers
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </DeskPage>
  );
}
