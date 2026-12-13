/**
 * Shapes for everything in `src/lib/site.ts`.
 *
 * Split out because site.ts had grown to 1,821 lines: 302 of types followed
 * by a single object literal. Types change for different reasons than copy
 * does, and separating them means a copy edit no longer shows up in the same
 * diff as a shape change.
 */

import type { DiagramName } from "@/components/ai-stack/diagrams";
import type { Moment } from "@/components/ai-stack/diagrams/figure-kinds";
import type { errorCopy } from "@/lib/site/error-copy";

export type ProjectDetail = {
  /** One-sentence summary shown under the title on the detail page. */
  lede: string;
  /** Punchy brand statements shown as a bold band near the top. */
  statements?: string[];
  /** Intro paragraphs. */
  overview: string[];
  /** Numbered "how it works" pipeline steps. */
  howItWorks?: { step: string; body: string }[];
  /** Deep-dive sections. */
  features: { title: string; body: string }[];
  /** Example commands with explanations. */
  usage?: { command: string; description: string }[];
  /** Quick-fact sidebar (label/value pairs). */
  facts: { label: string; value: string }[];
  /** Optional screenshot gallery (square images, paths under /public). */
  screenshots?: { src: string; alt: string }[];
};

export type Project = {
  name: string;
  tagline: string;
  description: string;
  tags: string[];
  /** GitHub repository URL. */
  href: string;
  /** Optional banner image (path under /public), ~1.9:1 aspect. */
  image?: string;
  /**
   * Which drawing in `components/product-art` stands for it, when it has no
   * slug of its own (Learn, which is an offer rather than a product).
   */
  art?: string;
  /** The product's own logo, a square SVG under /public: shown beside its
   *  name and as the tab icon on its page. Letters stand in where it has none.
   *  A 180px PNG of it sits beside it under the same name, for home screens. */
  mark?: string;
  /** Optional: shown as a small monospace label on the card, e.g. "v0.3". */
  status?: string;
  /** What kind of thing it is, in plain words ("cli", "web app"), for the object label. */
  kind?: string;
  featured?: boolean;
  /** A short hand-written margin note beside the project on field pages. */
  note?: string;
  /** When set, the card links to /products/<slug> and a detail page is built. */
  slug?: string;
  /** When set, the product is served at <subdomain>.binarysemaphore.com. */
  subdomain?: string;
  /** Long-form content for the detail page. */
  detail?: ProjectDetail;
};

export type TeamEvent = {
  name: string;
  kind: "hackathon" | "workshop" | "meetup" | "conference";
  /** Who ran it. */
  host?: string;
  /**
   * ISO date: "2026-09-13", or "2026-09" / "2026" when the day is not known.
   * For a recurring meetup, when attendance began.
   */
  date: string;
  /** For a recurring meetup, the year attendance ended, e.g. "2026". */
  until?: string;
  /** Venue and city, e.g. "ThoughtWorks, Gurugram". */
  location?: string;
  /** What happened there, one plain sentence. */
  note?: string;
  /** Public event page or the repo of what was built. */
  href?: string;
  /** Event poster or photo under /public, shown square on the left of the card. */
  cover?: string;
  /** Host logo under /public, shown as a small badge on the cover. */
  logo?: string;
};

export type TeamMember = {
  name: string;
  /** URL slug for the detail page (/engineers/<slug>). */
  slug: string;
  /** Primary title/role — edit freely. */
  role: string;
  /** Optional second line: the broader hat / contribution they wear. */
  focus?: string;
  /** Short one-line description shown on the card. */
  description?: string;
  /** Square avatar (path under /public). Falls back to initials when unset. */
  avatar?: string;
  /** Alt text for the avatar. Required when `avatar` is set. */
  avatarAlt?: string;
  /** Longer bio paragraphs for the detail page. DRAFT — edit freely. */
  bio?: string[];
  /** Skills / focus areas shown as chips on the detail page. */
  skills?: string[];
  /** Skills grouped by area. Takes over from `skills` when present. */
  skillGroups?: { title: string; items: string[] }[];
  /** Work experience (paste from LinkedIn). Rendered only when present. */
  experience?: {
    role: string;
    company: string;
    /** e.g. "2023 - Present" or "Jun 2022 - Jan 2024". */
    period?: string;
    /** City, country. */
    location?: string;
    summary?: string;
    /** What was actually built there, one line each. */
    highlights?: string[];
    /** Tech used on that role, rendered as small mono chips. */
    stack?: string[];
  }[];
  /** Education. Rendered only when present. */
  education?: {
    degree: string;
    school: string;
    /** e.g. "2021 - 2023". */
    period?: string;
    location?: string;
  }[];
  /**
   * Slugs from `projects` (or "learn") this person builds at the studio,
   * resolved by `getStudioBuild`. Rendered near the top of the detail page as
   * product cards, so the studio's work leads and `projects` below becomes
   * "Other projects". Unknown slugs are skipped.
   */
  builds?: string[];
  /** Projects (paste from LinkedIn). Rendered only when present. */
  projects?: { name: string; description?: string; href?: string }[];
  /** Certifications (paste from LinkedIn). Rendered only when present. */
  certifications?: {
    name: string;
    issuer?: string;
    /** Issue year or date. */
    year?: string;
    href?: string;
  }[];
  /**
   * Hackathons, workshops, meetups and conferences attended, in any order: the
   * page sorts them newest first and shows the latest in the hero. Add one
   * object per event; nothing else needs touching.
   */
  events?: TeamEvent[];
  /** Optional contact / profile links (omit any to hide that icon). */
  email?: string;
  linkedin?: string;
  github?: string;
};

