# Binary Semaphore design principles

How every Binary Semaphore page looks, and why. Derived from the owner's
references in `~/workspace/inode-studio/brand/references/` (mainly 62 to 114,
with 18 and 21 for the ground) and the studies written about them under
`studies/`. `docs/brand.md` holds identity and voice; this file holds the
visual rules. When the two disagree, raise it; do not pick one silently.

The references are private moodboard images. Borrow the idea of a pin, never
its layout, copy, colours of a single piece, logos or images.

## The idea in one line

**A desk of real objects on one strong ground.** Content is set down as
things you could pick up (cards, folder tabs, notes, typed slips), written in
three voices of type, and marked by hand where it matters. Nothing is a
generic box.

## The principles

### 1. Lists are objects you could pick up

A list of things is a pile, a stack or a set of tabs, never a table of rows or
a uniform grid of boxes. This is the one idea every recent pin shares, and the
reason the boxed GitHub-style home page felt dead.

- From: folder tabs (92, 93, 94), a paper stack with clips (95, 109), a card
  pile (99, 108), sticky notes (110), pinned cards (111), named colour bars
  (104).
- On the web: the products are a pile of cards; the areas we work on are
  folder tabs; questions are notes; threads are typed index cards; steps sit
  on a path (principle 7). Each object is still a real `<ul>` or `<ol>` with
  links inside, so it reads as a list to a screen reader.
- Not: bordered rows with a header bar, a dashboard of equal tiles, a wall of
  tag chips.

### 2. One strong ground, paper on top

Each page has one ground colour that fills the screen. Objects are paper or
pastel paper laid on it. At most one saturated accent per screen.

- From: forest green as a place, not an accent (18, 21, 95); one bold ground
  per piece (93 red, 99 lime, 100 orange, 96 lilac); warm papers and pastels
  as objects, black for type (the Nov 6 colour study).
- **The ground is white** `#FFFFFF` on every page, with black ink `#111`
  (18.9:1), muted `#4A4A44` (8.9:1) and subtle `#5C5B52` (6.8:1). No tint and
  no grain on the ground. The owner was explicit (2026-11-30): the site is
  white and must stay white. Never change the ground colour without asking.
  The pastel papers below are objects laid on it, never the ground.
- Object papers: light grey `#F3F3F3`, white `#FFFFFF`, sticky yellow `#F8F197`,
  mist `#C3DAE0`, pear `#E1E5AC`, marigold `#F0B74C`, lavender `#B6B7D5`,
  mint `#CFE8C4`. Type on any paper is `#1E1E1E`.
- Accent, one per screen: highlighter yellow `#F8EB44` behind a phrase, or
  coral `#F47554` for a hand loop, a dashed path, or one closing block (ink on
  coral is 6.6:1). Coral is never small text.
- Not: gradients, glow, a second saturated accent, pure white `#FFF` paper.

### 3. Three voices of type

One heavy statement per page at most; everything else is quiet. Bold text everywhere reads as shouting (owner, 2026-11-30: "trying to keep more bold-fonted text doesn't look good"). Content on
objects is typed. Labels are condensed caps. Handwriting only beside a drawn
mark.

| Voice     | Face                                                    | Used for                                                                                                                     |
| --------- | ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Statement | Inter 900, lowercase, tight, ends with a full stop      | the one punch line on a page (the home hero), and nothing else                                                               |
| Serif     | Newsreader 300, the second half italic                  | every section heading ("the problems _we keep coming back to._"), titles on cards, tabs and thread rows, the torn-strip line |
| Typed     | Courier Prime                                           | text on cards and notes, thread excerpts, dates                                                                              |
| Label     | Barlow Semi Condensed 700, caps, +0.14em                | section labels, "No. 02 · cli", note titles, "read more"                                                                     |
| Hand      | Mynerve (neat upright handwriting; Caveat off the desk) | short asides next to an arrow or loop, the "see inode" link mark                                                             |
| Code      | JetBrains Mono                                          | code and stacks inside threads                                                                                               |

- From: heavy grotesque against italic serif (97, 98, 100, 67), typewriter
  cards (108, 109), form-style condensed labels (110), the Nov 6 type study.
- Not: more than one statement line per screen; handwriting for anything
  longer than a line; all caps for sentences.

### 4. Mark the one thing by hand

One thing per screen gets a hand mark: a loop around the key word, or a
highlighter block behind a phrase.

- From: a hand loop on the one word that matters inside typed text (108); a
  highlighter behind single words (95, 96); a circled date (74, 76).
- On the web: the existing pen marks (`<Circle>`, `<Highlight>`,
  `<Underline>`) are the tool. A mark is decoration (`aria-hidden`); the
  meaning is also in the words.
- Not: two loops on one screen, a mark on something unimportant.

