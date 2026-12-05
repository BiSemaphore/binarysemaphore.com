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
};
