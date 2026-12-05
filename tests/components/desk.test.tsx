// @vitest-environment jsdom
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { WorkShelf } from "@/components/home/work";
import { StackType, StepsBlocks } from "@/components/home/sections";
import { StepsPath } from "@/components/desk/steps-path";
import { Note } from "@/components/desk/note";
import { tiltFor } from "@/components/desk/tones";
import { projects, site } from "@/lib/site";

const css = readFileSync(resolve(process.cwd(), "src/app/styles/desk.css"), "utf8");
const scope = css.slice(css.indexOf(":root:has(.desk)"), css.indexOf("}", css.indexOf(":root:has(.desk)")));
const token = (name: string) => scope.match(new RegExp(`--${name}:\\s*(#[0-9a-f]{6})`, "i"))?.[1];
const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const f = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const ratio = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

describe("desk tokens", () => {
  it("keeps every text colour at 4.5:1 or more on the paper ground", () => {
    const bg = token("background")!;
    for (const name of ["foreground", "muted", "subtle"]) {
      expect(ratio(token(name)!, bg), name).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("squares off every radius", () => {
    for (const r of ["r-card", "r-panel", "r-blob"]) expect(scope).toMatch(new RegExp(`--${r}:\\s*0;`));
  });

  it("gates the hand loop behind reduced motion", () => {
    expect(css).toMatch(/prefers-reduced-motion: reduce\)\s*\{\s*\.desk-loop path\s*\{\s*animation: none/);
  });
});

describe("work shelf", () => {
  const html = renderToStaticMarkup(<WorkShelf />);
  const featured = projects.filter((p) => p.featured).slice(0, 3);

  it("shows at most three cards, the featured ones", () => {
    expect(html.match(/<h3/g)?.length).toBe(featured.length);
  });

  it("writes the count into the heading as a word (principle 8)", () => {
    expect(html).toContain(`Three ${site.home.work.statement}`);
  });

  it("opens external links safely", () => {
    for (const a of html.match(/<a [^>]*target="_blank"[^>]*>/g) ?? []) expect(a).toContain('rel="noreferrer noopener"');
  });

  it("keeps the drawings out of the accessibility tree", () => {
    for (const svg of html.match(/<svg[^>]*>/g) ?? []) expect(svg).toContain('aria-hidden="true"');
  });
});

describe("home sections", () => {
  it("the steps are an ordered list, one item per step", () => {
    const html = renderToStaticMarkup(<StepsBlocks />);
    expect(html).toContain("<ol");
    expect(html.match(/<li/g)).toHaveLength(site.howWeWork.steps.length);
  });

  it("the stack's counts are the real lengths of the lists", () => {
    const html = renderToStaticMarkup(<StackType />);
    expect(html).toContain(`>${site.techStack.tools.length}</dd>`);
    expect(html.match(/<li/g)).toHaveLength(site.builtWith.length);
    expect(html).toContain(`>${site.techStack.concepts.length}</dd>`);
  });
});

describe("desk objects", () => {
  it("the steps path is decoration over an ordered list", () => {
    const html = renderToStaticMarkup(<StepsPath steps={site.howWeWork.steps} />);
    expect(html).toContain('<svg aria-hidden="true"');
    expect(html.match(/<li/g)).toHaveLength(site.howWeWork.steps.length);
  });

  it("a note has a real heading", () => {
    expect(renderToStaticMarkup(<Note title="Q">A</Note>)).toContain("<h3");
  });

  it("keeps one object straight and tilts within limits (principle 5)", () => {
    expect(tiltFor(2, 2)).toBe("0deg");
    for (let i = 0; i < 8; i++) expect(Math.abs(parseFloat(tiltFor(i)))).toBeLessThanOrEqual(4);
  });
});