export type CTA = { label: string; href: string };

export type Feature = { title: string; body: string };

export type FeatureItem = { label: string; body: string };

export type Testimonial = { quote: string; name: string; role: string };

/** One tab in the phone's bottom bar. `icon` names a glyph in tab-bar.tsx. */
export type TabItem = {
  href: string;
  label: string;
  icon: "home" | "guide" | "products" | "threads";
};

/** A link in the global header. `external` opens a product on its own subdomain. */
export type NavLinkItem = {
  href: string;
  label: string;
  external?: boolean;
  /** A shorter label for when the header is tight. */
  short?: string;
};

export type FooterColumn = {
  title: string;
  links: { label: string; href: string }[];
};

/**
 * The one-to-one mentorship offer at learn.binarysemaphore.com.
 *
 * TODO(shahid): three things only you can fill in, marked below: the real list
 * of papers you can mentor, how long a session runs and how often, and whether
 * it is paid. There is deliberately no cost language anywhere until you decide.
 */
export type Mentorship = {
  eyebrow: string;
  /** The plain half of the headline. */
  headline: string;
  /** The half set in the handwritten face, as if annotated afterwards. */
  headlineHand: string;
  /** One sentence on the offer, for metadata and cards that link to Learn. */
  summary: string;
  lead: string;
  /**
   * What a student might say they are stuck on, in their words. Shown as
   * torn-off scraps, so these should read like a person talking rather than a
   * syllabus.
   */
  stuckOn: string[];
  /** How it actually works. Three, because more is a process diagram. */
  how: { step: string; body: string }[];
  /**
   * Cal.com booking link. Empty hides the booking button everywhere and the
   * form becomes the way in, so the page is never broken while this is unset.
   */
  bookingUrl: string;
  /** What to bring. */
  bring: string;
  /** Answering "what is this", plainly, in two columns. */
  isThis: string[];
  isNotThis: string[];
  /**
   * Real prompts, quoted from our own Question Bank notebook rather than
   * written for the page. They show the register a session works in: a question
   * you either can answer out loud or cannot.
   */
  sampleQuestions: { question: string; from: string }[];
  /**
   * Three students, described so one of them is recognisably you. The third is
   * the newest and the least written about anywhere: the assignment works, an
   * agent wrote it, and there is nothing behind it to say in a viva.
   */
  profiles: { tag: string; said: string; title: string; body: string }[];
  /**
   * One question taken apart in public. Showing the reasoning is worth more
   * than any number of claims about the reasoning, so this gets real space on
   * the page.
   */
  workedExample: {
    label: string;
    asked: string;
    steps: { title: string; body: string }[];
    verdict: string;
  };
  /**
   * Ten questions you can either answer out loud or cannot. Scored in the
   * browser and never sent anywhere: the point is the reader finding out, not
   * us finding out.
   */
  selfCheck: {
    title: string;
    lead: string;
    questions: { question: string; tag: string }[];
    note: string;
  };
  /**
   * The AI section. Not prompt tips: what is actually happening between the
   * question and the answer, in the same register as the rest of the page.
   */
  ai: {
    label: string;
    title: string;
    lead: string;
    /** The pipeline, drawn left to right. Four stages, because five is a lecture. */
    stages: { name: string; body: string }[];
    /** Index cards. One honest sentence each, no hedging. */
    glossary: { term: string; body: string }[];
    /** What it cannot do, said plainly, because everyone else skips it. */
    honest: string;
    /** Our own shipped proof, linked rather than described. */
    proof: { body: string; href: string; label: string };
  };
  /**
   * The subjects, drawn as a tree rather than listed as a syllabus. A branch
   * with a `roadmap` slug becomes a link into that map; the rest are still
   * just labels, which is honest until those maps are drawn.
   */
  syllabus: { branch: string; leaves: string[]; roadmap?: string }[];
  /** What an hour actually consists of. Logistics reassure more than pep talk. */
  session: { label: string; body: string }[];
  faq: { q: string; a: string }[];
};

