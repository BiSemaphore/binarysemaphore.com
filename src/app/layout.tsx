import type { Metadata } from "next";
import { ProgressBar } from "@/components/progress-bar";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import { JsonLd, organizationJsonLd } from "@/components/json-ld";
import { site } from "@/lib/site";
import "./globals.css";

// Every face is hosted with the site (src/fonts/, latin subset, licences beside
// each file) rather than fetched from Google at build time: those fetches kept
// failing Vercel builds ("next/font/google queries have exactly one entry").
// tests/fonts.test.ts keeps next/font/google out.
//
// Only the latin subset is hosted. next/font/local cannot give each file its
// own unicode-range, so covering more scripts would mean one bigger file per
// face, paid by every visitor on the preloaded faces. Measured in December
// 2026: published content and the repo use no latin-ext letters at all, and
// Greek only a handful of times (theta, lambda, eta, mostly in notebooks),
// which draw in a system face. Arrows, box drawing and shapes were never in a
// Google subset. If a script starts to matter, build one file per face that
// covers it (pyftsubset) rather than adding a second family.
//
// next/font/local names each family after its const, so the consts must be
// unique across every loader the site can render together.

// Display / headlines — Inter Tight, matching the reference site's huge,
// tightly-tracked hero and section titles. One variable file, every weight.
const inter = localFont({
  src: "../fonts/intertight/intertight-latin-var.woff2",
  variable: "--font-display",
  weight: "100 900",
  display: "swap",
});

// Code, labels, and metadata.
const jetbrainsMono = localFont({
  src: "../fonts/jetbrainsmono/jetbrainsmono-latin-var.woff2",
  variable: "--font-mono",
  weight: "100 800",
  display: "swap",
});

// Body / UI / nav — Plus Jakarta Sans: an open, geometric-humanist face
// standing in for Google Sans (which isn't freely licensable).
const jakarta = localFont({
  src: "../fonts/plusjakartasans/plusjakartasans-latin-var.woff2",
  variable: "--font-inter",
  weight: "200 800",
  display: "swap",
});

// Topic prose at /topics. A console face for a console-shaped surface: the
// shell already speaks in `#channel` names and mono labels, and the reading pane
// was the one part still in a UI sans. Only 400/700 exist, which is why the MDX
// map leans on size and colour rather than weight for hierarchy.
const ubuntuMono = localFont({
  src: [
    { path: "../fonts/ubuntumono/ubuntumono-latin-400.woff2", weight: "400", style: "normal" },
    { path: "../fonts/ubuntumono/ubuntumono-latin-400-italic.woff2", weight: "400", style: "italic" },
    { path: "../fonts/ubuntumono/ubuntumono-latin-700.woff2", weight: "700", style: "normal" },
    { path: "../fonts/ubuntumono/ubuntumono-latin-700-italic.woff2", weight: "700", style: "italic" },
  ],
  variable: "--font-ubuntu-mono",
  display: "swap",
  // Four files used on one surface. Fetched when that surface renders, not
  // preloaded on every page: with all nine fonts preloaded, mobile LCP on a
  // thread was 3.7s and the largest text waited on the whole set.
  preload: false,
});

// Doodle accent — a marker variable font for the occasional hand-drawn moment.
const shantellSans = localFont({
  src: "../fonts/shantellsans/shantellsans-latin-var.woff2",
  variable: "--font-shantell",
  weight: "300 800",
  display: "swap",
  preload: false,
});

// Handwritten — for annotations, asides, and doodle accents.
const caveat = localFont({
  src: "../fonts/caveat/caveat-latin-var.woff2",
  variable: "--font-caveat",
  weight: "400 700",
  display: "swap",
  preload: false,
});

const siteUrl = "https://binarysemaphore.com";
const brandTitle = `${site.wordmark}, software for AI and distributed systems`;
const description = `${site.wordmark}: ${site.tagline}`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: brandTitle,
    template: `%s · ${site.wordmark}`,
  },
  description,
  keywords: [
    "Binary Semaphore",
    "developer tools",
    "Go",
    "inode",
    "CLI",
    "semantic search",
  ],
  authors: [{ name: site.wordmark, url: siteUrl }],
  creator: site.wordmark,
  publisher: site.wordmark,
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: site.wordmark,
    title: brandTitle,
    description,
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: brandTitle,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: brandTitle,
    description,
    images: ["/og.png"],
  },
  alternates: { canonical: siteUrl },
  robots: { index: true, follow: true },
};

// Runs synchronously before first paint to set the theme class, avoiding a
// flash of the wrong theme. See Next.js "preventing flash before hydration".
// Default to light; dark only applies when the visitor has explicitly chosen it.
const themeScript = `(function(){try{var t=localStorage.getItem('theme');var d=t==='dark';var e=document.documentElement;e.classList.toggle('dark',d);e.style.colorScheme=d?'dark':'light';}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${inter.variable} ${jetbrainsMono.variable} ${jakarta.variable} ${shantellSans.variable} ${caveat.variable} ${ubuntuMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <JsonLd data={organizationJsonLd()} />
      </head>
      <body className="flex min-h-full flex-col">
        <ProgressBar />
        {children}
        <Analytics />
      </body>
    </html>
  );
}
