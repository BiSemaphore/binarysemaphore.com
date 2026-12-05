---
name: design-system
description: Binary Semaphore's visual language (Tailwind v4 tokens, colors, radii, fonts, component patterns). Use when building or restyling UI so new components match the existing look instead of inventing styles.
---

# Binary Semaphore design system

Tokens are defined in `src/app/globals.css` (`:root`, `.dark`, and the
`@theme inline` block that maps them to Tailwind utilities). Always use the
tokens/utilities below; do not hardcode hex values in components.

## The field look (the direction; read first)

New and moved pages use the field look; the light palette further down is for
pages not yet moved. The rules are in `docs/brand.md` ("Design language: the
field"); the build loop and its checks are in the `ui-iterate` skill.

- **Opt in:** wrap the page in `<FieldPage>` (`components/field/field-page.tsx`).
  `styles/field.css` then re-tokens the whole document through
  `:root:has(.field)`: field green `#0c3a21`, cream ink `#f7f3da`, muted
  `#d9d6be`, subtle `#b9b8a0`, accent = yellow marker `#f8eb44`, radii 0, no
  shadow, no theme toggle.
- **Extra tokens:** `field`, `punch` (`#0b452c`, flat hero green), `cream`,
  `marker`, `mint` (`#caffa6`), `divide` (`#9ed9a8`, section lines), `thread`
  (`#e8483b`, lines and strikes only), `warn` (`#ff9b8a`, red text).
- **Fonts:** `font-punch` (Inter 900, the huge lowercase line), `font-brush`
  (Mansalva, one line per page), `font-sheet` (Bricolage 800 headings),
  `font-hand` (Caveat leads), `font-note` (Patrick Hand SC hand notes).
- **Pieces:** `<Sheet>` + `<SheetRule>` (ruled sheet and mint lines),
  `<SheetHeading>`, `<HandNote>` (note with a drawn arrow, in the flow),
  `<InkFigure pose>` (tiny cream figures), `<PunchScene>`, `<BrandMark>`.
  Classes: `field-marker` (yellow marker link), `field-strike`, `field-pen`.
- **Read `docs/design-principles.md` first.** It decides how a page looks
  (objects on one ground, three voices of type). The kit below is for app
  screens only, never a showcase page.
- **The app-screen kit** (GitHub's patterns, field skin), for account, login
  and the resume app: `<PageHead>` (breadcrumbs, `h1`, actions and `<Tabs>` on a flat green
  band), `<BorderBox>` with `<BorderBoxHeader>`, `<BorderBoxRow>`, `<BorderBoxFooter>`, `<Label tone>`
  and `<Counter>`, `<Tabs>` (current tab underlined with the thread),
  `<Breadcrumbs>`, `<Blankslate>` (empty state with a figure), `<Timeline>`
  (ordered, on the thread), `<ButtonLink variant>` / `buttonClass()`
  (primary marker, default outlined, invisible; all 44px tall). Tokens:
  `border-border-strong` (a box's outline), `bg-inset` (header and footer
  rows). Type on dense surfaces stays on `text-xs`, `text-sm`, `text-base`,
  `text-xl`, `text-3xl`/`4xl`; spacing on the 4px steps 1, 2, 3, 4, 6, 8, 10,
  12.
- **Shared components** adapt with the `field:` variant (see `wordmark.tsx`)
  instead of forking.
- **Legibility:** text never sits straight on the leaf light. Put it on a
  sheet or on flat green. `shoot.mjs` measures it against the leaf's brightest
  colour, declared on the leaf as `data-backdrop-light`.

## The light look (pages not yet moved)

## Palette (light; `.dark` overrides exist)

- `--background` `#f6f6f4` (warm cream canvas) -> `bg-background`
- `--foreground` `#111111` (near-black ink) -> `text-foreground`
- `--muted` `#525252`, `--subtle` `#999999` -> `text-muted`, `text-subtle`
- `--border` `#e6e6e6` -> `border-border`
- `--card` `#ffffff`, `--card-hover` `#fafafa` -> `bg-card`, `hover:bg-card-hover`
- Dark contrast bands: `--band` `#111`, `--band-deep` `#1e1e1e`,
  `--band-border` -> `bg-band`, `border-band-border` (used for hero panel,
  contact band, footer)
- Brand accent: `--accent` / `--coral` `#a80000` (deep red) ->
  `bg-coral`, `text-accent-strong`. This is the only brand accent; no rainbow
  gradients.

## Radii, shadow, fonts

- Radii: `rounded-card` (1.25rem), `rounded-panel` (2rem), `rounded-blob`
  (2.5rem). Shadow: `shadow-soft`.
- Fonts: `font-display` (Inter Tight, headlines), `font-sans` (Plus Jakarta
  Sans, body/UI), `font-mono` (JetBrains Mono, labels/code), `font-doodle` /
  `font-hand` for occasional accents.
- Phone app shell and the reference rules: see the `app-feel` skill. App
  surfaces (tab bar, More sheet, candy cards) use `rounded-app` and the
  pastel papers (`bg-mist`, `bg-sage`, `bg-sticky`, `bg-lavender`,
  `bg-pear`) with `text-ink`.
- Every face is hosted in `src/fonts/` (latin subset, licence beside it) and
  loaded with `next/font/local`. Never import `next/font/google`: its build-time
  fetch kept failing Vercel builds, and `tests/fonts.test.ts` rejects it.

## Component patterns

- **Section wrapper:** `<section id="..." className="section scroll-mt-20">` with
  an inner `<div className="mx-auto w-full max-w-7xl px-6 lg:px-10">`. The
  `.section` class supplies vertical rhythm.
- **Section heading:** use the `<SectionHeading label title />` component (mono
  eyebrow + doodle-underlined display `h2`). Dedicated pages use `<PageIntro>`.
- **Primary button:** `bg-foreground text-background` pill/lozenge,
  `rounded-lg` or `rounded-full`, `text-sm font-semibold`, with an
  `ArrowUpRightIcon` and a subtle hover translate.
- **Card:** `rounded-panel border border-border bg-card shadow-soft`.
- **Chip/tag:** `rounded-full border border-border px-3 py-1 font-mono text-sm`.
- **Images:** render through `<Photo>` (object-cover, lazy, blur-up).

## Motion

Scroll reveals use `<Reveal>` (IntersectionObserver). All motion is gated behind
`prefers-reduced-motion` in `globals.css`. No heavy animation libraries.

## Theme

Class-based dark mode (`.dark` on `<html>`). **Default theme is light**; dark
applies only when the visitor explicitly toggles it (see the inline script in
`layout.tsx`). Keep components legible in both themes (e.g. dark logos sit on a
white tile).
