import { describe, it, expect } from "vitest";
import { existsSync } from "node:fs";
import { join } from "node:path";
import {
  site,
  projects,
  team,
  getStudioBuild,
  getTeamMember,
  getService,
} from "@/lib/site";
import { aiStack } from "@/lib/ai-stack";
import { DIAGRAMS } from "@/components/ai-stack/diagrams";

describe("site config", () => {
  it("has the core identity fields", () => {
    expect(site.wordmark).toBeTruthy();
    expect(site.tagline).toBeTruthy();
    expect(site.hero.primary.href).toBeTruthy();
  });

  it("uses a valid contact email", () => {
    expect(site.email).toMatch(/^[^@\s]+@[^@\s]+\.[^@\s]+$/);
  });

  it("uses https for external profile links when set", () => {
    for (const url of [site.linkedin, site.org, site.instagram]) {
      if (url) expect(url).toMatch(/^https:\/\//);
    }
  });
});

describe("projects", () => {
  it("has unique slugs", () => {
    const slugs = projects.map((p) => p.slug).filter(Boolean);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("gives every project a name, tagline and tags", () => {
    for (const p of projects) {
      expect(p.name).toBeTruthy();
      expect(p.tagline).toBeTruthy();
      expect(Array.isArray(p.tags)).toBe(true);
    }
  });
});

describe("team", () => {
  it("has unique slugs", () => {
    const slugs = team.map((m) => m.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("is resolvable by slug via getTeamMember", () => {
    for (const m of team) {
      expect(getTeamMember(m.slug)?.name).toBe(m.name);
    }
  });

  it("only lists studio builds that resolve", () => {
    for (const m of team) {
      for (const b of m.builds ?? []) expect(getStudioBuild(b)?.name).toBeTruthy();
    }
  });

  it("resolves learn without adding it to projects", () => {
    expect(getStudioBuild("learn")?.href).toBe("https://learn.binarysemaphore.com");
    expect(projects.some((p) => p.href.includes("learn."))).toBe(false);
  });
});

describe("services", () => {
  it("has unique kebab-case slugs and detail content", () => {
    const slugs = site.services.items.map((s) => s.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const s of site.services.items) {
      expect(s.slug).toMatch(/^[a-z0-9-]+$/);
      expect(s.lede).toBeTruthy();
      expect(s.overview.length).toBeGreaterThan(0);
      expect(s.offerings.length).toBeGreaterThan(0);
    }
  });

  it("is resolvable by slug via getService", () => {
    for (const s of site.services.items) {
      expect(getService(s.slug)?.title).toBe(s.title);
    }
  });

  // The page drops an unknown slug quietly, so a typo or a rename would
  // hide a card (or a whole section) with nothing else failing.
  it("names only real products, chapters and diagrams", () => {
    const productSlugs = new Set(projects.map((p) => p.slug));
    const chapterSlugs = new Set(aiStack.chapters.map((c) => c.slug));
    for (const s of site.services.items) {
      expect(s.products.length, s.slug).toBeGreaterThan(0);
      expect(s.chapters.length, s.slug).toBeGreaterThan(0);
      for (const p of s.products) expect(productSlugs.has(p), `${s.slug}: product ${p}`).toBe(true);
      for (const c of s.chapters) expect(chapterSlugs.has(c), `${s.slug}: chapter ${c}`).toBe(true);
      if ("diagram" in s.figure) expect(Object.hasOwn(DIAGRAMS, s.figure.diagram), s.slug).toBe(true);
      else expect(s.figure.moments.length, s.slug).toBeGreaterThan(0);
    }
  });
});

describe("product marks", () => {
  it("each mark is an SVG with its home-screen PNG beside it", () => {
    for (const p of projects.filter((x) => x.mark)) {
      expect(p.mark, p.name).toMatch(/^\/.+\.svg$/);
      expect(existsSync(join(process.cwd(), "public", p.mark!)), p.mark).toBe(true);
      expect(existsSync(join(process.cwd(), "public", p.mark!.replace(/\.svg$/, ".png"))), p.name).toBe(true);
    }
  });
});

describe("footer links", () => {
  it("every link has a label and a resolvable href", () => {
    for (const col of site.footerColumns) {
      for (const link of col.links) {
        expect(link.label).toBeTruthy();
        expect(link.href).toMatch(/^(\/|https?:\/\/|mailto:)/);
      }
    }
  });
});
