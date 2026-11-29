---
name: ui-iterate
description: The build, check, correct, repeat loop for any UI work on binarysemaphore (a restyle, a new section, the field look rollout, a page rebuild). Use whenever you build or change something a visitor sees. It walks the work one item at a time and, after every item, runs the error, design, accessibility, performance, copy and security checks before moving on. Use with the design-system skill (what the look is) and git-hooks (how to commit).
---

# UI iterate: build, check, correct, repeat

The rule this skill enforces: **never stack a second change on a first one
that has not passed the checks.** One small item, then the whole gate, then
the next item. A failure found at item 2 costs minutes; found after item 9 it
costs an afternoon of untangling.

Scripts live next to this file. Screenshots and any other output go to the
session scratchpad, never the repo (`.gitignore` does not cover them).

```
.claude/skills/ui-iterate/check.sh      static gate + diff checks (errors, copy, security, hygiene)
.claude/skills/ui-iterate/shoot.mjs     runtime gate: screenshots + console, network, overflow, a11y, contrast
.claude/skills/ui-iterate/contrast.mjs  WCAG ratio for token pairs, before you pick a colour
```

## 0. Before the first line of code

1. **Branch.** One feature branch, one PR (`git checkout -b feat/<name>` from
   an up to date `main`). Never commit to `main`.
2. **Read the sources of truth**, in this order: `docs/brand.md`, the
   `design-system` skill, and for anything in the field look the reference in
   `~/workspace/inode-studio` (see "Field look" below). For any Next.js API you
   touch, read its page under `node_modules/next/dist/docs/` first; this Next
   has breaking changes from what you remember.
3. **Write the item list** before building. An item is one component or one
   section, small enough to check in a single screenshot pair. Put tokens and
   shared primitives first, then each surface top to bottom. Say the list to
   the user in one short message if it is more than five items.
4. **Pick colours with numbers, not eyes.** Run
   `node .claude/skills/ui-iterate/contrast.mjs` (field tokens by default, or
   pass `#fg #bg` pairs). Anything under 4.5:1 for body text is out.

## 1. The loop (per item)

```
build the item ──> check.sh ──> shoot.mjs ──> look ──> pass? ──> next item
      ^                │            │           │
      └──── fix ───────┴────────────┴───────────┘   (max 3 rounds, then ask)
```

**a. Build** the smallest version of the item. Copy goes in `src/lib/site.ts`,
never inline in a component. Colours come from tokens, never hex in a
component (SVG figure fills are the one exception, and they live in one file).

**b. Static gate.** `bash .claude/skills/ui-iterate/check.sh`. It runs lint,
typecheck and unit tests, then reads the diff against `origin/main` for the
copy, security and hygiene rules below. `FAIL` lines block; `WARN` lines need a
sentence from you on why they are fine, or a fix.

**c. Runtime gate.** With `npm run dev` running (background it; reuse one
already on :3000):

```
node .claude/skills/ui-iterate/shoot.mjs --out <scratchpad>/shots --routes / /projects
```

Every route renders at 1440x900 and 390x844 with reduced motion, and once
without it to catch animation errors. It reports console errors, failed
requests, horizontal overflow (and the element causing it), heading structure,
images without `alt`, unnamed links and buttons, tap targets under 44px on
the phone pass, and text whose contrast against its painted background is
under the WCAG floor. Text sitting straight on an image or the leaf light is
listed as `ON-IMAGE` because a script cannot measure it: check those by eye.

**d. Look.** Open the PNGs with Read. Compare against the reference frame side
by side, not from memory. Use the design rubric below. Write down what is off
in one line each.

**e. Correct.** Fix the worst thing first, then go back to **b**. Never skip
**b** after a fix: half of all regressions come from the fix.

**f. Stop rule.** Three rounds on the same problem without progress means the
approach is wrong. Stop and tell the user what you tried and what you think the
options are.

## 2. The final gate (once, before the PR)

1. `bash .claude/skills/ui-iterate/check.sh --full` (adds `npm run build`, and
   `npm audit` when dependencies changed).
2. `shoot.mjs` over **every** route the change can reach, not only the one you
   built. Shared components (header, footer, tokens) reach everything: include
   `/threads`, a thread, `/engineers`, `/projects`, `/contact`, `/learn`.
3. `npm run test:e2e` if the smoke specs cover what you touched (they assert
   the home `h1` and the header links).
