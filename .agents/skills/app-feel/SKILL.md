---
name: app-feel
description: What Shahid's December 2026 references teach about making binarysemaphore feel like a mobile app on phones, and clean and inspiring on desktop. Use before designing or reviewing any page, card, list, navigation or illustration, together with design-system (the tokens) and ui-iterate (the loop). Holds the rules drawn from 28 references, where the files are, and the checks a screen must pass.
---

# app-feel: learn from the references, then build like an app

Shahid shared 28 references on 2026-12-04 in three groups: design, illustration,
and mobile. The files live outside the repo (the repo is public and these are
other people's work):

```
~/workspace/references/binarysemaphore/2026-12-pinterest/
  design/01..09.jpg   illus/01..07.jpg   mobile/01..12.jpg
```

Open the ones that bear on the screen you are building, with Read, before you
design it. Compare side by side, never from memory.

His brief: something very clean and high quality whose impact inspires anyone.
**On a phone the site must feel like using a mobile app, not a shrunk web
page.** Illustrations as clean as possible. Your role is learner, decision
maker, developer, tester, quality checker and end user, all at once.

## What the mobile references teach (the big difference)

Read: mobile/10 (Learning list), mobile/11 (Hey, Sandra), mobile/12 (six
candy screens), mobile/08 (card wallet), mobile/06 (21 Sessions),
mobile/01 + 07 (arc picker), mobile/02 (arc index), mobile/03 (winding path).

1. **A place, not a page.** Every phone screen opens with a large title at the
   top left ("Learning", "Manage Your Cards"), with a small context line above
   or below it ("Hey, Sandra / Today, 25 April"). The header is not a nav bar
   with a burger; it is the screen's name.
2. **A floating tab bar at the bottom** (mobile/10, 12): a pill that floats
   above the content with a gap on every side, 4 or 5 thin line icons, no
   labels and no fills (Shahid, 2026-12-04: "who uses filled colors"). The
   current one turns brand blue (`text-brand`) with a small dot under it (Shahid, 2026-12-12: colour, not only a dot). It replaces the hamburger menu as the way between the
   main places. Thumb reach decides this: the controls live at the bottom.
   Respect `env(safe-area-inset-bottom)`.
3. **Chips that scroll sideways** (mobile/10, 11, 12) to filter or switch the
   list below. One row, never wrapping, edge-to-edge with the first chip
   aligned to the content margin.
4. **Lists are stacks of tappable cards.** Each card is a rounded slab
   (radius about 24 to 28px) in one soft candy colour, a title in two lines at
   most, one quiet meta line, and one object at the right (avatar, icon,
   number). The whole card is the tap target. Cards may overlap a little like
   a pile (mobile/10 notches, mobile/08 wallet) so the list reads as objects.
5. **One big number per screen** (mobile/06 "21 Sessions", mobile/12 "95%",
   "62.5"): progress, counts, chapters, shown huge with a small label beside.
   It is real data, never decoration.
6. **Pills for steps or days** (mobile/11 Sun to Thu, mobile/12 MO to SU): a
   row of tall rounded pills, the current one filled black.
7. **Arcs and paths for ordered things** (mobile/01, 02, 03, 07): a curved
   rail with the current item in focus and the rest fading along the curve,
   or a winding line that joins numbered steps. Use for the chapter path.
8. **Paper, when it is warm** (mobile/09, 05): a textured off-white sheet with
   hand-drawn icons, or a receipt in mono caps. One such moment, not a theme.

## What the design references teach

Read: design/01, 02 (type over photo, frosted and tiled panels), 03 and 04
(colour-block card grids), 05, 06, 07 (palettes), 08 (editorial
illustration), 09 (mixed type).

- **Colour comes in soft blocks, not accents.** Palettes from the boards:
  Canvas `#FBFBF8`, Mist `#DBE3E9`, Cornflower `#6AA6DA`, Pear `#E1E5AC`,
  Black; Wasabi `#E9F056`, Orange Topaze `#FF5C34`, Cool Blue `#D7EFFF`,
  Vert Sauge `#AEB8A0`, Cassis `#351E28`; Pistachio `#B9C255`, Frost
  `#E6F1FA`, Iced Denim `#5798D7`. A card takes one; text on it is near-black
  or white, whichever measures 4.5:1.
- **A grid of colour blocks explains steps** (design/04 "How it all works":
  numbered `// 01` labels, short heading, two lines of body).
- **One huge confident headline**, sans, tight tracking (design/01, 02), or
  bold sans mixed with a light serif italic (design/09 "Progress *isn't*
  always linear"). We already speak in this pair (Inter Tight + Newsreader
  italic): keep it.
- **Type sits straight on a real photograph** with a frosted or tiled panel
  carrying the detail (design/01, 02). Only with our own photos.

## What the illustration references teach

Read: illus/01 (dots on a grid joined by a line), 02 (hand-lettered flow of
circles), 03, 04 (data as objects), 05 (dotted line drawn over a photo),
06 (ink line + one watercolour wash), 07 (arcs with floating chips).

- **Clean means few marks, flat colour, one idea.** No gradients, no 3D, no
  clip art. Circles, straight lines, a black ink line, one wash of colour.
- **Diagrams are the illustrations.** A system drawn as coloured dots on a
  faint grid joined by one black line (illus/01) or as hand-lettered circles
  with arrows (illus/02) is both explanation and art. This fits the guide:
  our diagrams already compute from real values; draw them this cleanly.
- **Numbers become objects** (illus/03, 04, 07): a quantity drawn at its true
  size, labelled where it sits.
- **Ink plus one wash** (illus/06): a single loose colour patch behind a
  black line drawing, for chapter or project cards.

## Rules that still hold (do not let the references override them)

- Background stays pure white `#FFFFFF` unless Shahid approves a change
  (memory: background-must-be-white). Canvas `#FBFBF8` is a proposal, not a
  default.
- No em dashes, no emojis, no marketing slogans, "we" voice, no clocks or
  schedules in the guide.
- Add to a page, never replace its sections unasked; show an ASCII mock first.
- Legibility is measured: 4.5:1 for every text colour on what is under it.
- Motion only behind `prefers-reduced-motion: no-preference`; no libraries.

## Checks every phone screen must pass (as an end user)

Run them in ui-iterate's `shoot.mjs` at 390x844, then look at the PNGs:

1. Can you tell which place you are in within one second (big title)?
2. Can you reach every main place with a thumb, without the menu (tab bar)?
3. Is every card one tap target of at least 44px, with nothing else tappable
   inside it except a clearly separate control?
4. Is there one focal point per screen (a big number, a hero card)?
5. Does anything scroll sideways that should not? Chips may; the page may not.
6. Does it still read with the tab bar covering the bottom 88px?
7. Is the screen shorter than before for the same information?

## Chapter figures: what the second set of references teaches (2026-12-05)

Shahid shared 17 more references for the guide's chapters and explanations,
saved at `~/workspace/references/binarysemaphore/2026-12-pinterest/chapters/`
(01 to 17). He marked **15** as "far good": use it as the bar.

- **A decision as type (15).** Mono words branching left to right with thin
  curly braces, the two or three choices on soft highlighter chips (green for
  the good path, orange for the other), outcomes as plain mono text. Nothing
  else: no boxes, no arrows, no icons. Use it for every "which should I use?"
  moment in a chapter.
- **One hand-drawn idea (13, 16, 17).** A 2x2 with exactly one cell filled in
  marker yellow; a Venn with ink outlines and an offset colour wash; a before
  and after of the same dots. Thin ink line, flat fills, hand capitals for
  labels, lots of white.
- **A path with moments (12, 14).** One line, wandering, with a few labelled
  points on it. Good for processes that loop or retry (agents, evals,
  incidents).
- **Charts that explain (04, 05, 06).** Label each line at its end, put short
  italic notes on the data where something happens, keep axes faint, one
  highlighted series. No legend boxes when a direct label fits.
- **Flows and sizes (08, 09, 10, 11).** Proportional circles and curved flows
  for "where does it go"; use sparingly, only with real numbers.

Every figure still follows the diagram rule: it explains the mechanism with
real values, and its text is real (no lorem, no decoration).
