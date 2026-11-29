import { describe, it, expect } from "vitest";
import { isCurrent } from "@/components/header-nav";
import { site } from "@/lib/site";

describe("header nav", () => {
  it("marks a section current on its own page and the pages inside it", () => {
    expect(isCurrent("/threads", "/threads")).toBe(true);
    expect(isCurrent("/threads", "/threads/why-the-cache")).toBe(true);
  });

  it("does not mark a section whose name only starts the same way", () => {
    expect(isCurrent("/projects", "/projects-archive")).toBe(false);
  });

  it("never marks an external product as current", () => {
    expect(isCurrent("https://learn.binarysemaphore.com", "/")).toBe(false);
  });

  it("carries no company menu and no contact ask (docs/brand.md)", () => {
    const labels = site.nav.map((n) => n.label.toLowerCase());
    expect(labels).not.toContain("company");
    expect(labels).not.toContain("services");
    expect(site.nav.map((n) => n.href)).not.toContain("/contact");
  });
});
