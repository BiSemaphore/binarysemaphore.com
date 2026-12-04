import { readFileSync, readdirSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { describe, expect, it } from "vitest";

// Every face is hosted with the site (src/fonts/, src/components/desk/fonts/).
// next/font/google fetches from Google at build time, and Turbopack's font
// loader intermittently rejected those fetches ("next/font/google queries have
// exactly one entry"), failing Vercel builds and the Playwright smoke job at
// random. These keep it from coming back. Fonts compile only from src/.

const root = resolve(process.cwd(), "src");

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.(ts|tsx|js|jsx|mjs)$/.test(entry.name) ? [path] : [];
  });
}

const files = sourceFiles(root).map((file) => ({
  file: relative(process.cwd(), file),
  text: readFileSync(file, "utf8"),
}));

describe("fonts", () => {
  it("never loads a face from Google at build time", () => {
    // An import or require of the module, not a comment that names it.
    const google = /(?:from\s+|import\s*\(\s*|require\s*\(\s*)["']next\/font\/google["']/;
    expect(files.filter(({ text }) => google.test(text)).map(({ file }) => file)).toEqual([]);
  });

  it("gives every hosted face its own family name", () => {
    // next/font/local names the family after the const it is assigned to, so
    // two loaders with the same const name would fight over one family.
    const names = files.flatMap(({ text }) =>
      [...text.matchAll(/const\s+(\w+)\s*=\s*localFont\(/g)].map((m) => m[1]),
    );
    expect(names.length).toBeGreaterThan(0);
    expect(names.filter((name, i) => names.indexOf(name) !== i)).toEqual([]);
  });
});
