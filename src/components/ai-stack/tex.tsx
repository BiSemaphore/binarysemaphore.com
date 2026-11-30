import { MathFormula } from "@/lib/mdx/runtime";

/**
 * A formula from `src/lib/ai-stack.ts`, typeset on the server by KaTeX: HTML
 * for the eye and MathML for a screen reader, so the page ships no maths
 * script. A bad formula falls back to its TeX source instead of failing the
 * page.
 */
export function Tex({ tex, display = false, className = "" }: { tex: string; display?: boolean; className?: string }) {
  return (
    <span className={className}>
      <MathFormula tex={tex} display={display} />
    </span>
  );
}
