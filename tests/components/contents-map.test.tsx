// @vitest-environment jsdom
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { aiStack } from "@/lib/ai-stack";
import { ContentsMap } from "@/components/ai-stack/guide/contents-map";

const first = aiStack.chapters[0];
const contents = { [first.slug]: [{ id: "tokens", text: "Tokens" }] };

describe("contents map", () => {
  // A static render has no stored place: every part open, every chapter folded.
  const html = renderToStaticMarkup(<ContentsMap contents={contents} openAll={null} />);

  it("shows every chapter at once, linked to its page", () => {
    for (const ch of aiStack.chapters) expect(html).toContain(`href="/ai-stack?chapter=${ch.slug}"`);
  });

  it("starts with the parts open and the chapters folded", () => {
    expect(html.match(/aria-expanded="true"/g)).toHaveLength(1 + aiStack.books.length);
    expect(html).not.toContain(`href="/ai-stack?chapter=${first.slug}#tokens"`);
  });

  it("draws one branch per visible node below the guide", () => {
    expect(html.match(/stroke-opacity=/g)).toHaveLength(aiStack.books.length + aiStack.chapters.length);
  });

  it("opens every chapter when the contents' one switch says so", () => {
    const open = renderToStaticMarkup(<ContentsMap contents={contents} openAll />);
    expect(open).toContain(`href="/ai-stack?chapter=${first.slug}#tokens"`);
  });
});
