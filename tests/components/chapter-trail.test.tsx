/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, afterEach } from "vitest";
import { render, screen, cleanup, act } from "@testing-library/react";
import { ChapterTrail } from "@/components/ai-stack/guide/chapter-trail";
import { setHere } from "@/components/ai-stack/guide/chapter-rail";

const heads = [
  { id: "what-an-agent-is", text: "What an agent is" },
  { id: "tools", text: "Tools: how a model asks for an action" },
  { id: "choosing-well", text: "Choosing well and failing well" },
];

// jsdom has no matchMedia; the trail only listens to it.
window.matchMedia ??= ((query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;

afterEach(() => {
  act(() => setHere({ heads: [], current: -1 }));
  cleanup();
});

describe("ChapterTrail", () => {
  it("renders nothing for a chapter without sections", () => {
    const { container } = render(<ChapterTrail slug="agents-and-tools" n={7} />);
    expect(container.innerHTML).toBe("");
  });

  it("names the section the reader is in, and its place among the rest", () => {
    render(<ChapterTrail slug="agents-and-tools" n={7} />);
    act(() => setHere({ heads, current: 2 }));
    const button = screen.getByRole("button", { name: /7\.3.*Choosing well and failing well.*3 of 3/ });
    expect(button.getAttribute("aria-haspopup")).toBe("dialog");
    // Every sibling is in the sheet, the current one marked.
    const current = document.querySelector('[aria-current="location"]');
    expect(current?.textContent).toContain("Choosing well");
    expect(document.querySelectorAll("dialog ol li")).toHaveLength(3);
  });

  it("stays out of the way above the first section", () => {
    render(<ChapterTrail slug="agents-and-tools" n={7} />);
    act(() => setHere({ heads, current: -1 }));
    const bar = document.querySelector("div.fixed") as HTMLElement;
    expect(bar.className).toContain("opacity-0");
    expect(bar.hasAttribute("inert")).toBe(true);
  });
});
