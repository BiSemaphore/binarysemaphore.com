import type { Node } from "@/components/ai-stack/diagrams/branch";
import type { Cell } from "@/components/ai-stack/diagrams/quadrant";
import type { Moment, Side } from "@/components/ai-stack/diagrams/figure-kinds";

/**
 * One small figure per chapter section, as data (Shahid, 2026-12-05: every
 * section heading should carry a figure). A chapter body names one with
 * <Diagram name="ch7-tools" />; the kinds come from the chapter-figure
 * references (app-feel skill, "Chapter figures"). Every figure explains its
 * section with real content, never decoration. Names are `ch<n>-<topic>`.
 */
export type FigureSpec =
  | { kind: "tree"; title: string; root: Node; note: string }
  | { kind: "quadrant"; title: string; cols: [string, string]; rows: [string, string]; cells: [Cell, Cell, Cell, Cell]; note: string }
  | { kind: "path"; title: string; moments: Moment[]; note: string }
  | { kind: "compare"; title: string; left: Side; right: Side; note: string }
  | { kind: "overlap"; title: string; sets: string[]; centre: string; note: string };

export const SECTION_FIGURES: Record<string, FigureSpec> = {
  // ---- Chapter 7: agents and tools ---------------------------------------
  "ch7-what": {
    kind: "path",
    title: "The loop, in five moments",
    moments: [
      { label: "a goal", detail: "and the tools allowed" },
      { label: "the model picks", detail: "a tool call or an answer" },
      { label: "your code acts", detail: "checks, runs, records" },
      { label: "the result goes back", detail: "into the history" },
      { label: "an answer", detail: "no tool call: stop", mark: "go" },
    ],
    note: "Steps two to four repeat until the model answers without asking for a tool. Every pass is a full model call carrying the whole history, so a long loop is an expensive loop.",
  },
  "ch7-tools": {
    kind: "compare",
    title: "Who does what in a tool call",
    left: { label: "the model", lines: ["reads the tool descriptions", "picks one tool", "fills in the arguments", "never runs anything"] },
    right: { label: "your code", mark: "go", lines: ["validates the arguments", "checks the caller may do it", "runs the function", "hands back the result"] },
    note: "The model only writes a request. Everything that touches the world happens in your code, which is why the arguments are treated as untrusted input.",
  },
  "ch7-failing": {
    kind: "tree",
    title: "A tool call failed. Now what?",
    root: {
      text: "a call fails",
      children: [
        { text: "timeout or 503", chip: "go", children: [{ text: "retry in code" }] },
        { text: "bad arguments", children: [{ text: "hand the error back" }] },
        { text: "the same call again", chip: "stop", children: [{ text: "break the loop" }] },
      ],
    },
    note: "Transient errors are retried by your code with backoff before the model sees them. Mistakes go back to the model as a short, useful observation. A call repeated with identical arguments means the agent is stuck.",
  },
  "ch7-planning": {
    kind: "path",
    title: "Plan, work, and know when to stop",
    moments: [
      { label: "the goal" },
      { label: "a short plan", detail: "steps and what done means" },
      { label: "one step" },
      { label: "check the budget", detail: "steps, tokens, time", mark: "key" },
      { label: "done, or report", detail: "never just keep going", mark: "go" },
    ],
    note: "The model ends the loop when it answers without a tool call; the budget ends it when the model does not. Hitting the budget is a result to report, not a crash.",
  },
  "ch7-state": {
    kind: "path",
    title: "A run that survives a crash",
    moments: [
      { label: "step 1 saved" },
      { label: "step 2 saved" },
      { label: "waits for approval", detail: "as long as it takes", mark: "key" },
      { label: "the server restarts", mark: "stop" },
      { label: "resumes at step 3", detail: "from the checkpoint", mark: "go" },
    ],
    note: "Saving the state after every step, keyed by the run id, is what lets an agent pause for a person, survive a deploy, and be inspected afterwards.",
  },
  "ch7-permissions": {
    kind: "quadrant",
    title: "Which actions need a person?",
    cols: ["the user's own data", "outside the system"],
    rows: ["reads", "changes"],
    cells: [
      { text: "run freely", line: "search, fetch, list", on: true },
      { text: "run, check scope", line: "public lookups, scoped keys" },
      { text: "run and log", line: "edit a note, save a draft" },
      { text: "ask a person", line: "send, pay, delete, post" },
    ],
    note: "Sort tools by their effect, not their name. Anything that leaves the system or cannot be undone waits for someone who sees the exact call.",
  },
  "ch7-mcp": {
    kind: "compare",
    title: "Integrations, with and without MCP",
    left: { label: "without", lines: ["one integration per tool", "rewritten for every app", "each with its own format"] },
    right: { label: "with MCP", mark: "go", lines: ["one server per tool", "any MCP client can use it", "one standard shape"] },
    note: "MCP is a standard socket for tools. It saves writing integrations; it changes nothing about validating calls, least privilege or approvals.",
  },
  "ch7-build": {
    kind: "path",
    title: "Project 2, in the order to build it",
    moments: [
      { label: "four tools" },
      { label: "a loop with budgets" },
      { label: "sources on every claim" },
      { label: "approval to send", mark: "key" },
      { label: "checkpoints" },
      { label: "ten test questions", mark: "go" },
    ],
    note: "Each step is usable on its own, and the test at the end measures what matters: steps used, sources that work, and no email sent without approval.",
  },
  "ch7-maths": {
    kind: "path",
    title: "Why long chains break",
    moments: [
      { label: "1 step: 95%" },
      { label: "5 steps: 77%" },
      { label: "10 steps: 60%", mark: "stop" },
      { label: "20 steps: 36%", mark: "stop" },
      { label: "with recovery: 90%", detail: "ten steps, retries working", mark: "go" },
    ],
    note: "Each step at 95% multiplies: 0.95 to the power of n. Noticing and retrying a failed step lifts each step to about 99%, which is why recovery matters more than a slightly better model.",
  },
  "ch7-wrong": {
    kind: "compare",
    title: "The usual mistakes, and the fix",
    left: { label: "the mistake", mark: "stop", lines: ["forty overlapping tools", "no step or token budget", "crashing on a tool error", "acting without asking"] },
    right: { label: "instead", mark: "go", lines: ["ten clear tools", "hard caps in code", "the error handed back", "approval for outside effects"] },
    note: "Almost every agent failure in production is one of these four, and each fix is ordinary engineering rather than a better prompt.",
  },
};
