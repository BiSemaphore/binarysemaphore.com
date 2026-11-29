/**
 * The AI engineering stack: our 12-week study track, as data for the single
 * interactive page at /ai-stack. Condensed from the public notes in
 * github.com/shahid-io/copper-lantern (INDEX, MATHS and README); the full
 * notes stay there and the page links to them.
 *
 * Configuration rather than content: it changes when the track changes, not
 * from the admin, which is why it lives in git next to the site copy.
 */

export type LayerId = "foundations" | "model" | "intelligence" | "agents" | "application" | "engineering";

export type Layer = { id: LayerId; name: string; line: string };

export type Chapter = {
  n: number;
  book: 1 | 2 | 3;
  title: string;
  layer: LayerId;
  weeks: number[];
  hours: number;
  depth: string;
  what: string;
  why: string;
  inside: string[];
  build: string;
  maths: number[];
};

export type Week = { n: number; focus: string; chapters: number[]; deliverable?: string };

export const aiStack = {
  repo: "https://github.com/shahid-io/copper-lantern",
  copy: {
    label: "a study track",
    statement: "the AI engineering stack,",
    aside: "in twelve weeks.",
    lead: "AI engineering is not calling a model API. It is designing, building, deploying, securing, evaluating and maintaining software that has a model inside it. This is the track we are working through, laid out so you can follow it too.",
    goal: "By the end: design and build an AI application on your own, explain its architecture, wire in models and data, add agents, measure its quality, secure it and put it in production.",
    stackLabel: "the stack",
    stackTitle: ["five layers,", "and the engineering around them."],
    stackHint: "Pick a layer to see the chapters that build it.",
    stackAll: "all layers",
    weeksLabel: "the plan",
    weeksTitle: ["twelve weeks,", "one at a time."],
    weeksHint: "Pick a week, or use the arrow keys.",
    chaptersLabel: "the chapters",
    chaptersTitle: ["seventeen chapters,", "in three books."],
    progressLabel: "your progress",
    progressNote: "Saved in this browser only.",
    projectsLabel: "the projects",
    projectsTitle: ["three projects,", "one codebase that grows."],
    dayLabel: "a day",
    dayTitle: ["three hours forty-five,", "mostly coding."],
    askLabel: "ask of every technology",
    askTitle: ["eight questions,", "every time."],
    askNext: "draw the next card",
    avoidLabel: "avoid at first",
    avoidTitle: ["six traps,", "struck out early."],
    edge: "Do not drop backend strengths to become an AI engineer; combine them. Node.js, TypeScript, SQL, Postgres, Redis, APIs and system design are the foundation. Python, models, retrieval, agents and production engineering go on top.",
    repoCta: "read the full notes on GitHub",
    inside: "inside",
    build: "build",
    maths: "maths",
    week: "week",
    hours: "h",
    done: "done",
    deliverable: "deliverable",
    reset: "clear progress",
  },
  layers: [
    { id: "application", name: "Application layer", line: "UI, APIs, streaming, workflows, human in the loop" },
    { id: "agents", name: "Agents and tools", line: "planning, tool calling, orchestration" },
    { id: "intelligence", name: "Intelligence and knowledge", line: "prompting, retrieval, memory, fine-tuning" },
    { id: "model", name: "Model infrastructure", line: "foundation models, compute, inference" },
    { id: "foundations", name: "Foundations", line: "Python, data and the maths underneath" },
    { id: "engineering", name: "Engineering around it", line: "guardrails, routing, caching, evals, observability, deployment" },
  ] satisfies Layer[],
  books: [
    { n: 1, title: "Foundation and retrieval", month: "month 1", deliverable: "a document knowledge assistant with citations" },
    { n: 2, title: "Advanced AI applications", month: "month 2", deliverable: "a tool-using agent with memory, retrieval and human approval" },
    { n: 3, title: "Production AI engineering", month: "month 3", deliverable: "a deployed AI product with monitoring, evals and security" },
  ],
  chapters: [
    {
      n: 1, book: 1, title: "Python and ML fundamentals", layer: "foundations", weeks: [1], hours: 8, depth: "strong",
      what: "The language of the AI ecosystem and the maths behind models.",
      why: "Almost every AI library, example and model tool is Python first, and the basic maths makes every later chapter easier.",
      inside: ["async, type hints, Pydantic, virtual environments", "NumPy, Pandas, Jupyter", "supervised and unsupervised learning, neural networks"],
      build: "A small Pandas and scikit-learn classifier in a notebook.",
      maths: [1],
    },
    {
      n: 2, book: 1, title: "Foundation models", layer: "model", weeks: [1], hours: 8, depth: "strong",
      what: "What a language model is and how it produces text.",
      why: "You can explain why models hallucinate and why context windows matter, and choose a model as an engineering decision.",
      inside: ["transformers, attention, next-token prediction", "tokens, tokenization, embeddings", "base vs instruct, reasoning and multimodal models", "open-weight vs proprietary, and their limits"],
      build: "The same small app on three providers; compare quality, latency, tokens, price and structured output.",
      maths: [3, 5, 12],
    },
    {
      n: 3, book: 1, title: "Compute and inference", layer: "model", weeks: [1], hours: 4, depth: "fundamentals",
      what: "The hardware and the process that run a model.",
      why: "Compute decides the cost, speed and scale of every AI feature. You need to reason about it, not program GPUs.",
      inside: ["CPU vs GPU vs TPU, VRAM vs RAM", "prefill vs decode, tokens per second, time to first token", "batching, quantization, KV cache", "serving and distributed inference"],
      build: "Run a small model with Ollama; compare quantized versions on latency and memory.",
      maths: [12],
    },
    {
      n: 4, book: 1, title: "Prompt engineering and LLM APIs", layer: "intelligence", weeks: [2], hours: 20, depth: "strong",
      what: "Controlling a model through instructions, context, examples and output schemas.",
      why: "Turns sometimes-good answers into reliable, machine-readable output a backend can trust.",
      inside: ["system, developer and user prompts", "few-shot, chain-of-thought, chaining", "templates, versioning, evaluation", "structured outputs and function calling"],
      build: "A support assistant that classifies a question, extracts details and returns validated JSON.",
      maths: [6],
    },
    {
      n: 5, book: 1, title: "Data engineering and retrieval", layer: "intelligence", weeks: [3, 4], hours: 40, depth: "very strong",
      what: "Connecting a model to private, live knowledge it was never trained on.",
      why: "The heart of most real AI products, and the place where SQL and Postgres skills pay off most.",
      inside: ["parsing, cleaning, chunking, metadata", "embeddings and similarity measures", "vector, keyword and hybrid search, reranking", "permission-aware retrieval and tenant isolation"],
      build: "Project 1: upload documents, chunk, embed into pgvector, answer with citations and per-document permissions.",
      maths: [2, 3, 4],
    },
    {
      n: 6, book: 2, title: "Memory", layer: "intelligence", weeks: [5], hours: 20, depth: "strong",
      what: "Keeping what matters about a user and a conversation across sessions.",
      why: "Makes an assistant feel continuous, and draws the line between memory (about the user) and retrieval (about the world).",
      inside: ["short-term, long-term and working memory", "extraction, consolidation, expiry, deletion", "session state and persistence", "isolation between users, privacy and consent"],
      build: "An assistant that remembers preferences, projects and decisions after you close and reopen it.",
      maths: [5],
    },
    {
      n: 7, book: 2, title: "Agents and tools", layer: "agents", weeks: [6], hours: 20, depth: "very strong",
      what: "Systems that plan, call tools, observe the result and loop until the goal is done.",
      why: "Moves AI from writing text to doing work against APIs, databases, browsers and code.",
      inside: ["planning, decomposition, termination", "tool schemas, selection, errors, permissions", "ReAct, plan-and-execute, supervisors", "graphs, checkpoints, retries, MCP"],
      build: "Project 2: a research agent that searches, reads, cites and asks before any external action.",
      maths: [5],
    },
    {
      n: 8, book: 2, title: "Guardrails and AI security", layer: "engineering", weeks: [7], hours: 8, depth: "strong",
      what: "Protecting an AI app from hostile input, leaks, unsafe output and runaway agents.",
      why: "The model cannot protect itself. This is what makes an AI feature safe to ship.",
      inside: ["direct and indirect prompt injection", "output validation, PII redaction, moderation", "least privilege and sandboxing for agents", "data poisoning and tenant isolation"],
      build: "Attack your own retrieval app (cross-user leaks, injected documents, key exposure) and add a check for each.",
      maths: [9],
    },
    {
      n: 9, book: 2, title: "Model routing and caching", layer: "engineering", weeks: [7], hours: 6, depth: "working knowledge",
      what: "Sending each request to the right model, and not paying twice for the same answer.",
      why: "Cuts cost and latency sharply, using the Redis and performance skills a backend engineer already has.",
      inside: ["rule, complexity and semantic routing", "fallback, cascading and failover", "exact, semantic and prompt caches", "streaming, batching, backoff"],
      build: "A router (easy to a small model, hard to a strong one, failure to a fallback) with Redis caching; measure the savings.",
      maths: [6, 10],
    },
    {
      n: 10, book: 2, title: "Multimodal AI", layer: "application", weeks: [7], hours: 6, depth: "working knowledge",
      what: "Apps that read and produce images, audio and video, not only text.",
      why: "Many real products start from a photo, a scan, a call or a video.",
      inside: ["vision language models, OCR", "speech to text, text to speech, voice agents", "video understanding", "multimodal embeddings and retrieval"],
      build: "Upload an image and ask questions about it; then add audio transcription and a summary.",
      maths: [2],
    },
    {
      n: 11, book: 2, title: "Fine-tuning and model adaptation", layer: "intelligence", weeks: [8], hours: 20, depth: "fundamentals and one exercise",
      what: "Changing a model's weights to fit a task, a format or a domain.",
      why: "You learn when prompting and retrieval are not enough, and when fine-tuning is the wrong tool.",
      inside: ["supervised fine-tuning, dataset preparation", "loss, overfitting, forgetting", "LoRA, QLoRA, adapters", "preference tuning, distillation"],
      build: "LoRA-tune a small open model to follow one strict output format.",
      maths: [7, 8, 11],
    },
    {
      n: 12, book: 3, title: "Evals and testing", layer: "engineering", weeks: [9], hours: 20, depth: "strong",
      what: "Measuring quality when the same input can give different outputs.",
      why: "The most overlooked skill: change a prompt, a model or the code, and prove nothing got worse.",
      inside: ["golden datasets and evaluation pipelines", "faithfulness and citation accuracy for retrieval", "task completion and tool choice for agents", "injection and leakage tests"],
      build: "A hundred questions with expected answers for your retrieval app, rerun after every change.",
      maths: [9, 11],
    },
    {
      n: 13, book: 3, title: "Observability and tracing", layer: "engineering", weeks: [10], hours: 20, depth: "strong",
      what: "Seeing inside an AI request in production: prompts, retrieval, model calls, tools, cost.",
      why: "Ordinary monitoring cannot tell you why an answer was wrong or expensive. This can.",
      inside: ["structured logs per model, tool and prompt version", "traces and spans across the pipeline", "latency, time to first token, cost per request", "alerts, budgets, incidents"],
      build: "Trace one full request end to end and find where the time and the money go.",
      maths: [10],
    },
    {
      n: 14, book: 3, title: "Deployment and LLMOps", layer: "engineering", weeks: [11], hours: 12, depth: "strong",
      what: "Taking an AI app from a laptop to thousands of users, and keeping it running.",
      why: "A demo is not a product. This is how the work becomes something people use.",
      inside: ["containers, proxies, gateways", "cloud, GPUs, serverless, Kubernetes basics", "CI/CD, environments, secrets", "versioning, canary releases, recovery"],
      build: "Containerize Project 3, deploy it, and ship it through a CI/CD pipeline.",
      maths: [12],
    },
    {
      n: 15, book: 3, title: "AI architecture and system design", layer: "engineering", weeks: [11], hours: 8, depth: "very strong",
      what: "Designing AI systems that scale, recover from failure and stay affordable.",
      why: "Where backend experience becomes the edge: draw the system and defend every box.",
      inside: ["monoliths, services, events and queues", "scaling, circuit breakers, idempotency, backpressure", "multi-tenancy and consistency", "provider abstraction, capacity and cost"],
      build: "Draw the architecture of Project 3 with one line on why each component is there.",
      maths: [10],
    },
    {
      n: 16, book: 3, title: "Application layer", layer: "application", weeks: [12], hours: 16, depth: "very strong",
      what: "The product people actually touch, tying every layer together.",
      why: "AI engineering is still software engineering; the frontend, backend and database carry the whole stack.",
      inside: ["chat UI, streaming, uploads, approval screens", "auth, multi-tenancy, background jobs", "Postgres, pgvector, Redis, agent state", "human in the loop, usage limits, feedback"],
      build: "Project 3: the full product with auth, upload, retrieval, agents, streaming chat, routing, guardrails, evals and tracing.",
      maths: [],
    },
    {
      n: 17, book: 3, title: "Governance, privacy and compliance", layer: "engineering", weeks: [12], hours: 4, depth: "awareness",
      what: "Making AI systems responsible, transparent and lawful.",
      why: "Larger clients ask about this first; designing for it from day one beats retrofitting.",
      inside: ["bias, fairness, human oversight", "consent, retention, deletion, residency", "GDPR and India's DPDP Act", "audit trails, documentation, data lineage"],
      build: "A one-page data and privacy note for Project 3: what is stored, for how long, and who can see it.",
      maths: [],
    },
  ] satisfies Chapter[],
  weeks: [
    { n: 1, focus: "Python and ML basics, foundation models, compute and inference", chapters: [1, 2, 3] },
    { n: 2, focus: "Prompt engineering, model APIs, structured outputs, function calling", chapters: [4] },
    { n: 3, focus: "Embeddings, vector databases, chunking, retrieval", chapters: [5] },
    { n: 4, focus: "The full retrieval pipeline, hybrid search, reranking, permissions", chapters: [5], deliverable: "Project 1, a document knowledge assistant with citations" },
    { n: 5, focus: "Memory, sessions, user state", chapters: [6] },
    { n: 6, focus: "Agents, tool calling, orchestration graphs, MCP", chapters: [7] },
    { n: 7, focus: "Guardrails and security, routing and caching, multimodal", chapters: [8, 9, 10] },
    { n: 8, focus: "Fine-tuning fundamentals, LoRA, evaluating a tuned model", chapters: [11], deliverable: "Project 2, a tool-using agent with memory, retrieval and human approval" },
    { n: 9, focus: "Evals for retrieval, agents and regressions", chapters: [12] },
    { n: 10, focus: "Observability, tracing, latency and cost", chapters: [13] },
    { n: 11, focus: "Containers, cloud, CI/CD, architecture and system design", chapters: [14, 15] },
    { n: 12, focus: "The final application, governance and privacy, documentation", chapters: [16, 17], deliverable: "Project 3, a deployed AI product with monitoring, evals and security" },
  ] satisfies Week[],
  maths: [
    "Notation, functions, exponentials and logs",
    "Vectors, norms, dot product, similarity",
    "Matrices and linear layers",
    "Retrieval maths: TF-IDF, BM25, ranking metrics",
    "Probability foundations",
    "Softmax and sampling",
    "Calculus: derivatives, chain rule, gradients",
    "Optimization, loss and low-rank matrices",
    "Statistics for evals",
    "Production numbers: percentiles, throughput, cost",
    "Information theory: entropy, cross-entropy, perplexity",
    "Transformer maths, end to end",
  ],
  projects: [
    { n: 1, name: "Knowledge assistant", month: "month 1", what: "Upload documents, parse, chunk, embed into pgvector, answer with citations and per-document permissions." },
    { n: 2, name: "Research and workflow agent", month: "month 2", what: "Project 1 plus an orchestration graph, tools, web search, MCP, memory and human approval." },
    { n: 3, name: "Production AI product", month: "month 3", what: "Project 2 plus a web front end, an API, Redis, routing, guardrails, evals, tracing, containers and CI/CD." },
  ],
  day: [
    { what: "Learn concepts", minutes: 60 },
    { what: "Code and experiment", minutes: 90 },
    { what: "Maths, by hand first, then in NumPy", minutes: 45 },
    { what: "Notes and revision", minutes: 20 },
    { what: "Architecture review and debugging", minutes: 10 },
  ],
  questions: [
    "What problem does it solve?",
    "Why does this component exist?",
    "What happens inside it?",
    "What are the alternatives?",
    "Where are its limits?",
    "How does it talk to the other components?",
    "How would I run it in production?",
    "How would I test, monitor, secure and optimize it?",
  ],
  avoid: [
    "Training a language model from scratch",
    "Weeks of GPU programming",
    "Multi-agent systems before a single agent works",
    "Five orchestration frameworks at once",
    "Fine-tuning before prompting and retrieval",
    "Complex Kubernetes before a simple deploy",
  ],
};

export const totalHours = aiStack.chapters.reduce((sum, c) => sum + c.hours, 0);
