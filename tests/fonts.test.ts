import { readFileSync, readdirSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { describe, expect, it } from "vitest";

// Every face is hosted with the site (src/fonts/, src/components/desk/fonts/).
// next/font/google fetches from Google at build time, and Turbopack's font
// loader intermittently rejected those fetches ("next/font/google queries have
// exactly one entry"), failing Vercel builds and the Playwright smoke job at
// random. This keeps it from coming back.

const root = resolve(process.cwd(), "src");

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.(ts|tsx|js|jsx|mjs)$/.test(entry.name) ? [path] : [];
  });
}

describe("fonts", () => {
  it("never loads a face from Google at build time", () => {
    const offenders = sourceFiles(root)
      .filter((file) => /["']next\/font\/google["']/.test(readFileSync(file, "utf8")))
      .map((file) => relative(process.cwd(), file));
    expect(offenders).toEqual([]);
  });
});
