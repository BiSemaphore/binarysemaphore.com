// @vitest-environment jsdom
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

// Covers are static image imports; the index only needs to know which slugs have one.
vi.mock("@/lib/thread-covers", () => ({ threadCovers: {} }));
// The topic picker navigates with the router; a static render never calls it.
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: () => {} }) }));

const { ThreadIndex } = await import("@/components/threads/thread-index");

const thread = (slug: string, tags: string[] = []) => ({
  slug,
  title: `Title ${slug}`,
  description: `About ${slug}`,
  date: "2026-09-07",
  tags,
  readingMinutes: 5,
});

describe("thread index", () => {
  const threads = [thread("a", ["go"]), thread("b", ["rust"]), thread("c", ["go"])];

  it("links every thread once, the rest in an ordered list under the newest", () => {
    const html = renderToStaticMarkup(<ThreadIndex threads={threads} tags={["go", "rust"]} />);
    expect(html).toContain("<ol");
    for (const s of ["a", "b", "c"]) expect(html.match(new RegExp(`href="/threads/${s}"`, "g"))).toHaveLength(1);
  });

  it("shows the picked topic in the picker, and all topics when none is picked", () => {
    const all = renderToStaticMarkup(<ThreadIndex threads={threads} tags={["go"]} />);
    expect(all).toContain('role="combobox"');
    expect(all).toContain("All topics");
    const go = renderToStaticMarkup(<ThreadIndex threads={threads} tags={["go"]} activeTag="go" />);
    // The trigger's own text, not the hidden option list after it.
    expect(go).toMatch(/role="combobox"[^>]*><span[^>]*>go<\/span>/);
    expect(all).toMatch(/role="combobox"[^>]*><span[^>]*>All topics<\/span>/);
  });

  it("never renders a native select", () => {
    expect(renderToStaticMarkup(<ThreadIndex threads={threads} tags={["go"]} />)).not.toContain("<select");
  });

  it("only calls the first thread newest when the list is unfiltered", () => {
    expect(renderToStaticMarkup(<ThreadIndex threads={threads} tags={["go"]} />)).toContain("Newest");
    expect(renderToStaticMarkup(<ThreadIndex threads={threads} tags={["go"]} activeTag="go" />)).not.toContain("Newest");
  });

  it("says so when a topic has nothing under it", () => {
    expect(renderToStaticMarkup(<ThreadIndex threads={[]} tags={["go"]} activeTag="go" />)).toContain("Nothing tagged that yet");
  });
});
