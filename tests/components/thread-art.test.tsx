import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { ThreadArt, THREAD_ART, THREAD_TONE } from "@/components/threads/thread-art";

describe("ThreadArt", () => {
  it("draws every mapped thread on its own colour, hidden from screen readers", () => {
    for (const [slug, tone] of Object.entries(THREAD_TONE)) {
      const html = renderToStaticMarkup(<ThreadArt slug={slug} />);
      expect(html, slug).toContain(tone);
      expect(html, slug).toContain('aria-hidden="true"');
      expect(html, slug).toMatch(/<svg[^>]*viewBox="0 0 320 220"/);
    }
  });

  // A slug typed into one map and misspelt in the other would show the
  // generic cover with nothing failing.
  it("draws and colours exactly the same threads, none falling back", () => {
    expect(Object.keys(THREAD_ART).sort()).toEqual(Object.keys(THREAD_TONE).sort());
    const generic = renderToStaticMarkup(<ThreadArt slug="a-thread-written-tomorrow" />).replace(/bg-[a-z]+/, "");
    for (const slug of Object.keys(THREAD_ART)) {
      expect(renderToStaticMarkup(<ThreadArt slug={slug} />).replace(/bg-[a-z]+/, ""), slug).not.toBe(generic);
    }
  });

  it("gives a thread with no drawing of its own the generic cover", () => {
    const html = renderToStaticMarkup(<ThreadArt slug="a-thread-written-tomorrow" />);
    expect(html).toContain("bg-mist");
    expect(html).toContain("<path");
  });
});
