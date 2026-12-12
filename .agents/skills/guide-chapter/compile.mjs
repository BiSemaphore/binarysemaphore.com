// Compiles a chapter body with the same remark/rehype plugins the site uses
// for chapters (GFM, maths through KaTeX), so a body that would fail at
// request time fails here first.  node compile.mjs <chapter.mdx>
import { createRequire } from "module";
import { readFileSync } from "fs";
import { execSync } from "child_process";
const root = execSync("git rev-parse --show-toplevel").toString().trim();
const require = createRequire(`${root}/package.json`);
const { compile } = await import(require.resolve("@mdx-js/mdx"));
const remarkGfm = (await import(require.resolve("remark-gfm"))).default;
const remarkMath = (await import(require.resolve("remark-math"))).default;
const rehypeKatex = (await import(require.resolve("rehype-katex"))).default;
const out = await compile(readFileSync(process.argv[2], "utf8"), {
  remarkPlugins: [remarkGfm, remarkMath],
  rehypePlugins: [[rehypeKatex, { throwOnError: true, strict: "ignore" }]],
});
console.log("compiled ok,", String(out).length, "bytes");
