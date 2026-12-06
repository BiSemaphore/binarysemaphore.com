import type { Node } from "@/components/ai-stack/diagrams/branch";
import type { Cell } from "@/components/ai-stack/diagrams/quadrant";
import type { Moment, Side } from "@/components/ai-stack/diagrams/figure-kinds";
import type { Tipped } from "@/components/ai-stack/diagrams/tip";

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
  | { kind: "overlap"; title: string; sets: [Tipped, Tipped] | [Tipped, Tipped, Tipped]; centre: string; centreTip?: string; note: string };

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

  // ---- Chapter 9: routing and caching ------------------------------------
  "ch9-rules": {
    kind: "tree",
    title: "Routing by what you already know",
    root: {
      text: "a request",
      children: [
        { text: "tag or extract", chip: "go", children: [{ text: "small model" }] },
        { text: "a long document", children: [{ text: "long context" }] },
        { text: "an image", children: [{ text: "vision model" }] },
        { text: "open reasoning", children: [{ text: "strong model" }] },
      ],
    },
    note: "Rules need no extra model call: the task, the size and the input type already say where a request should go. Keep them in config so a route changes without a deploy.",
  },
  "ch9-fallback": {
    kind: "path",
    title: "One request, when the provider stumbles",
    moments: [
      { label: "call the primary" },
      { label: "429 or 503", mark: "stop" },
      { label: "back off, retry", detail: "short, growing, random" },
      { label: "still failing" },
      { label: "fallback model", detail: "able to do the task", mark: "go" },
      { label: "breaker opens", detail: "primary rests a while" },
    ],
    note: "Timeouts on every call, retries only for errors that can pass, a fallback that can really do the job, and a circuit breaker so every user does not wait for the same dead provider.",
  },
  "ch9-caches": {
    kind: "compare",
    title: "Exact and semantic caches",
    left: { label: "exact", mark: "go", lines: ["hash of the whole request", "hits identical requests only", "never wrong"] },
    right: { label: "semantic", lines: ["nearest earlier question", "hits rephrasings too", "can match the wrong one"] },
    note: "An exact cache is safe and simple. A semantic cache saves more but needs a tested threshold, because cancel my order and cancel my subscription look alike to an embedding.",
  },
  "ch9-streaming": {
    kind: "compare",
    title: "Waiting people and waiting work",
    left: { label: "someone is waiting", lines: ["stream every token", "watch time to first token", "cancel when they stop"] },
    right: { label: "no one is waiting", mark: "go", lines: ["batch API, discounted", "a queue with fixed workers", "budgets per user"] },
    note: "Interactive answers are about how soon the first word appears. Offline work is about throughput and price, so it goes to batch endpoints and queues.",
  },
  "ch9-build": {
    kind: "path",
    title: "The router, in the order to build it",
    moments: [
      { label: "one complete()" },
      { label: "rules in config" },
      { label: "fallbacks, breaker" },
      { label: "exact cache", detail: "keyed with the tenant" },
      { label: "log every call" },
      { label: "the receipt", detail: "quality, cost, p95", mark: "go" },
    ],
    note: "Every feature calls one function, so routing, caching and logging live in one place. The receipt compares the router with the strong model alone on the same test set.",
  },
  "ch9-maths": {
    kind: "path",
    title: "Cost per request, lever by lever",
    moments: [
      { label: "all strong: 0.9c" },
      { label: "30% cached: 0.63c" },
      { label: "70% routed: 0.32c", mark: "go" },
    ],
    note: "Expected cost is the hit rate times almost nothing, plus the misses at their model's price. Caching and routing multiply: together they cut this example to about a third.",
  },
  "ch9-wrong": {
    kind: "compare",
    title: "The usual mistakes, and the fix",
    left: { label: "the mistake", mark: "stop", lines: ["one model for everything", "no timeouts", "a cache shared by tenants", "averages, not p95"] },
    right: { label: "instead", mark: "go", lines: ["route by task", "timeouts and fallbacks", "tenant in the cache key", "watch the slowest 5%"] },
    note: "A router is judged by quality and cost together. Savings that quietly lower quality, or a cache that crosses customers, are not savings.",
  },

  // ---- Chapter 10: multimodal -------------------------------------------
  "ch10-ocr": {
    kind: "compare",
    title: "OCR and a vision model",
    left: { label: "OCR", lines: ["copies every character", "with position, confidence", "knows no meaning"] },
    right: { label: "vision model", lines: ["understands the layout", "finds the total, the signature", "can misread a digit"] },
    note: "Use both where it matters: OCR for exact characters, a model to interpret them, and your code to check the result, such as the lines adding up to the total.",
  },
  "ch10-ready": {
    kind: "path",
    title: "An upload, before the model sees it",
    moments: [
      { label: "check type and size" },
      { label: "fix orientation" },
      { label: "strip location data", mark: "key" },
      { label: "keep the original" },
      { label: "resize a copy", detail: "crop, do not squash" },
      { label: "queue the job", mark: "go" },
    ],
    note: "A little preparation saves tokens and mistakes. The original is kept for checks, disputes and reprocessing later with a better model.",
  },
  "ch10-speech": {
    kind: "path",
    title: "Speech in, speech out",
    moments: [
      { label: "audio" },
      { label: "transcript", detail: "timestamps, speakers" },
      { label: "the model" },
      { label: "reply for the ear", detail: "short sentences" },
      { label: "voice" },
      { label: "confirm the action", detail: "before doing it", mark: "key" },
    ],
    note: "Each step is a model with its own errors. A misheard not can flip a request, so any action is read back and confirmed before it runs.",
  },
  "ch10-voice": {
    kind: "compare",
    title: "A voice agent, slow and fast",
    left: { label: "one stage at a time", mark: "stop", lines: ["wait for the full transcript", "wait for the full answer", "then start speaking"] },
    right: { label: "streamed", mark: "go", lines: ["transcribe while they talk", "speak the first sentence early", "stop when they interrupt"] },
    note: "People notice a gap of more than about a second. Streaming every stage and handling interruptions matter more than a slightly smarter model.",
  },
  "ch10-video": {
    kind: "path",
    title: "A video, understood",
    moments: [
      { label: "sample frames", detail: "on scene changes" },
      { label: "describe each", detail: "with its timestamp" },
      { label: "transcribe audio", detail: "with timestamps" },
      { label: "merge timelines" },
      { label: "answer with times", detail: "at 4:12 the crack", mark: "go" },
    ],
    note: "One frame shows who was there; a timeline shows what happened. Sampling by scene change keeps the frame count, and so the token bill, sensible.",
  },
  "ch10-search": {
    kind: "overlap",
    title: "One space for words and pictures",
    sets: ["text", "images"],
    centre: "one model",
    note: "A multimodal embedding model puts a photo and its description near each other. Vectors from two separately trained models never share a space, even at the same length.",
  },
  "ch10-build": {
    kind: "path",
    title: "The project, in the order to build it",
    moments: [
      { label: "upload, prepare" },
      { label: "ask the image" },
      { label: "validate fields", mark: "key" },
      { label: "transcribe audio" },
      { label: "summary with times" },
      { label: "known answers test", mark: "go" },
    ],
    note: "Each step works on its own. The test at the end uses ten images and three recordings with known answers, and records field accuracy and cost per file.",
  },
  "ch10-maths": {
    kind: "path",
    title: "What an image costs in tokens",
    moments: [
      { label: "336 px: 576" },
      { label: "4 tiles + overview: 2,880" },
      { label: "30 s audio: 1,500 frames" },
    ],
    note: "Patches are 14 pixels: 24 across and 24 down is 576. Multiply by images per request and requests per user before you build, and the first bill holds no surprises.",
  },
  "ch10-wrong": {
    kind: "compare",
    title: "The usual mistakes, and the fix",
    left: { label: "the mistake", mark: "stop", lines: ["trusting a read dosage", "shrinking documents blindly", "one frame for a video", "mixing embedding models"] },
    right: { label: "instead", mark: "go", lines: ["validate, keep the image", "crop to the text", "frames plus transcript", "one model, recorded"] },
    note: "Multimodal failures are quiet: a misread number, a blurred word, a search that returns nonsense. Checks in code and kept originals catch them.",
  },

  // ---- Chapter 11: fine-tuning ------------------------------------------
  "ch11-dataset": {
    kind: "compare",
    title: "Training examples that teach",
    left: { label: "teaches noise", mark: "stop", lines: ["thousands, inconsistent", "only the easy cases", "personal data left in", "tested on the same set"] },
    right: { label: "teaches the task", mark: "go", lines: ["hundreds, consistent", "the awkward cases too", "cleaned first", "a held-out test set"] },
    note: "The model copies the examples, flaws included. A short labelling guide and a set kept aside for testing matter more than volume.",
  },
  "ch11-training": {
    kind: "tree",
    title: "Reading the two loss curves",
    root: {
      text: "after each epoch",
      children: [
        { text: "both falling", chip: "go", children: [{ text: "keep going" }] },
        { text: "validation rising", chip: "stop", children: [{ text: "overfitting: stop" }] },
        { text: "old skills slipping", children: [{ text: "lower the rate" }] },
      ],
    },
    note: "Training loss says it is learning your examples; validation loss says it is learning the pattern. Keep the checkpoint where validation loss was lowest.",
  },
  "ch11-preference": {
    kind: "compare",
    title: "Two more ways to adapt a model",
    left: { label: "preference tuning", lines: ["pairs: better and worse", "for tone, judgement, refusals", "after supervised tuning"] },
    right: { label: "distillation", lines: ["a big model answers", "a small model copies it", "for one narrow task"] },
    note: "Judging which of two answers is better is easier than writing the perfect one. Distillation pairs naturally with routing: a cheap model that is good at one thing.",
  },
  "ch11-evaluate": {
    kind: "path",
    title: "Proving a fine-tune helped",
    moments: [
      { label: "base, best prompt", detail: "the bar to beat" },
      { label: "fine-tuned", detail: "same held-out set" },
      { label: "general tasks", detail: "nothing forgotten", mark: "key" },
      { label: "cost and speed" },
      { label: "record the version", mark: "go" },
    ],
    note: "A fine-tune must beat the base model with a good prompt, not a lazy one, on data it never saw, while keeping the skills you still need.",
  },
  "ch11-build": {
    kind: "path",
    title: "The project, in the order to build it",
    moments: [
      { label: "pick a schema" },
      { label: "measure the base" },
      { label: "300 to 500 examples" },
      { label: "LoRA tune" },
      { label: "measure again", mark: "key" },
      { label: "save it together", mark: "go" },
    ],
    note: "The same hundred held-out inputs are measured before and after. The adapter, the dataset version and the settings are saved together so the result can be reproduced.",
  },
  "ch11-maths": {
    kind: "path",
    title: "LoRA in three numbers",
    moments: [
      { label: "full: 16.8M" },
      { label: "rank 8: 65,536", mark: "go" },
      { label: "share: 0.39%" },
    ],
    note: "W plus B times A, with B 4096 by 8 and A 8 by 4096: two thin matrices instead of one square one. The change has at most rank 8, which is why so few numbers can carry it.",
  },
  "ch11-wrong": {
    kind: "compare",
    title: "The usual mistakes, and the fix",
    left: { label: "the mistake", mark: "stop", lines: ["fine-tuning for facts", "no prompt baseline", "too many epochs", "versions not recorded"] },
    right: { label: "instead", mark: "go", lines: ["retrieval for facts", "beat a good prompt", "keep the best checkpoint", "base, data, settings saved"] },
    note: "Most failed fine-tunes would have lost to a well-written prompt, or were asked to learn facts that retrieval should have supplied.",
  },

  // ---- Chapter 12: evals and testing -------------------------------------
  "ch12-why": {
    kind: "compare",
    title: "A unit test and an eval",
    left: { label: "a unit test", lines: ["one input, one right output", "the same every run", "pass or fail"] },
    right: { label: "an eval", mark: "go", lines: ["many inputs, criteria", "answers vary run to run", "a score you compare"] },
    note: "AI answers vary and many can be right, so quality is measured across a whole set and compared between versions, not checked one answer at a time.",
  },
  "ch12-golden": {
    kind: "path",
    title: "Growing a golden set",
    moments: [
      { label: "real questions", detail: "anonymised" },
      { label: "what good looks like", detail: "facts, sources" },
      { label: "the hard cases", detail: "no answer, attacks" },
      { label: "version it" },
      { label: "add every failure", detail: "from users", mark: "go" },
    ],
    note: "Start with fifty to a hundred real cases, write down what a good answer must contain, and turn every bug a user reports into a new case.",
  },
  "ch12-retrieval": {
    kind: "tree",
    title: "Which part failed?",
    root: {
      text: "a wrong answer",
      children: [
        { text: "right chunk missing", children: [{ text: "fix retrieval" }] },
        { text: "chunk there, ignored", children: [{ text: "faithfulness" }] },
        { text: "bad citation", chip: "stop", children: [{ text: "check sources" }] },
        { text: "agent never done", children: [{ text: "tools, budget" }] },
      ],
    },
    note: "Score each step separately, retrieval, faithfulness, citations and agent steps, so a failing case points at the part that caused it instead of at the model in general.",
  },
  "ch12-pipeline": {
    kind: "path",
    title: "Where evals run",
    moments: [
      { label: "every pull request", detail: "30 cases, thresholds" },
      { label: "before release", detail: "the full set" },
      { label: "in production", detail: "a scored sample" },
      { label: "failures back in", mark: "go" },
    ],
    note: "A fast set gates every change like a failing test, the full set gates releases, and live answers keep being scored so quality drift is noticed early.",
  },
  "ch12-build": {
    kind: "path",
    title: "The project, in the order to build it",
    moments: [
      { label: "100 golden cases" },
      { label: "code checks first" },
      { label: "a calibrated judge" },
      { label: "attack cases" },
      { label: "runs in a table" },
      { label: "a CI subset", mark: "go" },
    ],
    note: "Store every run case by case, so any two versions can be compared: which cases a change fixed, which it broke, and whether the difference is real.",
  },
  "ch12-maths": {
    kind: "path",
    title: "How sure is a score of 82%?",
    moments: [
      { label: "100 cases: 7.5 pts" },
      { label: "640 cases: 3 pts", mark: "go" },
      { label: "9 fixed, 4 broken", detail: "not proven yet", mark: "stop" },
    ],
    note: "The points are a rough 95% margin either way. A score from a hundred cases has an uncertainty of several points. Paired results use McNemar's test on the cases that changed; nine against four is not yet enough.",
  },
  "ch12-wrong": {
    kind: "compare",
    title: "The usual mistakes, and the fix",
    left: { label: "the mistake", mark: "stop", lines: ["three examples, by eye", "invented questions", "trusting the total", "a judge never checked"] },
    right: { label: "instead", mark: "go", lines: ["a fixed golden set", "real user questions", "read every new failure", "judge against people"] },
    note: "An eval nobody runs after a change is documentation, not a test. The habit of running it matters more than its size.",
  },

  // ---- Chapter 13: observability and tracing ------------------------------
  "ch13-why": {
    kind: "compare",
    title: "What each one can tell you",
    left: { label: "monitoring", lines: ["the request returned 200", "it took 3.3 seconds", "error rate is normal"] },
    right: { label: "observability", mark: "go", lines: ["which chunks came back", "which prompt version ran", "where time and money went"] },
    note: "Monitoring says whether the system ran. To explain why an answer was wrong, slow or expensive, every step of every request has to be recorded and linked.",
  },
  "ch13-record": {
    kind: "overlap",
    title: "What every model call records",
    sets: ["what ran", "inputs", "cost"],
    centre: "the trace id",
    note: "Model and prompt version, the inputs by reference, tokens, cost and timings, as structured fields tied together by one trace id, so any answer can be traced to its cause.",
  },
  "ch13-speed": {
    kind: "compare",
    title: "Averages and percentiles",
    left: { label: "the average", mark: "stop", lines: ["90 requests at 1 s", "10 requests at 10 s", "mean 1.9 s, nobody's wait"] },
    right: { label: "percentiles", mark: "go", lines: ["p50: 1 s, typical", "p95: 10 s, one in twenty", "what users remember"] },
    note: "Latency is skewed, so the mean describes nobody. Track p50 and p95, time to first token apart from total time, and cost per request by feature and user.",
  },
  "ch13-alerts": {
    kind: "path",
    title: "An incident, start to finish",
    moments: [
      { label: "an alert", detail: "p95 or spend" },
      { label: "find the traces" },
      { label: "what changed?", detail: "prompt, model, config" },
      { label: "roll back", mark: "key" },
      { label: "a new eval case", mark: "go" },
    ],
    note: "Alert on what users feel and on spend, investigate by trace, and turn the failure into a case in the golden set so it is caught before the next release.",
  },
  "ch13-privacy": {
    kind: "path",
    title: "Telemetry without a privacy problem",
    moments: [
      { label: "redact on write", mark: "key" },
      { label: "bodies sampled" },
      { label: "access logged" },
      { label: "short retention", mark: "go" },
    ],
    note: "Traces hold prompts and answers, so personal data is masked before it is stored, full bodies are kept only for a sample, and detailed traces expire after a short, fixed period.",
  },
  "ch13-build": {
    kind: "path",
    title: "The project, in the order to build it",
    moments: [
      { label: "add tracing" },
      { label: "a span per step" },
      { label: "model attributes" },
      { label: "trace id into jobs" },
      { label: "three views" },
      { label: "explain two requests", mark: "go" },
    ],
    note: "The test is practical: take one slow request and one expensive one, open their traces, and say in one sentence each where the time and the money went.",
  },
  "ch13-maths": {
    kind: "path",
    title: "Three numbers from one trace",
    moments: [
      { label: "mean 1.9 s, p95 10 s" },
      { label: "one call: 1.6 cents" },
      { label: "66 requests in flight", detail: "20 a second, 3.3 s each" },
    ],
    note: "Percentiles describe the slow tail, token counts times prices give the cost, and Little's law, L equals lambda times W, says how many requests your pools must hold at once.",
  },
  "ch13-wrong": {
    kind: "compare",
    title: "The usual mistakes, and the fix",
    left: { label: "the mistake", mark: "stop", lines: ["prompts in free-text logs", "no prompt version", "the trace id lost in jobs", "personal data in traces"] },
    right: { label: "instead", mark: "go", lines: ["structured span fields", "version on every call", "one id everywhere", "redact before storing"] },
    note: "Without the prompt version and one trace id, a regression cannot be pinned on a change, and every incident starts with guessing.",
  },

  // ---- Chapter 14: deployment and LLMOps ---------------------------------
  "ch14-laptop": {
    kind: "compare",
    title: "A demo and a product",
    left: { label: "the demo", lines: ["one laptop, one person", "a key in a file", "breaks quietly"] },
    right: { label: "the product", mark: "go", lines: ["thousands at once", "secrets in a store", "fails safely, rolls back"] },
    note: "The model is one box among many. Most of the distance from demo to product is ordinary deployment practice, applied to prompts and models as well as code.",
  },
  "ch14-containers": {
    kind: "path",
    title: "From a commit to a running service",
    moments: [
      { label: "build one image", detail: "in CI" },
      { label: "same image everywhere" },
      { label: "proxy in front", detail: "TLS, no buffering" },
      { label: "gateway behind", detail: "keys, limits", mark: "key" },
      { label: "health checks", mark: "go" },
    ],
    note: "Build once and run the same image in every environment. A proxy handles traffic in front, a model gateway handles keys and budgets behind.",
  },
  "ch14-pipelines": {
    kind: "path",
    title: "Every change, the same way",
    moments: [
      { label: "pull request" },
      { label: "tests and evals", mark: "key" },
      { label: "staging", detail: "its own keys" },
      { label: "production" },
      { label: "migrations as files", mark: "go" },
    ],
    note: "One pipeline for every change, with evals gating merges like tests, separate environments with separate secrets, and database changes as versioned files.",
  },
  "ch14-versioning": {
    kind: "overlap",
    title: "Behaviour changes without code",
    sets: ["prompt", "model", "index"],
    centre: "versioned",
    note: "A prompt edit, a model update or a re-built index each change answers without a line of code changing, so each is versioned, recorded per request and able to roll back.",
  },
  "ch14-recovery": {
    kind: "tree",
    title: "When something breaks",
    root: {
      text: "an incident",
      children: [
        { text: "provider down", children: [{ text: "fallback model" }] },
        { text: "bad release", chip: "go", children: [{ text: "roll back" }] },
        { text: "data lost", children: [{ text: "tested restore" }] },
        { text: "key leaked", chip: "stop", children: [{ text: "rotate now" }] },
      ],
    },
    note: "Each common incident has a rehearsed answer written in a short runbook. A backup that has never been restored is a hope, not a plan.",
  },
  "ch14-build": {
    kind: "path",
    title: "The project, in the order to build it",
    moments: [
      { label: "containerise" },
      { label: "CI with evals" },
      { label: "staging" },
      { label: "secrets store" },
      { label: "a flagged prompt", detail: "10% of traffic" },
      { label: "time a rollback", mark: "go" },
    ],
    note: "The test ships a worse prompt to staging to see the eval gate catch it, then rolls back a flagged change in production in one action, timed.",
  },
  "ch14-maths": {
    kind: "path",
    title: "Availability, multiplied",
    moments: [
      { label: "one service: 99.9%" },
      { label: "three in a row: 99.7%", mark: "stop" },
      { label: "two providers: 99.99%", mark: "go" },
    ],
    note: "Services a request needs multiply their uptimes, so a chain is weaker than any link. Two independent providers fail together far less often than either alone.",
  },
  "ch14-wrong": {
    kind: "compare",
    title: "The usual mistakes, and the fix",
    left: { label: "the mistake", mark: "stop", lines: ["deploying from a laptop", "a model named latest", "re-embedding in place", "an untested backup"] },
    right: { label: "instead", mark: "go", lines: ["one pipeline, always", "pinned versions", "build alongside, switch", "restore it on purpose"] },
    note: "Each of these turns a routine change into an incident. The fix in every case is to make the safe path the only path.",
  },

  // ---- Chapter 15: architecture and system design -------------------------
  "ch15-model": {
    kind: "compare",
    title: "A database query and a model call",
    left: { label: "a query", lines: ["milliseconds", "almost free", "right or an error"] },
    right: { label: "a model call", mark: "stop", lines: ["seconds, sometimes minutes", "priced per token", "can be wrong with no error"] },
    note: "Design around the model as around any slow, costly, rate-limited dependency you do not own: isolate it, limit it, cache it, and validate what it returns.",
  },
  "ch15-failing": {
    kind: "path",
    title: "Failing safely, layer by layer",
    moments: [
      { label: "timeout" },
      { label: "capped retry" },
      { label: "circuit breaker" },
      { label: "idempotency key", mark: "key" },
      { label: "backpressure", detail: "refuse early when full", mark: "go" },
    ],
    note: "Contain every failure: short timeouts, retries at one layer only, breakers for a failing dependency, idempotency so retries are safe, and refusing work early when the system is full.",
  },
  "ch15-tenants": {
    kind: "overlap",
    title: "Many customers, one system",
    sets: ["data", "limits", "settings"],
    centre: "per tenant",
    note: "Every row carries a tenant id the database enforces, every tenant has its own rate limits and budgets, and model choice, retention and region are tenant settings.",
  },
  "ch15-consistency": {
    kind: "path",
    title: "A document changes",
    moments: [
      { label: "the source updates" },
      { label: "outbox row", detail: "same transaction", mark: "key" },
      { label: "re-chunk, re-embed" },
      { label: "evict caches" },
      { label: "answers use the new text", mark: "go" },
    ],
    note: "One source of truth, and everything derived from it rebuilt by events. The outbox pattern stops the classic bug where the update commits but the message is lost.",
  },
  "ch15-provider": {
    kind: "compare",
    title: "What to own, what to rent",
    left: { label: "rent", lines: ["the model", "the provider's capacity", "their rate limits"] },
    right: { label: "own", mark: "go", lines: ["your data and prompts", "your evals and traces", "a thin provider layer"] },
    note: "A thin layer between your code and providers keeps switching possible. The valuable parts, data, prompts, evals and traces, stay in your own systems.",
  },
  "ch15-drawing": {
    kind: "path",
    title: "Four questions for every box",
    moments: [
      { label: "why does it exist?" },
      { label: "what does it depend on?" },
      { label: "how does it scale?" },
      { label: "what does it cost?", mark: "go" },
    ],
    note: "If a box cannot answer all four in a line each, it probably should not be there. Complexity added for a load you do not have is accidental complexity.",
  },
  "ch15-build": {
    kind: "path",
    title: "The project, in the order to draw it",
    moments: [
      { label: "the boxes" },
      { label: "four answers each" },
      { label: "sync, stream, queue" },
      { label: "tenant ids" },
      { label: "failure points" },
      { label: "three failures walked", mark: "go" },
    ],
    note: "The test walks the drawing through a provider outage, a burst of five hundred uploads and a tenant deleting their account, and shows what happens at each box.",
  },
  "ch15-maths": {
    kind: "path",
    title: "How busy is too busy?",
    moments: [
      { label: "50% busy: wait x1" },
      { label: "80% busy: wait x4" },
      { label: "95% busy: wait x19", mark: "stop" },
    ],
    note: "Waiting time grows like rho over one minus rho. A system that looks fine at 70% falls over at 95%, which is why headroom is not waste.",
  },
  "ch15-wrong": {
    kind: "compare",
    title: "The usual mistakes, and the fix",
    left: { label: "the mistake", mark: "stop", lines: ["long work in a request", "retries at every layer", "retries without keys", "microservices first"] },
    right: { label: "instead", mark: "go", lines: ["queue it, return an id", "retry at one layer", "idempotency keys", "a monolith with workers"] },
    note: "One retry storm or one double charge teaches these the hard way. Each fix is cheap to design in and expensive to add later.",
  },

  // ---- Chapter 16: application layer -------------------------------------
  "ch16-product": {
    kind: "path",
    title: "One message, through every layer",
    moments: [
      { label: "sign in, limits" },
      { label: "cache" },
      { label: "memory, documents" },
      { label: "route, call" },
      { label: "check output" },
      { label: "stream, cite", mark: "go" },
    ],
    note: "The person sees one box. Behind it every chapter of this guide runs, and the product's job is to make all of it feel fast, honest and simple.",
  },
  "ch16-uploads": {
    kind: "path",
    title: "An upload, handled like a dry cleaner",
    moments: [
      { label: "straight to storage", detail: "a signed URL" },
      { label: "validate" },
      { label: "a job id back", mark: "key" },
      { label: "honest progress" },
      { label: "ready", mark: "go" },
    ],
    note: "Large files never pass through the API. The work is queued and retryable, and the person always sees what is happening and what they can do meanwhile.",
  },
  "ch16-auth": {
    kind: "overlap",
    title: "Every request knows three things",
    sets: ["who", "tenant", "usage left"],
    centre: "checked first",
    note: "A proven sign-in provider, permissions the database enforces, and usage limits checked before any model is called, with the remaining usage shown in the product.",
  },
  "ch16-sources": {
    kind: "compare",
    title: "Two answers to the same question",
    left: { label: "a guess", mark: "stop", lines: ["confident, no sources", "invents what is missing", "cannot be checked"] },
    right: { label: "an honest answer", mark: "go", lines: ["citations you can open", "says I don't know", "shows what it is doing"] },
    note: "People trust answers they can check, and they catch the errors you missed. When retrieval finds nothing, saying so is the feature.",
  },
  "ch16-person": {
    kind: "tree",
    title: "Before the AI acts",
    root: {
      text: "a proposed action",
      children: [
        { text: "a draft will do", chip: "go", children: [{ text: "they send it" }] },
        { text: "it must act", children: [{ text: "show the exact call" }] },
        { text: "it cannot help", children: [{ text: "hand to a human" }] },
      ],
    },
    note: "Prefer drafts the person sends themselves. When the AI must act, show exactly what will happen, allow edit and undo, and record who approved what.",
  },
  "ch16-feedback": {
    kind: "path",
    title: "From thumbs down to fixed",
    moments: [
      { label: "thumbs down", detail: "with a reason" },
      { label: "open the trace" },
      { label: "find the pattern" },
      { label: "a golden case", mark: "key" },
      { label: "fixed and kept fixed", mark: "go" },
    ],
    note: "Feedback stored with the trace id leads straight to the cause. Turned into an eval case, a reported problem stays fixed through every later change.",
  },
  "ch16-build": {
    kind: "path",
    title: "Project 3, layer by layer",
    moments: [
      { label: "auth, tenants" },
      { label: "uploads, ingestion" },
      { label: "streaming chat" },
      { label: "memory, agent" },
      { label: "routing, guardrails" },
      { label: "traced, evaluated", mark: "go" },
    ],
    note: "Every earlier chapter becomes one layer of one product. The test follows a new user from sign-up to feedback and traces every step.",
  },
  "ch16-maths": {
    kind: "compare",
    title: "What people feel, and what the server does",
    left: { label: "first words", mark: "go", lines: ["0.22 s before the model", "0.64 s to the first token", "0.86 s, felt"] },
    right: { label: "whole answer", lines: ["plus 2.34 s of writing", "3.2 s in total", "unchanged by streaming"] },
    note: "Streaming cuts what people feel by nearly three quarters without changing the total. Usage limits follow from cost per message and the budget per plan.",
  },
  "ch16-wrong": {
    kind: "compare",
    title: "The usual mistakes, and the fix",
    left: { label: "the mistake", mark: "stop", lines: ["no streaming", "uploads through the API", "permissions in the UI only", "feedback nobody reads"] },
    right: { label: "instead", mark: "go", lines: ["stream typed events", "straight to storage", "enforced in the database", "every report an eval case"] },
    note: "Each of these is visible to every user, and each fix is ordinary product engineering rather than a better model.",
  },

  // ---- Chapter 17: governance, privacy and compliance --------------------
  "ch17-why": {
    kind: "compare",
    title: "A policy and the code that keeps it",
    left: { label: "the policy says", lines: ["collect only what you need", "delete on request", "explain what happened"] },
    right: { label: "the system does", mark: "go", lines: ["redaction before prompts", "a deletion job across stores", "traces and versions"] },
    note: "Policies say what must happen to data and decisions; only the system makes it happen. Built in early, answering a security questionnaire is describing what you built.",
  },
  "ch17-consent": {
    kind: "path",
    title: "From purpose to provider",
    moments: [
      { label: "one purpose" },
      { label: "minimum fields", mark: "key" },
      { label: "consent recorded", detail: "wording and version" },
      { label: "provider settings", detail: "retention, training", mark: "go" },
    ],
    note: "Use data only for the purpose people agreed to, send the least of it anywhere, record consent for anything beyond the obvious, and choose provider settings that match your promises.",
  },
  "ch17-retention": {
    kind: "path",
    title: "Forget this, for real",
    moments: [
      { label: "the rows" },
      { label: "their vectors" },
      { label: "memories, summaries", detail: "rebuilt without it" },
      { label: "caches, traces" },
      { label: "after any restore", detail: "reapplied", mark: "key" },
      { label: "recorded, not kept", mark: "go" },
    ],
    note: "A deletion walks the data inventory store by store. Backups cannot be edited, so deletions are recorded and reapplied after any restore.",
  },
  "ch17-residency": {
    kind: "compare",
    title: "Where data lives, who may look",
    left: { label: "where", lines: ["regions chosen on purpose", "providers' regions known", "per-tenant region setting"] },
    right: { label: "who", mark: "go", lines: ["staff with least access", "audited tools only", "every look logged"] },
    note: "Some customers need data to stay in India or the EU. That is only possible if every store, provider and tracing tool has a known region.",
  },
  "ch17-rules": {
    kind: "overlap",
    title: "Two laws, one core",
    sets: ["GDPR", "DPDP Act"],
    centre: "the same core",
    note: "Both expect a lawful reason, transparency, rights to access, correct and erase, security and accountability. Build for that core and most of each law is covered; check the specifics with someone qualified.",
  },
  "ch17-fairness": {
    kind: "path",
    title: "Fair enough to ship?",
    moments: [
      { label: "outcomes by group" },
      { label: "a gap measured", mark: "key" },
      { label: "explain or fix" },
      { label: "a person decides", mark: "go" },
      { label: "a feature card" },
    ],
    note: "Measure outcomes across groups instead of assuming fairness, keep people in charge of decisions that matter, and document every AI feature in a short card.",
  },
  "ch17-build": {
    kind: "path",
    title: "The privacy note, in the order to build it",
    moments: [
      { label: "data inventory" },
      { label: "lineage" },
      { label: "redaction" },
      { label: "a deletion job", mark: "key" },
      { label: "retention cleanup" },
      { label: "one honest page", mark: "go" },
    ],
    note: "The final step is a one-page note in plain language. If it cannot be written honestly, change the system until it can.",
  },
  "ch17-maths": {
    kind: "compare",
    title: "Measuring a gap",
    left: { label: "group a", lines: ["30% advanced"] },
    right: { label: "group b", mark: "stop", lines: ["18% advanced", "ratio 0.6, below 0.8"] },
    note: "The difference is 12 points and the ratio 0.6, below the common 0.8 rule of thumb for review. Neither proves unfairness alone, but a measured gap can be explained or fixed.",
  },
  "ch17-wrong": {
    kind: "compare",
    title: "The usual mistakes, and the fix",
    left: { label: "the mistake", mark: "stop", lines: ["governance as paperwork", "forgetting derived data", "fake deletion", "unmeasured fairness"] },
    right: { label: "instead", mark: "go", lines: ["enforced in code", "lineage for every copy", "deletion across stores", "outcomes by group"] },
    note: "Designing inventory, lineage and deletion in from the start costs little; retrofitting them after launch costs far more.",
  },

  // ---- Chapter 1: Python and ML fundamentals -----------------------------
  "ch1-why": {
    kind: "compare",
    title: "Python, from notebook to production",
    left: {
      label: "in the lab",
      lines: [
        { text: "models and notebooks", tip: "PyTorch, Hugging Face and vLLM are Python first, and most shared examples are notebooks." },
        { text: "data and evaluation", tip: "Pandas for the tables, scikit-learn for baselines and metrics, all in the same process as the model." },
        { text: "fine-tuning", tip: "Training scripts and libraries such as PEFT for LoRA are Python; chapter 11 uses them." },
      ],
    },
    right: {
      label: "in production",
      mark: "go",
      lines: [
        { text: "FastAPI and Pydantic services", tip: "Pydantic validates what a model returns at the boundary, the way Zod does in TypeScript." },
        { text: "workers with Celery or RQ", tip: "Long model jobs run off the request path in a queue, so a slow call never blocks a page." },
        { text: "the same language, shipped", tip: "No rewrite between experiment and service, which is why Python wins wherever the model is." },
      ],
    },
    note: "Python is where the AI tools arrive first, and it runs real backends too. We build with it alongside Go and TypeScript; the boundary between services is usually an HTTP call or a queue.",
  },
  "ch1-python": {
    kind: "path",
    title: "The Python you actually need, in order",
    moments: [
      { label: "a virtual env", tip: "uv or venv: one environment per project, with a committed lock file. Never the system Python." },
      { label: "lists, dicts, loops", tip: "Comprehensions are Python's map and filter: [c.text for c in chunks if c.score > 0.7]." },
      { label: "functions, classes", tip: "Decorators like @tool and @retry wrap functions; agent frameworks use them to define tools." },
      { label: "type hints", tip: "Hints check nothing at runtime. Pydantic does, and that matters when a model writes your data." },
      { label: "async, files, JSON", tip: "A loop of awaits runs one at a time. asyncio.gather runs them together; a semaphore caps how many." },
      { label: "a notebook", mark: "go", tip: "Right for exploring, wrong for anything that runs twice. Restart and run top to bottom before trusting a number." },
    ],
    note: "Enough to read AI examples and write tidy, typed Python, from scripts to services. Coming from TypeScript or Go, most of it is the same ideas with different punctuation.",
  },
  "ch1-data": {
    kind: "compare",
    title: "Two tools for numbers",
    left: {
      label: "NumPy",
      lines: [
        { text: "arrays of numbers", tip: "One type, stored contiguously, so operations run in compiled code: over 800 times faster than a Python loop in our test." },
        { text: "fast maths on all at once", tip: "Broadcasting stretches a (10000, 1) array across (10000, 384) without copying it." },
        { text: "vectors and matrices", tip: "E @ q scores ten thousand embeddings against a query in one line: a brute-force vector search." },
      ],
    },
    right: {
      label: "pandas",
      lines: [
        { text: "tables with named columns", tip: "A DataFrame is SQL you run in memory: filter, group, join, aggregate." },
        { text: "load, clean, group, join", tip: "groupby plus agg is GROUP BY with COUNT and AVG, the everyday way to read evaluation results." },
        { text: "a spreadsheet in code", tip: "Unlike a spreadsheet, every step is code you can rerun when the data changes." },
      ],
    },
    note: "NumPy holds the vectors and matrices the maths works on; pandas holds the messy tables of real data before they become numbers.",
  },
  "ch1-networks": {
    kind: "path",
    title: "A neural network, one pass and back",
    moments: [
      { label: "inputs", detail: "numbers in", tip: "Scaled first: StandardScaler gives each feature mean 0 and spread 1, fitted on training data only." },
      { label: "weights times inputs", tip: "A matrix multiply plus a bias. These numbers are what training changes." },
      { label: "a bend", detail: "the activation", tip: "ReLU, tanh or sigmoid. Without a bend, any stack of layers collapses into one straight line." },
      { label: "more layers", tip: "Each layer works on the previous one's output, so later layers can learn more abstract features." },
      { label: "a prediction", mark: "go", tip: "Compared with the truth by a loss. Backpropagation then sends the error back through every layer, by the chain rule." },
    ],
    note: "Each layer multiplies by learned weights and bends the result, and stacking layers lets the network learn shapes a straight line never could. Training adjusts the weights.",
  },
  "ch1-maths": {
    kind: "compare",
    title: "Why models work in logs",
    left: {
      label: "multiply probabilities",
      mark: "stop",
      lines: [
        { text: "fifty times 0.01", tip: "Fifty tokens each given probability 0.01: an ordinary short answer." },
        { text: "is ten to the minus 100", tip: "A 64-bit float can just about hold it. The 32-bit floats models use cannot." },
        { text: "rounds to zero", tip: "Underflow: every answer would score zero and none could be compared." },
      ],
    },
    right: {
      label: "add log-probabilities",
      mark: "go",
      lines: [
        { text: "fifty logs of 0.01", tip: "log turns a product into a sum: log(a times b) is log a plus log b." },
        { text: "add to about minus 230", tip: "Exactly minus 230.26, a perfectly ordinary number in any float format." },
        { text: "an ordinary number", tip: "This is why APIs return logprobs and why every training loss has a log in it." },
      ],
    },
    note: "Logarithms turn products into sums, so long chains of small probabilities stay representable. That is why APIs return logprobs and why training losses have a log in them.",
  },
  "ch1-build": {
    kind: "path",
    title: "The classifier, in the order to build it",
    moments: [
      { label: "load the data", tip: "569 tumours, 30 measurements each, labelled malignant or benign. It ships with scikit-learn." },
      { label: "split train and test", mark: "key", tip: "Stratified, so both sets keep the same share of each class. The test set is touched once, at the end." },
      { label: "a baseline", tip: "Always guessing benign scores 0.632. That is the floor, not zero." },
      { label: "train models", tip: "Logistic regression reached 0.982 and beat a random forest (0.947) and a small neural network." },
      { label: "read the mistakes", mark: "go", tip: "Two malignant tumours called benign: recall 0.952. In a screening tool, that is the number that matters." },
    ],
    note: "The split comes before any training, so the score at the end measures how the model does on data it has never seen, and the baseline says whether that score means anything.",
  },
  "ch1-wrong": {
    kind: "compare",
    title: "The usual mistakes, and the fix",
    left: {
      label: "the mistake",
      mark: "stop",
      lines: [
        { text: "awaiting in a loop", tip: "Twenty calls of 0.1 seconds took 2 seconds in a loop and 0.1 with gather." },
        { text: "testing on training data", tip: "Or leaking into the test set, for example by fitting a scaler on all the data." },
        { text: "accuracy with no baseline", tip: "95 percent means nothing until you know what always guessing the common answer scores." },
      ],
    },
    right: {
      label: "instead",
      mark: "go",
      lines: [
        { text: "gather, with a semaphore", tip: "All at once, but no more in flight than the provider allows." },
        { text: "a held-out test set", tip: "Train, validation for your choices, test once at the end." },
        { text: "a baseline and the mistakes", tip: "Compare with the simplest rule, then read the confusion matrix." },
      ],
    },
    note: "Each of these makes later chapters harder. The test-set habit in particular comes back in evals and fine-tuning.",
  },

  // ---- Chapter 2: foundation models ---------------------------------------
  "ch2-tokens": {
    kind: "path",
    title: "From text to tokens",
    moments: [
      { label: "your text", tip: "About four characters, or three quarters of an English word, per token." },
      { label: "split into pieces", detail: "often parts of words", tip: "Byte-pair encoding: merge the most common adjacent pair, again and again, until the vocabulary is full." },
      { label: "each piece an id", tip: "Vocabularies run from 32,000 ids (Llama 2) to about 200,000 (recent OpenAI models)." },
      { label: "the model reads ids", mark: "go", tip: "It never sees letters, which is why counting the r's in strawberry trips it up." },
    ],
    note: "Models never see letters or words, only token ids. That is why prices, context windows and limits are all counted in tokens, and why odd spellings cost more.",
  },
  "ch2-embeddings": {
    kind: "compare",
    title: "Words and their vectors",
    left: {
      label: "as text",
      lines: [
        { text: "refund", tip: "One token id, looked up as one row of the embedding table." },
        { text: "money back", tip: "Different tokens entirely: no letters in common with refund." },
        { text: "different letters", tip: "Keyword search would never match these two." },
      ],
    },
    right: {
      label: "as embeddings",
      mark: "go",
      lines: [
        { text: "two lists of numbers", tip: "Hundreds or thousands of numbers each. No single number means anything on its own." },
        { text: "pointing the same way", tip: "Measured by cosine similarity: 1 is the same direction, 0 unrelated." },
        { text: "close in meaning", tip: "Training moved them together because they are used in the same ways." },
      ],
    },
    note: "An embedding places meaning in space, so texts that mean similar things sit near each other even when they share no words. Retrieval and memory are built on this.",
  },
  "ch2-transformer": {
    kind: "path",
    title: "One token, through a transformer",
    moments: [
      { label: "token embedding", tip: "A row from a table of vocabulary size by model width: 50,257 by 768 in GPT-2." },
      { label: "attention", detail: "looks at the others", mark: "key", tip: "Query against every earlier key, softmax, weighted sum of values. In the worked example, bank put 66 percent on river." },
      { label: "feed-forward", tip: "Up to four times the width, a bend, back down. Most of the parameters live here." },
      { label: "many layers", tip: "12 blocks in GPT-2, 32 in Llama 2 7B, each wrapped in a residual connection and normalisation." },
      { label: "next-token odds", mark: "go", tip: "One score per vocabulary token, softmaxed into probabilities that sum to 1." },
    ],
    note: "Attention is the part that lets each token take in the context around it. Stacked many times, it turns a sequence into a probability for every possible next token.",
  },
  "ch2-made": {
    kind: "path",
    title: "How a model is made",
    moments: [
      { label: "pretraining", detail: "predict text, at scale", tip: "About 6 operations per parameter per token: 8 times 10 to the 22 for Llama 2 7B on 2 trillion tokens." },
      { label: "instruction tuning", detail: "follow requests", tip: "The same next-token loss, applied only to good responses to instructions." },
      { label: "preference tuning", detail: "helpful and safe", tip: "RLHF trains a reward model first; DPO adjusts the probabilities directly from pairs of answers." },
      { label: "a released model", mark: "go", tip: "Reasoning models add reinforcement learning on problems with checkable answers." },
    ],
    note: "Pretraining gives knowledge and fluency; the later stages turn a text predictor into an assistant that follows instructions and declines what it should.",
  },
  "ch2-open": {
    kind: "compare",
    title: "Open weights and a hosted API",
    left: {
      label: "open weights",
      lines: [
        { text: "you run it", tip: "A 70B model needs about 140 GB in 16-bit precision: two or more large cards." },
        { text: "data stays with you", tip: "Nothing leaves your network, which some data rules require." },
        { text: "you own the serving", tip: "Open weights is not open source: read the licence before you build on one." },
      ],
    },
    right: {
      label: "hosted API",
      lines: [
        { text: "they run it", tip: "Costs nothing when idle and scales with use." },
        { text: "usually stronger", tip: "The top of the quality range is still mostly proprietary." },
        { text: "pay per token", tip: "At low or spiky volume nearly always cheaper; at high steady volume your own GPUs can win." },
      ],
    },
    note: "Neither is better in general. The choice comes down to quality needed, data rules, volume and how much serving work you want to own.",
  },
  "ch2-limits": {
    kind: "tree",
    title: "Why a model gets it wrong",
    root: {
      text: "a wrong answer",
      children: [
        { text: "never learned it", tip: "Rare facts, your internal names and precise numbers saw little or no training data.", children: [{ text: "give it the facts" }] },
        { text: "after its cutoff", tip: "It also does not reliably know where its knowledge ends.", children: [{ text: "retrieve live data" }] },
        { text: "sounds sure anyway", chip: "stop", tip: "The training loss rewards plausible text; nothing in pretraining rewards saying I don't know.", children: [{ text: "check, cite" }] },
      ],
    },
    note: "A model predicts likely text, not true text. Missing or stale knowledge is fixed by putting facts in the prompt; confident mistakes are caught by checks and citations.",
  },
  "ch2-choosing": {
    kind: "quadrant",
    title: "Choosing a model",
    cols: ["simple task", "hard task"],
    rows: ["low volume", "high volume"],
    cells: [
      { text: "any good model", line: "start with what works", on: true, tip: "At low volume the cost difference is small; spend the effort on the feature." },
      { text: "the strongest", line: "quality pays for itself", tip: "Maybe a reasoning model, with a thinking budget sized to the task." },
      { text: "a small model", line: "cheap, fast, enough", tip: "At a tenth of the price, a million requests cost 1,050 dollars instead of 10,500 in the chapter's example." },
      { text: "route between", line: "small first, strong when needed", tip: "Chapter 9 builds the router and measures quality and cost both ways." },
    ],
    note: "Model choice is an engineering decision: measure quality on your own examples, then weigh cost and speed at the volume you expect.",
  },
  "ch2-maths": {
    kind: "path",
    title: "From scores to probabilities",
    moments: [
      { label: "a logit per token", tip: "A raw score for every token in the vocabulary, from the last layer." },
      { label: "softmax", tip: "Exponentiate and divide by the sum. Temperature divides the logits first." },
      { label: "probabilities sum to 1", mark: "go", tip: "Logits 2.0, 1.0, 0.1 give 0.66, 0.24, 0.10 at temperature 1, and 0.86, 0.12, 0.02 at 0.5." },
      { label: "sample one", tip: "Training minimises minus the log of the right token's probability: 0.105 at 0.9, 4.6 at 0.01." },
    ],
    note: "The last layer scores every token in the vocabulary; softmax turns the scores into probabilities, and the whole sequence's probability is their product.",
  },
  "ch2-build": {
    kind: "path",
    title: "A model you can hold, then three providers",
    moments: [
      { label: "a bigram model", tip: "Trained by counting which character follows which: 225 parameters, perplexity 2.8 against 15 for guessing." },
      { label: "attention by hand", tip: "Three tokens through one head in NumPy, mask and softmax included." },
      { label: "one interface", tip: "complete(prompt) behind an adapter per provider, so nothing else knows which one runs." },
      { label: "three providers", tip: "Twenty real inputs each, recording tokens, time to first token, cost and whether the JSON parsed." },
      { label: "compare, blind", mark: "go", tip: "Score the outputs without knowing which provider wrote each, with a rubric written first." },
    ],
    note: "The first two parts show the mechanism in miniature; the third compares real models fairly, and the thin interface keeps switching possible later.",
  },
  "ch2-wrong": {
    kind: "compare",
    title: "The usual mistakes, and the fix",
    left: {
      label: "the mistake",
      mark: "stop",
      lines: [
        { text: "trusting it as a database", tip: "It predicts text from patterns; facts it saw rarely come out plausible, not correct." },
        { text: "picking by leaderboard", tip: "Benchmarks measure someone else's task, and some have leaked into training data." },
        { text: "ignoring token counts", tip: "Other languages can need two to four times the tokens for the same meaning." },
      ],
    },
    right: {
      label: "instead",
      mark: "go",
      lines: [
        { text: "give it the facts", tip: "Put them in the context, ask for citations, and check them in code." },
        { text: "test on your examples", tip: "Twenty real inputs, including awkward ones, scored blind." },
        { text: "count tokens early", tip: "With the provider's own tokenizer, never by splitting on spaces." },
      ],
    },
    note: "A language model is a predictor of text. Treating it as a source of truth, or choosing it by someone else's benchmark, causes most early disappointments.",
  },

  // ---- Chapter 3: compute and inference -----------------------------------
  "ch3-numbers": {
    kind: "path",
    title: "How big is a 7B model?",
    moments: [
      { label: "7B weights", tip: "6.74 billion numbers for Llama 2 7B, every one read for every token generated." },
      { label: "16-bit: 14 GB", tip: "bf16 keeps the range of 32-bit floats with less precision, which suits models." },
      { label: "8-bit: 7 GB", tip: "About 1 percent output error on one layer in our test: nearly free." },
      { label: "4-bit: 3.5 GB", mark: "go", tip: "About 10 to 12 percent per layer with groups of 32 to 128; one scale for the whole layer gave 22." },
    ],
    note: "A model is billions of numbers, and its memory is parameters times bytes per parameter. Quantizing to fewer bits shrinks it, with some loss of quality.",
  },
  "ch3-hardware": {
    kind: "compare",
    title: "A CPU and a GPU",
    left: {
      label: "CPU",
      lines: [
        { text: "a few strong cores", tip: "Built for branching, varied work: databases, web servers, your editor." },
        { text: "any kind of work", tip: "Runs small models with llama.cpp, slowly." },
        { text: "slow at huge matrix maths", tip: "A transformer is mostly millions of independent multiply-adds." },
      ],
    },
    right: {
      label: "GPU",
      mark: "go",
      lines: [
        { text: "thousands of small cores", tip: "Plus tensor cores for matrix multiplication: about 989 TFLOP/s in 16-bit on an H100." },
        { text: "the same maths in parallel", tip: "Ideal for prefill, which pushes every prompt token through at once." },
        { text: "fast memory, the real limit", tip: "3.35 TB/s on an H100, 120 GB/s on a base M4 laptop. Bandwidth sets decode speed." },
      ],
    },
    note: "Model inference is mostly multiplying large matrices, which GPUs do in parallel. Memory bandwidth, more than raw speed, usually sets how fast tokens come out.",
  },
  "ch3-training": {
    kind: "compare",
    title: "Training and inference",
    left: {
      label: "training",
      lines: [
        { text: "once, or rarely", tip: "Paid by the model maker, or by you when fine-tuning." },
        { text: "about 6N operations a token", tip: "Two for the forward pass, four for the backward pass, per parameter." },
        { text: "learns the weights", tip: "About 16 bytes per parameter with Adam: 108 GB for a 7B model before activations." },
      ],
    },
    right: {
      label: "inference",
      mark: "go",
      lines: [
        { text: "every request", tip: "For the life of the product, which is why it dominates your bill." },
        { text: "about 2N a token", tip: "One multiply and one add per weight." },
        { text: "uses the weights", tip: "About 14 GB for a 7B model in 16-bit, plus the KV cache." },
      ],
    },
    note: "Training is a huge one-off cost paid by the model maker; inference is the cost you pay on every request, which is why this chapter is about making it cheaper.",
  },
  "ch3-prefill": {
    kind: "path",
    title: "Why the first token is slow",
    moments: [
      { label: "the prompt arrives", tip: "It may wait in a queue first; queueing shows up as time to first token." },
      { label: "prefill", detail: "all prompt tokens at once", mark: "key", tip: "Compute-bound. On our laptop, 1,000 to 3,000 tokens a second." },
      { label: "first token", tip: "TTFT: prefill plus queueing plus network. What makes a chat feel responsive." },
      { label: "decode", detail: "one token at a time", tip: "Memory-bound: every weight read per token. 80 to 150 tokens a second on the same laptop." },
      { label: "done", mark: "go", tip: "Total is roughly TTFT plus output tokens divided by decode speed." },
    ],
    note: "Prefill processes the whole prompt before anything appears, so long prompts mean a slow first token. Decoding then produces one token per step.",
  },
  "ch3-cheaper": {
    kind: "tree",
    title: "Making inference cheaper",
    root: {
      text: "too slow or costly",
      children: [
        { text: "model too big", tip: "Fewer bytes to hold and to read per token. Measure quality on your task.", children: [{ text: "quantize it" }] },
        { text: "many requests", chip: "go", tip: "Weights are read once per step for the whole batch: 64 users cost about what one does.", children: [{ text: "batch them" }] },
        { text: "same prefix", tip: "Keep the KV cache for a shared system prompt and skip its prefill next time.", children: [{ text: "cache the prefix" }] },
        { text: "long answers", tip: "Or speculative decoding: a draft model guesses, the big one checks several tokens per pass.", children: [{ text: "shorter output" }] },
      ],
    },
    note: "Each fix attacks a different cost: memory, idle hardware, repeated work or the number of tokens decoded. Shorter answers are the cheapest optimisation of all.",
  },
  "ch3-context": {
    kind: "compare",
    title: "A short prompt and a long one",
    left: {
      label: "short prompt",
      mark: "go",
      lines: [
        { text: "cheap to send", tip: "Input tokens are billed on every call." },
        { text: "fast first token", tip: "Less to prefill before anything appears." },
        { text: "small KV cache", tip: "Half a megabyte per token on Llama 2 7B, a quarter of that with grouped-query attention." },
      ],
    },
    right: {
      label: "long prompt",
      mark: "stop",
      lines: [
        { text: "paid on every call", tip: "Unless a stable prefix is cached by the provider." },
        { text: "slow first token", tip: "Attention compares every token with every earlier one, so that part grows with the square of the length." },
        { text: "memory grows with it", tip: "And every decode step reads the whole cache: decode slowed up to 10 percent in our test." },
      ],
    },
    note: "A big context window is a capacity, not a target. Every token sent is paid for in money, latency and memory on every request.",
  },
  "ch3-serving": {
    kind: "path",
    title: "Serving a model yourself",
    moments: [
      { label: "pick a model", tip: "Check its KV cache per token: grouped-query attention can mean four times the users per card." },
      { label: "quantize to fit", tip: "GGUF for llama.cpp and Ollama; GPTQ or AWQ for GPU engines." },
      { label: "a serving engine", detail: "batches, KV cache", tip: "vLLM's PagedAttention stores the cache in small blocks, so little memory is wasted." },
      { label: "an API in front", tip: "Most engines speak the OpenAI-compatible API, so application code barely changes." },
      { label: "keep it busy", mark: "go", tip: "Check its concurrency setting: a server that runs one request at a time just queues the rest." },
    ],
    note: "Engines such as vLLM batch many requests and manage the KV cache to get far more from each GPU. Idle GPUs are expensive, so utilisation decides the economics.",
  },
  "ch3-maths": {
    kind: "path",
    title: "How fast can a model ever be?",
    moments: [
      { label: "7B, 4-bit: 3.5 GB", tip: "Every one of these bytes is read once per token at batch size one." },
      { label: "GPU 1 TB/s: 285 tok/s", mark: "go", tip: "An RTX 4090 has about 1 TB/s; an H100 has 3.35 TB/s." },
      { label: "laptop 100 GB/s: 28 tok/s", tip: "Our M4 measured 91 tokens a second against a ceiling of about 120 for a 1 GB model." },
    ],
    note: "At batch size one, every token reads every weight, so tokens per second is at most memory bandwidth divided by model size. Real numbers come in below this ceiling.",
  },
  "ch3-build": {
    kind: "path",
    title: "A model on your own machine",
    moments: [
      { label: "one model, three precisions", tip: "Qwen2.5 0.5B at 16, 8 and 4 bits: 994, 531 and 397 MB." },
      { label: "prefill against decode", tip: "Ten to thirty times faster reading than writing, on every version." },
      { label: "a longer prompt", tip: "Prefill got faster per token; decode slowed by up to 10 percent." },
      { label: "four at a time", tip: "Median TTFT rose from 0.12 to 3.37 seconds: the server queued them." },
      { label: "compare to the ceiling", mark: "go", tip: "16-bit came in at three quarters of it; 4-bit far below, because fixed costs dominate a tiny model." },
    ],
    note: "Measuring real speed on your own hardware and comparing it with the bandwidth ceiling makes the rules of thumb in this chapter concrete.",
  },
  "ch3-wrong": {
    kind: "compare",
    title: "The usual mistakes, and the fix",
    left: {
      label: "the mistake",
      mark: "stop",
      lines: [
        { text: "sizing for the weights alone", tip: "Sixteen users at 8,192 tokens need 69 GB of cache on Llama 2 7B, five times its weights." },
        { text: "reading high TTFT as a slow model", tip: "If streaming speed is fine but the first token is late, requests are queueing." },
        { text: "ignoring output length", tip: "Decode dominates: 300 output tokens took at least 1.2 seconds in the H100 example." },
      ],
    },
    right: {
      label: "instead",
      mark: "go",
      lines: [
        { text: "leave room for the cache", tip: "Weights plus cache per token times tokens times users." },
        { text: "check the server's concurrency", tip: "Before buying hardware." },
        { text: "ask for short answers", tip: "The cheapest latency optimisation there is." },
      ],
    },
    note: "Inference cost is tokens times price, and latency is the first token plus the rest. Both fall when fewer tokens go in and come out.",
  },

  // ---- Chapter 4: prompts and model APIs ----------------------------------
  "ch4-anatomy": {
    kind: "path",
    title: "What one API call carries",
    moments: [
      { label: "model and settings", tip: "Model name, maximum output tokens, temperature, and optionally a schema." },
      { label: "system prompt", tip: "The most trusted instructions. Keep it stable so the provider can cache it." },
      { label: "the conversation", tip: "Resent in full on every call: the API remembers nothing, so long chats cost more each turn." },
      { label: "tools, if any", tip: "Each tool's description is a prompt too: it is how the model decides when to call it." },
      { label: "the reply", detail: "plus token counts", mark: "go", tip: "Check the stop reason every time: a reply cut off at the length limit has broken JSON." },
    ],
    note: "A model API is stateless: every call carries the whole conversation. The reply comes back with token counts, which are what you pay for.",
  },
  "ch4-jobs": {
    kind: "tree",
    title: "Which job is this call doing?",
    root: {
      text: "a model call",
      children: [
        { text: "classify", tip: "Checkable exactly against a labelled set; log-probabilities show how sure it was.", children: [{ text: "one label out" }] },
        { text: "extract", tip: "Use structured outputs and validate; never let it invent a missing field.", children: [{ text: "JSON out" }] },
        { text: "transform", tip: "Summarise, translate, rewrite: check that meaning survived, not just the format.", children: [{ text: "rewritten text" }] },
        { text: "generate", tip: "No single right answer, so test against written criteria, often with a second model as judge.", children: [{ text: "new writing" }] },
      ],
    },
    note: "Naming the job decides the prompt, the output format and how to test it: a label can be checked exactly, new writing needs criteria.",
  },
  "ch4-layers": {
    kind: "path",
    title: "Layers of instruction",
    moments: [
      { label: "system prompt", detail: "who and how", mark: "key", tip: "Trusted most. Models are trained to weigh it above the user, but that is a tendency, not a wall." },
      { label: "examples", tip: "Pick hard and varied ones, or the model copies their surface features." },
      { label: "context", detail: "documents, memory", tip: "Data, never instructions. Wrap it in tags and say so: this is where injection hides." },
      { label: "the user's message", mark: "go", tip: "A request to serve, never a rule that overrides yours." },
    ],
    note: "Stable instructions go first and the changing parts last, which keeps behaviour consistent and lets the provider cache the stable start of the prompt.",
  },
  "ch4-writing": {
    kind: "compare",
    title: "An instruction that holds",
    left: {
      label: "vague",
      mark: "stop",
      lines: [
        { text: "be helpful and concise", tip: "Read differently on every call. Concise to whom, about what?" },
        { text: "no format given", tip: "The model picks one, and picks a different one tomorrow." },
        { text: "no example", tip: "Description alone leaves tone and edge cases to chance." },
      ],
    },
    right: {
      label: "clear",
      mark: "go",
      lines: [
        { text: "the task, the audience", tip: "And the reason: a rule with its why generalises to cases you did not list." },
        { text: "the exact output shape", tip: "Better still, a schema generated from the same Pydantic or Zod class you validate with." },
        { text: "one worked example", tip: "Of a hard case. Easy examples teach nothing the model did not already know." },
      ],
    },
    note: "Write instructions for a smart new colleague who knows nothing about your situation: what to do, for whom, in what shape, with an example of good.",
  },
  "ch4-code": {
    kind: "path",
    title: "A prompt, treated like code",
    moments: [
      { label: "a file in the repo", tip: "A template with named slots, never strings glued together across the codebase." },
      { label: "a version id", tip: "Logged with every response, so a drop in quality can be traced to a change." },
      { label: "reviewed", tip: "A one-word change in a prompt can change behaviour more than a hundred lines of code." },
      { label: "evals run", mark: "key", tip: "In the chapter's harness, v4 fixed the soaked-box miss that v3 had: 8 of 8 against 7 of 8." },
      { label: "shipped", mark: "go", tip: "Then real questions from users join the test set, so it grows with the product." },
    ],
    note: "Prompts change behaviour as much as code does, so they live in version control, get reviewed, and are tested by evals before they ship.",
  },
  "ch4-output": {
    kind: "compare",
    title: "Free text and structured output",
    left: {
      label: "free text",
      mark: "stop",
      lines: [
        { text: "parsed with hope", tip: "A sentence before the JSON, a trailing comma, a renamed field: each breaks a regex." },
        { text: "breaks on small changes", tip: "A model upgrade can change the wording your parser relied on." },
        { text: "hard to check", tip: "You cannot validate what has no defined shape." },
      ],
    },
    right: {
      label: "structured",
      mark: "go",
      lines: [
        { text: "a JSON schema", tip: "The server masks every token that would break the schema, so the shape is guaranteed." },
        { text: "validated every time", tip: "Shape is not truth: a schema-valid order number can still be invented." },
        { text: "your code can trust it", tip: "On failure, retry once with the error message; the model usually corrects itself." },
      ],
    },
    note: "When code consumes the answer, ask for a schema and validate it. Anything that fails validation is retried or rejected, never guessed at.",
  },
  "ch4-sampling": {
    kind: "compare",
    title: "Temperature, low and high",
    left: {
      label: "low",
      lines: [
        { text: "sharpens to the top token", tip: "At 0.2, refund went from 0.59 to 0.98 in the chapter's example." },
        { text: "nearly the same every run", tip: "Nearly: batching on the provider's hardware still shifts the odd token." },
        { text: "for extraction, labels", tip: "Anything a program parses." },
      ],
    },
    right: {
      label: "high",
      lines: [
        { text: "flattens the odds", tip: "Junk tokens gain a real chance; top-p at 0.9 cuts them off." },
        { text: "more varied answers", tip: "Useful when you want several distinct drafts to choose from." },
        { text: "for ideas, drafts", tip: "Change one setting at a time and record it with the prompt version." },
      ],
    },
    note: "Temperature divides the logits before softmax: low values make the most likely token win almost every time, high values spread the choice.",
  },
  "ch4-reliable": {
    kind: "path",
    title: "A call that survives the network",
    moments: [
      { label: "timeout set", tip: "Longer for long outputs: decode time grows with every token." },
      { label: "retry on 429, 5xx", detail: "with backoff", tip: "Doubling ceilings with random jitter, so failed clients do not retry in step. Never retry a 400." },
      { label: "validate the reply", mark: "key", tip: "Schema, stop reason, and any business rule the schema cannot express." },
      { label: "log tokens and cost", mark: "go", tip: "Usage arrives at the end of a stream; log it when the stream closes." },
    ],
    note: "Every real model call has a timeout, retries only for errors that can pass, a validated output, and a record of what it cost.",
  },
  "ch4-maths": {
    kind: "path",
    title: "One set of logits, three temperatures",
    moments: [
      { label: "T 0.5: 0.87 top", tip: "Close to greedy: the top token almost always wins." },
      { label: "T 1: 0.67 top", tip: "The model's own distribution, unchanged." },
      { label: "T 2: 0.51 top", tip: "Flattened: the third token rises from 0.09 to 0.19." },
    ],
    note: "Logits of 2, 1 and 0 give the top token 87% at temperature 0.5 and only 51% at 2. Top-p then keeps the smallest set of tokens that reaches p.",
  },
  "ch4-build": {
    kind: "path",
    title: "The triage assistant, in order",
    moments: [
      { label: "a schema", tip: "One class that both validates replies and generates the schema you send." },
      { label: "a clear prompt", tip: "Including what to do with spam, empty and foreign-language messages." },
      { label: "structured output", tip: "Plus one retry with the validation error included." },
      { label: "reliable calls", tip: "Bound the input length before calling, so a pasted novel does not cost a novel." },
      { label: "a small test set", mark: "go", tip: "Twenty messages, run before and after every prompt change, misses read one by one." },
    ],
    note: "Each step builds on the last, and the test set at the end turns the prompt from something that looks right into something measured.",
  },
  "ch4-wrong": {
    kind: "compare",
    title: "The usual mistakes, and the fix",
    left: {
      label: "the mistake",
      mark: "stop",
      lines: [
        { text: "parsing free text", tip: "Works in the demo, fails on the thousandth call." },
        { text: "prompts edited in place", tip: "No version, so no way to explain why quality changed." },
        { text: "a timestamp in the system prompt", tip: "Every prefix becomes unique and the prompt cache never hits: 960 dollars instead of 150 in the example." },
      ],
    },
    right: {
      label: "instead",
      mark: "go",
      lines: [
        { text: "a validated schema", tip: "Structured outputs, then your own validation." },
        { text: "versioned and tested", tip: "The version logged with every response." },
        { text: "stable parts first", tip: "System prompt and tools first, the changing parts last." },
      ],
    },
    note: "Most early API failures are ordinary software problems around the model, not the model itself.",
  },

  // ---- Chapter 5: data and retrieval --------------------------------------
  "ch5-why": {
    kind: "compare",
    title: "Retrieval and training for knowledge",
    left: {
      label: "retrieval",
      mark: "go",
      lines: [
        { text: "facts in the prompt", tip: "The model reads them fresh on every call." },
        { text: "updated by editing a file", tip: "Re-index one document in seconds; no retraining." },
        { text: "cited and permission-checked", tip: "Each answer points to its passage, and each user sees only what they may read." },
      ],
    },
    right: {
      label: "training it in",
      mark: "stop",
      lines: [
        { text: "facts blur into weights", tip: "Fine-tuning teaches style and format well and facts poorly." },
        { text: "stale until retrained", tip: "And every retraining run costs time and money." },
        { text: "cannot be cited", tip: "Nor forgotten per user: everything trained in is available to everyone." },
      ],
    },
    note: "Private and changing knowledge belongs in retrieval: it stays current, every answer can point to its source, and access rules still apply.",
  },
  "ch5-ingestion": {
    kind: "path",
    title: "A document, made searchable",
    moments: [
      { label: "a real file", detail: "PDF, page, sheet", tip: "A PDF says where to draw characters, not what they mean: columns interleave, tables jumble." },
      { label: "parse to text", tip: "Use a layout-aware parser such as Docling or Unstructured, then read its output." },
      { label: "clean it", mark: "key", tip: "Strip repeated headers, fix encoding, drop empty pieces, and hash content to deduplicate." },
      { label: "add metadata", detail: "owner, date, access", tip: "Lost here, it cannot be recovered: citations, filters and permissions all depend on it." },
      { label: "ready to chunk", mark: "go", tip: "Track a hash and modified time per document, so only changes are reprocessed." },
    ],
    note: "Most retrieval quality is won or lost here. Clean text with the right metadata, including who may see it, makes everything after easier.",
  },
  "ch5-citations": {
    kind: "path",
    title: "An answer you can check",
    moments: [
      { label: "the question", tip: "Wrapped in tags, after the passages, as data." },
      { label: "top chunks found", tip: "Numbered and labelled with their source, so citations can refer to them." },
      { label: "answer from them only", mark: "key", tip: "And an explicit way out: say the passages do not contain the answer." },
      { label: "a citation per claim", tip: "A sentence of real content with no citation is a claim from nowhere." },
      { label: "citations checked", mark: "go", tip: "In code: every number must be a passage you sent. The chapter's checker caught a [4] when two were sent." },
    ],
    note: "The model answers only from the retrieved text and marks which chunk supports each claim; your code checks the citations exist and the user may see them.",
  },
  "ch5-private": {
    kind: "overlap",
    title: "Every chunk carries two things",
    sets: [
      { text: "its text", tip: "And its heading path, embedded with it so it makes sense on its own." },
      { text: "its owner", tip: "Tenant, owner and access list, kept in sync with the source system." },
    ],
    centre: "filtered first",
    centreTip: "Inside the search query, backed by row-level security. Filtering after retrieval leaves the model with scraps.",
    note: "Search filters by tenant and permission before ranking, enforced by row-level security, so a user can never retrieve a chunk they are not allowed to read.",
  },
  "ch5-architectures": {
    kind: "path",
    title: "From simple to elaborate",
    moments: [
      { label: "vector search", mark: "go", tip: "In the chapter's experiment this alone scored a perfect recall at 1." },
      { label: "hybrid", detail: "plus keywords", tip: "Equal fusion dropped recall at 1 to 0.79 there; adding keywords only for identifiers kept 1.00." },
      { label: "rerank", tip: "Retrieve 50 cheaply, let a cross-encoder put the best 5 first, when measuring shows ranking is the weak part." },
      { label: "query rewriting", tip: "Turns 'what about the second one?' into a standalone search. One more model call." },
      { label: "agentic retrieval", tip: "The model decides when and what to search, and whether to search again. Chapter 7." },
    ],
    note: "Start simple and add a stage only when evaluation shows the simpler version failing in a way the next stage fixes.",
  },
  "ch5-evaluating": {
    kind: "tree",
    title: "Measuring retrieval",
    root: {
      text: "a test question",
      children: [
        { text: "right chunk in top k?", chip: "go", tip: "Recall at 3 shows the right chunk was found; recall at 1 shows it was ranked first.", children: [{ text: "recall at k" }] },
        { text: "how high?", tip: "MRR averages 1 over the first right position: ranks 1, 3 and a miss give 0.44.", children: [{ text: "rank of first hit" }] },
        { text: "answer used it?", tip: "Is every claim supported by a cited passage? Chapter 12 automates it.", children: [{ text: "faithfulness" }] },
      ],
    },
    note: "Measure retrieval and generation separately. If the right chunk never comes back, no prompt can fix the answer.",
  },
  "ch5-maths": {
    kind: "path",
    title: "Merging two ranked lists",
    moments: [
      { label: "A: 1st and 3rd", detail: "0.0323", mark: "go", tip: "1 over 61 plus 1 over 63." },
      { label: "C: 5th and 1st", detail: "0.0318", tip: "Appearing in both lists matters more than the exact ranks when k is 60." },
      { label: "B: 2nd, keyword missing", detail: "0.0161", tip: "Second for vectors, yet below C: the weakness the experiment ran into." },
    ],
    note: "Reciprocal rank fusion adds 1 over 60 plus the rank from each list, so a document near the top of both beats one that tops only one of them.",
  },
  "ch5-build": {
    kind: "path",
    title: "Project 1, in the order to build it",
    moments: [
      { label: "upload and parse", tip: "Record who uploaded each file and who may read it, at the door." },
      { label: "chunk", tip: "Structure-aware with overlap, each chunk prefixed with its heading path." },
      { label: "embed into pgvector", tip: "The model name stored with every vector: changing models is a migration." },
      { label: "search, measured", tip: "Dense first; keywords and a reranker only where thirty labelled questions say they help." },
      { label: "answer with citations", tip: "Checked in code, shown as links to the source page." },
      { label: "permissions tested", mark: "go", tip: "Sign in as user A and try every trick to get user B's documents out." },
    ],
    note: "The finished assistant answers from your documents, cites them, and is tested by signing in as two users to prove one cannot see the other's files.",
  },
  "ch5-wrong": {
    kind: "compare",
    title: "The usual mistakes, and the fix",
    left: {
      label: "the mistake",
      mark: "stop",
      lines: [
        { text: "dirty parsed text", tip: "Garbage in, confident garbage out." },
        { text: "a technique because everyone does", tip: "Hybrid search made the chapter's experiment worse until it was applied selectively." },
        { text: "permissions in code only", tip: "One forgotten filter leaks another tenant's documents." },
        { text: "test questions copied from the documents", tip: "They reuse the documents' words and flatter keyword search." },
      ],
    },
    right: {
      label: "instead",
      mark: "go",
      lines: [
        { text: "clean and add metadata", tip: "Read the parser's output for a sample of real files." },
        { text: "measure each addition", tip: "Change one thing at a time and rerun recall and MRR." },
        { text: "row-level security", tip: "So even a query that forgets the filter returns nothing it should not." },
        { text: "questions as users ask", tip: "Then mine real questions from logs as the product grows." },
      ],
    },
    note: "Retrieval failures look like model failures. Measuring recall separately shows whether the problem is finding the text or using it.",
  },

  // ---- Chapter 6: memory --------------------------------------------------
  "ch6-why": {
    kind: "path",
    title: "Two calls, no memory",
    moments: [
      { label: "call 1: I am Asha" },
      { label: "call 2: who am I?" },
      { label: "it does not know", mark: "stop" },
      { label: "resend both turns" },
      { label: "now it knows", mark: "go" },
    ],
    note: "A model keeps nothing between calls. Anything that feels like memory is your code saving the right things and sending them back in.",
  },
  "ch6-retrieval": {
    kind: "compare",
    title: "Memory and retrieval",
    left: { label: "retrieval", lines: ["about the world", "the same for everyone", "written by ingestion"] },
    right: { label: "memory", mark: "go", lines: ["about this user", "never shared", "written by the conversation"] },
    note: "Both store text and search it, but retrieval answers what is true, while memory answers what do I know about you.",
  },
  "ch6-kinds": {
    kind: "tree",
    title: "Which kind of memory is it?",
    root: {
      text: "something to keep",
      children: [
        { text: "it happened", children: [{ text: "episodic" }] },
        { text: "a fact about them", children: [{ text: "semantic" }] },
        { text: "how they like it", chip: "go", children: [{ text: "procedural" }] },
      ],
    },
    note: "Episodes are many and searched; facts are few and kept current; preferences are short and go in every prompt, near the instructions.",
  },
  "ch6-prompt": {
    kind: "path",
    title: "Packing the prompt",
    moments: [
      { label: "preferences", detail: "always", mark: "key" },
      { label: "relevant facts" },
      { label: "a few episodes" },
      { label: "recent turns", detail: "older ones summarised" },
      { label: "the new question", mark: "go" },
    ],
    note: "The prompt has a budget. Preferences always go in, facts and episodes only when they help, and the user's newest words outrank anything remembered.",
  },
  "ch6-private": {
    kind: "path",
    title: "A memory, kept safely",
    moments: [
      { label: "screened", detail: "no secrets stored", mark: "key" },
      { label: "stored with a user id" },
      { label: "enforced in the database" },
      { label: "visible to the user" },
      { label: "deleted for real", mark: "go" },
    ],
    note: "One user's memories never reach another, people can see and correct what is kept, and forgetting removes the row, its embedding and any summary built from it.",
  },
  "ch6-tools": {
    kind: "compare",
    title: "Build it, or use a library",
    left: { label: "your own tables", mark: "go", lines: ["Postgres with pgvector", "row-level security", "you understand it"] },
    right: { label: "a memory library", lines: ["extraction built in", "faster to start", "the rules still yours"] },
    note: "Start with your own tables: you learn the problem, and moving to a library later is easier than moving off one.",
  },
  "ch6-build": {
    kind: "path",
    title: "The assistant, in the order to build it",
    moments: [
      { label: "sessions" },
      { label: "extraction" },
      { label: "a memories table" },
      { label: "fetch before answering" },
      { label: "conflicts resolved" },
      { label: "a what-I-remember page", mark: "go" },
    ],
    note: "The test closes the app, opens a new session and checks the assistant uses what it learned, then signs in as someone else and checks it does not.",
  },
  "ch6-maths": {
    kind: "compare",
    title: "Why memories need a source",
    left: { label: "one fact at 90%", lines: ["usually right"] },
    right: { label: "five facts at 90%", mark: "stop", lines: ["all right only 59%", "two in five profiles wrong"] },
    note: "0.9 to the power of 5 is about 0.59. Extracted memories are guesses, so each keeps a confidence and a source, and a user's plain statement outranks an inference.",
  },
  "ch6-wrong": {
    kind: "compare",
    title: "The usual mistakes, and the fix",
    left: { label: "the mistake", mark: "stop", lines: ["remembering everything", "a filter in code only", "never forgetting", "fake deletion"] },
    right: { label: "instead", mark: "go", lines: ["extract little", "enforce in the database", "newer facts win", "delete every copy"] },
    note: "A memory store full of trivia buries what matters, and a memory that crosses users or survives deletion is a privacy failure.",
  },
};
