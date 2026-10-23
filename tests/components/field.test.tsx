// @vitest-environment jsdom
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { WorkSheet } from "@/components/field/work-sheet";
import { InkFigure, PunchScene, BrandMark } from "@/components/field/figures";
import { Sheet } from "@/components/field/sheet";
import { projects } from "@/lib/site";

// jsdom gives import.meta.url an http scheme, so resolve from the repo root.
const css = readFileSync(resolve(process.cwd(), "src/app/styles/field.css"), "utf8");
const scope = css.slice(css.indexOf(":root:has(.field)"), css.indexOf("}", css.indexOf(":root:has(.field)")));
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

describe("field tokens", () => {
  it("keeps every text colour at 4.5:1 or more on the field", () => {
    const bg = token("background")!;
    for (const name of ["foreground", "muted", "subtle", "accent"]) {
      expect(ratio(token(name)!, bg), name).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("never sets text in the thread red", () => {
    expect(css).not.toMatch(/(^|[^-])color:\s*var\(--thread\)/m);
  });

  it("squares off every radius", () => {
    for (const r of ["r-card", "r-panel", "r-blob"]) expect(scope).toMatch(new RegExp(`--${r}:\\s*0;`));
  });
});

describe("work sheet", () => {
  const html = renderToStaticMarkup(<WorkSheet />);

  it("shows at most three projects, the featured ones", () => {
    const featured = projects.filter((p) => p.featured).slice(0, 3);
    expect(html.match(/<h3/g)?.length).toBe(featured.length);
    expect(featured.length).toBeLessThanOrEqual(3);
  });

  it("writes a project's note beside it", () => {
    const noted = projects.find((p) => p.featured && p.note);
    if (noted?.note) expect(html).toContain(noted.note);
  });

  it("opens external links safely", () => {
    for (const a of html.match(/<a [^>]*target="_blank"[^>]*>/g) ?? []) {
      expect(a).toContain('rel="noreferrer noopener"');
    }
  });

  it("lands on a ruled sheet", () => {
    expect(html).toContain("field-sheet");
  });
});

describe("figures", () => {
  it("are decoration, hidden from assistive tech", () => {
    for (const el of [<InkFigure key="i" pose="point" />, <PunchScene key="p" />, <BrandMark key="b" />]) {
      expect(renderToStaticMarkup(el)).toMatch(/^<svg aria-hidden="true"/);
    }
  });

  it("render a sheet as the element asked for", () => {
    expect(renderToStaticMarkup(<Sheet as="section">x</Sheet>)).toMatch(/^<section class="field-sheet/);
  });
});
