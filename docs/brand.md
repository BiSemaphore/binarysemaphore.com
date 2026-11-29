# Binary Semaphore — Brand Guide

The portable, canonical description of the **Binary Semaphore** (BS) brand:
identity, copy voice, design language, and the conventions we hold across
everything we ship — site, apps, decks, READMEs, social posts.

**Inside this repo** `AGENTS.md` imports this file, so these rules load
automatically for Claude Code / agents; `AGENTS.md` keeps only the repo-specific
specifics (commands, file layout, exact tokens, deploys). This file is also the
version you can carry to **other BS projects** — see
[Using this in other projects](#using-this-in-other-projects).

The full landing-page playbook lives alongside this at
[`docs/yc-landing-page-playbook.md`](./yc-landing-page-playbook.md).

---

## Who Binary Semaphore is

- **Not a company.** Binary Semaphore is a platform where two engineers show
  what they build, host their tools (inode, notchify, resume, learn), write
  threads, and present themselves. Work across **AI, distributed systems, and
  developer tools**.
- People can ask for help or bring a problem, and we take it on. That is a
  consequence of the showcase, never the pitch. No sales framing, no "clients
  and engagements" language, no primary call to action that asks for business.
- Voice is **"we"**: the engineers behind the site, speaking together. Not a
  firm, and not one person. The team page shows who "we" is.

## Positioning & register

- Plain, principled **CS-fundamentals** language used naturally, never as jargon
  name-dropping: reliability, scalability, maintainability; essential vs
  accidental complexity; honest abstractions; Unix philosophy.
- Engineering tone that is **neither thin one-liners nor salesy benefit-speak**.
  Avoid gratuitous acronyms. Applies everywhere, including LinkedIn.
- "YC-startup feel" is welcome, but **borrow the polish, never the credentials.**
  No fake "Backed by YC", invented investor/customer logos, fake user counts, or
  uncovered press. Convey credibility honestly: shipped work, open-source in
  public, real named testimonials, the real team.

## Copy voice — STRICT

- Write like a **human, not AI**. Plain, concrete, slightly conversational.
- **Never use em dashes in copy.** Use commas, periods, parentheses, or rewrite.
  (Exception: a repo owner's editorial MDX prose, which is left alone.)
- **No marketing slogans** ("from brainstorm to production", "engineered into
  real software", etc.). No rainbow gradient-text headlines.
- **Never write "local-first" / "local first"** in BS copy. Use "runs on your
  machine", "on-device", or "offline by default". (Exception: the existing
  `what-local-first-buys-you.mdx` thread.)
- Hero copy: outcome-first, plain, one sentence on what we do. One primary CTA.

## Design language: the field

The brand look is **the field**, the look of our Instagram explainers, approved
for the web in October 2026. It is rolling out page by page: the home page is
in it; every other page still wears the older light look below until it moves.
Reference: `~/workspace/inode-studio/brand/references/studies/` (field-style,
18-inspired) and the reel covers under `videos/shorts/`.

- **The field:** deep forest green lit through leaves: soft, out-of-focus sunlit
  patches drifting very slowly, fine grain over everything. Cream is the ink.
- **Two densities.** A _sheet_ carries the one big idea on a screen: tiny
  figures in a big empty field, lots of space, at most three items. A _box_
  carries the many small things under it (a list of threads, a profile's
  work): GitHub density, rows divided by a hairline, as many rows as the
  content has. A page leads with at most one sheet and puts its lists in
  boxes.
- **Structure follows GitHub, the skin is ours.** Dense pages open the way a
  GitHub repository does: breadcrumbs, a title, actions and tabs on a flat
  green band, then boxes with header rows, labels, counters and empty states.
  The patterns are GitHub's (Primer); the colours, type, squared corners and
  the red thread are the field's. Never copy GitHub's own colours or marks.
- **Notebook sheets:** content sits on sheets whose straight ruled edges run
  past each other at the corners. Never a rounded box, never a drop shadow.
  Mint for section lines and proof, yellow marker for links and highlights.
- **The red thread** joins things in order, and strikes things out. It is a
  line colour only, never text (3.3:1 on green). Red text uses a light warning
  red.
- **Type:** a small setup line plus one huge lowercase punch line with a full
  stop (Inter 900) for a hero; cream brush capitals (Mansalva) for the one line
  that matters; Bricolage Grotesque 800 for sheet headings; Caveat for written
  leads; Patrick Hand SC for small-caps hand notes beside drawn arrows;
  JetBrains Mono for code and stacks.
- **Legibility is measured, not judged:** every text colour is 4.5:1 or more on
  what is actually under it. Text never sits straight on the leaf light, whose
  brightest patch is too light for body text; it sits on a sheet or flat green.
- **Restraint:** no stamps, badges, pop effects, gradient text, or logos that
  carry no meaning. No stock photography.
- **Motion:** the leaf drift and the scroll reveal, both gated behind
  `prefers-reduced-motion`. No animation libraries.

### The older light look (pages not yet moved)

Neutral white canvas, near-black ink, a deep red accent, rounded cards and
panels with a soft shadow, Inter Tight and Plus Jakarta Sans. Do not start new
work in it; move a page to the field instead.

## Tech defaults (BS web/app work)

- Next.js App Router + Tailwind CSS v4, MDX for long-form posts ("threads"),
  deployed on Vercel.
- Backend (when needed): **Supabase** (Postgres + GitHub/Google OAuth) called
  from the Next.js app.
- For this site, the single source of truth for copy/links/team/projects is
  `src/lib/site.ts` — edit copy there, not in components.

## Workflow defaults

- **Git:** always feature-branch + PR. Never push to `main`; `main` only via
  merged PR. Run lint + typecheck before committing.
- Build incrementally; when matching a reference, verify each item against the
  reference before moving on.

---

## Using this in other projects

To make Claude Code apply this brand automatically in a **different** BS repo:

1. Copy or reference this file from the project (e.g. `docs/brand.md`).
2. In that project's `CLAUDE.md` (or `AGENTS.md`), add an import line:
   ```
   @docs/brand.md
   ```
   so the brand context loads with every session.

Prefer a machine-wide setup (any folder, no per-repo wiring)? Add a small
trigger to your **user** memory at `~/.claude/CLAUDE.md`, e.g. "When I'm working
on Binary Semaphore, read this brand guide first," pointing at a local copy.
Note user-level config is per-machine and not shared via git, so the committed
copy in this repo stays the source of truth.
