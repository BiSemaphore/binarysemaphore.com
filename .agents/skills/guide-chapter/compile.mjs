// Compiles a chapter body with the plugins the site renders chapters with
// (src/lib/mdx/runtime.tsx, mathOptions: GFM and maths, then slug, KaTeX and
// pretty code with the same themes), and fails on anything the compile
// reports, a formula KaTeX cannot typeset included. Keep the list in step with
// runtime.tsx, which points back here.
//   node compile.mjs <chapter.mdx>
import { createRequire } from "module";
import { readFileSync } from "fs";
import { execSync } from "child_process";
import { dirname } from "path";
import { fileURLToPath } from "url";
const here = dirname(fileURLToPath(import.meta.url));
const root = execSync("git rev-parse --show-toplevel", { cwd: here }).toString().trim();
const require = createRequire(`${root}/package.json`);
const load = async (m) => (await import(require.resolve(m))).default;
const { compile } = await import(require.resolve("@mdx-js/mdx"));
const file = await compile(readFileSync(process.argv[2], "utf8"), {
  remarkPlugins: [await load("remark-gfm"), await load("remark-math")],
  rehypePlugins: [
    await load("rehype-slug"),
    await load("rehype-katex"),
    [await load("rehype-pretty-code"), { theme: { light: "github-light", dark: "github-dark-dimmed" }, keepBackground: false }],
  ],
});
if (file.messages.length) {
  for (const m of file.messages) console.error(`FAIL ${m.line ?? "?"}:${m.column ?? "?"} ${m.reason}`);
  process.exit(1);
}
console.log("compiled ok,", String(file).length, "bytes");