4. Update the docs the change makes wrong: `docs/brand.md`, the
   `design-system` skill, the token section of `AGENTS.md`, and
   `~/.claude/binary-semaphore-brand.md` for brand changes.
5. `git status`: nothing untracked that you did not mean to add.
6. Commit with the `git-hooks` conventions; never `--no-verify`. Open the PR
   with the before and after screenshots described (not committed).

## 3. Checklists

### Errors
- Lint, typecheck, unit tests, build all clean. No new warnings left unread.
- No console errors or failed requests on any route at either width.
- No hydration warnings. A server component must not read `window`; a client
  component (`"use client"`) must not import server-only modules.

### Design (every item)
- Matches the reference by side by side comparison, at both widths.
- Tokens only. One accent role per colour; no new colour without a token.
- Spacing is generous and consistent with neighbours; nothing touches an edge
  on the phone (16px minimum gutter).
- Hierarchy: one thing is clearly the most important on each screen.
- Light and dark both checked where the surface has both. A forced theme
  (the field look is always dark) hides the theme toggle there.

### Field look (when the surface uses it)
Reference, read before building: `~/workspace/inode-studio/brand/references/studies/field-style.png`,
`18-inspired.png`, `videos/shorts/inference-01/cover-reel.png`, and the code in
`explainer/frames/themes/{field,notebook,punch}.{css,js}`.
- Deep green field, cream ink. Leaf light is a soft drifting background, never
  behind body text without a sheet fill under the text.
- Notebook sheets: straight ruled edges that run past each other at the
  corners. Never a rounded box, never a drop shadow, never a card grid.
- Mint for section lines and proof, yellow marker for links and highlights.
  Red (`#E8483B`) for lines and strikes only, never text; red text is `#FF9B8A`.
- At most three items per sheet. One brush or punch line per screen. Lists
  of more go in a `<BorderBox>`, not a bigger sheet.
- Page chrome (breadcrumbs, title, tabs) sits in `<PageHead>`, on flat green,
  never straight on the leaf light.
- Figures are small: scale contrast is the point. They are decoration
  (`aria-hidden`), never the only carrier of meaning.
- No stamps, badges, gradient text, pop effects, or logos that do not carry
  meaning.

### Accessibility
- Exactly one `h1` per page; headings do not skip levels.
- Every text colour 4.5:1 on its background (3:1 for 24px+, or 18.66px+ bold).
- Visible focus on every interactive element (the outline uses `--accent`).
- Decorative SVG and images are `aria-hidden` or have `alt=""`; meaningful
  images have real `alt`.
- Links and buttons have a name a screen reader can say. Phone tap targets
  are 44px or more.
- All motion is gated behind `prefers-reduced-motion`.

### Performance
- Fonts through `next/font` only, never a stylesheet link. Accent faces
  (brush, hand, doodle) use `preload: false`; preloading every face once took
  thread LCP to 3.7s on mobile.
- Decorative images are WebP in `public/`, under 60KB each, with fixed sizes so
  nothing shifts. The LCP element on a page should be text, not decoration.
- Animate only `transform` and `opacity`. Decoration is CSS, not JavaScript.

### Copy
- No em or en dashes, no emojis, anywhere (code and comments included). The
  repo owner's editorial MDX is the only exception.
- Never "local-first". No slogans, no salesy benefit-speak, nothing invented:
  every claim on the page must be true today.
- Copy lives in `src/lib/site.ts`.

### Security
- No new third-party origins. Fonts are self-hosted by `next/font`; images are
  local. A new `remotePatterns` host needs a reason in the PR.
- No `dangerouslySetInnerHTML`, `innerHTML`, `eval` or `new Function` for new
  content. The theme script in `layout.tsx` is the one sanctioned inline
  script; do not add another (it would block a future CSP).
- External links use `rel="noreferrer noopener"` with `target="_blank"`.
- Never touch the access gates in passing: `src/app/admin/**`,
  `src/utils/supabase/**`, `src/lib/learn/**` access rules, `supabase/migrations/**`,
  `proxy.ts`/middleware, and the `headers()` block in `next.config.ts`. A style
  change that needs one of them is a separate, explicit change.
- No secrets in client code or the diff (`.env*` stays untracked; the service
  role key never reaches a `"use client"` file).
- No new dependency without asking. If one is added, `npm audit` it.

### Repo hygiene
- Screenshots, probes and scratch scripts stay in the scratchpad.
- Generated files (`src/content/notebooks/**`) are never edited by hand.
