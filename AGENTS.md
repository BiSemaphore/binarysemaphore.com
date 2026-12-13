<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

<!-- END:nextjs-agent-rules -->

# Binary Semaphore site

Marketing/portfolio site for **Binary Semaphore**, a small software team working
across AI, distributed systems, and developer tools. Next.js App Router +
Tailwind CSS v4, MDX for long-form posts ("threads"), deployed on Vercel.

**Brand identity, copy voice, and design language are canonical in
[`docs/brand.md`](docs/brand.md):**

@docs/brand.md

The sections below cover only how those rules apply in _this_ repo (commands,
file layout, the exact tokens/utilities, deploys).

## Commands

- `npm run dev` — local dev server
- `npm run build` — production build
- `npm run lint` — ESLint
- `npm run typecheck` — `tsc --noEmit`

Run `lint` and `typecheck` before committing; CI runs both.

## The wiki log and releases

[`docs/wiki/`](docs/wiki/README.md) is the record of what changed and why.
Read `docs/wiki/now.md` at the start of a session; it says what is live, in
flight and next.

- **Every pull request adds an entry to `docs/wiki/log.md`** in the same pull
  request (`## [YYYY-MM-DD] kind | area | what changed (#PR)`, then a few
  lines on what and why). CI's "Wiki log" job fails a code change without one.
  Content published from the admin, hand-applied migrations, Discord changes
  and incidents get an entry too: they leave no trace in git.
- **Keep `todo.md` current in every pull request**: tick what the pull
  request finishes (with its number) and add anything it finds. It is the
  checklist Shahid uses to recheck the work (his rule, 2026-12-12). Its "In
  progress" section names every open pull request and branch, and is
  rewritten at every merge so `main` shows what is moving.
- **Keep `now.md` true** when something goes live, starts or stops. A decision
  that changes how we build gets a numbered record in `docs/wiki/decisions/`;
  a bug that taught us something goes in `lessons.md`.
- **Releases:** a `chore/release-vX.Y.Z` pull request turns the log entries
  since the last tag into a `CHANGELOG.md` section, bumps `package.json`, and
  is tagged on merge. Cut one whenever shipped entries are waiting, at the
  latest at the end of every working session. The `wiki-release` skill walks
  the log, `todo.md`, the rebase of two open pull requests and a release.
- **Pull requests** are assigned to the owner (`--assignee shahid-io`) and
  carry no AI attribution: no co-author trailers, no "generated with" lines,
  in commits, descriptions or squash messages.

## Structure

- `src/app/`: routes (`/`, `/threads`, `/threads/[slug]`, `/products`, `/products/[slug]`, the old `/projects` URLs redirect), `layout.tsx`, `globals.css`.
- `src/components/` — section + UI components (hero, features, projects, team, contact, footer, header, decoration, reveal, doodle, icons).
- `src/lib/site.ts`: the **single source of truth** for all site copy, links, the `team` array, and `projects`. Edit copy here, not in components. One exception: the short labels drawn inside an illustration (`wait()`, `model`, `6 → 7` in `product-art.tsx` and `threads/thread-art.tsx`) are part of the drawing and live with it.
- Threads live in Postgres, read by `src/lib/threads.ts` on every request. There
  is **no cache layer**: `unstable_cache` + `revalidateTag` was built, measured,
  and found never to invalidate, so an edit took an hour to reach a reader. Do
  not reintroduce it without a probe that proves invalidation. The note at the
  top of `src/lib/threads.ts` has the method. There is no `src/content/threads/` any more: the MDX moved in
  a one-way sync and the files were deleted. A body is compiled at request time by
  `src/lib/mdx/runtime.tsx`, whose plugin list must stay in step with the one in
  `next.config.ts` (Turbopack takes plugin names, the runtime takes functions).
