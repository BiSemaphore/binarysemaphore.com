/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, afterEach, vi } from "vitest";
import { render, screen, cleanup, fireEvent } from "@testing-library/react";
import { ViewSwitch } from "@/components/ai-stack/guide/view-switch";

const labels = { cards: "Cards", tree: "Tree", map: "Map", links: "Links" };
afterEach(cleanup);

describe("contents view switch", () => {
  it("presses only the current view and moves the tile under it", () => {
    const { container } = render(<ViewSwitch view="tree" onChange={() => {}} labels={labels} label="Show the contents as" />);
    const pressed = screen.getAllByRole("button").filter((b) => b.getAttribute("aria-pressed") === "true");
    expect(pressed.map((b) => b.textContent)).toEqual(["Tree"]);
    expect((container.querySelector("span[aria-hidden]") as HTMLElement).style.transform).toBe("translateX(100%)");
  });

  it("asks for the view that was pressed", () => {
    const onChange = vi.fn();
    render(<ViewSwitch view="cards" onChange={onChange} labels={labels} label="Show the contents as" />);
    fireEvent.click(screen.getByRole("button", { name: "Map" }));
    expect(onChange).toHaveBeenCalledWith("map");
    fireEvent.click(screen.getByRole("button", { name: "Links" }));
    expect(onChange).toHaveBeenCalledWith("links");
  });

  it("slides the tile a quarter at a time, one segment per view", () => {
    const { container } = render(<ViewSwitch view="links" onChange={() => {}} labels={labels} label="Show the contents as" />);
    expect(screen.getAllByRole("button")).toHaveLength(4);
    expect((container.querySelector("span[aria-hidden]") as HTMLElement).style.transform).toBe("translateX(300%)");
  });
});
