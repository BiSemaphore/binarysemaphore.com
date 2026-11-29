// @vitest-environment jsdom
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

// Covers are static image imports; the index only needs to know which slugs have one.
vi.mock("@/lib/thread-covers", () => ({ threadCovers: {} }));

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
  const threads = [thread("a", ["go"]), thread("b", ["rust"])];

  it("is an ordered list with one link per thread", () => {
    const html = renderToStaticMarkup(<ThreadIndex threads={threads} tags={["go", "rust"]} />);
    expect(html).toContain("<ol");
    expect(html.match(/href="\/threads\/[ab]"/g)).toHaveLength(2);
  });

  it("marks the active tag, and 'all' when none is chosen", () => {
    const all = renderToStaticMarkup(<ThreadIndex threads={threads} tags={["go"]} />);
    const current = (html: string) => html.match(/<a [^>]*aria-current="page"[^>]*>/)?.[0] ?? "";
    expect(current(all)).toContain('href="/threads"');
    const go = renderToStaticMarkup(<ThreadIndex threads={threads} tags={["go"]} activeTag="go" />);
    expect(current(go)).toContain('href="/threads?tag=go"');
  });

  it("only calls the first thread newest when the list is unfiltered", () => {
    const filtered = renderToStaticMarkup(<ThreadIndex threads={threads} tags={["go"]} activeTag="go" />);
    expect(filtered).not.toContain(">newest<");
  });

  it("says so when a tag has nothing under it", () => {
    expect(renderToStaticMarkup(<ThreadIndex threads={[]} tags={["go"]} activeTag="go" />)).toContain("nothing tagged that yet");
  });
});