- `/ai-stack` is a guide in parts, chapters and sections, read at the reader's
  own pace: **no weeks, hours or schedules anywhere** (owner's rule; a test
  enforces it). Its structure (parts, chapters, maths notes, checklist,
  glossary) is `src/lib/ai-stack.ts`; each chapter's prose is a `documents`
  row (collection `chapter`, scope `ai-stack`) read by `src/lib/chapters.ts`
  and edited at Chapters in the admin. A chapter body may use
  `<Diagram name="..." />` (the registry in
  `src/components/ai-stack/diagrams/index.tsx`: every diagram explains the
  mechanism with real values, never decoration) and `<Term t="...">` (plain
  meanings from the glossary). Maths (`$...$`) is typeset by KaTeX for
  chapters only (`MdxBody math`), so a dollar sign in a thread stays a dollar.
  Write and publish a chapter with the `guide-chapter` skill, and figures
  and their tips with `figure-tips`.
- `src/lib/learn.ts` — reads the study notebook catalog from Postgres, serving
  `learn.binarysemaphore.com` (`src/app/learn/`). The `notebooks` table is the
  catalog; this file holds the types, the three editions and the lecture series,
  which are configuration rather than content. Access rules live in
  `src/lib/learn/`; the PDFs live in Supabase Storage, not in git. Section prose
  is still generated MDX under `src/content/notebooks/` (from the `learnings`
  repo) and is the last content not in the database.
- `src/content/notebooks/*/*.mdx` — notebook sections, **generated** by
  `scripts/sync-notebooks.mjs` from the `learnings` repo. Never hand-edit them,
  and never let Prettier near them. Same MDX pattern as threads. Read
  [`docs/learn.md`](docs/learn.md) before touching the gate or adding a notebook.
- `src/lib/learn/topics.ts` — reads the topic tree from Postgres: 23 subjects on
  the rail, 93 channels in the sidebar, browsed at `/topics` in a Discord-style
  shell. Subjects and channels are both managed from the admin, so this file is
  a reader, not a source; `src/content/topics/` and `topic-source.ts` are gone.
  The tree comes from the `topic_tree` view (**no body column**, so every
  channel is listed whether or not it has prose) and a body from `documents`
  (published-only). Channels are named after situations, never syllabus steps,
  and the `channel_slugs_are_situations` constraint enforces that, because a
  test cannot see a channel typed into a form. The shell is the one part of
  `learn` on a black canvas; everything else stays white. Read
  [`docs/topics.md`](docs/topics.md) before touching the shell.

### Where a component goes

- `src/components/*.tsx` — shared primitives used by more than one area
  (`tooltip`, `photo`, `reveal`, `icons`, `annotate`, `doodle`, `listbox`, which replaces every native select).
- `src/components/<area>/` — anything only one area uses (`learn/`, `resume/`,
  `auth/`). Nest further only when a subtree earns it, as `learn/topics/` does.

The test is who imports it, not what it is about. A component imported from one
place under `src/app/<area>` belongs in `components/<area>`.

Route boundaries exist at the root: `error.tsx`, `global-error.tsx` and
`not-found.tsx`. Add a nested `error.tsx` only where a subtree needs to fail
differently from the rest of the site.

### The database

Schema lives in `supabase/migrations/`, applied with the Supabase CLI
(`npx supabase db push`). It is the only source of truth: the old
`supabase/schema.sql` mirror is gone, and content is never seeded by a
migration. Read [`docs/database.md`](docs/database.md) before adding a table.

Four rules from it that are easy to get wrong:

- **RLS filters rows; it does not grant table access.** A policy without a
  matching `grant` produces "permission denied for table ...".
- **Slugs use the `public.slug` domain**, and are unique within a `scope` (the
  subject for a channel, the notebook for a section, null for a thread), never
  globally.
- **`private` is not exposed to PostgREST**, so nothing in it has a URL. Reach
  it with `src/utils/supabase/admin.ts` through a `security definer` function,
  never by exposing the schema.
