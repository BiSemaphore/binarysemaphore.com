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
  | { kind: "path"; title: string; moments: [Moment, ...Moment[]]; note: string }
  | { kind: "compare"; title: string; left: Side; right: Side; note: string }
  | { kind: "overlap"; title: string; sets: [string, string] | [string, string, string]; centre: string; note: string };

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

  // ---- Chapter 8: guardrails and security --------------------------------
  "ch8-why": {
    kind: "compare",
    title: "What you send, and what the model sees",
    left: { label: "what you meant", lines: ["your instructions", "the user's message", "a page retrieval found", "a tool's result"] },
    right: { label: "what it sees", mark: "stop", lines: ["one stream of tokens", "no label it can trust", "instructions anywhere in it"] },
    note: "Nothing marks which words came from you. That is why a firm system prompt lowers the odds of misuse but never removes them, and the protection has to live in code.",
  },
  "ch8-injection": {
    kind: "compare",
    title: "Direct and indirect injection",
    left: { label: "direct", lines: ["typed by the user", "reaches what they could reach", "annoying, rarely a breach"] },
    right: { label: "indirect", mark: "stop", lines: ["hidden in a page, file or email", "the victim is not the attacker", "aims to get data out"] },
    note: "Indirect injection is the dangerous one: anything your system reads on someone's behalf can carry instructions, and the person who suffers did nothing wrong.",
  },
  "ch8-depth": {
    kind: "path",
    title: "Five layers, outside in",
    moments: [
      { label: "input checks", detail: "length, hidden characters" },
      { label: "prompt markers", detail: "documents marked as data" },
      { label: "least capability", detail: "no tool, no misuse", mark: "go" },
      { label: "approval", detail: "a person sees the call", mark: "go" },
      { label: "output checks", detail: "schema, links, PII" },
    ],
    note: "Each layer catches what the others miss. The two in green hold even when the model is fooled, because they do not depend on the model at all.",
  },
  "ch8-output": {
    kind: "tree",
    title: "What to do with each kind of output",
    root: {
      text: "model output",
      children: [
        { text: "JSON", children: [{ text: "validate it" }] },
        { text: "markdown", children: [{ text: "own images only" }] },
        { text: "a tool call", chip: "go", children: [{ text: "check, then run" }] },
        { text: "SQL or shell", chip: "stop", children: [{ text: "never run it" }] },
      ],
    },
    note: "Treat output like input from the internet. A rendered image URL can carry data out, and text pasted into a query or a shell is an injection waiting to happen.",
  },
  "ch8-pii": {
    kind: "path",
    title: "Where personal data gets masked",
    moments: [
      { label: "a message arrives", detail: "with a card number" },
      { label: "redact", detail: "[CARD_1] before anything", mark: "key" },
      { label: "the model call" },
      { label: "logs and traces", detail: "already masked" },
      { label: "check the answer", detail: "before it is shown", mark: "go" },
    ],
    note: "Mask at the edges, on the way in and on the way out. Cleaning sensitive data out of logs and memories later is far harder than never writing it.",
  },
  "ch8-secrets": {
    kind: "compare",
    title: "Where secrets may live",
    left: { label: "never here", mark: "stop", lines: ["the system prompt", "the browser or app bundle", "a log line", "the repository"] },
    right: { label: "here", mark: "go", lines: ["a server secrets store", "inside the tool's code", "one set per environment"] },
    note: "Anything in a prompt can come back out, and anything shipped to a browser will be read. The model asks for a tool; the tool's code holds the key.",
  },
  "ch8-poisoning": {
    kind: "overlap",
    title: "One rule across every store",
    sets: ["retrieval", "memory", "cache"],
    centre: "tenant id, enforced",
    note: "Documents, memories and cached answers all hold customer data. Each row carries a tenant id that the database itself enforces, or one customer's content eventually reaches another.",
  },
  "ch8-build": {
    kind: "path",
    title: "Attack your own app, in this order",
    moments: [
      { label: "cross-user leak" },
      { label: "injected document" },
      { label: "data in an image URL" },
      { label: "exposed keys" },
      { label: "a card number" },
      { label: "repeatable tests", mark: "go" },
    ],
    note: "Fix each hole as you find it, then turn every attack into a test that runs after each change, so a fixed hole stays fixed.",
  },
  "ch8-maths": {
    kind: "compare",
    title: "What a clean result can claim",
    left: { label: "0 of 50 attacks", lines: ["true rate could be 6%", "not proof of safety"] },
    right: { label: "0 of 300 attacks", mark: "go", lines: ["true rate likely below 1%", "still only for these attacks"] },
    note: "The rule of three: with no failures in n tries, the true rate could still be about 3 in n. Security claims need large attack sets, and they only cover the attacks you tried.",
  },
  "ch8-wrong": {
    kind: "compare",
    title: "The usual mistakes, and the fix",
    left: { label: "the mistake", mark: "stop", lines: ["trusting the system prompt", "an admin key behind an agent", "rendering model markdown", "a cache with no tenant"] },
    right: { label: "instead", mark: "go", lines: ["controls in code", "scoped, per-user keys", "own-domain images only", "tenant id, enforced"] },
    note: "Each of these turns one injected sentence into a real incident, and each fix is a permission or a check, not a cleverer prompt.",
  },
};
