/**
 * A decision drawn as type (chapter-figure reference 15): words branching
 * left to right on thin curly braces, the choices that matter on soft
 * highlighter chips, the outcomes as plain mono text. No boxes, no arrows,
 * no icons. Each named figure below is one real decision from a chapter.
 */

import { Tip, TipHint } from "@/components/ai-stack/diagrams/tip";

export type Node = {
  text: string;
  /** The note a reader opens on hover or tap (diagrams/tip.tsx). */
  tip?: string;
  /** A chip behind the words: "go" is the path to take, "stop" the one to avoid. */
  chip?: "go" | "stop";
  children?: Node[];
};

const CHIP = { go: "bg-sage", stop: "bg-coral-mark/30" } as const;

// From sm up the tree runs left to right on braces; rows have a minimum
// height so a brace reaches from the middle of the first child to the middle
// of the last. On a phone it is an indented outline with a thin rule, the
// same words and chips, so nothing is cut off.
const ROW = "sm:min-h-16";
const ROW_REM = 4;

// A subtree is as tall as its leaves, one row each, so a child's words sit
// half that height down; the brace ends there, not at a fixed inset.
const leaves = (n: Node): number => (n.children?.length ? n.children.reduce((t, k) => t + leaves(k), 0) : 1);

function Words({ node }: { node: Node }) {
  return (
    <span className={`inline-block max-w-full font-mono text-[0.875rem] leading-snug text-ink sm:max-w-[9.5rem] sm:text-[0.875rem] ${node.chip ? `${CHIP[node.chip]} rounded-[0.375rem] px-2 py-1` : ""}`}>
      <Tip tip={node.tip} focusable={false}>
        {node.text}
      </Tip>
    </span>
  );
}

function Brace({ many, top = 0, bottom = 0, total = 0 }: { many: boolean; top?: number; bottom?: number; total?: number }) {
  if (!many) return <span aria-hidden className="mx-3 hidden h-px w-6 shrink-0 self-center bg-ink sm:block" />;
  // The point of the brace sits level with the parent's words, which are
  // centred on the whole subtree, as a share of the brace's own height.
  const span = total - top - bottom;
  const tip = span > 0 ? Math.round(((total / 2 - top) / span) * 100) : 50;
  return (
    <span aria-hidden className="relative mx-2 hidden w-5 shrink-0 self-stretch sm:block">
      <svg viewBox="0 0 20 100" preserveAspectRatio="none" className="absolute inset-x-0 h-auto w-full" style={{ top: `${top}rem`, height: `calc(100% - ${top + bottom}rem)` }}>
        <path d={`M19 0 C 9 0, 11 ${tip}, 1 ${tip} C 11 ${tip}, 9 100, 19 100`} fill="none" stroke="var(--ink)" strokeWidth="1.25" vectorEffect="non-scaling-stroke" />
      </svg>
    </span>
  );
}