- **Being able to sign in must never imply being an admin.** Signup is global
  and the email provider is on, so anyone can get an account. The gate is a row
  in `private.admins`, checked by `is_admin()`.

### root.binarysemaphore.com

The admin, built and live. Routes live under `src/app/admin/`, served at
`root.binarysemaphore.com` and at `/admin` elsewhere; use `adminBase()` for
links and redirects, never a hard-coded `/admin`, or the subdomain gets
`/admin/admin`. Read [`docs/admin.md`](docs/admin.md).

Three rules that are easy to break:

- **Being able to sign in must never imply being an admin.** The gate is a row
  in `private.admins` and `is_admin()` in every write policy, never the
  subdomain, which is routing. `binarysemaphore.com/admin` and any preview URL
  reach the same tree on purpose.
- **The `(workspace)` layout gates, `admin/layout.tsx` does not.** Login and
  denied live under `/admin` too, and a gate above them would need a path
  exception.
- **Postgres is the source of truth for content, not git.** Threads, the topic
  tree and the notebook catalog have all moved and their files are deleted.

Runtime MDX evaluation makes an admin compromise a code-execution problem, which
is why `private.admins` stays tiny. Recorded in
[`docs/database.md`](docs/database.md).

## Discord admin MCP (`tools/discord-admin-mcp`)

A local MCP server, registered in `.mcp.json` as `discord-admin`, that manages
the Discord server's channels, roles, and permissions. It is its own package:
root lint and typecheck skip `tools/`, so run `npm run check` and `npm test`
inside it. Setup is in its README.

When using it:

- Call `snapshot_server` and show the complete plan (every channel, role, and
  permission change) before any change touching more than one channel or role.
  Wait for approval.
- Ask before each `delete_channel`, `delete_role`, `remove_member_role`,
  `update_server_settings`, or `send_message`, even inside an approved plan.
- Never put the bot token anywhere but `tools/discord-admin-mcp/.env`.

## Design system — repo tokens (rationale and palette concept in `docs/brand.md`; see `globals.css`)

- Palette tokens drive Tailwind utilities: `bg-coral`, `text-accent-strong`, etc. Candy panels: `coral`, `blue`, `violet`, `sun`.
- Radii: `rounded-card` / `rounded-panel` / `rounded-blob`. Shadow: `shadow-soft`.
- Font utilities: `font-display` (Bricolage Grotesque), `font-sans` (Inter), `font-mono` (JetBrains Mono), `font-doodle` (Shantell Sans), `font-hand` (Mynerve on desk pages, self-hosted in `components/desk/fonts/`; Caveat elsewhere and as the fallback).
- Motion: scroll-reveal via `<Reveal>` (IntersectionObserver), gated behind `prefers-reduced-motion`.
- **The field look** (`src/app/styles/field.css`, `src/components/field/`): a
  page opts in by wrapping itself in `<FieldPage>`; the home page is the first.
  `:root:has(.field)` swaps the tokens for the whole document (and outranks
  `.dark`), squares every radius, and hides the theme toggle. The field faces
  load from `components/field/fonts.ts`, so other routes never fetch them.
  Utilities: `bg-field`, `bg-punch`, `text-cream`, `text-marker`, `text-mint`,
  `border-divide`, `bg-thread`, `text-warn`; `font-punch`, `font-brush`,
  `font-note`, `font-sheet`; the `field:` variant for shared components that
  must adapt. Build with `<Sheet>`, `<SheetHeading>`, `<HandNote>`,
  `<InkFigure>`. Rules and rationale in `docs/brand.md`; the visual rules
  every page follows are in **`docs/design-principles.md`** (lists as
  objects, one ground with paper on top, three voices of type). The
  GitHub-pattern kit in the same folder (`<PageHead>`, `<BorderBox>`,
  `<Label>`, `<Tabs>`, ...) is for app screens only (account, login, the
  resume app), never a showcase page.
