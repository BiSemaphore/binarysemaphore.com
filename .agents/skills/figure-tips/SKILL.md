---
name: figure-tips
description: Add or change a section figure in the AI guide and give every part of it a tip (the hover or tap note). Use when a chapter needs a new figure (path, compare, tree, quadrant or overlap), when a figure's labels change, or when a test says a part has no tip. Covers the figure kinds, where they live, the Tip component's rules and the test that holds them.
---

# Figure tips

Section figures are data, drawn by shared components, so a chapter names a
figure instead of containing one.

- **The data:** `SECTION_FIGURES` in `src/lib/section-figures.ts`, keyed by
  name. A chapter uses one with `<Diagram name="ch7-loop" />`; `Diagram`
  (`src/components/ai-stack/diagrams/index.tsx`) draws a hand-made diagram
  when the name is in `DIAGRAMS`, otherwise the section figure.
- **The kinds** (`diagrams/figure-kinds.tsx`):
  - `path`: ordered `moments` (`label`, optional `detail`, `mark`
    go/stop/key, `tip`). Non-empty by type.
  - `compare`: `left` and `right` sides, each with `lines`.
  - `tree`: a `root` node with `children`, each node `{ text, tip }`.
  - `quadrant`: two `cols`, two `rows`, four `cells`.
  - `overlap`: two or three `sets` and a `centre` (`centreTip`).
- **Every part has a tip.** A tip is one or two plain sentences, at most 160
  characters, that adds something the label does not say (a number, a
  consequence, a common mistake), never the label reworded.
  `tests/lib/section-figures.test.ts` walks every figure (trees recursively)
  and fails on any part without one.

## How a tip behaves (`diagrams/tip.tsx`)

`Tipped`, `textOf` and `tipOf` read a part that may or may not carry a tip.
A tipped part is a button (`aria-describedby`) in HTML figures, or a
`<g role="button" tabIndex={0}>` with a `<desc>` in SVG ones. Enter and Space
toggle it; touch toggles on click; the bubble is measured and flips below
when it would run under the header (72px). Tests:
`tests/components/diagram-tip.test.tsx`.

## Adding a figure

1. Add the entry to `SECTION_FIGURES` with real values from the chapter,
   and a tip on every part.
2. Name it in the chapter body (`guide-chapter` skill to publish).
3. Run `npx vitest run tests/lib/section-figures.test.ts` and look at the
   chapter with `shoot.mjs` at both widths, light and `--dark`: figures sit
   on white paper and keep ink type in dark mode.

Edit the TypeScript by hand: this repo does not run Prettier over `.ts`, and
reformatting `section-figures.ts` wholesale buries the change in the diff.
