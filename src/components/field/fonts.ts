import {
  Bricolage_Grotesque,
  Inter,
  Mansalva,
  Patrick_Hand_SC,
} from "next/font/google";

// The field faces load here, not in the root layout, so only a page that
// renders <FieldPage> fetches or preloads them. Every other route keeps the
// font budget it had (see the LCP note in app/layout.tsx).

// The punch line ("we build.") is the largest text on the home page, so this
// is the one face worth preloading.
const interPunch = Inter({
  variable: "--font-inter-punch",
  subsets: ["latin"],
  display: "swap",
});

// Brush capitals, kept for the one line that matters.
const mansalva = Mansalva({
  variable: "--font-mansalva",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

// Small-caps hand notes beside the drawn arrows.
const patrick = Patrick_Hand_SC({
  variable: "--font-patrick",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

// Sheet headings ("1 · inode").
const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

export const fieldFonts = [interPunch, mansalva, patrick, bricolage]
  .map((f) => f.variable)
  .join(" ");
