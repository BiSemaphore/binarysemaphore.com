import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { ThreadArt, THREAD_TONE } from "@/components/threads/thread-art";

describe("ThreadArt", () => {
  it("draws every mapped thread on its own colour, hidden from screen readers", () => {
    for (const [slug, tone] of Object.entries(THREAD_TONE)) {
      const html = renderToStaticMarkup(<ThreadArt slug={slug} />);
      expect(html, slug).toContain(tone);
      expect(html, slug).toContain('aria-hidden="true"');
      expect(html, slug).toMatch(/<svg[^>]*viewBox="0 0 320 220"/);
    }
  });

  it("gives a thread with no drawing of its own the generic cover", () => {
    const html = renderToStaticMarkup(<ThreadArt slug="a-thread-written-tomorrow" />);
    expect(html).toContain("bg-mist");
    expect(html).toContain("<path");
  });
});
