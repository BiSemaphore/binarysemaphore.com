import type { MDXComponents } from "mdx/types";
import Link from "next/link";
import type { AnchorHTMLAttributes } from "react";
import {
  Underline,
  Circle,
  Box,
  Strike,
  Highlight,
  Bold,
} from "@/components/annotate";
import { CronDiagram } from "@/components/cron-diagram";
import { Diagram } from "@/components/ai-stack/diagrams";
import { Term } from "@/components/ai-stack/term";
import { Pre } from "@/components/code-block";
import { notebookComponents } from "@/components/learn/mdx";

/**
 * Global MDX element styling for thread content. Required by @next/mdx in the
 * App Router. Code blocks (pre/code) are intentionally left to CSS in
 * globals.css so rehype-pretty-code's output is preserved.
 */
const components: MDXComponents = {
  // The study notebooks' own vocabulary. Registered here so a generated
  // notebook section resolves them the same way a thread resolves its own.
  ...notebookComponents,
  // The page renders the title as its one h1, so a "#" in a body is a
  // section heading, not a second page title.
  h1: (props) => (
    <h2
      className="mt-12 scroll-mt-32 lg:scroll-mt-24 font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl desk:mt-14 desk:font-aside desk:text-[2rem] desk:font-light desk:leading-tight desk:tracking-[-0.02em] sm:desk:text-[2.375rem]"
      {...props}
    />
  ),
  h2: (props) => (
    <h2
      className="mt-12 scroll-mt-32 lg:scroll-mt-24 font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl desk:mt-14 desk:font-aside desk:text-[2rem] desk:font-light desk:leading-tight desk:tracking-[-0.02em] sm:desk:text-[2.375rem]"
      {...props}
    />
  ),
  h3: (props) => (
    <h3
      className="mt-8 scroll-mt-32 lg:scroll-mt-24 text-xl font-semibold tracking-tight text-foreground desk:font-aside desk:text-[1.625rem] desk:font-normal desk:tracking-[-0.01em]"
      {...props}
    />
  ),
  h4: (props) => (
    <h4
      className="mt-6 scroll-mt-24 text-base font-semibold text-foreground"
      {...props}
    />
  ),
  p: (props) => (
    <p className="my-4 text-[15px] leading-7 text-muted desk:my-5 desk:text-[1.0625rem] desk:leading-8 desk:text-foreground/85" {...props} />
  ),
  a: ({ href = "", ...props }: AnchorHTMLAttributes<HTMLAnchorElement>) => {
    const external = /^https?:\/\//.test(href);
    const className =
      "font-medium text-accent-strong underline underline-offset-4 transition-colors hover:text-accent desk:decoration-coral-mark desk:decoration-2 desk:hover:bg-marker/60";
    return external ? (
      <a
        href={href}
        target="_blank"
        rel="noreferrer noopener"
        className={className}
        {...props}
      />
    ) : (
      <Link href={href} className={className} {...props} />
    );
  },
  ul: (props) => (
    <ul
      className="my-4 list-disc space-y-2 pl-6 text-[15px] leading-7 text-muted marker:text-subtle desk:text-[1.0625rem] desk:leading-8 desk:text-foreground/85 desk:marker:text-coral-mark"
      {...props}
    />
  ),
  ol: (props) => (
    <ol
      className="my-4 list-decimal space-y-2 pl-6 text-[15px] leading-7 text-muted marker:text-subtle desk:text-[1.0625rem] desk:leading-8 desk:text-foreground/85 desk:marker:font-typed"
      {...props}
    />
  ),
  li: (props) => <li className="pl-1" {...props} />,
  blockquote: (props) => (
    <blockquote
      className="my-6 border-l-2 border-accent pl-4 font-hand text-xl text-foreground desk:my-8 desk:-rotate-[0.6deg] desk:border-l-0 desk:bg-sticky desk:px-6 desk:py-5 desk:font-aside desk:text-2xl desk:font-light desk:italic desk:text-ink desk:shadow-[0_14px_20px_-14px_rgb(40_30_10/0.45)]"
      {...props}
    />
  ),
  hr: () => (
    <hr className="my-10 border-0 border-t border-dashed border-border" />
  ),
  strong: (props) => (
    <strong className="font-semibold text-foreground" {...props} />
  ),
  table: (props) => (
    <div className="my-6 overflow-x-auto">
      <table className="w-full border-collapse text-left text-sm" {...props} />
    </div>
  ),
  th: (props) => (
    <th
      className="border-b border-border px-3 py-2 font-mono text-xs uppercase tracking-wider text-subtle"
      {...props}
    />
  ),
  td: (props) => (
    <td className="border-b border-border px-3 py-2 text-muted" {...props} />
  ),
  // Hand-drawn pen annotations, usable inline in any thread.
  Underline,
  Circle,
  Box,
  Strike,
  Highlight,
  Bold,
  // Cron expression breakdown.
  CronDiagram,
  // The AI stack chapters: a drawn diagram by name, and a word with its
  // plain meaning one tap away.
  Diagram,
  Term,
  // Code blocks, with a copy-to-clipboard button.
  pre: Pre,
};

/**
 * The same map, as a value.
 *
 * `useMDXComponents` is the name @next/mdx requires, and it is not a hook: it
 * takes no state and calls nothing. Anywhere outside a component (the admin's
 * MDX preview renders on the server) the hook-shaped name trips
 * `react-hooks/rules-of-hooks`, correctly, so those callers take this instead.
 */
export const mdxComponents = components;

export function useMDXComponents(): MDXComponents {
  return components;
}
