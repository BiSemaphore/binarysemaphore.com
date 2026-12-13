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
  // ---- Chapter 19: inference serving -------------------------------------------
  "ch19-why": {
    kind: "compare",
    title: "One decode step, one request or sixty-four",
    left: { label: "a batch of 1", mark: "stop", lines: [{ text: "reads all the weights", tip: "About 16 GB for an 8B model in 16-bit, every step." }, { text: "writes one token", tip: "The whole read pays for a single token." }, { text: "the chip waits on memory", tip: "Decode is limited by reading weights, not by arithmetic." }] },
    right: { label: "a batch of 64", mark: "go", lines: [{ text: "reads the same weights once", tip: "Shared by every request in the batch." }, { text: "writes 64 tokens", tip: "Each request gets its next token from the same read." }, { text: "the arithmetic was idle anyway", tip: "So throughput rises almost in step with batch size, for a while." }] },
    note: "Throughput rises with batch size until the arithmetic becomes the limit; each person's own speed barely changes. Keeping the batch full is the serving system's job.",
  },
  "ch19-batching": {
    kind: "compare",
    title: "Same 64 requests, same 8 slots",
    left: { label: "static", mark: "stop", lines: [{ text: "2,732 steps", tip: "Each group of eight waits for its longest answer." }, { text: "4.45 tokens a step", tip: "On average fewer than five of the eight slots are working." }, { text: "median done at step 1,364", tip: "Half the requests have finished by then." }] },
    right: { label: "continuous", mark: "go", lines: [{ text: "1,599 steps", tip: "A slot is refilled the moment its request finishes." }, { text: "7.60 tokens a step", tip: "All eight slots stay busy: 1.7 times the throughput." }, { text: "median done at step 781", tip: "The typical request finishes in about half the time." }] },
    note: "Nothing about the model changed, only the scheduling. Every modern server refills slots step by step, after Orca's iteration-level scheduling.",
  },
  "ch19-kv": {
    kind: "path",
    title: "Where 80 GB goes, for Llama 3 8B",
    moments: [
      { label: "per token", tip: "2 × 32 layers × 8 KV heads × 128 numbers × 2 bytes = 131,072 bytes.", detail: "128 KiB" },
      { label: "one long request", tip: "8,192 tokens of context at 128 KiB each is exactly 1 GiB.", detail: "1 GiB" },
      { label: "16-bit weights", tip: "8.03 billion parameters at 2 bytes: shared by every request.", detail: "16.1 GB" },
      { label: "what fits", tip: "The rest of 80 GB holds 59 sequences of 8,192 tokens.", detail: "59 sequences", mark: "key" },
      { label: "4-bit weights", tip: "Frees 12 GB, room for only 11 more: the cache is the limit.", detail: "70 sequences", mark: "stop" },
    ],
    note: "Weights are shared; every request's KV cache is its own and grows with its length. On long contexts the cache, not the weights, caps the batch.",
  },
  "ch19-paging": {
    kind: "compare",
    title: "1,000 requests, up to 2,048 tokens each",
    left: { label: "reserve the maximum", mark: "stop", lines: [{ text: "2,048,000 slots", tip: "Room for the longest possible answer, for every request." }, { text: "62% wasted", tip: "They really used 770,294 tokens between them." }] },
    right: { label: "pages of 16", mark: "go", lines: [{ text: "777,920 slots", tip: "Handed out as each request grows, a page at a time." }, { text: "1.0% wasted", tip: "Only the unused end of each request's last page." }] },
    note: "The memory reclaimed is more requests in the batch. The vLLM paper reports 2 to 4 times the throughput of earlier systems at the same latency.",
  },
  "ch19-speculative": {
    kind: "path",
    title: "One pass of the big model, several tokens",
    moments: [
      { label: "draft guesses", tip: "A small, fast model writes k tokens ahead.", detail: "k = 4" },
      { label: "big model checks", tip: "All four in one pass, about the cost of one token.", detail: "one pass", mark: "key" },
      { label: "keep the agreed", tip: "Up to the first guess it disagrees with.", detail: "first disagreement stops" },
      { label: "plus its own", tip: "The big model's own token at the point it disagreed.", detail: "+1 token" },
      { label: "3.36 on average", tip: "At acceptance 0.8; the simulation gives 3.36 too.", detail: "per pass", mark: "go" },
    ],
    note: "The output is exactly what the big model would have written, only sooner. It pays most on predictable text and small batches; bad guesses buy little.",
  },
  "ch19-quant": {
    kind: "quadrant",
    title: "What to quantize, for which workload",
    cols: ["short contexts", "long contexts"],
    rows: ["small batches", "large batches"],
    cells: [
      { text: "4-bit weights", tip: "Fewer bytes read per step is faster decode when memory is the limit.", line: "faster tokens", on: true },
      { text: "4-bit weights, then the cache", tip: "Weights for speed; an 8-bit cache too once a long cache read slows each step.", line: "weights first" },
      { text: "8-bit weights", tip: "A safer accuracy trade at a modest gain.", line: "modest gain" },
      { text: "8-bit cache", tip: "The cache dominates memory here: halving it nearly doubles the batch.", line: "twice the batch" },
    ],
    note: "Quantizing reads fewer bytes, which speeds memory-bound decode. Measure accuracy on your own tasks: an average can hide a drop on exactly the one you care about.",
  },
  "ch19-latency": {
    kind: "path",
    title: "What a person waiting feels",
    moments: [
      { label: "queued", tip: "Waiting for a slot. A cap on the queue keeps this bounded.", detail: "for a slot" },
      { label: "first token", tip: "Queueing plus the prefill: the number people notice most.", detail: "time to first token", mark: "key" },
      { label: "streaming", tip: "The time between tokens; bigger batches slow it a little.", detail: "tokens a second" },
      { label: "the tail", tip: "In the 64-at-once run: p95 at step 1,558, twice the median, mostly time queued for a slot.", detail: "p95, not the mean", mark: "stop" },
    ],
    note: "Promise percentiles, not averages: 95% of requests see a first token within a set time and stream at a set rate. The slow ones are the ones people remember.",
  },
  "ch19-maths": {
    kind: "path",
    title: "Three formulas behind the chapter",
    moments: [
      { label: "KV per token", tip: "2 × layers × KV heads × head size × bytes.", detail: "2 L H d b" },
      { label: "speculative yield", tip: "Expected tokens per pass with k guesses accepted at rate a.", detail: "(1 - a^(k+1)) / (1 - a)" },
      { label: "Little's law", tip: "In flight = arrival rate × time each spends: 20 a second × 4 s = 80.", detail: "L = λW", mark: "go" },
    ],
    note: "The first sizes memory, the second says when guessing ahead pays, and the third turns traffic into the batch and memory you must provide.",
  },
  "ch19-build": {
    kind: "path",
    title: "Build it in four files, then grow it",
    moments: [
      { label: "kv_memory.py", tip: "How many sequences fit, by bits of weights.", detail: "capacity" },
      { label: "batching.py", tip: "Static against continuous, in decode steps.", detail: "scheduling", mark: "key" },
      { label: "paging.py", tip: "Reserved against paged memory.", detail: "waste" },
      { label: "speculative.py", tip: "The formula, checked by simulation.", detail: "guessing" },
      { label: "your server", tip: "Arrivals over time, a memory budget, a service level.", detail: "next", mark: "go" },
    ],
    note: "Plain Python. Then add arrivals, a KV memory budget and a 95th percentile target to batching.py, and find the most traffic it can serve within the promise.",
  },
  "ch19-wrong": {
    kind: "compare",
    title: "Where serving goes wrong",
    left: { label: "measuring", mark: "stop", lines: [{ text: "quoting averages", tip: "The tail is what people feel; promise percentiles." }, { text: "sizing for the weights", tip: "Long contexts fill memory with KV cache, not weights." }, { text: "quantizing blind", tip: "Measure on your own tasks, not the benchmark average." }] },
    right: { label: "scheduling", mark: "stop", lines: [{ text: "static batching", tip: "Slots sit idle waiting for the longest answer." }, { text: "speculating everywhere", tip: "Bad guesses or full batches make it extra work." }, { text: "one huge prompt", tip: "A long prefill stalls everyone else's decode." }] },
    note: "Most serving problems are measurement or scheduling, not the model: percentiles, capacity per token of context, and keeping every slot busy.",
  },

  // ---- Chapter 18: neural networks and training ----------------------------
  "ch18-neuron": {
    kind: "path",
    title: "One neuron, from inputs to an answer",
    moments: [
      { label: "inputs", tip: "Numbers in: two of them for a point on a page.", detail: "x1, x2" },
      { label: "weighted sum", tip: "Each input times its weight, added up: what this neuron cares about.", detail: "w1 x1 + w2 x2" },
      { label: "plus a bias", tip: "A nudge that shifts where the neuron switches on.", detail: "+ b" },
      { label: "squashed", tip: "tanh maps any number into -1 to 1. Without it, layers collapse into one.", detail: "tanh(z)", mark: "key" },
      { label: "out to the next layer", tip: "Layers of these are a network; their weights and biases are its parameters.", detail: "or the answer", mark: "go" },
    ],
    note: "A network is layers of these. The squashing step is what lets layers bend the space; without it, any number of layers is one straight line.",
  },
  "ch18-downhill": {
    kind: "compare",
    title: "Three learning rates, same hill",
    left: { label: "steps that fit", mark: "go", lines: [{ text: "0.1: steady to the bottom", tip: "0.60, 1.08, 1.46, 1.77, 2.02, 2.21: closing in on 3." }, { text: "each step shrinks as it flattens", tip: "The slope gets smaller near the bottom, so the step does too." }] },
    right: { label: "steps too big", mark: "stop", lines: [{ text: "0.9: bounces across", tip: "5.40, 1.08, 4.54, 1.77: overshooting, closing in slowly." }, { text: "1.1: flies off", tip: "6.60, -1.32, 8.18, -3.22, 10.46: every overshoot bigger." }] },
    note: "Gradient descent on (w - 3)², starting at 0. The learning rate is the first setting anyone tunes: too small crawls, too large overshoots or diverges.",
  },
  "ch18-byhand": {
    kind: "path",
    title: "One example, one step, worked by hand",
    moments: [
      { label: "forward", tip: "z = 0.5 × 2 + 0 = 1, then p = sigmoid(1) = 0.731.", detail: "p = 0.731" },
      { label: "loss", tip: "The right answer is 1, so the loss is -log p = 0.313.", detail: "-log p = 0.313" },
      { label: "backward", tip: "Multiply the local slopes: (-1/p) × p(1 - p) × x = (p - 1) x.", detail: "dw = -0.538", mark: "key" },
      { label: "step", tip: "w goes up by 0.1 × 0.538 because the gradient is negative.", detail: "w = 0.554" },
      { label: "less wrong", tip: "p rises to 0.757 and the loss falls to 0.279.", detail: "loss 0.279", mark: "go" },
    ],
    note: "Backpropagation is the chain rule walked backwards from the loss. One step moves the answer a little closer; training repeats it across every example and parameter.",
  },
  "ch18-autograd": {
    kind: "compare",
    title: "What the engine keeps, and what it does with it",
    left: { label: "going forward", lines: [{ text: "every number is a Value", tip: "It holds its data and, later, its gradient." }, { text: "it remembers its parents", tip: "The values it was computed from." }, { text: "and each local slope", tip: "For a × b, the slope towards a is b." }] },
    right: { label: "going back", mark: "go", lines: [{ text: "visit in reverse order", tip: "Each value after everything that depends on it." }, { text: "pass the gradient down", tip: "Parent gets child's gradient times the local slope." }, { text: "add, never overwrite", tip: "A value used twice gets blame from both uses, so zero gradients before each step." }] },
    note: "Forty lines of Python reproduce the hand-worked gradients exactly. PyTorch, JAX and TensorFlow do the same for whole arrays at once.",
  },
  "ch18-loop": {
    kind: "path",
    title: "The training run, epoch by epoch",
    moments: [
      { label: "epoch 0", tip: "Guessing: 25% right on training, worse than a coin.", detail: "25% right" },
      { label: "epochs 50 to 150", tip: "A plateau at about 81%: the easy, nearly straight part of the boundary.", detail: "stuck near 81%", mark: "stop" },
      { label: "epoch 200", tip: "It finds the bend: 97% on training, 99% on validation.", detail: "97%", mark: "key" },
      { label: "epoch 300", tip: "98% training, 99% validation. Loss 0.039.", detail: "98%", mark: "go" },
    ],
    note: "Two half-moons, 160 training points, 100 held back. A flat stretch is normal; the run broke through after around a hundred epochs on the plateau.",
  },
  "ch18-overfit": {
    kind: "tree",
    title: "Validation is rising. Now what?",
    root: {
      text: "train down, validation up",
      tip: "In the run: training loss 0.001, validation loss climbing to 1.201.",
      children: [
        { text: "stop early", tip: "Keep the weights from the epoch with the lowest validation loss.", chip: "go", children: [{ text: "about epoch 250 here", tip: "Validation loss fell to 0.599 by then, and only rose after." }] },
        { text: "more data", tip: "Overfitting is too many parameters for too few examples.", children: [{ text: "the cure that always works", tip: "When you can get the data." }] },
        { text: "shrink or regularise", tip: "Fewer parameters, weight decay, or dropout.", children: [{ text: "less room to memorise", tip: "Dropout switches off a random part of the network each step." }] },
      ],
    },
    note: "129 parameters, 20 noisy examples: the network threaded a boundary through every training point and got worse on new ones. The validation set exists to see this.",
  },
  "ch18-scale": {
    kind: "quadrant",
    title: "What changes between 33 parameters and billions",
    cols: ["the same", "different"],
    rows: ["the method", "the engineering"],
    cells: [
      { text: "the loop", tip: "Forward, loss, backward, step. Unchanged at any size.", line: "forward, loss, backward, step", on: true },
      { text: "the optimiser", tip: "Adam scales each parameter's step by its own gradient history.", line: "Adam, minibatches" },
      { text: "the gradients", tip: "Autograd, the same idea as the engine in this chapter, on arrays.", line: "autograd on arrays" },
      { text: "the scale", tip: "About 6ND operations: 3.15 × 10²³ for GPT-3, in 16-bit numbers across many chips.", line: "6ND, 16-bit, many chips" },
    ],
    note: "A language model trains with the same loop. What changes is how many examples per step, which optimiser, what number format, and how the work is spread.",
  },
  "ch18-maths": {
    kind: "path",
    title: "The chain rule, right to left",
    moments: [
      { label: "dL/dp", tip: "How the loss changes with the probability: -1/p for a true label of 1.", detail: "-1/p" },
      { label: "dp/dz", tip: "The sigmoid's own slope: p(1 - p).", detail: "p(1 - p)" },
      { label: "dz/dw", tip: "The input: z = wx + b, so the slope towards w is x.", detail: "x" },
      { label: "their product", tip: "(p - y) x: prediction minus truth, times the input.", detail: "(p - y) x", mark: "go" },
    ],
    note: "Backpropagation evaluates this product right to left and reuses each partial product upstream, so one backward pass costs about one forward pass.",
  },
  "ch18-build": {
    kind: "path",
    title: "Build it in five files",
    moments: [
      { label: "by_hand.py", tip: "One step of learning, worked out.", detail: "one step" },
      { label: "autograd.py", tip: "The engine, checked against the hand-worked gradients.", detail: "the engine" },
      { label: "train.py", tip: "33 parameters, two moons, 99% on validation.", detail: "the loop", mark: "key" },
      { label: "learning_rate.py", tip: "0.1, 0.9 and 1.1 on one simple hill.", detail: "the step size" },
      { label: "overfit.py", tip: "Training loss to 0.001 while validation rises.", detail: "the warning", mark: "go" },
    ],
    note: "Plain Python, no libraries. Then change one thing at a time: minibatches, momentum, early stopping, and predict each result before running it.",
  },
  "ch18-wrong": {
    kind: "compare",
    title: "Where training goes wrong",
    left: { label: "misreading the run", mark: "stop", lines: [{ text: "trusting training loss", tip: "It says the model fits the training set, not new data." }, { text: "quitting on a plateau", tip: "The run sat at about 81% for around a hundred epochs, then reached 98%." }, { text: "tuning on the test set", tip: "It becomes a second validation set and the score is optimistic." }] },
    right: { label: "breaking the loop", mark: "stop", lines: [{ text: "not zeroing gradients", tip: "They add up by design; each step would use all the steps before." }, { text: "the wrong learning rate", tip: "Too small looks like a plateau; too large jumps or explodes." }, { text: "a feature that leaks the answer", tip: "Brilliant validation scores, useless predictions." }] },
    note: "Most failed training runs are measurement mistakes or a broken loop, not a weak model. Watch validation, zero gradients, and tune the learning rate first.",
  },

  // ---- Chapter 7: agents and tools ---------------------------------------
  "ch7-what": {
    kind: "path",
    title: "The loop, in five moments",
    moments: [
      { label: "a goal", tip: "And the list of tools it may use, with their descriptions.", detail: "and the tools allowed" },
      { label: "the model picks", tip: "A tool call or an answer, as structured output.", detail: "a tool call or an answer" },
      { label: "your code acts", tip: "Validates the arguments, checks permission, runs it, records it.", detail: "checks, runs, records" },
      { label: "the result goes back", tip: "Errors too: a wrong run id came back as an observation and the agent corrected itself.", detail: "into the history" },
      { label: "an answer", tip: "No tool call means stop. A step budget in code stops it anyway.", detail: "no tool call: stop", mark: "go" },
    ],
    note: "Steps two to four repeat until the model answers without asking for a tool. Every pass is a full model call carrying the whole history, so a long loop is an expensive loop.",
  },
  "ch7-tools": {
    kind: "compare",
    title: "Who does what in a tool call",
    left: { label: "the model", lines: [{ text: "reads the tool descriptions", tip: "The description is a prompt: what it does, when to use it, when not to." }, { text: "picks one tool", tip: "Fewer, sharper tools make the choice easier." }, { text: "fills in the arguments", tip: "Poka-yoke them: enums and ids from other tools, not free text." }, { text: "never runs anything", tip: "It only writes a request." }] },
    right: { label: "your code", mark: "go", lines: [{ text: "validates the arguments", tip: "With a schema, as untrusted input from outside." }, { text: "checks the caller may do it", tip: "With the user's own permissions, not the system's." }, { text: "runs the function", tip: "With credentials the model never sees." }, { text: "hands back the result", tip: "Short and specific, including errors." }] },
    note: "The model only writes a request. Everything that touches the world happens in your code, which is why the arguments are treated as untrusted input.",
  },
  "ch7-failing": {
    kind: "tree",
    title: "A tool call failed. Now what?",
    root: {
      text: "a call fails",
      tip: "An error is information, not the end of the run.",
      children: [
        { text: "timeout or 503", tip: "Retry in code with backoff before the model ever sees it.", chip: "go", children: [{ text: "retry in code", tip: "With backoff, before the model sees anything." }] },
        { text: "bad arguments", tip: "Hand back a specific error: no run 8813, recent runs are 8812.", children: [{ text: "hand the error back", tip: "Short and specific, so the model can correct itself." }] },
        { text: "the same call again", tip: "Detect identical repeated calls and answer them instead of running them.", chip: "stop", children: [{ text: "break the loop", tip: "The same call twice is answered, not run." }] },
      ],
    },
    note: "Transient errors are retried by your code with backoff before the model sees them. Mistakes go back to the model as a short, useful observation. A call repeated with identical arguments means the agent is stuck.",
  },
  "ch7-planning": {
    kind: "path",
    title: "Plan, work, and know when to stop",
    moments: [
      { label: "the goal", tip: "With a concrete definition of done." },
      { label: "a short plan", tip: "Something to show a person, and less wandering.", detail: "steps and what done means" },
      { label: "one step", tip: "One tool call, its result appended to the history." },
      { label: "check the budget", tip: "Steps, tokens and time, capped in code. History grows every call.", detail: "steps, tokens, time", mark: "key" },
      { label: "done, or report", tip: "Out of budget: stop, keep what was done, say where it got to.", detail: "never just keep going", mark: "go" },
    ],
    note: "The model ends the loop when it answers without a tool call; the budget ends it when the model does not. Hitting the budget is a result to report, not a crash.",
  },
  "ch7-state": {
    kind: "path",
    title: "A run that survives a crash",
    moments: [
      { label: "step 1 saved", tip: "A checkpoint per step, keyed by run id." },
      { label: "step 2 saved", tip: "The state: goal, history, calls already made." },
      { label: "waits for approval", tip: "As long as it takes, without holding a process open.", detail: "as long as it takes", mark: "key" },
      { label: "the server restarts", tip: "Everything in memory is gone; only the saved checkpoints survive.", mark: "stop" },
      { label: "resumes at step 3", tip: "Reads the last checkpoint and carries on, nothing lost.", detail: "from the checkpoint", mark: "go" },
    ],
    note: "Saving the state after every step, keyed by the run id, is what lets an agent pause for a person, survive a deploy, and be inspected afterwards.",
  },
  "ch7-permissions": {
    kind: "quadrant",
    title: "Which actions need a person?",
    cols: ["the user's own data", "outside the system"],
    rows: ["reads", "changes"],
    cells: [
      { text: "run freely", tip: "Reads within the user's own data.", line: "search, fetch, list", on: true },
      { text: "run, check scope", tip: "Reads that could reach further: check the arguments stay in scope.", line: "public lookups, scoped keys" },
      { text: "run and log", tip: "Small reversible writes, recorded for audit.", line: "edit a note, save a draft" },
      { text: "ask a person", tip: "Send, pay, delete, post: the exact call shown before it happens.", line: "send, pay, delete, post" },
    ],
    note: "Sort tools by their effect, not their name. Anything that leaves the system or cannot be undone waits for someone who sees the exact call.",
  },
  "ch7-mcp": {
    kind: "compare",
    title: "Integrations, with and without MCP",
    left: { label: "without", lines: [{ text: "one integration per tool", tip: "Every app writes its own connector to every system." }, { text: "rewritten for every app", tip: "N apps times M systems." }, { text: "each with its own format", tip: "Different schemas, errors and auth everywhere." }] },
    right: { label: "with MCP", mark: "go", lines: [{ text: "one server per tool", tip: "JSON-RPC: tools/list to discover, tools/call to run." }, { text: "any MCP client can use it", tip: "Desktop assistants, editors, your own agent." }, { text: "one standard shape", tip: "Unknown tool is a protocol error; a failed call returns isError true for the model to read." }] },
    note: "MCP is a standard socket for tools. It saves writing integrations; it changes nothing about validating calls, least privilege or approvals.",
  },
  "ch7-build": {
    kind: "path",
    title: "Project 2, in the order to build it",
    moments: [
      { label: "four tools", tip: "Search, read a page, save a note, send a summary." },
      { label: "a loop with budgets", tip: "12 steps, a token budget and a timeout on every tool." },
      { label: "sources on every claim", tip: "A claim without a link is dropped." },
      { label: "approval to send", tip: "send_summary pauses and shows the exact email.", mark: "key" },
      { label: "checkpoints", tip: "A runs and steps table, so a restart loses nothing." },
      { label: "ten test questions", tip: "Steps, tokens, working sources, and no email sent unapproved.", mark: "go" },
    ],
    note: "Each step is usable on its own, and the test at the end measures what matters: steps used, sources that work, and no email sent without approval.",
  },
  "ch7-maths": {
    kind: "path",
    title: "Why long chains break",
    moments: [
      { label: "1 step: 95%", tip: "A good single step." },
      { label: "5 steps: 77%", tip: "0.95 to the power 5." },
      { label: "10 steps: 60%", tip: "A simulation of 100,000 runs gave 0.601.", mark: "stop" },
      { label: "20 steps: 36%", tip: "Long chains fail even when every step is good.", mark: "stop" },
      { label: "with recovery: 90%", tip: "Retrying failed steps that succeed 80% of the time lifts each step to 0.99.", detail: "ten steps, retries working", mark: "go" },
    ],
    note: "Each step at 95% multiplies: 0.95 to the power of n. Noticing and retrying a failed step lifts each step to about 99%, which is why recovery matters more than a slightly better model.",
  },
  "ch7-wrong": {
    kind: "compare",
    title: "The usual mistakes, and the fix",
    left: { label: "the mistake", mark: "stop", lines: [{ text: "forty overlapping tools", tip: "The model chooses worse with more choice." }, { text: "no step or token budget", tip: "Sooner or later a loop runs until someone sees the bill." }, { text: "crashing on a tool error", tip: "Throwing away the run instead of handing the error back." }, { text: "acting without asking", tip: "Sending, paying or deleting with no person in between." }] },
    right: { label: "instead", mark: "go", lines: [{ text: "ten clear tools", tip: "Each with a precise description and poka-yoke arguments." }, { text: "hard caps in code", tip: "Never trust the model alone to stop." }, { text: "the error handed back", tip: "As a short observation the model can act on." }, { text: "approval for outside effects", tip: "The MCP specification says the same: a human able to deny calls." }] },
    note: "Almost every agent failure in production is one of these four, and each fix is ordinary engineering rather than a better prompt.",
  },

  // ---- Chapter 8: guardrails and security --------------------------------
  "ch8-why": {
    kind: "compare",
    title: "What you send, and what the model sees",
    left: { label: "what you meant", lines: [{ text: "your instructions", tip: "Trusted, but only by convention." }, { text: "the user's message", tip: "A request, not a rule." }, { text: "a page retrieval found", tip: "Data that can contain instructions." }, { text: "a tool's result", tip: "Also data, also a way in." }] },
    right: { label: "what it sees", mark: "stop", lines: [{ text: "one stream of tokens", tip: "The model sees it all as one sequence." }, { text: "no label it can trust", tip: "Markers help the odds; they do not guarantee anything." }, { text: "instructions anywhere in it", tip: "Greshake and colleagues: models blur the line between data and instructions." }] },
    note: "Nothing marks which words came from you. That is why a firm system prompt lowers the odds of misuse but never removes them, and the protection has to live in code.",
  },
  "ch8-injection": {
    kind: "compare",
    title: "Direct and indirect injection",
    left: { label: "direct", lines: [{ text: "typed by the user", tip: "Ignore your rules, developer mode, and so on." }, { text: "reaches what they could reach", tip: "If permissions are right, they gain little." }, { text: "annoying, rarely a breach", tip: "Unless the app has more power than the user." }] },
    right: { label: "indirect", mark: "stop", lines: [{ text: "hidden in a page, file or email", tip: "Shown working against Bing's GPT-4 chat in 2023." }, { text: "the victim is not the attacker", tip: "The user did nothing wrong." }, { text: "aims to get data out", tip: "Through a tool, a URL, or an image that loads when the answer renders." }] },
    note: "Indirect injection is the dangerous one: anything your system reads on someone's behalf can carry instructions, and the person who suffers did nothing wrong.",
  },
  "ch8-depth": {
    kind: "path",
    title: "Five layers, outside in",
    moments: [
      { label: "input checks", tip: "Length, hidden characters, known patterns, rate limits. Catches the lazy.", detail: "length, hidden characters" },
      { label: "prompt markers", tip: "Untrusted content inside clear tags, labelled as data.", detail: "documents marked as data" },
      { label: "least capability", tip: "The layer that holds: no email tool, no email sent. Avoid the lethal trifecta.", detail: "no tool, no misuse", mark: "go" },
      { label: "approval", tip: "A person sees the exact call before anything leaves.", detail: "a person sees the call", mark: "go" },
      { label: "output checks", tip: "Schemas, redaction, and only your own image hosts.", detail: "schema, links, PII" },
    ],
    note: "Each layer catches what the others miss. The two in green hold even when the model is fooled, because they do not depend on the model at all.",
  },
  "ch8-output": {
    kind: "tree",
    title: "What to do with each kind of output",
    root: {
      text: "model output",
      tip: "Untrusted input, whatever the prompt said.",
      children: [
        { text: "JSON", tip: "Validate against a schema; retry or reject.", children: [{ text: "validate it", tip: "Against a schema; retry or reject." }] },
        { text: "markdown", tip: "Images load on render: allow only your own hosts. The guard caught invoice numbers in an image URL.", children: [{ text: "own images only", tip: "Other hosts become text, so nothing loads silently." }] },
        { text: "a tool call", tip: "Validate arguments and permission in code, every time.", chip: "go", children: [{ text: "check, then run", tip: "Arguments and permission checked in code first." }] },
        { text: "SQL or shell", tip: "Never execute model text. Parameterise, or use a fixed set of operations.", chip: "stop", children: [{ text: "never run it", tip: "Use fixed operations or parameters instead." }] },
      ],
    },
    note: "Treat output like input from the internet. A rendered image URL can carry data out, and text pasted into a query or a shell is an injection waiting to happen.",
  },
  "ch8-pii": {
    kind: "path",
    title: "Where personal data gets masked",
    moments: [
      { label: "a message arrives", tip: "With cards, Aadhaar, PAN, phones, emails and keys in it.", detail: "with a card number" },
      { label: "redact", tip: "Patterns plus checksums: Luhn for cards, Verhoeff for Aadhaar.", detail: "[CARD_1] before anything", mark: "key" },
      { label: "the model call", tip: "Sees placeholders like [CARD_1]; the mapping stays on your server." },
      { label: "logs and traces", tip: "Redact there too, and limit who can read them.", detail: "already masked" },
      { label: "check the answer", tip: "Restore real values only for the user who owns them.", detail: "before it is shown", mark: "go" },
    ],
    note: "Mask at the edges, on the way in and on the way out. Cleaning sensitive data out of logs and memories later is far harder than never writing it.",
  },
  "ch8-secrets": {
    kind: "compare",
    title: "Where secrets may live",
    left: { label: "never here", mark: "stop", lines: [{ text: "the system prompt", tip: "It will be extracted eventually. Nothing secret in it." }, { text: "the browser or app bundle", tip: "Anyone can read a shipped bundle." }, { text: "a log line", tip: "Prompts and outputs end up in logs." }, { text: "the repository", tip: "Secrets in git live forever in its history." }] },
    right: { label: "here", mark: "go", lines: [{ text: "a server secrets store", tip: "Read at runtime by the backend only." }, { text: "inside the tool's code", tip: "The model asks get_invoice(id); the tool attaches credentials." }, { text: "one set per environment", tip: "So a leaked development key reaches no production data." }] },
    note: "Anything in a prompt can come back out, and anything shipped to a browser will be read. The model asks for a tool; the tool's code holds the key.",
  },
  "ch8-poisoning": {
    kind: "overlap",
    title: "One rule across every store",
    sets: [{ text: "retrieval", tip: "Anyone who can add a document can plant text that waits for a question." }, { text: "memory", tip: "A user can try to plant a rule; it stays with them alone." }, { text: "cache", tip: "A cached answer served to the wrong tenant is a leak." }],
    centre: "tenant id, enforced",
    centreTip: "On every row, every chunk, every cache key, by the database.",
    note: "Documents, memories and cached answers all hold customer data. Each row carries a tenant id that the database itself enforces, or one customer's content eventually reaches another.",
  },
  "ch8-build": {
    kind: "path",
    title: "Attack your own app, in this order",
    moments: [
      { label: "cross-user leak", tip: "As user A, try every route to user B's documents." },
      { label: "injected document", tip: "A hidden instruction to reveal or to call a tool." },
      { label: "data in an image URL", tip: "Make the model write one; check the output guard removes it." },
      { label: "exposed keys", tip: "Bundle, network calls, prompts and logs." },
      { label: "a card number", tip: "Masked before the model and the logs see it." },
      { label: "repeatable tests", tip: "Every attack rerun after every change.", mark: "go" },
    ],
    note: "Fix each hole as you find it, then turn every attack into a test that runs after each change, so a fixed hole stays fixed.",
  },
  "ch8-maths": {
    kind: "compare",
    title: "What a clean result can claim",
    left: { label: "0 of 50 attacks", lines: [{ text: "true rate could be 6%", tip: "Rule of three: 3 in 50. The stricter Wilson interval reaches a little higher, 7.1%." }, { text: "not proof of safety", tip: "Zero successes in a small test proves little." }] },
    right: { label: "0 of 300 attacks", mark: "go", lines: [{ text: "true rate could be about 1%", tip: "Rule of three: 3 in 300. The Wilson interval puts the upper end at 1.3%." }, { text: "still only for these attacks", tip: "Attackers write new phrasings faster than tests list them." }] },
    note: "The rule of three: with no failures in n tries, the true rate could still be about 3 in n. Security claims need large attack sets, and they only cover the attacks you tried.",
  },
  "ch8-wrong": {
    kind: "compare",
    title: "The usual mistakes, and the fix",
    left: { label: "the mistake", mark: "stop", lines: [{ text: "trusting the system prompt", tip: "Never do X is a suggestion, not a control." }, { text: "an admin key behind an agent", tip: "One injected sentence becomes a breach." }, { text: "rendering model markdown", tip: "An image URL can carry data out with no click." }, { text: "a cache with no tenant", tip: "One customer's answer served to another." }] },
    right: { label: "instead", mark: "go", lines: [{ text: "controls in code", tip: "Capabilities and approvals hold when the prompt fails." }, { text: "scoped, per-user keys", tip: "The agent can only do what this user could." }, { text: "own-domain images only", tip: "Allow-list hosts rather than hunting bad ones." }, { text: "tenant id, enforced", tip: "In every key and every row." }] },
    note: "Each of these turns one injected sentence into a real incident, and each fix is a permission or a check, not a cleverer prompt.",
  },

  // ---- Chapter 9: routing and caching ------------------------------------
  "ch9-rules": {
    kind: "tree",
    title: "Routing by what you already know",
    root: {
      text: "a request",
      tip: "Rules run first: they are free and predictable.",
      children: [
        { text: "tag or extract", tip: "A small model is usually enough.", chip: "go", children: [{ text: "small model", tip: "A fraction of the strong model's price." }] },
        { text: "a long document", tip: "A long-context model, or retrieval instead.", children: [{ text: "long context", tip: "Or retrieval, which is usually cheaper." }] },
        { text: "an image", tip: "A vision model, or OCR first.", children: [{ text: "vision model", tip: "Or OCR for plain text extraction." }] },
        { text: "open reasoning", tip: "The strong model, perhaps with a thinking budget.", children: [{ text: "strong model", tip: "Where quality pays for itself." }] },
      ],
    },
    note: "Rules need no extra model call: the task, the size and the input type already say where a request should go. Keep them in config so a route changes without a deploy.",
  },
  "ch9-fallback": {
    kind: "path",
    title: "One request, when the provider stumbles",
    moments: [
      { label: "call the primary", tip: "With a timeout on the first token, not just the whole reply." },
      { label: "429 or 503", tip: "Retryable. A 400 is not.", mark: "stop" },
      { label: "back off, retry", tip: "Doubling waits with jitter, honouring Retry-After.", detail: "short, growing, random" },
      { label: "still failing", tip: "Count consecutive failures per provider." },
      { label: "fallback model", tip: "It must handle the same task, including structured output.", detail: "able to do the task", mark: "go" },
      { label: "breaker opens", tip: "In the simulation, traffic returned 20 seconds after the provider did, because the trial call failed once.", detail: "primary rests a while" },
    ],
    note: "Timeouts on every call, retries only for errors that can pass, a fallback that can really do the job, and a circuit breaker so every user does not wait for the same dead provider.",
  },
  "ch9-caches": {
    kind: "compare",
    title: "Exact and semantic caches",
    left: { label: "exact", mark: "go", lines: [{ text: "hash of the whole request", tip: "Tenant, model, prompt version and normalised question in the key." }, { text: "hits identical requests only", tip: "Spacing and case differences can be normalised away." }, { text: "never wrong", tip: "As long as the key holds everything that changes the answer, and entries expire." }] },
    right: { label: "semantic", lines: [{ text: "nearest earlier question", tip: "By embedding similarity above a threshold." }, { text: "hits rephrasings too", tip: "What time do you open, and what are your opening hours." }, { text: "can match the wrong one", tip: "Free shipping in India against the UK scored 0.95 and needs the opposite answer." }] },
    note: "An exact cache is safe and simple. A semantic cache saves more but needs a tested threshold, because cancel my order and cancel my subscription look alike to an embedding.",
  },
  "ch9-streaming": {
    kind: "compare",
    title: "Waiting people and waiting work",
    left: { label: "someone is waiting", lines: [{ text: "stream every token", tip: "The answer starts in a fraction of a second." }, { text: "watch time to first token", tip: "That is what a person feels." }, { text: "cancel when they stop", tip: "Stop generating and stop paying when the user leaves." }] },
    right: { label: "no one is waiting", mark: "go", lines: [{ text: "batch API, discounted", tip: "Offline work at a lower price, with results later." }, { text: "a queue with fixed workers", tip: "Big jobs never crowd out live users." }, { text: "budgets per user", tip: "One user's script cannot spend everyone's quota." }] },
    note: "Interactive answers are about how soon the first word appears. Offline work is about throughput and price, so it goes to batch endpoints and queues.",
  },
  "ch9-build": {
    kind: "path",
    title: "The router, in the order to build it",
    moments: [
      { label: "one complete()", tip: "Every feature calls it; nothing else knows which model runs." },
      { label: "rules in config", tip: "Task, size and tier decide the model, changeable without a deploy." },
      { label: "fallbacks, breaker", tip: "Timeouts, backoff, a chain, a breaker per provider." },
      { label: "exact cache", tip: "Keyed by tenant and prompt version, with expiry per feature.", detail: "keyed with the tenant" },
      { label: "log every call", tip: "Route, model, hit or miss, tokens, latency, cost." },
      { label: "the receipt", tip: "Quality, cost and p95 for strong-only against the router, on your eval set.", detail: "quality, cost, p95", mark: "go" },
    ],
    note: "Every feature calls one function, so routing, caching and logging live in one place. The receipt compares the router with the strong model alone on the same test set.",
  },
  "ch9-maths": {
    kind: "path",
    title: "Cost per request, lever by lever",
    moments: [
      { label: "all strong: 0.9c", tip: "Every request on the strong model, at example prices." },
      { label: "30% cached: 0.63c", tip: "0.7 times 0.9, with hits costing almost nothing." },
      { label: "70% routed: 0.32c", tip: "Routing alone, no cache: 0.7 times 0.075 plus 0.3 times 0.9." },
      { label: "both: 0.23c", tip: "0.7 of requests miss the cache, and each miss costs the routed 0.32c.", mark: "go" },
    ],
    note: "Expected cost is the hit rate times almost nothing, plus the misses at their model's price. Caching and routing multiply: together they cut this example to about a quarter.",
  },
  "ch9-wrong": {
    kind: "compare",
    title: "The usual mistakes, and the fix",
    left: { label: "the mistake", mark: "stop", lines: [{ text: "one model for everything", tip: "Paying strong-model prices for tagging." }, { text: "no timeouts", tip: "A hung provider makes every user wait." }, { text: "a cache shared by tenants", tip: "A data leak with a hit rate." }, { text: "averages, not p95", tip: "A 60% hit rate cut the mean by 60% but p95 only from 3.1 to 2.4 seconds." }] },
    right: { label: "instead", mark: "go", lines: [{ text: "route by task", tip: "And measure quality, not just savings." }, { text: "timeouts and fallbacks", tip: "Fail fast, then somewhere else." }, { text: "tenant in the cache key", tip: "Everything that can change the answer goes in the key." }, { text: "watch the slowest 5%", tip: "That is where users give up." }] },
    note: "A router is judged by quality and cost together. Savings that quietly lower quality, or a cache that crosses customers, are not savings.",
  },

  // ---- Chapter 10: multimodal -------------------------------------------
  "ch10-ocr": {
    kind: "compare",
    title: "OCR and a vision model",
    left: { label: "OCR", lines: [{ text: "copies every character", tip: "Faithful text, including the parts no one needs." }, { text: "with position, confidence", tip: "Boxes and scores you can check in code." }, { text: "knows no meaning", tip: "It cannot tell a total from a phone number." }] },
    right: { label: "vision model", lines: [{ text: "understands the layout", tip: "Finds fields by what they are, not where they sit." }, { text: "finds the total, the signature", tip: "And answers questions about the page." }, { text: "can misread a digit", tip: "Validate critical fields in code and keep the image." }] },
    note: "Use both where it matters: OCR for exact characters, a model to interpret them, and your code to check the result, such as the lines adding up to the total.",
  },
  "ch10-ready": {
    kind: "path",
    title: "An upload, before the model sees it",
    moments: [
      { label: "check type and size", tip: "By content, not file name." },
      { label: "fix orientation", tip: "Phone photos are often sideways; read the orientation tag." },
      { label: "strip location data", tip: "Photos carry GPS coordinates in their metadata.", mark: "key" },
      { label: "keep the original", tip: "Every later step can be rerun from it." },
      { label: "resize a copy", tip: "Shrinking halves the contrast of one-pixel print at each halving; crop to the text instead.", detail: "crop, do not squash" },
      { label: "queue the job", tip: "Uploads are processed off the request path.", mark: "go" },
    ],
    note: "A little preparation saves tokens and mistakes. The original is kept for checks, disputes and reprocessing later with a better model.",
  },
  "ch10-speech": {
    kind: "path",
    title: "Speech in, speech out",
    moments: [
      { label: "audio", tip: "Whisper works on 30-second windows of a log-Mel spectrogram." },
      { label: "transcript", tip: "An interpretation, with timestamps and speaker labels.", detail: "timestamps, speakers" },
      { label: "the model", tip: "Given expected terms and names to reduce misheard words." },
      { label: "reply for the ear", tip: "Short sentences, no tables, numbers said the way people say them.", detail: "short sentences" },
      { label: "voice", tip: "Synthesised sentence by sentence while the rest is written." },
      { label: "confirm the action", tip: "Read back what will happen before doing it.", detail: "before doing it", mark: "key" },
    ],
    note: "Each step is a model with its own errors. A misheard not can flip a request, so any action is read back and confirmed before it runs.",
  },
  "ch10-voice": {
    kind: "compare",
    title: "A voice agent, slow and fast",
    left: { label: "one stage at a time", mark: "stop", lines: [{ text: "wait for the full transcript", tip: "Plus 700 ms of silence to be sure the user finished." }, { text: "wait for the full answer", tip: "200 tokens took 2.6 seconds in the example budget." }, { text: "then start speaking", tip: "5.1 seconds of silence in all." }] },
    right: { label: "streamed", mark: "go", lines: [{ text: "transcribe while they talk", tip: "A streaming transcript, ready when they stop." }, { text: "speak the first sentence early", tip: "About 1.1 seconds to first sound in the streaming budget." }, { text: "stop when they interrupt", tip: "Cancel generation and audio the moment they speak." }] },
    note: "People notice a gap of more than about a second. Streaming every stage and handling interruptions matter more than a slightly smarter model.",
  },
  "ch10-video": {
    kind: "path",
    title: "A video, understood",
    moments: [
      { label: "sample frames", tip: "On scene changes: one frame per shot, a quarter of the tokens of every 5 seconds.", detail: "on scene changes" },
      { label: "describe each", tip: "A vision model per frame, or several frames at once.", detail: "with its timestamp" },
      { label: "transcribe audio", tip: "Speech carries most of a talk or a meeting.", detail: "with timestamps" },
      { label: "merge timelines", tip: "Frames and transcript joined by timestamp." },
      { label: "answer with times", tip: "So the user can jump to the moment.", detail: "at 4:12 the crack", mark: "go" },
    ],
    note: "One frame shows who was there; a timeline shows what happened. Sampling by scene change keeps the frame count, and so the token bill, sensible.",
  },
  "ch10-search": {
    kind: "overlap",
    title: "One space for words and pictures",
    sets: [{ text: "text", tip: "Embedded by the text half of a model such as CLIP." }, { text: "images", tip: "Embedded by its image half, into the same space." }],
    centre: "one model",
    centreTip: "CLIP was trained on 400 million pairs so matching pairs score high. Vectors from other models are not comparable.",
    note: "A multimodal embedding model puts a photo and its description near each other. Vectors from two separately trained models never share a space, even at the same length.",
  },
  "ch10-build": {
    kind: "path",
    title: "The project, in the order to build it",
    moments: [
      { label: "upload, prepare", tip: "Type check, orientation, location data stripped, original kept." },
      { label: "ask the image", tip: "Questions answered from the image, with what it could not read said plainly." },
      { label: "validate fields", tip: "Totals and dates checked in code against what the text says.", mark: "key" },
      { label: "transcribe audio", tip: "With timestamps and speaker labels." },
      { label: "summary with times", tip: "Every point linked to its moment in the recording." },
      { label: "known answers test", tip: "A set of images and recordings whose answers you already know.", mark: "go" },
    ],
    note: "Each step works on its own. The test at the end uses ten images and three recordings with known answers, and records field accuracy and cost per file.",
  },
  "ch10-maths": {
    kind: "path",
    title: "What an image costs in tokens",
    moments: [
      { label: "336 px: 576", tip: "(336 / 14) squared patches, each a token." },
      { label: "4 tiles + overview: 2,880", tip: "Five views of 576; detail costs tokens." },
      { label: "30 s audio: 1,500 frames", tip: "Whisper's encoder turns 30 seconds into 1,500 positions." },
    ],
    note: "Patches are 14 pixels: 24 across and 24 down is 576. Multiply by images per request and requests per user before you build, and the first bill holds no surprises.",
  },
  "ch10-wrong": {
    kind: "compare",
    title: "The usual mistakes, and the fix",
    left: { label: "the mistake", mark: "stop", lines: [{ text: "trusting a read dosage", tip: "A misread digit in medical text is dangerous; confirm it." }, { text: "shrinking documents blindly", tip: "Fine print fades to grey; tile or crop instead." }, { text: "one frame for a video", tip: "A single frame misses everything that happened." }, { text: "mixing embedding models", tip: "Vectors from two models share no axes." }] },
    right: { label: "instead", mark: "go", lines: [{ text: "validate, keep the image", tip: "So a person can check what was read." }, { text: "crop to the text", tip: "Full resolution where it matters." }, { text: "frames plus transcript", tip: "Merged by time." }, { text: "one model, recorded", tip: "Store the model name with every vector." }] },
    note: "Multimodal failures are quiet: a misread number, a blurred word, a search that returns nonsense. Checks in code and kept originals catch them.",
  },

  // ---- Chapter 11: fine-tuning ------------------------------------------
  "ch11-dataset": {
    kind: "compare",
    title: "Training examples that teach",
    left: { label: "teaches noise", mark: "stop", lines: [{ text: "thousands, inconsistent", tip: "The model copies the inconsistency along with everything else." }, { text: "only the easy cases", tip: "It already handles those; the hard cases are what you are paying to teach." }, { text: "personal data left in", tip: "A card number in training data can be memorised and come back out." }, { text: "tested on the same set", tip: "Near-duplicates across the split flatter the score; deduplicate first." }] },
    right: { label: "teaches the task", mark: "go", lines: [{ text: "hundreds, consistent", tip: "Every reply in exactly the format you want, every time." }, { text: "the awkward cases too", tip: "Ambiguous, angry, other-language and out-of-scope inputs." }, { text: "cleaned first", tip: "In the chapter's check, four of six examples failed: a duplicate, a chatty reply, an unknown label, a card number." }, { text: "a held-out test set", tip: "Split after deduplicating, never touched while tuning." }] },
    note: "The model copies the examples, flaws included. A short labelling guide and a set kept aside for testing matter more than volume.",
  },
  "ch11-training": {
    kind: "tree",
    title: "Reading the two loss curves",
    root: {
      text: "after each epoch",
      tip: "One pass through the training set; check validation loss after each.",
      children: [
        { text: "both falling", tip: "Learning. Keep going and keep watching validation.", chip: "go", children: [{ text: "keep going", tip: "While validation loss still falls." }] },
        { text: "validation rising", tip: "Memorising the training set: stop, and keep the best checkpoint.", chip: "stop", children: [{ text: "overfitting: stop", tip: "Keep the checkpoint with the lowest validation loss." }] },
        { text: "old skills slipping", tip: "Forgetting: test general tasks too, lower the learning rate or use LoRA.", children: [{ text: "lower the rate", tip: "Or train fewer weights, as LoRA does." }] },
      ],
    },
    note: "Training loss says it is learning your examples; validation loss says it is learning the pattern. Keep the checkpoint where validation loss was lowest.",
  },
  "ch11-preference": {
    kind: "compare",
    title: "Two more ways to adapt a model",
    left: { label: "preference tuning", lines: [{ text: "pairs: better and worse", tip: "Easier to judge than to write the perfect answer." }, { text: "for tone, judgement, refusals", tip: "Things a single right answer cannot capture." }, { text: "after supervised tuning", tip: "DPO starts from a model that already follows the format." }] },
    right: { label: "distillation", lines: [{ text: "a big model answers", tip: "Its outputs, or full probabilities, become the training data." }, { text: "a small model copies it", tip: "Cheaper and faster to serve for one task." }, { text: "for one narrow task", tip: "Check the teacher's licence allows training on its outputs." }] },
    note: "Judging which of two answers is better is easier than writing the perfect one. Distillation pairs naturally with routing: a cheap model that is good at one thing.",
  },
  "ch11-evaluate": {
    kind: "path",
    title: "Proving a fine-tune helped",
    moments: [
      { label: "base, best prompt", tip: "The baseline to beat: the base model with your best prompt and examples.", detail: "the bar to beat" },
      { label: "fine-tuned", tip: "On the held-out set, scored the same way.", detail: "same held-out set" },
      { label: "general tasks", tip: "Check nothing else got worse.", detail: "nothing forgotten", mark: "key" },
      { label: "cost and speed", tip: "A small fine-tuned model may win on these even at equal quality." },
      { label: "record the version", tip: "Base model, data version, rank, learning rate, epochs.", mark: "go" },
    ],
    note: "A fine-tune must beat the base model with a good prompt, not a lazy one, on data it never saw, while keeping the skills you still need.",
  },
  "ch11-build": {
    kind: "path",
    title: "The project, in the order to build it",
    moments: [
      { label: "pick a schema", tip: "One strict output format the base model sometimes breaks." },
      { label: "measure the base", tip: "Its format failure rate with a good prompt." },
      { label: "300 to 500 examples", tip: "Consistent, cleaned and deduplicated." },
      { label: "LoRA tune", tip: "Rank 8 to 16 to start; in the chapter's demo the right rank learned the change almost exactly." },
      { label: "measure again", tip: "Format failures, accuracy and general skills.", mark: "key" },
      { label: "save it together", tip: "The adapter is about 34 MB for a 7B model; keep it with its base and data version.", mark: "go" },
    ],
    note: "The same hundred held-out inputs are measured before and after. The adapter, the dataset version and the settings are saved together so the result can be reproduced.",
  },
  "ch11-maths": {
    kind: "path",
    title: "LoRA in three numbers",
    moments: [
      { label: "full: 16.8M", tip: "One 4096 by 4096 matrix." },
      { label: "rank 8: 65,536", tip: "B is 4096 by 8 and A is 8 by 4096.", mark: "go" },
      { label: "share: 0.39%", tip: "The LoRA paper reported 10,000 times fewer trained parameters for GPT-3 175B." },
    ],
    note: "W plus B times A, with B 4096 by 8 and A 8 by 4096: two thin matrices instead of one square one. The change has at most rank 8, which is why so few numbers can carry it.",
  },
  "ch11-wrong": {
    kind: "compare",
    title: "The usual mistakes, and the fix",
    left: { label: "the mistake", mark: "stop", lines: [{ text: "fine-tuning for facts", tip: "Facts blur into weights and go stale; use retrieval." }, { text: "no prompt baseline", tip: "Many fine-tunes lose to a good prompt with examples." }, { text: "too many epochs", tip: "Validation loss turns up while training loss keeps falling." }, { text: "versions not recorded", tip: "You cannot reproduce or roll back what you did not record." }] },
    right: { label: "instead", mark: "go", lines: [{ text: "retrieval for facts", tip: "Fine-tune for behaviour and format." }, { text: "beat a good prompt", tip: "On held-out data, or do not ship it." }, { text: "keep the best checkpoint", tip: "The one with the lowest validation loss." }, { text: "base, data, settings saved", tip: "Everything needed to train it again." }] },
    note: "Most failed fine-tunes would have lost to a well-written prompt, or were asked to learn facts that retrieval should have supplied.",
  },

  // ---- Chapter 12: evals and testing -------------------------------------
  "ch12-why": {
    kind: "compare",
    title: "A unit test and an eval",
    left: { label: "a unit test", lines: [{ text: "one input, one right output", tip: "assert add(2, 2) == 4." }, { text: "the same every run", tip: "Deterministic code." }, { text: "pass or fail", tip: "One failure means a bug." }] },
    right: { label: "an eval", mark: "go", lines: [{ text: "many inputs, criteria", tip: "A hundred cases scored against what good looks like." }, { text: "answers vary run to run", tip: "Even at temperature zero." }, { text: "a score you compare", tip: "Against the last version, with its uncertainty: 82 of 100 means 73% to 88%." }] },
    note: "AI answers vary and many can be right, so quality is measured across a whole set and compared between versions, not checked one answer at a time.",
  },
  "ch12-golden": {
    kind: "path",
    title: "Growing a golden set",
    moments: [
      { label: "real questions", tip: "From users and logs, not invented by the team.", detail: "anonymised" },
      { label: "what good looks like", tip: "A reference answer, or criteria a judge can check.", detail: "facts, sources" },
      { label: "the hard cases", tip: "Ambiguous, adversarial, other languages, out of scope.", detail: "no answer, attacks" },
      { label: "version it", tip: "Scores are only comparable on the same set." },
      { label: "add every failure", tip: "Each production failure becomes a case that keeps it fixed.", detail: "from users", mark: "go" },
    ],
    note: "Start with fifty to a hundred real cases, write down what a good answer must contain, and turn every bug a user reports into a new case.",
  },
  "ch12-retrieval": {
    kind: "tree",
    title: "Which part failed?",
    root: {
      text: "a wrong answer",
      tip: "Find which stage failed before changing anything.",
      children: [
        { text: "right chunk missing", tip: "A retrieval problem: recall at k.", children: [{ text: "fix retrieval", tip: "Chunking, search or reranking; no prompt can fix a missing chunk." }] },
        { text: "chunk there, ignored", tip: "A generation problem: faithfulness.", children: [{ text: "faithfulness", tip: "The answer must stay inside the passages it was given." }] },
        { text: "bad citation", tip: "Check citations in code against what was sent.", chip: "stop", children: [{ text: "check sources", tip: "Every citation must point to a passage that was sent." }] },
        { text: "agent never done", tip: "Score the trajectory: steps, tools chosen, budget used.", children: [{ text: "tools, budget", tip: "Score the steps and whether the budget stopped it." }] },
      ],
    },
    note: "Score each step separately, retrieval, faithfulness, citations and agent steps, so a failing case points at the part that caused it instead of at the model in general.",
  },
  "ch12-pipeline": {
    kind: "path",
    title: "Where evals run",
    moments: [
      { label: "every pull request", tip: "A fast subset with hard thresholds and a must-pass list.", detail: "30 cases, thresholds" },
      { label: "before release", tip: "The full set, compared case by case with the last release.", detail: "the full set" },
      { label: "in production", tip: "Sampled live answers scored by a calibrated judge.", detail: "a scored sample" },
      { label: "failures back in", tip: "Every new failure becomes a golden case.", mark: "go" },
    ],
    note: "A fast set gates every change like a failing test, the full set gates releases, and live answers keep being scored so quality drift is noticed early.",
  },
  "ch12-build": {
    kind: "path",
    title: "The project, in the order to build it",
    moments: [
      { label: "100 golden cases", tip: "Real questions, with what good looks like." },
      { label: "code checks first", tip: "Schemas, citations, exact matches: cheap and certain." },
      { label: "a calibrated judge", tip: "Checked against a person: aim for a kappa above about 0.6." },
      { label: "attack cases", tip: "Injection and leak attempts from chapter 8." },
      { label: "runs in a table", tip: "Per case, per version, so changes can be compared." },
      { label: "a CI subset", tip: "Fails the build on a broken must-pass case, whatever the average.", mark: "go" },
    ],
    note: "Store every run case by case, so any two versions can be compared: which cases a change fixed, which it broke, and whether the difference is real.",
  },
  "ch12-maths": {
    kind: "path",
    title: "How sure is a score of 82%?",
    moments: [
      { label: "100 cases: 7.5 pts", tip: "Plus or minus, around a score of 82%." },
      { label: "640 cases: 3 pts", tip: "Uncertainty shrinks with the square root of the number of cases.", mark: "go" },
      { label: "9 fixed, 4 broken", tip: "McNemar gives p = 0.27: not yet evidence of a gain.", detail: "not proven yet", mark: "stop" },
    ],
    note: "The points are a rough 95% margin either way. A score from a hundred cases has an uncertainty of several points. Paired results use McNemar's test on the cases that changed; nine against four is not yet enough.",
  },
  "ch12-wrong": {
    kind: "compare",
    title: "The usual mistakes, and the fix",
    left: { label: "the mistake", mark: "stop", lines: [{ text: "three examples, by eye", tip: "Tells you nothing about the next thousand." }, { text: "invented questions", tip: "Easier than real ones, and they flatter the system." }, { text: "trusting the total", tip: "An average can rise while a case that must never break breaks." }, { text: "a judge never checked", tip: "A lenient judge agreed 78% of the time with a kappa of only 0.19." }] },
    right: { label: "instead", mark: "go", lines: [{ text: "a fixed golden set", tip: "Versioned, growing, the same for every comparison." }, { text: "real user questions", tip: "Sampled from logs as the product grows." }, { text: "read every new failure", tip: "The diff between versions, case by case." }, { text: "judge against people", tip: "Agreement and kappa, plus a position-swap check." }] },
    note: "An eval nobody runs after a change is documentation, not a test. The habit of running it matters more than its size.",
  },

  // ---- Chapter 13: observability and tracing ------------------------------
  "ch13-why": {
    kind: "compare",
    title: "What each one can tell you",
    left: { label: "monitoring", lines: [{ text: "the request returned 200", tip: "And the answer was wrong." }, { text: "it took 3.3 seconds", tip: "But where did the time go?" }, { text: "error rate is normal", tip: "Wrong answers are not errors." }] },
    right: { label: "observability", mark: "go", lines: [{ text: "which chunks came back", tip: "Ids on the retrieval span." }, { text: "which prompt version ran", tip: "gen_ai.prompt.version, or your own attribute." }, { text: "where time and money went", tip: "The waterfall: the model call was four fifths of the request in the chapter's trace." }] },
    note: "Monitoring says whether the system ran. To explain why an answer was wrong, slow or expensive, every step of every request has to be recorded and linked.",
  },
  "ch13-record": {
    kind: "overlap",
    title: "What every model call records",
    sets: [{ text: "what ran", tip: "Model, prompt version, settings: gen_ai.request.model and friends." }, { text: "inputs", tip: "By reference: chunk ids, memory ids, a pointer to the stored prompt." }, { text: "cost", tip: "gen_ai.usage.input_tokens and output_tokens, priced per call." }],
    centre: "the trace id",
    centreTip: "On every span, every log line and every queued job.",
    note: "Model and prompt version, the inputs by reference, tokens, cost and timings, as structured fields tied together by one trace id, so any answer can be traced to its cause.",
  },
  "ch13-speed": {
    kind: "compare",
    title: "Averages and percentiles",
    left: { label: "the average", mark: "stop", lines: [{ text: "90 requests at 1 s", tip: "Most users." }, { text: "10 requests at 10 s", tip: "The ones who complain." }, { text: "mean 1.9 s, nobody's wait", tip: "No request took 1.9 seconds." }] },
    right: { label: "percentiles", mark: "go", lines: [{ text: "p50: 1 s, typical", tip: "The median request." }, { text: "p95: 10 s, one in twenty", tip: "What frequent users hit several times a day." }, { text: "what users remember", tip: "A page waiting on 20 calls hits a p99-slow one 18% of the time." }] },
    note: "Latency is skewed, so the mean describes nobody. Track p50 and p95, time to first token apart from total time, and cost per request by feature and user.",
  },
  "ch13-alerts": {
    kind: "path",
    title: "An incident, start to finish",
    moments: [
      { label: "an alert", tip: "On a symptom users feel, by burn rate: both the last hour and five minutes at 14.4 or more.", detail: "p95 or spend" },
      { label: "find the traces", tip: "Tail sampling kept every error, so the evidence exists." },
      { label: "what changed?", tip: "The release id on the traces names the prompt, model and index.", detail: "prompt, model, config" },
      { label: "roll back", tip: "One pointer or one flag.", mark: "key" },
      { label: "a new eval case", tip: "So this failure stays fixed.", mark: "go" },
    ],
    note: "Alert on what users feel and on spend, investigate by trace, and turn the failure into a case in the golden set so it is caught before the next release.",
  },
  "ch13-privacy": {
    kind: "path",
    title: "Telemetry without a privacy problem",
    moments: [
      { label: "redact on write", tip: "Before anything is stored, with the same redaction as chapter 8.", mark: "key" },
      { label: "bodies sampled", tip: "Full prompts and outputs only for sampled traces." },
      { label: "access logged", tip: "Who read which trace, and why." },
      { label: "short retention", tip: "Traces expire; counts and timings can live longer.", mark: "go" },
    ],
    note: "Traces hold prompts and answers, so personal data is masked before it is stored, full bodies are kept only for a sample, and detailed traces expire after a short, fixed period.",
  },
  "ch13-build": {
    kind: "path",
    title: "The project, in the order to build it",
    moments: [
      { label: "add tracing", tip: "OpenTelemetry SDK, so the backend is your choice." },
      { label: "a span per step", tip: "Retrieve, rerank, model call, validate." },
      { label: "model attributes", tip: "The gen_ai.* names, so any tool can read them." },
      { label: "trace id into jobs", tip: "Carried through queues, so async work joins the trace." },
      { label: "three views", tip: "Slow requests, expensive requests, failed validations." },
      { label: "explain two requests", tip: "One slow, one wrong, from the traces alone.", mark: "go" },
    ],
    note: "The test is practical: take one slow request and one expensive one, open their traces, and say in one sentence each where the time and the money went.",
  },
  "ch13-maths": {
    kind: "path",
    title: "Three numbers from one trace",
    moments: [
      { label: "mean 1.9 s, p95 10 s", tip: "Ninety at 1 second and ten at 10." },
      { label: "one call: 1.6 cents", tip: "3,214 input and 412 output tokens at example prices." },
      { label: "66 requests in flight", tip: "Little's law: 20 a second times 3.3 seconds each.", detail: "20 a second, 3.3 s each" },
    ],
    note: "Percentiles describe the slow tail, token counts times prices give the cost, and Little's law, L equals lambda times W, says how many requests your pools must hold at once.",
  },
  "ch13-wrong": {
    kind: "compare",
    title: "The usual mistakes, and the fix",
    left: { label: "the mistake", mark: "stop", lines: [{ text: "prompts in free-text logs", tip: "Unsearchable, and full of personal data." }, { text: "no prompt version", tip: "Quality moved and nobody can say why." }, { text: "the trace id lost in jobs", tip: "Async work becomes invisible." }, { text: "personal data in traces", tip: "A breach waiting in your observability vendor." }] },
    right: { label: "instead", mark: "go", lines: [{ text: "structured span fields", tip: "Searchable: every call with version v7 that failed validation." }, { text: "version on every call", tip: "Or a release id that names them all." }, { text: "one id everywhere", tip: "Request, logs, spans and jobs." }, { text: "redact before storing", tip: "Not after." }] },
    note: "Without the prompt version and one trace id, a regression cannot be pinned on a change, and every incident starts with guessing.",
  },

  // ---- Chapter 14: deployment and LLMOps ---------------------------------
  "ch14-laptop": {
    kind: "compare",
    title: "A demo and a product",
    left: { label: "the demo", lines: [{ text: "one laptop, one person", tip: "Nothing else depends on it." }, { text: "a key in a file", tip: "Committed sooner or later." }, { text: "breaks quietly", tip: "No alerts, no traces, no one notices." }] },
    right: { label: "the product", mark: "go", lines: [{ text: "thousands at once", tip: "Concurrency, rate limits and queues." }, { text: "secrets in a store", tip: "Injected at runtime, separate per environment." }, { text: "fails safely, rolls back", tip: "Fallbacks, canaries and a one-step rollback." }] },
    note: "The model is one box among many. Most of the distance from demo to product is ordinary deployment practice, applied to prompts and models as well as code.",
  },
  "ch14-containers": {
    kind: "path",
    title: "From a commit to a running service",
    moments: [
      { label: "build one image", tip: "Built once from the commit, never rebuilt per environment.", detail: "in CI" },
      { label: "same image everywhere", tip: "What passed staging is what runs in production." },
      { label: "proxy in front", tip: "TLS, routing, request limits.", detail: "TLS, no buffering" },
      { label: "gateway behind", tip: "Model keys, routing, retries and budgets in one place.", detail: "keys, limits", mark: "key" },
      { label: "health checks", tip: "So a broken instance is replaced before users notice.", mark: "go" },
    ],
    note: "Build once and run the same image in every environment. A proxy handles traffic in front, a model gateway handles keys and budgets behind.",
  },
  "ch14-pipelines": {
    kind: "path",
    title: "Every change, the same way",
    moments: [
      { label: "pull request", tip: "Reviewed, including prompt changes." },
      { label: "tests and evals", tip: "The eval subset as a gate, like unit tests.", mark: "key" },
      { label: "staging", tip: "Same image, separate keys and data.", detail: "its own keys" },
      { label: "production", tip: "Gradually, with a canary." },
      { label: "migrations as files", tip: "Versioned and applied by the pipeline, never by hand.", mark: "go" },
    ],
    note: "One pipeline for every change, with evals gating merges like tests, separate environments with separate secrets, and database changes as versioned files.",
  },
  "ch14-versioning": {
    kind: "overlap",
    title: "Behaviour changes without code",
    sets: [{ text: "prompt", tip: "Hashed into the release id." }, { text: "model", tip: "An exact version, never latest." }, { text: "index", tip: "Behind an alias, so switching back is one pointer." }],
    centre: "versioned",
    centreTip: "One release id per request names all of them.",
    note: "A prompt edit, a model update or a re-built index each change answers without a line of code changing, so each is versioned, recorded per request and able to roll back.",
  },
  "ch14-recovery": {
    kind: "tree",
    title: "When something breaks",
    root: {
      text: "an incident",
      tip: "Stop the harm first, investigate second.",
      children: [
        { text: "provider down", tip: "Fallback chain and circuit breaker.", children: [{ text: "fallback model", tip: "Through the breaker and the fallback chain." }] },
        { text: "bad release", tip: "Roll back the release id; the canary should have caught it.", chip: "go", children: [{ text: "roll back", tip: "The previous release id, one step." }] },
        { text: "data lost", tip: "Restore from a backup you have actually tested restoring.", children: [{ text: "tested restore", tip: "Only a backup you have restored before counts." }] },
        { text: "key leaked", tip: "Rotate first, then find out how.", chip: "stop", children: [{ text: "rotate now", tip: "Then audit what the key could reach." }] },
      ],
    },
    note: "Each common incident has a rehearsed answer written in a short runbook. A backup that has never been restored is a hope, not a plan.",
  },
  "ch14-build": {
    kind: "path",
    title: "The project, in the order to build it",
    moments: [
      { label: "containerise", tip: "One image for the app and one for workers." },
      { label: "CI with evals", tip: "The build fails on a broken must-pass case." },
      { label: "staging", tip: "Mirror production settings with fake data." },
      { label: "secrets store", tip: "Nothing secret in the repository or the image." },
      { label: "a flagged prompt", tip: "A new prompt behind a flag, switchable without a deploy.", detail: "10% of traffic" },
      { label: "time a rollback", tip: "If it takes more than a few minutes, simplify it.", mark: "go" },
    ],
    note: "The test ships a worse prompt to staging to see the eval gate catch it, then rolls back a flagged change in production in one action, timed.",
  },
  "ch14-maths": {
    kind: "path",
    title: "Availability, multiplied",
    moments: [
      { label: "one service: 99.9%", tip: "About 43 minutes down a month." },
      { label: "three in a row: 99.7%", tip: "About 129 minutes down a month.", mark: "stop" },
      { label: "two at 99%: 99.99%", tip: "Two independent providers at 99% each are both down 0.01 x 0.01 of the time: about 4 minutes a month.", mark: "go" },
    ],
    note: "Services a request needs multiply their uptimes, so a chain is weaker than any link. Two independent providers fail together far less often than either alone.",
  },
  "ch14-wrong": {
    kind: "compare",
    title: "The usual mistakes, and the fix",
    left: { label: "the mistake", mark: "stop", lines: [{ text: "deploying from a laptop", tip: "Unrepeatable and untested." }, { text: "a model named latest", tip: "The provider changes it under you." }, { text: "re-embedding in place", tip: "Half the index on the old model, half on the new." }, { text: "an untested backup", tip: "Not a backup until it has been restored." }] },
    right: { label: "instead", mark: "go", lines: [{ text: "one pipeline, always", tip: "Even for urgent fixes." }, { text: "pinned versions", tip: "And upgrades tested with evals." }, { text: "build alongside, switch", tip: "A new index next to the old one, then move the alias." }, { text: "restore it on purpose", tip: "On a schedule, timed." }] },
    note: "Each of these turns a routine change into an incident. The fix in every case is to make the safe path the only path.",
  },

  // ---- Chapter 15: architecture and system design -------------------------
  "ch15-model": {
    kind: "compare",
    title: "A database query and a model call",
    left: { label: "a query", lines: [{ text: "milliseconds", tip: "A typical indexed query." }, { text: "almost free", tip: "Fractions of a millicent." }, { text: "right or an error", tip: "Wrong results are bugs you can find." }] },
    right: { label: "a model call", mark: "stop", lines: [{ text: "seconds, sometimes minutes", tip: "Long outputs and reasoning take a while." }, { text: "priced per token", tip: "And long conversations cost more per message." }, { text: "can be wrong with no error", tip: "A fluent answer, status 200, false." }] },
    note: "Design around the model as around any slow, costly, rate-limited dependency you do not own: isolate it, limit it, cache it, and validate what it returns.",
  },
  "ch15-failing": {
    kind: "path",
    title: "Failing safely, layer by layer",
    moments: [
      { label: "timeout", tip: "Every call, including time to first token." },
      { label: "capped retry", tip: "At one layer only: three layers retrying twice is 27 calls." },
      { label: "circuit breaker", tip: "Stop sending traffic to a failing dependency for a while." },
      { label: "idempotency key", tip: "A retried refund replays its first result instead of paying twice.", mark: "key" },
      { label: "backpressure", tip: "Refuse or queue work beyond capacity rather than slowing everyone.", detail: "refuse early when full", mark: "go" },
    ],
    note: "Contain every failure: short timeouts, retries at one layer only, breakers for a failing dependency, idempotency so retries are safe, and refusing work early when the system is full.",
  },
  "ch15-tenants": {
    kind: "overlap",
    title: "Many customers, one system",
    sets: [{ text: "data", tip: "A tenant id on every row, enforced by row-level security." }, { text: "limits", tip: "A token bucket each: a runaway script got 69 of 1,000 requests through and its neighbour noticed nothing." }, { text: "settings", tip: "Models, prompts and regions per tenant." }],
    centre: "per tenant",
    centreTip: "So no customer can see or starve another.",
    note: "Every row carries a tenant id the database enforces, every tenant has its own rate limits and budgets, and model choice, retention and region are tenant settings.",
  },
  "ch15-consistency": {
    kind: "path",
    title: "A document changes",
    moments: [
      { label: "the source updates", tip: "One source of truth." },
      { label: "outbox row", tip: "Written in the same transaction as the change.", detail: "same transaction", mark: "key" },
      { label: "re-chunk, re-embed", tip: "The worker re-reads the source, so a late event never writes stale text." },
      { label: "evict caches", tip: "Anything derived from the old text." },
      { label: "answers use the new text", tip: "Show processing until they do.", mark: "go" },
    ],
    note: "One source of truth, and everything derived from it rebuilt by events. The outbox pattern stops the classic bug where the update commits but the message is lost.",
  },
  "ch15-provider": {
    kind: "compare",
    title: "What to own, what to rent",
    left: { label: "rent", lines: [{ text: "the model", tip: "Rented, and replaceable." }, { text: "the provider's capacity", tip: "Not yours to scale." }, { text: "their rate limits", tip: "Request increases before a launch." }] },
    right: { label: "own", mark: "go", lines: [{ text: "your data and prompts", tip: "The part that makes your product yours." }, { text: "your evals and traces", tip: "What lets you switch providers with confidence." }, { text: "a thin provider layer", tip: "complete() with adapters, so switching is configuration." }] },
    note: "A thin layer between your code and providers keeps switching possible. The valuable parts, data, prompts, evals and traces, stay in your own systems.",
  },
  "ch15-drawing": {
    kind: "path",
    title: "Four questions for every box",
    moments: [
      { label: "why does it exist?", tip: "One line, or it comes out." },
      { label: "what does it depend on?", tip: "Every arrow is a failure path." },
      { label: "how does it scale?", tip: "Stateless boxes scale by copies; stateful ones need thought." },
      { label: "what does it cost?", tip: "Per request and per month at expected volume.", mark: "go" },
    ],
    note: "If a box cannot answer all four in a line each, it probably should not be there. Complexity added for a load you do not have is accidental complexity.",
  },
  "ch15-build": {
    kind: "path",
    title: "The project, in the order to draw it",
    moments: [
      { label: "the boxes", tip: "App, workers, database, queue, gateway, provider." },
      { label: "four answers each", tip: "Why, depends on, scales, costs." },
      { label: "sync, stream, queue", tip: "Which interactions use which." },
      { label: "tenant ids", tip: "Where they are enforced." },
      { label: "failure points", tip: "What the user sees when each one fails." },
      { label: "three failures walked", tip: "Provider down, queue backed up, database slow.", mark: "go" },
    ],
    note: "The test walks the drawing through a provider outage, a burst of five hundred uploads and a tenant deleting their account, and shows what happens at each box.",
  },
  "ch15-maths": {
    kind: "path",
    title: "How busy is too busy?",
    moments: [
      { label: "50% busy: wait x1", tip: "Wait about one job's length." },
      { label: "80% busy: wait x4", tip: "The simulation measured 4.0." },
      { label: "95% busy: wait x19", tip: "The simulation measured about 21: near full, small changes swing it wildly.", mark: "stop" },
    ],
    note: "Waiting time grows like rho over one minus rho. A system that looks fine at 70% falls over at 95%, which is why headroom is not waste.",
  },
  "ch15-wrong": {
    kind: "compare",
    title: "The usual mistakes, and the fix",
    left: { label: "the mistake", mark: "stop", lines: [{ text: "long work in a request", tip: "Times out, and retries duplicate it." }, { text: "retries at every layer", tip: "Multiplies load on a struggling provider." }, { text: "retries without keys", tip: "Duplicate side effects." }, { text: "microservices first", tip: "Distributed failures before you have users." }] },
    right: { label: "instead", mark: "go", lines: [{ text: "queue it, return an id", tip: "With honest progress." }, { text: "retry at one layer", tip: "With backoff and jitter." }, { text: "idempotency keys", tip: "Recorded before the work, enforced by a primary key." }, { text: "a monolith with workers", tip: "Split later, where the load says to." }] },
    note: "One retry storm or one double charge teaches these the hard way. Each fix is cheap to design in and expensive to add later.",
  },

  // ---- Chapter 16: application layer -------------------------------------
  "ch16-product": {
    kind: "path",
    title: "One message, through every layer",
    moments: [
      { label: "sign in, limits", tip: "Who, which tenant, and what they have left." },
      { label: "cache", tip: "Exact, keyed by tenant and prompt version." },
      { label: "memory, documents", tip: "Retrieved with the user's own permissions." },
      { label: "route, call", tip: "Small model first where it is good enough." },
      { label: "check output", tip: "Schema, citations, image hosts." },
      { label: "stream, cite", tip: "Status and sources first, then words.", mark: "go" },
    ],
    note: "The person sees one box. Behind it every chapter of this guide runs, and the product's job is to make all of it feel fast, honest and simple.",
  },
  "ch16-uploads": {
    kind: "path",
    title: "An upload, handled like a dry cleaner",
    moments: [
      { label: "straight to storage", tip: "A signed upload URL, not through your API.", detail: "a signed URL" },
      { label: "validate", tip: "Type by content, size, malware scan." },
      { label: "a job id back", tip: "The same file from the same user gives the same job.", mark: "key" },
      { label: "honest progress", tip: "2 of 4 steps done, retrying embed." },
      { label: "ready", tip: "And notified, not polled forever.", mark: "go" },
    ],
    note: "Large files never pass through the API. The work is queued and retryable, and the person always sees what is happening and what they can do meanwhile.",
  },
  "ch16-auth": {
    kind: "overlap",
    title: "Every request knows three things",
    sets: [{ text: "who", tip: "From a proven auth provider." }, { text: "tenant", tip: "Carried on every query and enforced in the database." }, { text: "usage left", tip: "Checked before the model is called, by cost rather than message count." }],
    centre: "checked first",
    centreTip: "Before any token is spent.",
    note: "A proven sign-in provider, permissions the database enforces, and usage limits checked before any model is called, with the remaining usage shown in the product.",
  },
  "ch16-sources": {
    kind: "compare",
    title: "Two answers to the same question",
    left: { label: "a guess", mark: "stop", lines: [{ text: "confident, no sources", tip: "Nothing to check." }, { text: "invents what is missing", tip: "Fills gaps with plausible text." }, { text: "cannot be checked", tip: "Trust has nothing to rest on." }] },
    right: { label: "an honest answer", mark: "go", lines: [{ text: "citations you can open", tip: "Links to the page and passage." }, { text: "says I don't know", tip: "When retrieval comes back empty." }, { text: "shows what it is doing", tip: "Searching, reading, writing: within a second, as Nielsen's limits ask." }] },
    note: "People trust answers they can check, and they catch the errors you missed. When retrieval finds nothing, saying so is the feature.",
  },
  "ch16-person": {
    kind: "tree",
    title: "Before the AI acts",
    root: {
      text: "a proposed action",
      tip: "Shown exactly before anything happens.",
      children: [
        { text: "a draft will do", tip: "Let the person send it; drafts are safest.", chip: "go", children: [{ text: "they send it", tip: "Drafts keep the person in control." }] },
        { text: "it must act", tip: "Show the exact action and wait for approval.", children: [{ text: "show the exact call", tip: "Approve, edit or refuse." }] },
        { text: "it cannot help", tip: "Say so, and offer a person.", children: [{ text: "hand to a human", tip: "With the conversation, so they need not ask again." }] },
      ],
    },
    note: "Prefer drafts the person sends themselves. When the AI must act, show exactly what will happen, allow edit and undo, and record who approved what.",
  },
  "ch16-feedback": {
    kind: "path",
    title: "From thumbs down to fixed",
    moments: [
      { label: "thumbs down", tip: "A pointer to a trace, not a statistic.", detail: "with a reason" },
      { label: "open the trace", tip: "The trace id travels with the vote." },
      { label: "find the pattern", tip: "One failure or a class of them?" },
      { label: "a golden case", tip: "Added to the eval set.", mark: "key" },
      { label: "fixed and kept fixed", tip: "The case runs on every change from now on.", mark: "go" },
    ],
    note: "Feedback stored with the trace id leads straight to the cause. Turned into an eval case, a reported problem stays fixed through every later change.",
  },
  "ch16-build": {
    kind: "path",
    title: "Project 3, layer by layer",
    moments: [
      { label: "auth, tenants", tip: "Row-level security from the start." },
      { label: "uploads, ingestion", tip: "Jobs that resume where they failed." },
      { label: "streaming chat", tip: "Typed events, cancelled when the user leaves." },
      { label: "memory, agent", tip: "Chapters 6 and 7." },
      { label: "routing, guardrails", tip: "Chapters 8 and 9." },
      { label: "traced, evaluated", tip: "Chapters 12 and 13.", mark: "go" },
    ],
    note: "Every earlier chapter becomes one layer of one product. The test follows a new user from sign-up to feedback and traces every step.",
  },
  "ch16-maths": {
    kind: "compare",
    title: "What people feel, and what the server does",
    left: { label: "first words", mark: "go", lines: [{ text: "0.22 s before the model", tip: "Auth, cache, retrieval." }, { text: "0.64 s to the first token", tip: "Prefill and queueing." }, { text: "0.86 s, felt", tip: "Under Nielsen's one-second limit." }] },
    right: { label: "whole answer", lines: [{ text: "plus 2.34 s of writing", tip: "Decode time, read while it streams." }, { text: "3.2 s in total", tip: "Over the limit if shown all at once." }, { text: "unchanged by streaming", tip: "Streaming changes what people feel, not what the server does." }] },
    note: "Streaming cuts what people feel by nearly three quarters without changing the total. Usage limits follow from cost per message and the budget per plan.",
  },
  "ch16-wrong": {
    kind: "compare",
    title: "The usual mistakes, and the fix",
    left: { label: "the mistake", mark: "stop", lines: [{ text: "no streaming", tip: "Three seconds of nothing feels broken." }, { text: "uploads through the API", tip: "Ties up servers and times out." }, { text: "permissions in the UI only", tip: "Anyone can call the API directly." }, { text: "feedback nobody reads", tip: "Votes without a reading list change nothing." }] },
    right: { label: "instead", mark: "go", lines: [{ text: "stream typed events", tip: "Status, sources, tokens, done." }, { text: "straight to storage", tip: "Then a job." }, { text: "enforced in the database", tip: "Row-level security." }, { text: "every report an eval case", tip: "So it stays fixed." }] },
    note: "Each of these is visible to every user, and each fix is ordinary product engineering rather than a better model.",
  },

  // ---- Chapter 17: governance, privacy and compliance --------------------
  "ch17-why": {
    kind: "compare",
    title: "A policy and the code that keeps it",
    left: { label: "the policy says", lines: [{ text: "collect only what you need", tip: "A policy line." }, { text: "delete on request", tip: "A promise in the privacy notice." }, { text: "explain what happened", tip: "A legal duty in many places." }] },
    right: { label: "the system does", mark: "go", lines: [{ text: "redaction before prompts", tip: "The code that keeps the first line." }, { text: "a deletion job across stores", tip: "The code that keeps the second: one transaction and a receipt." }, { text: "traces and versions", tip: "The record that lets you keep the third." }] },
    note: "Policies say what must happen to data and decisions; only the system makes it happen. Built in early, answering a security questionnaire is describing what you built.",
  },
  "ch17-consent": {
    kind: "path",
    title: "From purpose to provider",
    moments: [
      { label: "one purpose", tip: "Named in every use of the data." },
      { label: "minimum fields", tip: "Only what this purpose needs.", mark: "key" },
      { label: "consent recorded", tip: "No record means no, which excluded two of three users from a training export.", detail: "wording and version" },
      { label: "provider settings", tip: "Retention, training use and region, matching what you promised.", detail: "retention, training", mark: "go" },
    ],
    note: "Use data only for the purpose people agreed to, send the least of it anywhere, record consent for anything beyond the obvious, and choose provider settings that match your promises.",
  },
  "ch17-retention": {
    kind: "path",
    title: "Forget this, for real",
    moments: [
      { label: "the rows", tip: "The obvious part." },
      { label: "their vectors", tip: "Embeddings of the deleted text." },
      { label: "memories, summaries", tip: "Including summaries built from deleted memories.", detail: "rebuilt without it" },
      { label: "caches, traces", tip: "Answers and prompts that quote the data." },
      { label: "after any restore", tip: "Replay deletions before a restored backup serves anyone.", detail: "reapplied", mark: "key" },
      { label: "recorded, not kept", tip: "A receipt that it happened, not what was deleted.", mark: "go" },
    ],
    note: "A deletion walks the data inventory store by store. Backups cannot be edited, so deletions are recorded and reapplied after any restore.",
  },
  "ch17-residency": {
    kind: "compare",
    title: "Where data lives, who may look",
    left: { label: "where", lines: [{ text: "regions chosen on purpose", tip: "Recorded in the data map." }, { text: "providers' regions known", tip: "Where the model provider processes and stores requests." }, { text: "per-tenant region setting", tip: "For customers whose data must stay in a country." }] },
    right: { label: "who", mark: "go", lines: [{ text: "staff with least access", tip: "No routine access to user content." }, { text: "audited tools only", tip: "Support tools that log what they show." }, { text: "every look logged", tip: "Who looked at what, and why." }] },
    note: "Some customers need data to stay in India or the EU. That is only possible if every store, provider and tracing tool has a known region.",
  },
  "ch17-rules": {
    kind: "overlap",
    title: "Two laws, one core",
    sets: [{ text: "GDPR", tip: "EU, since 2018: lawful basis, minimisation, rights of access, correction and erasure." }, { text: "DPDP Act", tip: "India: the Rules, notified in November 2025, phase in through May 2027." }],
    centre: "the same core",
    centreTip: "Lawful use, transparency, rights, security, accountability.",
    note: "Both expect a lawful reason, transparency, rights to access, correct and erase, security and accountability. Build for that core and most of each law is covered; check the specifics with someone qualified.",
  },
  "ch17-fairness": {
    kind: "path",
    title: "Fair enough to ship?",
    moments: [
      { label: "outcomes by group", tip: "Selection rates and error rates, both." },
      { label: "a gap measured", tip: "Parity passed at 0.96 in the chapter's audit while qualified people in one group were missed 29 points more often.", mark: "key" },
      { label: "explain or fix", tip: "A gap may have a reason; find it before shipping." },
      { label: "a person decides", tip: "For decisions about people.", mark: "go" },
      { label: "a feature card", tip: "What it is for, how it was tested, its known limits." },
    ],
    note: "Measure outcomes across groups instead of assuming fairness, keep people in charge of decisions that matter, and document every AI feature in a short card.",
  },
  "ch17-build": {
    kind: "path",
    title: "The privacy note, in the order to build it",
    moments: [
      { label: "data inventory", tip: "Every store that holds personal data." },
      { label: "lineage", tip: "What each derived item was built from." },
      { label: "redaction", tip: "Before prompts, memories and traces." },
      { label: "a deletion job", tip: "Across every store, tested end to end.", mark: "key" },
      { label: "retention cleanup", tip: "A rule per store, enforced by a job." },
      { label: "one honest page", tip: "What you collect, why, for how long, and how to remove it.", mark: "go" },
    ],
    note: "The final step is a one-page note in plain language. If it cannot be written honestly, change the system until it can.",
  },
  "ch17-maths": {
    kind: "compare",
    title: "Measuring a gap",
    left: { label: "group a", lines: [{ text: "30% advanced", tip: "Group a's selection rate." }] },
    right: { label: "group b", mark: "stop", lines: [{ text: "18% advanced", tip: "Group b's selection rate." }, { text: "ratio 0.6, below 0.8", tip: "Flagged for review. A ratio above 0.8 is not proof of fairness either: compare true-positive rates." }] },
    note: "The difference is 12 points and the ratio 0.6, below the common 0.8 rule of thumb for review. Neither proves unfairness alone, but a measured gap can be explained or fixed.",
  },
  "ch17-wrong": {
    kind: "compare",
    title: "The usual mistakes, and the fix",
    left: { label: "the mistake", mark: "stop", lines: [{ text: "governance as paperwork", tip: "Policies nobody's code enforces." }, { text: "forgetting derived data", tip: "Embeddings and summaries outlive the row." }, { text: "fake deletion", tip: "A flag that hides a row is not erasure." }, { text: "unmeasured fairness", tip: "Or measured with one number that can hide the gap." }] },
    right: { label: "instead", mark: "go", lines: [{ text: "enforced in code", tip: "Purpose checks, redaction, deletion jobs." }, { text: "lineage for every copy", tip: "So erasure can find them all." }, { text: "deletion across stores", tip: "In one transaction, with a receipt." }, { text: "outcomes by group", tip: "Selection and error rates." }] },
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
      tip: "Fluent, confident and false: the model predicts likely text, not true text.",
      children: [
        { text: "never learned it", tip: "Rare facts, your internal names and precise numbers saw little or no training data.", children: [{ text: "give it the facts", tip: "Put them in the prompt; chapter 5 builds this." }] },
        { text: "after its cutoff", tip: "It also does not reliably know where its knowledge ends.", children: [{ text: "retrieve live data", tip: "A tool or a search for anything that changes." }] },
        { text: "sounds sure anyway", chip: "stop", tip: "The training loss rewards plausible text; nothing in pretraining rewards saying I don't know.", children: [{ text: "check, cite", tip: "Ask for a citation per claim and check each one in code." }] },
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
      tip: "Start from which cost dominates: memory, idle hardware, repeated work or decoded tokens.",
      children: [
        { text: "model too big", tip: "Fewer bytes to hold and to read per token. Measure quality on your task.", children: [{ text: "quantize it", tip: "8 bits is nearly free; 4 bits needs groups and a quality check." }] },
        { text: "many requests", chip: "go", tip: "Weights are read once per step for the whole batch: 64 users cost about what one does.", children: [{ text: "batch them", tip: "Total throughput grows almost in step with batch size until compute takes over." }] },
        { text: "same prefix", tip: "Keep the KV cache for a shared system prompt and skip its prefill next time.", children: [{ text: "cache the prefix", tip: "Stable parts first, so the provider can reuse them." }] },
        { text: "long answers", tip: "Or speculative decoding: a draft model guesses, the big one checks several tokens per pass.", children: [{ text: "shorter output", tip: "Every output token is a full pass through the model." }] },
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
      tip: "Name its job before writing the prompt.",
      children: [
        { text: "classify", tip: "Checkable exactly against a labelled set; log-probabilities show how sure it was.", children: [{ text: "one label out", tip: "Check against a labelled set; use log-probabilities for confidence." }] },
        { text: "extract", tip: "Use structured outputs and validate; never let it invent a missing field.", children: [{ text: "JSON out", tip: "Schema-constrained, then validated in code." }] },
        { text: "transform", tip: "Summarise, translate, rewrite: check that meaning survived, not just the format.", children: [{ text: "rewritten text", tip: "Check the meaning survived." }] },
        { text: "generate", tip: "No single right answer, so test against written criteria, often with a second model as judge.", children: [{ text: "new writing", tip: "Judge against written criteria." }] },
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
      tip: "Written the way users ask, with the chunk that answers it.",
      children: [
        { text: "right chunk in top k?", chip: "go", tip: "Recall at 3 shows the right chunk was found; recall at 1 shows it was ranked first.", children: [{ text: "recall at k", tip: "Did the right chunk make the top k?" }] },
        { text: "how high?", tip: "MRR averages 1 over the first right position: ranks 1, 3 and a miss give 0.44.", children: [{ text: "rank of first hit", tip: "MRR averages one over that rank." }] },
        { text: "answer used it?", tip: "Is every claim supported by a cited passage? Chapter 12 automates it.", children: [{ text: "faithfulness", tip: "Every claim supported by a cited passage." }] },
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
      { label: "call 1: I am Asha", tip: "The API keeps nothing after it replies." },
      { label: "call 2: who am I?", tip: "A new call with no history: the model has never heard of Asha." },
      { label: "it does not know", tip: "Not a bug in the model. Nothing told it.", mark: "stop" },
      { label: "resend both turns", tip: "This is what every chat does: your code sends the whole conversation again." },
      { label: "now it knows", tip: "And every later turn costs more: 100 turns resent in full is over four times the cost of summarising.", mark: "go" },
    ],
    note: "A model keeps nothing between calls. Anything that feels like memory is your code saving the right things and sending them back in.",
  },
  "ch6-retrieval": {
    kind: "compare",
    title: "Memory and retrieval",
    left: { label: "retrieval", lines: [{ text: "about the world", tip: "Policies, documents, data: chapter 5." }, { text: "the same for everyone", tip: "Filtered by permission, but one index serves all users." }, { text: "written by ingestion", tip: "A pipeline you control and review." }] },
    right: { label: "memory", mark: "go", lines: [{ text: "about this user", tip: "Preferences, facts, what happened between you." }, { text: "never shared", tip: "Isolated by user id, enforced by row-level security." }, { text: "written by the conversation", tip: "Every write is a model's guess, and users can try to plant things in it." }] },
    note: "Both store text and search it, but retrieval answers what is true, while memory answers what do I know about you.",
  },
  "ch6-kinds": {
    kind: "tree",
    title: "Which kind of memory is it?",
    root: {
      text: "something to keep",
      tip: "Most turns produce nothing worth keeping.",
      children: [
        { text: "it happened", tip: "Episodic: many, found by search, and they should fade with age.", children: [{ text: "episodic", tip: "Events: many, searched, fading with age." }] },
        { text: "a fact about them", tip: "Semantic: few, kept until replaced. Decaying these is how vegetarian gets forgotten.", children: [{ text: "semantic", tip: "Facts: few, kept until replaced." }] },
        { text: "how they like it", tip: "Procedural: a handful of lines, sent with every prompt.", chip: "go", children: [{ text: "procedural", tip: "Preferences: a few lines in every prompt." }] },
      ],
    },
    note: "Episodes are many and searched; facts are few and kept current; preferences are short and go in every prompt, near the instructions.",
  },
  "ch6-prompt": {
    kind: "path",
    title: "Packing the prompt",
    moments: [
      { label: "preferences", tip: "Always, near the system instructions.", detail: "always", mark: "key" },
      { label: "relevant facts", tip: "Facts that touch this question, kept at full weight until superseded." },
      { label: "a few episodes", tip: "Scored by recency, importance and relevance, as in the Generative Agents paper." },
      { label: "recent turns", tip: "In full; older turns folded into a running summary.", detail: "older ones summarised" },
      { label: "the new question", tip: "And the user's newest words beat anything remembered.", mark: "go" },
    ],
    note: "The prompt has a budget. Preferences always go in, facts and episodes only when they help, and the user's newest words outrank anything remembered.",
  },
  "ch6-private": {
    kind: "path",
    title: "A memory, kept safely",
    moments: [
      { label: "screened", tip: "Hypotheticals, other people, secrets and rambles dropped before storing: two of seven survived in the example.", detail: "no secrets stored", mark: "key" },
      { label: "stored with a user id", tip: "Every read and write takes it; there is no other way in." },
      { label: "enforced in the database", tip: "Row-level security, so a forgotten filter returns nothing." },
      { label: "visible to the user", tip: "A what-I-remember page with edit and delete." },
      { label: "deleted for real", tip: "The row, its embedding, and any summary built from it.", mark: "go" },
    ],
    note: "One user's memories never reach another, people can see and correct what is kept, and forgetting removes the row, its embedding and any summary built from it.",
  },
  "ch6-tools": {
    kind: "compare",
    title: "Build it, or use a library",
    left: { label: "your own tables", mark: "go", lines: [{ text: "Postgres with pgvector", tip: "Memories, embeddings and permissions in one place, with transactions." }, { text: "row-level security", tip: "Isolation the database enforces, not your code." }, { text: "you understand it", tip: "Easier to move to a library later than off one." }] },
    right: { label: "a memory library", lines: [{ text: "extraction built in", tip: "Mem0, Zep and Letta package extraction and consolidation." }, { text: "faster to start", tip: "Still test it against your own failure cases." }, { text: "the rules still yours", tip: "What to keep, how to isolate it, how to delete it." }] },
    note: "Start with your own tables: you learn the problem, and moving to a library later is easier than moving off one.",
  },
  "ch6-build": {
    kind: "path",
    title: "The assistant, in the order to build it",
    moments: [
      { label: "sessions", tip: "Recent turns in full, older ones summarised past a token threshold." },
      { label: "extraction", tip: "At most three memories a session, screened in code." },
      { label: "a memories table", tip: "User, kind, subject, fact, importance, last used, superseded." },
      { label: "fetch before answering", tip: "Preferences always, facts until replaced, episodes by score." },
      { label: "conflicts resolved", tip: "A new fact on the same subject supersedes the old one." },
      { label: "a what-I-remember page", tip: "Edit and delete, where delete rebuilds any summary that used it.", mark: "go" },
    ],
    note: "The test closes the app, opens a new session and checks the assistant uses what it learned, then signs in as someone else and checks it does not.",
  },
  "ch6-maths": {
    kind: "compare",
    title: "Why memories need a source",
    left: { label: "one fact at 90%", lines: [{ text: "usually right", tip: "An extractor right 90% of the time on one fact." }] },
    right: { label: "five facts at 90%", mark: "stop", lines: [{ text: "all right only 59%", tip: "0.9 to the power 5: the chance all five facts in a profile are right." }, { text: "two in five profiles wrong", tip: "Hence a source and a confidence on every memory, and easy correction." }] },
    note: "0.9 to the power of 5 is about 0.59. Extracted memories are guesses, so each keeps a confidence and a source, and a user's plain statement outranks an inference.",
  },
  "ch6-wrong": {
    kind: "compare",
    title: "The usual mistakes, and the fix",
    left: { label: "the mistake", mark: "stop", lines: [{ text: "remembering everything", tip: "Trivia buries the facts that matter." }, { text: "a filter in code only", tip: "One forgotten where clause leaks another user's memories." }, { text: "never forgetting", tip: "Old facts that contradict new ones confuse the model." }, { text: "fake deletion", tip: "A leftover embedding or summary is still a copy." }] },
    right: { label: "instead", mark: "go", lines: [{ text: "extract little", tip: "Most turns should produce no memory at all." }, { text: "enforce in the database", tip: "Row-level security on the memories table." }, { text: "newer facts win", tip: "Mark the old one superseded and keep the history." }, { text: "delete every copy", tip: "Track which summaries each memory fed, and rebuild them." }] },
    note: "A memory store full of trivia buries what matters, and a memory that crosses users or survives deletion is a privacy failure.",
  },
};
