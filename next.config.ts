import type { NextConfig } from "next";
import createMDX from "@next/mdx";

// Baseline response headers. No content security policy yet: runtime MDX and
// the inline theme script would need nonces, and a wrong CSP breaks pages
// silently. HSTS is set by Vercel.
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  // Development only: the route indicator sits on the phone tab bar or the
  // account button wherever it goes. Off; compile and runtime errors still show.
  devIndicators: false,
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
  // /team was the engineers page until September 2026. Links were shared.
  async redirects() {
    return [
      { source: "/team", destination: "/engineers", permanent: true },
      // Profiles used full-name slugs before; first names now.
      { source: "/team/shahid-raza", destination: "/engineers/shahid", permanent: true },
      { source: "/team/sanny-kumar", destination: "/engineers/sanny", permanent: true },
      { source: "/engineers/shahid-raza", destination: "/engineers/shahid", permanent: true },
      { source: "/engineers/sanny-kumar", destination: "/engineers/sanny", permanent: true },
      // Slugs only (no dot): the team photos under public/team/ share the path.
      { source: "/team/:slug([a-z0-9-]+)", destination: "/engineers/:slug", permanent: true },
      // The products page lived at /projects. Slugs only (no dot), so the
      // product images still served from public/projects/ are untouched.
      { source: "/projects", destination: "/products", permanent: true },
      { source: "/projects/:slug([a-z0-9-]+)", destination: "/products/:slug", permanent: true },
    ];
  },
  // Let .md/.mdx files be treated as pages/modules.
  pageExtensions: ["ts", "tsx", "md", "mdx"],
  // Pin the workspace root so Turbopack doesn't pick up a stray
  // lockfile in a parent directory (e.g. ~/package-lock.json).
  turbopack: {
    root: __dirname,
  },
  // Keep the headless-Chromium packages out of the bundle so their native
  // binary/brotli payloads resolve at runtime (resume PDF export).
  serverExternalPackages: ["puppeteer-core", "@sparticuz/chromium"],
  // @sparticuz/chromium ships its Chromium as brotli files under bin/*.br that
  // nothing imports statically, so Next's file tracer leaves them out of the
  // serverless bundle and chromium.executablePath() 500s with "The input
  // directory .../bin does not exist". Force-include them for the PDF route.
  // (Key is matched with picomatch, so avoid a literal "[id]" segment.)
  outputFileTracingIncludes: {
    "/api/resume/**": ["./node_modules/@sparticuz/chromium/bin/**"],
  },
  // Instagram media is served from the Meta CDN. We render it `unoptimized`
  // (the signed URLs expire, so optimizing/caching them is pointless), but the
  // host still has to be allow-listed here.
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**.cdninstagram.com" },
      { protocol: "https", hostname: "**.fbcdn.net" },
      // Hero panel photo (Unsplash CDN).
      { protocol: "https", hostname: "images.unsplash.com" },
      // Lecture thumbnails on the study notebook credits. Rendered
      // `unoptimized` (they are already small, and they are not ours to cache),
      // but next/image still checks the host against this list.
      { protocol: "https", hostname: "i.ytimg.com" },
    ],
  },
};

// Plugins are referenced by name (string) with serializable options, which is
// what Turbopack supports — it can't receive imported plugin functions.
const withMDX = createMDX({
  options: {
    remarkPlugins: ["remark-gfm", "remark-frontmatter"],
    rehypePlugins: [
      "rehype-slug",
      [
        "rehype-pretty-code",
        {
          theme: { light: "github-light", dark: "github-dark-dimmed" },
          keepBackground: false,
        },
      ],
    ],
  },
});

export default withMDX(nextConfig);
