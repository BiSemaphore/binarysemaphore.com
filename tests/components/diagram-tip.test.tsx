/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, afterEach } from "vitest";
import { render, screen, cleanup, fireEvent } from "@testing-library/react";
import { Tip } from "@/components/ai-stack/diagrams/tip";
import { CompareFigure, OverlapFigure, PathFigure } from "@/components/ai-stack/diagrams/figure-kinds";
import { Tree } from "@/components/ai-stack/diagrams/branch";

afterEach(cleanup);
const bubble = () => document.body.querySelector("span.fixed");

describe("diagram tips", () => {
  it("describes the part for a screen reader and opens on focus", () => {
    render(<Tip tip="Read once per token.">weights</Tip>);
    const part = screen.getByRole("button", { name: "weights" });
    expect(part.getAttribute("aria-describedby")).toBeTruthy();
    expect(document.getElementById(part.getAttribute("aria-describedby")!)?.textContent).toBe("Read once per token.");
    fireEvent.focus(part);
    expect(bubble()?.textContent).toBe("Read once per token.");
    fireEvent.keyDown(window, { key: "Escape" });
    expect(bubble()).toBeNull();
  });

  it("toggles with Enter after focus opened it, without closing on the key press", () => {
    render(<Tip tip="A note.">part</Tip>);
    const part = screen.getByRole("button", { name: "part" });
    fireEvent.focus(part);
    expect(bubble()).not.toBeNull();
    fireEvent.keyDown(part, { key: "Enter" });
    expect(bubble()).toBeNull();
    fireEvent.keyDown(part, { key: "Enter" });
    expect(bubble()).not.toBeNull();
  });

  it("toggles on tap", () => {
    render(<Tip tip="A note.">part</Tip>);
    const part = screen.getByRole("button", { name: "part" });
    fireEvent.pointerDown(part, { pointerType: "touch" });
    fireEvent.click(part);
    expect(bubble()).not.toBeNull();
    fireEvent.pointerDown(part, { pointerType: "touch" });
    fireEvent.click(part);
    expect(bubble()).toBeNull();
  });

  it("is plain words when there is no tip", () => {
    render(<Tip>just words</Tip>);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByText("just words")).toBeTruthy();
  });

  it("shows the hint only on figures that have tips, and reads path tips in the text version", () => {
    const { container, rerender } = render(<CompareFigure title="t" note="n" left={{ label: "a", lines: ["x"] }} right={{ label: "b", lines: ["y"] }} />);
    expect(container.textContent).not.toContain("Hover or tap");
    rerender(<PathFigure title="t" note="n" moments={[{ label: "one", tip: "The first step." }, { label: "two" }]} />);
    expect(container.textContent).toContain("Hover or tap");
    // Each drawing is reachable: the step is a button described by its tip.
    const step = screen.getAllByRole("button", { name: "one" })[0];
    expect(document.getElementById(step.getAttribute("aria-describedby")!)?.textContent).toBe("The first step.");
  });

  it("lets the keyboard reach tips on trees and overlaps", () => {
    render(<Tree title="t" note="n" root={{ text: "root", children: [{ text: "leaf", tip: "A leaf note." }] }} />);
    expect(screen.getByRole("button", { name: "leaf" })).toBeTruthy();
    cleanup();
    render(<OverlapFigure title="t" note="n" sets={[{ text: "cache", tip: "Kept answers." }, "route"]} centre="both" centreTip="Where they meet." />);
    expect(screen.getByRole("button", { name: "cache" }).getAttribute("tabindex")).toBe("0");
    expect(screen.getByRole("button", { name: "both" })).toBeTruthy();
  });
});