- **Dark mode on the new look** (`styles/desk.css`): white stays the default;
  a visitor who chooses dark gets `:root.dark:has(.desk)`. Paper surfaces
  (white figures, the pastel tiles, coral, `bg-paper`, `bg-inset text-ink`,
  the sticky quote) keep the light tokens for everything drawn on them, and
  `--ink`/`--paper-white` swap on the dark page itself, so ink on paper stays
  dark and ink on the desk turns light. Prose takes `--foreground`, never
  `--ink`, and a new paper colour joins the list in desk.css. Check both with
  `shoot.mjs --dark`.
- **The navigation** (`src/components/header-nav.tsx` on desktop,
  `src/components/tab-bar.tsx` below md, both rendered by `Header`), from
  the icons of Shahid's navbar reference (2026-12-14): every place is a
  plain line icon with a very tiny name under it, and the current place is a
  heavier icon with its name in full ink. Nothing around or behind any item:
  no pill, no capsule, no key, no raised effect (all tried, all rejected).
  On desktop the icons sit straight in the header and the theme and account
  controls are plain icons too. On phones they sit in a plain floating white
  bar (`.nav-bar`, a rounded rectangle) with Home, AI, Products, Threads,
  More; More is a native `<dialog>` sheet with the rest of `site.nav`. Icons
  come from `src/components/nav-icons.ts`, keyed by each item's `icon`. Ask
  Shahid before changing it. Before designing any page, read the
  **`app-feel` skill**.
- **No native selects, dropdowns or date pickers** (Shahid's rule): they open
  the operating system's menu. Use `<Listbox>` (`src/components/listbox.tsx`,
  the WAI-ARIA select-only combobox) or build our own; no new dependency
  without asking. The last native select (the old `select.tsx`) is gone;
  `<Listbox>` has `label`, `name`, `placeholder` and a compact size. Section headings in the
  new look use `<TwoVoiceHeading>` (`src/components/two-voice-heading.tsx`).
- **UI work goes through the `ui-iterate` skill**: one item at a time, then
  `check.sh` (errors, copy, security) and `shoot.mjs` (screens, contrast,
  overflow, a11y) before the next item.
- Pen marks (`src/components/annotate.tsx`): `<Underline>`, `<Circle>`, `<Box>`,
  `<Strike>`, `<Highlight>`, `<Bold>`, available in any MDX. Geometry lives in
  `annotate/shapes.tsx` (server-renderable); `annotate.tsx` adds only the
  scroll-triggered draw, and `annotate/static.tsx` renders the same shapes
  already drawn for the admin preview. Add a mark to the record in `shapes.tsx`,
  not as a new component. Each takes `color` (a brand
  token like `sun` or `blue`, or any CSS colour), `weight`
  (`thin|regular|bold`), `speed` (`quick|normal|slow`) and `delay` in ms for
  staggering. `<Highlight>` swaps `weight` for `opacity`, `height`
  (`text|line`) and `tilt`. All optional: with none, output is unchanged from
  before the props existed, which `tests/components/annotate.test.tsx` asserts.
  The admin's MDX preview renders server-safe stand-ins that honour `color` but
  not the drawing animation.

## Copy voice

Canonical rules in `docs/brand.md` (imported above). Repo note: `src/lib/site.ts` is the single source of truth for copy; edit there, not in components.

## Deploys

- Source of truth is GitHub `main`. CI/CD lives in `.github/workflows/ci.yml`: `quality` (lint + typecheck) on every PR/push, plus `deploy-preview` (PRs) and `deploy-production` (push to `main`) via the Vercel CLI.
- Requires repo secrets: `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`.
- Vercel's native Git auto-deploy is **disabled** via `vercel.json` (`git.deploymentEnabled: false`) so the GitHub Action is the only deployer (avoids double deploys). Do not re-enable it unless you also remove the deploy jobs.