export type SiteConfig = {
  name: string;
  wordmark: string;
  eyebrow: string;
  role: string;
  tagline: string;
  email: string;
  github: string;
  linkedin: string;
  org: string;
  /**
   * Public Discord invite ("" hides every Discord link). Use the permanent
   * invite from Server Settings -> Invites, not a 7-day one from the channel
   * menu, or every link on the site dies after a week.
   */
  discord: string;
  /** Public Instagram profile URL ("" hides Instagram links/feed). */
  instagram: string;
  /** Handle without the @, used for labels. */
  instagramHandle: string;
  formspreeId: string;
  /** Home page section headings, in two voices (docs/design-principles.md). */
  home: {
    work: {
      label: string;
      statement: string;
      aside: string;
      bench: string;
      all: string;
      github: string;
      newTab: string;
      kinds: Record<string, string>;
    };
    areas: { label: string; statement: string; aside: string; more: string };
    steps: { label: string; statement: string; aside: string; start: string };
    faq: { label: string; statement: string; aside: string };
    tools: { label: string; tools: string; ideas: string; ideasLead: string; and: string };
    closing: { statement: string; aside: string };
  };
  /** The engineers list (/engineers) and a profile (/engineers/<slug>). */
  engineersPage: {
    label: string;
    statement: string;
    aside: string;
    lead: string;
    builds: string;
    latest: string;
    profile: string;
    email: string;
  };
  /** The products list (/products) and a product page (/products/<slug>). */
  productsPage: {
    label: string;
    statement: string;
    aside: string;
    lead: string;
    /** The last card on the list, pointing at everything else on GitHub. */
    moreLabel: string;
    moreTitle: string;
    moreLine: string;
    /** Screen-reader text after a link that opens a new tab. */
    newTab: string;
    /** The one-line install command shown under a product's statements. */
    install: Partial<Record<string, string>>;
    back: string;
    visit: string;
    github: string;
    open: string;
    overview: string;
    facts: string;
    screenshots: string;
    howItWorks: string;
    capabilities: string;
    usage: string;
    /** The closing block: a statement and its aside, for open code or a live product. */
    close: { repo: [string, string]; live: [string, string] };
    /** The second voice of each section heading on a product page. */
    asides: { shots: string; how: [string, string]; does: [string, string]; usage: [string, string] };
  };
  /** The threads list (/threads). */
  threadsPage: {
    label: string;
    statement: string;
    aside: string;
    lead: string;
    all: string;
    filterLabel: string;
    tagsField: string;
    back: string;
    related: string;
    allThreads: string;
    newest: string;
    minutes: string;
    more: { title: string; body: string; cta: string };
    empty: { title: string; body: string };
  };
  /** The global header, in the order visitors come for things. */
  nav: NavLinkItem[];
  /**
   * The phone's app shell: four places in a floating bar at the bottom, and a
   * More sheet for the rest of `nav`. Below the md breakpoint this replaces
   * the header menu.
   */
  tabs: {
    items: TabItem[];
    more: { label: string; title: string; close: string; account: string; signIn: string; newTab: string };
  };
  /** The sign-in page, `/login`. */
  loginPage: {
    label: string;
    description: string;
    statement: string;
    aside: string;
    lead: string;
    /** What an account is for: only what it really does today. */
    uses: { title: string; body: string }[];
    usesTitle: string;
    github: string;
    google: string;
    redirecting: string;
    error: string;
    notConfigured: string;
    promise: string;
  };
  /** The signed-in account page, `/account`. */
  accountPage: {
    label: string;
    hello: string;
    aside: string;
    lead: string;
    signedInWith: string;
    signOut: string;
    goTitle: string;
    /** The places an account is for, with where they live. */
    go: { title: string; body: string; href: string }[];
  };
  /** The 404, for every wrong URL on every host. */
  notFoundPage: {
    label: string;
    statement: string;
    aside: string;
    lead: string;
    go: { href: string; title: string; body: string }[];
    /** On an app subdomain, a first tile back to that app's own home. */
    back: Record<string, { title: string; body: string }>;
  };
  /** The route error boundary (error.tsx); see site/error-copy.ts. */
  errorPage: typeof errorCopy;
  /** The contact page (/contact): the form, the other ways, how a message is kept. */
  contactPage: {
    label: string;
    /** The page's meta description. */
    description: string;
    statement: string;
    aside: string;
    lead: string;
    form: {
      title: string;
      name: string;
      email: string;
      message: string;
      hint: string;
      send: string;
      sending: string;
      sent: { title: string; body: string };
      failed: string;
    };
    /** The links themselves come from site.email and site.org. */
    ways: { title: string; email: { title: string; body: string }; github: { title: string; body: string }; discord: { title: string; body: string } };
    kept: string;
    privacy: string;
  };
  /** The about page (/about): the name, the people, how we think. */
  aboutPage: {
    label: string;
    statement: string;
    aside: string;
    lead: string;
    name: {
      label: string;
      statement: string;
      aside: string;
      body: string[];
      figure: { a: string; b: string; value: string; holds: string; waits: string; caption: string };
    };
    people: { label: string; statement: string; aside: string; more: string };
    think: { label: string; statement: string; aside: string; items: { title: string; body: string }[] };
    work: { label: string; href: string };
  };
  mentorship: Mentorship;
  /** Short "how we work" band: a lead line plus a couple of process notes. */
  howWeWork: {
    label: string;
    title: string;
    lead: string;
    steps: { title: string; body: string }[];
  };
  /** Services page: the areas we work in. */
  services: {
    label: string;
    title: string;
    lead: string;
    items: {
      /** URL slug for the detail page (/services/<slug>). */
      slug: string;
      title: string;
      /** Short blurb shown on the card. */
      body: string;
      /** One-line summary at the top of the detail page. */
      lede: string;
      /** Intro paragraphs on the detail page. */
      overview: string[];
      /** "What this involves" sub-areas on the detail page. */
      offerings: { title: string; body: string }[];
      /** The figure beside the overview: a guide diagram by name, or a path
       *  figure drawn from data (diagrams/figure-kinds), with tips. */
      figure:
        | { diagram: DiagramName }
        | { title: string; note: string; moments: [Moment, ...Moment[]] };
      /** Product slugs that show this kind of work (site.projects). */
      products: string[];
      /** Guide chapter slugs that go deeper (src/lib/ai-stack.ts). */
      chapters: string[];
    }[];
    /** Headings and links on a service's page. */
    detail: { offerings: string; built: string; deeper: string; readChapter: string; cta: string; all: string };
  };
  /** Honest at-a-glance facts shown under the hero. */
  stats: { value: string; label: string }[];
  /** Heading over the stats in the home sidebar. */
  statsTitle: string;
  /** Tech stack: logo'd tools (marquee) plus concept items shown as text. */
  techStack: {
    label: string;
    title: string;
    lead: string;
    /** `slug` matches an SVG at /public/tech/<slug>.svg. */
    tools: { slug: string; name: string }[];
    concepts: string[];
    /** Small headings over the two label lists in the home sidebar. */
    toolsLabel: string;
    conceptsLabel: string;
  };
  /** Frequently asked questions (honest Q&A accordion). */
  faq: {
    label: string;
    title: string;
    items: { q: string; a: string }[];
  };
  /**
   * The home hero (.agents/skills/app-feel): a setup line, a headline in two
   * voices (bold sans, then the areas in a light serif italic), one line of
   * substance, and a launcher row of the main places, each with one true
   * number. Numbers come from data, never typed here.
   */
  hero: {
    setup: string;
    /** Set in the bold sans. */
    lead: string;
    /**
     * Handwritten, one line each on wide screens. Each area is written in its
     * own ink (the `area-*` tokens), from the colour family it wears in "What
     * we work on" further down the page.
     */
    areas: (string | { text: string; tone: "ai" | "systems" | "tools" })[][];
    /**
     * One line of substance. Each marked part is one of the fundamentals:
     * set in the foreground with a drawn underline, the rest stays muted.
     */
    subhead: (string | { text: string; mark: true })[];
    primary: CTA;
    secondary: CTA;
    /** Labels for the signal figure: a semaphore's two operations. */
    figure: { wait: string; signal: string };
    launcher: {
      label: string;
      guide: { title: string; unit: string; line: string; href: string };
      products: { title: string; unit: string; line: string; href: string };
      threads: { title: string; line: string; href: string };
      engineers: { title: string; unit: string; line: string; href: string };
    };
  };
  /** Tech "built with" strip under the hero. */
  builtWith: string[];
  /** Studio domains, shown as the 3 use-case columns. */
  capabilities: Feature[];
  /** How we work, shown in the feature showcase. */
  features: Feature[];
  /** Client/company names for the "used by" row (placeholders for now). */
  clients: string[];
  /** Dense capability list grid. */
  featureList: FeatureItem[];
  /** The closing band at the foot of the home page. */
  closing: {
    title: string;
    body: string;
    cta: CTA;
  };
  /** Testimonials wall (placeholders for now). */
  testimonials: Testimonial[];
  /** Footer link columns. */
  footerColumns: FooterColumn[];
  /** Small links beside the copyright. */
  footerLegal: { label: string; href: string }[];
};
