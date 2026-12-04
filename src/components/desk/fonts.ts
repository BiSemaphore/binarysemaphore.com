import { Barlow_Semi_Condensed, Courier_Prime, Inter, Newsreader } from "next/font/google";
import localFont from "next/font/local";

// The desk voices (docs/design-principles.md, principle 3). Loaded here, not in
// the root layout, so only a page that renders <DeskPage> fetches them. The
// hand voice on desk pages is Mynerve (below); Caveat still loads globally as
// the hand voice elsewhere and the fallback, and JetBrains Mono for code.

// Statement: the punch line is the largest text on the page, so it is the one
// face worth preloading.
// The variable face (every weight in one file), the same request the field
// look makes. Asking Google for static 800 and 900 instead got font URLs
// with several query parameters, which Turbopack's font loader rejects
// ("next/font/google queries have exactly one entry"), failing the build.
const statement = Inter({
  variable: "--font-inter-punch",
  subsets: ["latin"],
  display: "swap",
});

// Aside: the quiet second half of a heading.
const aside = Newsreader({
  variable: "--font-newsreader",
  weight: "300",
  style: ["normal", "italic"],
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

// Typed: text on cards and notes.
const typed = Courier_Prime({
  variable: "--font-courier",
  weight: ["400", "700"],
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

// Label: condensed caps that name each object.
const label = Barlow_Semi_Condensed({
  variable: "--font-barlow",
  weight: ["600", "700"],
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

// Hand: neat, upright handwriting for notes, captions and arrow labels, the
// way the owner's references write them (chosen 2026-12-02 over Caveat).
// Hosted here rather than fetched from Google at build time, because those
// fetches have been failing Vercel's builds. OFL licensed.
const hand = localFont({
  src: "./fonts/mynerve-latin-400.woff2",
  variable: "--font-mynerve",
  weight: "400",
  display: "swap",
  preload: false,
});

export const deskFonts = [statement, aside, typed, label, hand].map((f) => f.variable).join(" ");
