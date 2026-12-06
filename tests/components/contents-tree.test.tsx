// @vitest-environment jsdom
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { aiStack } from "@/lib/ai-stack";
import { ContentsTree } from "@/components/ai-stack/guide/contents-tree";

const first = aiStack.chapters[0];
const contents = { [first.slug]: [{ id: "tokens", text: "Tokens" }] };

describe("contents tree", () => {
  // A static render has no stored place, so only the guide's own row is open.
  const html = renderToStaticMarkup(<ContentsTree contents={contents} openAll={null} />);

  it("links every chapter and every section, folded or not", () => {
    for (const ch of aiStack.chapters) expect(html).toContain(`href="/ai-stack?chapter=${ch.slug}"`);
    expect(html).toContain(`href="/ai-stack?chapter=${first.slug}#tokens"`);
  });

  it("opens the guide and folds its parts until the reader opens them", () => {
    expect(html).toMatch(/aria-expanded="true" aria-controls="tree-guide"/);
    expect(html).toMatch(/<ul id="tree-guide" class/);
    expect(html).toMatch(/<ul id="tree-part-1" hidden=""/);
  });

  it("opens every row when the contents' one switch says so", () => {
    const open = renderToStaticMarkup(<ContentsTree contents={contents} openAll />);
    expect(open).not.toContain('hidden=""');
  });

  it("folds only the chapters when the switch folds, so the parts stay in view", () => {
    const folded = renderToStaticMarkup(<ContentsTree contents={contents} openAll={false} />);
    expect(folded).toMatch(/<ul id="tree-guide" class/);
    expect(folded).toMatch(/<ul id="tree-part-1" class/);
    expect(folded).toMatch(new RegExp(`<ul id="tree-${first.slug}" hidden=""`));
  });

  it("names what each count counts for a screen reader", () => {
    expect(html).toContain(`${aiStack.books.length}<span class="sr-only"> parts</span>`);
  });
});