### 5. Tilt and overlap, with one thing straight

Objects sit at small angles and overlap a little, as if set down by hand. One
object on each screen stays straight; it is the calm centre.

- From: tilted colour bars with one straight (104), pills laid over a
  headline (97, 98), a growing pile (108).
- Limits: text-bearing objects tilt between -4 and +4 degrees; pills up to 9.
  Nothing tilts on a phone narrower than 640px except pills (a tilted card
  wastes width there). Hover can straighten an object; it never jumps.
- Not: everything tilted, tilt on long body text, tilt on form fields.

### 6. Real material, not effects

Depth comes from objects: paper grain, a soft shadow under each object, a
clip, a stamp edge, a torn edge, a curled corner. Use one or two per screen.

- From: clips and stacked paper (95, 109), a stamp edge (63, 96), a torn strip
  (100), a curled sticky note with a real shadow (110), grain everywhere (21,
  62).
- Not: glass, glossy gradients, neon glow, drop shadows on text. (The glass
  widgets 101 and 102 are reserved for app screens, if ever.)

### 7. One path carries the eye

Anything in order is joined by one line the eye can follow: a dashed path
through steps, a thread from card to card.

- From: the dotted journey (107), the red path between figures (11, 12),
  pinned cards joined by dashes (111).
- On the web: steps, a timeline, a roadmap, the order of a series of threads.
  The path is `aria-hidden`; the list order carries the sequence.
- Not: arrows between every pair, a path that crosses text.

### 8. Numbers live in sentences

A number reads best as the filled blank of a sentence, not on a stat card.

- From: "Today, I will spend [30] mins on [my finances]" (105).
- On the web: "three tools, all open source." replaces a "3 products shipped"
  tile. No "at a glance" stat boxes.

### 9. Name things plainly

Every object carries a small label that names it in the plainest words, in
the label voice: "No. 02 · cli", "web app", "macOS".

- From: named colour bars (104), objects labelled in small caps (106).

### 10. Tiny figures in a big field

Keep the space. One idea per screen, a small line figure where it helps, a lot
of empty ground. Scale contrast does the work: the statement is huge, the
labels are small, the figures are small.

- From: "get up." (18), the walker (37), the tiny figures on the book (36).

## Accessibility and engineering guardrails

These outrank every principle above.

- Every text colour is 4.5:1 or more on what is actually under it (3:1 for
  24px and up). Text sits on paper or on flat ground, never on grain or light
  alone. `shoot.mjs` measures it.
- Objects are semantic: lists are lists, cards are links with a real name,
  notes are `<details>` or plain text. Tilt, clips, paths and hand marks are
  `aria-hidden`.
- Tap targets are 44px or more. Focus is always visible.
- All motion (a card settling, a path drawing, a tab sliding out) is gated
  behind `prefers-reduced-motion`, and uses transform and opacity only.
- Fonts load through `next/font`; only the statement face preloads.
- Shadows and textures are CSS; no image per object.

## How each page uses this

| Page                                     | Ground | Objects                                                                                                                                                                                                                                                                                       |
| ---------------------------------------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Home                                     | white  | two-voice hero with the signal figure and a launcher of tiles; products as cards with a drawing each; areas on white, each drawing on a soft tile; steps as a strip of colour blocks; questions as a list that opens in place; the stack set as type; close on a coral block (app-feel skill) |
| Products                                 | paper  | every product as a card in a loose grid of piles, grouped by kind                                                                                                                                                                                                                             |
| Product page                             | paper  | the product as one large card, its facts as labelled slips, its story as typed notes                                                                                                                                                                                                          |
| Threads list                             | paper  | threads as typed index cards in a stack, newest on top, tags as small pills                                                                                                                                                                                                                   |
| Thread page                              | paper  | a long typed sheet; the heading in two voices; pen marks in the prose                                                                                                                                                                                                                         |
| Engineers                                | paper  | each person as an ID card with their portrait and a line figure                                                                                                                                                                                                                               |
| Profile                                  | paper  | the ID card, then their work as a pile, events on a path                                                                                                                                                                                                                                      |
| About, contact                           | paper  | a note sheet with the story; contact as one card                                                                                                                                                                                                                                              |
| Privacy, terms                           | paper  | one typed sheet                                                                                                                                                                                                                                                                               |
| App screens (account, login, resume app) | paper  | plain and functional; these are tools, not a showcase                                                                                                                                                                                                                                         |

## What this replaces

- The "two densities" and "structure follows GitHub" rules (November 2026).
  The GitHub-pattern kit in `src/components/field/` stays only for app
  screens, where a plain bordered list is the honest form.
- The field look's notebook sheets with crossing ruled edges remain valid as
  one kind of object (a sheet of paper), no longer the only container.
