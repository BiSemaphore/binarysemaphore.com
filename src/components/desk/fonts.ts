import localFont from "next/font/local";

// The desk voices (docs/design-principles.md, principle 3). Loaded here, not in
// the root layout, so only a page that renders <DeskPage> fetches them. The
// hand voice on desk pages is Mynerve (below); Caveat still loads globally as
// the hand voice elsewhere and the fallback, and JetBrains Mono for code.

// Statement: the punch line is the largest text on the page, so it is the one
// face worth preloading.
// The variable face (every weight in one file), the same file the field look
// uses. Every desk face is hosted with the site (src/fonts/), never fetched
// from Google at build time (see the note in app/layout.tsx).
const statement = localFont({
  src: "../../fonts/inter/inter-latin-var.woff2",
  variable: "--font-inter-punch",
  weight: "100 900",
  display: "swap",
});

// Aside: the quiet second half of a heading.
const aside = localFont({
  src: [
    { path: "../../fonts/newsreader/newsreader-latin-300.woff2", weight: "300", style: "normal" },
    { path: "../../fonts/newsreader/newsreader-latin-300-italic.woff2", weight: "300", style: "italic" },
  ],
  variable: "--font-newsreader",
  display: "swap",
  preload: false,
});

// Typed: text on cards and notes.
const typed = localFont({
  src: [
    { path: "../../fonts/courierprime/courierprime-latin-400.woff2", weight: "400", style: "normal" },
    { path: "../../fonts/courierprime/courierprime-latin-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-courier",
  display: "swap",
  preload: false,
});

// Label: condensed caps that name each object.
const label = localFont({
  src: [
    { path: "../../fonts/barlowsemicondensed/barlowsemicondensed-latin-600.woff2", weight: "600", style: "normal" },
    { path: "../../fonts/barlowsemicondensed/barlowsemicondensed-latin-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-barlow",
  display: "swap",
  preload: false,
});

// Hand: neat, upright handwriting for notes, captions and arrow labels, the
// way the owner's references write them (chosen 2026-12-02 over Caveat).
// Hosted beside this file. OFL licensed.
const hand = localFont({
  src: "./fonts/mynerve-latin-400.woff2",
  variable: "--font-mynerve",
  weight: "400",
  display: "swap",
  preload: false,
});

export const deskFonts = [statement, aside, typed, label, hand].map((f) => f.variable).join(" ");
