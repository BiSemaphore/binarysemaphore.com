import localFont from "next/font/local";

// The field faces load here, not in the root layout, so only a page that
// renders <FieldPage> fetches or preloads them. Every other route keeps the
// font budget it had (see the LCP note in app/layout.tsx). The files are hosted
// in src/fonts/, never fetched from Google at build time (see the same file).

// The punch line ("we build.") is the largest text on the home page, so this
// is the one face worth preloading.
const interPunch = localFont({
  src: "../../fonts/inter/inter-latin-var.woff2",
  variable: "--font-inter-punch",
  weight: "100 900",
  display: "swap",
});

// Brush capitals, kept for the one line that matters.
const mansalva = localFont({
  src: "../../fonts/mansalva/mansalva-latin-400.woff2",
  variable: "--font-mansalva",
  weight: "400",
  display: "swap",
  preload: false,
});

// Small-caps hand notes beside the drawn arrows.
const patrick = localFont({
  src: "../../fonts/patrickhandsc/patrickhandsc-latin-400.woff2",
  variable: "--font-patrick",
  weight: "400",
  display: "swap",
  preload: false,
});

// Sheet headings ("1 · inode").
const bricolage = localFont({
  src: "../../fonts/bricolagegrotesque/bricolagegrotesque-latin-var.woff2",
  variable: "--font-bricolage",
  weight: "200 800",
  display: "swap",
  preload: false,
});

export const fieldFonts = [interPunch, mansalva, patrick, bricolage]
  .map((f) => f.variable)
  .join(" ");