function Branch({ node }: { node: Node }) {
  const kids = node.children ?? [];
  return (
    <div className="flex flex-col sm:flex-row sm:items-stretch">
      <div className={`flex ${ROW} items-center py-1 sm:shrink-0 sm:py-0`}>
        <Words node={node} />
      </div>
      {kids.length ? (
        <>
          <Brace many={kids.length > 1} top={(leaves(kids[0]) * ROW_REM) / 2} bottom={(leaves(kids[kids.length - 1]) * ROW_REM) / 2} total={leaves(node) * ROW_REM} />
          <div className="ml-2 flex min-w-0 flex-col border-l border-ink/40 pl-4 sm:ml-0 sm:justify-center sm:border-0 sm:pl-0">
            {kids.map((k) => (
              <Branch key={k.text} node={k} />
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}

/** Reads the tree as nested lists for a screen reader. */
function Outline({ node }: { node: Node }) {
  return (
    <li>
      {node.text}
      {node.tip ? `. ${node.tip}` : ""}
      {node.children?.length ? (
        <ul>
          {node.children.map((k) => (
            <Outline key={k.text} node={k} />
          ))}
        </ul>
      ) : null}
    </li>
  );
}

const hasTip = (n: Node): boolean => !!n.tip || (n.children ?? []).some(hasTip);

export function Tree({ title, root, note }: { title: string; root: Node; note: string }) {
  return (
    <figure className="not-prose my-10 rounded-app border border-border bg-paper-white px-4 py-6 text-ink sm:px-8 sm:py-8">
      <p className="text-sm font-semibold">{title}</p>
      <TipHint show={hasTip(root)} />
      <div aria-hidden className="mt-4 overflow-x-auto pb-1">
        <div className="sm:w-max sm:min-w-full">
          <Branch node={root} />
        </div>
      </div>
      <ul className="sr-only">
        <Outline node={root} />
      </ul>
      <figcaption className="mt-4 border-t border-border pt-3 text-sm leading-relaxed text-muted">{note}</figcaption>
    </figure>
  );
}

/** Chapter 11: prompt, retrieve or fine-tune. */
export function FineTuneOrNot() {
  return (
    <Tree
      title="Should you fine-tune?"
      note="Most answers to a wrong model are not fine-tuning. Missing knowledge is a retrieval problem; wrong behaviour is a prompt problem first, and a fine-tuning problem only when a good prompt still cannot hold it."
      root={{
        text: "the model is wrong",
        children: [
          {
            text: "it lacks facts",
            chip: "stop",
            children: [{ text: "use retrieval" }],
          },
          {
            text: "it behaves wrong",
            children: [
              { text: "a prompt fixes it", children: [{ text: "stop there" }] },
              { text: "still wrong", chip: "go", children: [{ text: "fine-tune (LoRA)" }] },
            ],
          },
        ],
      }}
    />
  );
}

/** Chapter 9: where a request should go. */
export function RouteRequest() {
  return (
    <Tree
      title="Where should this request go?"
      note="Check the cache before any model, send the easy share to a small model, and keep the strong model for what needs it. A cache keyed without the tenant is a data leak, so personal answers are cached per tenant or not at all."
      root={{
        text: "a request",
        children: [
          { text: "seen before", chip: "go", children: [{ text: "from the cache" }] },
          {
            text: "new",
            children: [
              { text: "easy task", chip: "go", children: [{ text: "small model" }] },
              { text: "hard task", children: [{ text: "strong model" }] },
            ],
          },
        ],
      }}
    />
  );
}

/** Chapter 4: which prompt technique fixes the problem. */
export function PromptFix() {
  return (
    <Tree
      title="Which technique fixes it?"
      note="Name the failure before reaching for a technique. Shape problems want a schema, style problems want examples, reasoning problems want room to think, and missing facts are not a prompting problem at all."
      root={{
        text: "output is wrong",
        children: [
          { text: "wrong shape", chip: "go", children: [{ text: "structured output" }] },
          { text: "wrong style", children: [{ text: "a few examples" }] },
          { text: "wrong reasoning", children: [{ text: "think step by step" }] },
          { text: "missing facts", chip: "stop", children: [{ text: "use retrieval" }] },
        ],
      }}
    />
  );
}

/** Chapter 5: keyword, vector or both. */
export function SearchKind() {
  return (
    <Tree
      title="Which search should you use?"
      note="Keyword search finds exact codes and names; vector search finds meaning when the words differ. Real questions mix both, so most products run both and let a reranker order the merged list."
      root={{
        text: "a question",
        children: [
          { text: "exact words matter", children: [{ text: "keyword (BM25)" }] },
          { text: "meaning matters", children: [{ text: "vector search" }] },
          { text: "both, usually", chip: "go", children: [{ text: "hybrid, then rerank" }] },
        ],
      }}
    />
  );
}

/** Chapter 7: does this need an agent, and which shape. */
export function AgentPattern() {
  return (
    <Tree
      title="Does it need an agent?"
      note="A single tool call is not an agent; do not build a loop for it. When steps are known up front, plan then execute; when they are not, a ReAct loop; reach for several agents only when the work needs genuinely different skills."
      root={{
        text: "a task",
        children: [
          { text: "one known step", chip: "stop", children: [{ text: "one tool call" }] },
          {
            text: "several steps",
            children: [
              { text: "known up front", children: [{ text: "plan, then execute" }] },
              { text: "found as you go", chip: "go", children: [{ text: "a ReAct loop" }] },
              { text: "different skills", children: [{ text: "a supervisor" }] },
            ],
          },
        ],
      }}
    />
  );
}

/** Chapter 8: may the agent do this without asking. */
export function ActionGate() {
  return (
    <Tree
      title="May it act without asking?"
      note="Sort every tool by its effect, not its name. Reads run freely; writes inside the user's own data run and are logged; anything that leaves the system or cannot be undone waits for a person who sees the exact call."
      root={{
        text: "it wants to act",
        children: [
          { text: "it only reads", chip: "go", children: [{ text: "run it" }] },
          {
            text: "it changes things",
            children: [
              { text: "user's own data", children: [{ text: "run, and log" }] },
              { text: "send or pay", chip: "stop", children: [{ text: "ask a person" }] },
            ],
          },
        ],
      }}
    />
  );
}

/** Chapter 14: after a release, carry on or roll back. */
export function ReleaseCall() {
  return (
    <Tree
      title="Carry on, or roll back?"
      note="A release can be fast and error-free and still be worse, so quality sits beside errors and latency at every stage. Any limit crossed means back, at once, by the rehearsed route."
      root={{
        text: "a new stage",
        children: [
          { text: "limits hold", chip: "go", children: [{ text: "widen traffic" }] },
          { text: "a limit broke", chip: "stop", children: [{ text: "roll back" }] },
        ],
      }}
    />
  );
}
