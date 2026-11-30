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
  /** The `?chapter=` in the URL, and the slug of its row in `documents`. */
  slug: string;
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

export type MathsWeek = {
  n: number;
  title: string;
  /** One formula that carries the week, in TeX, typeset on the server. */
  formula: string;
  why: string;
  practice: string;
  resource: string;
};

export type CheckGroup = { title: string; items: { text: string; chapters: number[] }[] };

export type Stage = { name: string; layer: LayerId; what: string; chapters: number[] };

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
    read: "read the chapter",
    reader: {
      back: "the whole track",
      contents: "contents",
      book: "book",
      chapter: "chapter",
      weeks: "weeks",
      soon: "being written",
      why: "why it matters",
      build: "build this",
      maths: "the maths underneath",
      mathsWeek: "maths week",
      check: "check yourself",
      checkHint: "Tick what you could explain to someone else, out loud, without notes.",
      done: "I have worked through this chapter",
      prev: "previous",
      next: "next",
      unwritten: "This chapter is being written. Until it is, here is what it covers, and the full topic list is in the notes.",
      notes: "the topic list on GitHub",
      updated: "last revised",
      minutes: "min read",
    },
    book: {
      label: "the book",
      title: ["read it here,", "a page at a time."],
      subtitle: "the book.",
      contents: "contents",
      inThis: "in this chapter",
      textSize: "text size",
      smaller: "smaller text",
      larger: "larger text",
      prev: "previous",
      next: "next",
      page: "page",
      pages: "pages",
      and: "and",
      of: "of",
      close: "close the contents",
      cover: "the cover",
      front: "cover and contents",
      continue: "continue where you left off",
      open: "open the book",
      begin: "begin chapter one",
      keys: "Turn pages with the arrows beside the book, the left and right arrow keys, or a swipe. Your page and your ticks are kept in this browser.",
    },
    search: {
      label: "search the book",
      placeholder: "chunking, KV cache, structured outputs",
      searching: "searching",
      none: "Nothing in the written chapters yet. Try another word.",
    },
    requestLabel: "one request",
    requestTitle: ["what happens", "between a question and an answer."],
    requestHint: "Step through it, or pick any stage.",
    requestPrev: "back a step",
    requestNext: "next step",
    mathsLabel: "the maths track",
    mathsTitle: ["twelve formulas,", "one a week."],
    mathsHint: "Forty-five minutes a day: by hand on paper first, then in NumPy, then checked against a library.",
    mathsPractice: "practice",
    mathsResource: "read",
    mathsUsedIn: "used in",
    checkLabel: "after twelve weeks",
    checkTitle: ["twenty-eight things", "you can explain."],
    checkHint: "Tick one when you could explain it out loud, without notes. Saved in this browser only.",
    checkCount: "can explain",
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
      n: 1, slug: "python-and-ml", book: 1, title: "Python and ML fundamentals", layer: "foundations", weeks: [1], hours: 8, depth: "strong",
      what: "The language of the AI ecosystem and the maths behind models.",
      why: "Almost every AI library, example and model tool is Python first, and the basic maths makes every later chapter easier.",
      inside: ["async, type hints, Pydantic, virtual environments", "NumPy, Pandas, Jupyter", "supervised and unsupervised learning, neural networks"],
      build: "A small Pandas and scikit-learn classifier in a notebook.",
      maths: [1],
    },
    {
      n: 2, slug: "foundation-models", book: 1, title: "Foundation models", layer: "model", weeks: [1], hours: 8, depth: "strong",
      what: "What a language model is and how it produces text.",
      why: "You can explain why models hallucinate and why context windows matter, and choose a model as an engineering decision.",
      inside: ["transformers, attention, next-token prediction", "tokens, tokenization, embeddings", "base vs instruct, reasoning and multimodal models", "open-weight vs proprietary, and their limits"],
      build: "The same small app on three providers; compare quality, latency, tokens, price and structured output.",
      maths: [3, 5, 12],
    },
    {
      n: 3, slug: "compute-and-inference", book: 1, title: "Compute and inference", layer: "model", weeks: [1], hours: 4, depth: "fundamentals",
      what: "The hardware and the process that run a model.",
      why: "Compute decides the cost, speed and scale of every AI feature. You need to reason about it, not program GPUs.",
      inside: ["CPU vs GPU vs TPU, VRAM vs RAM", "prefill vs decode, tokens per second, time to first token", "batching, quantization, KV cache", "serving and distributed inference"],
      build: "Run a small model with Ollama; compare quantized versions on latency and memory.",
      maths: [12],
    },
    {
      n: 4, slug: "prompts-and-model-apis", book: 1, title: "Prompt engineering and LLM APIs", layer: "intelligence", weeks: [2], hours: 20, depth: "strong",
      what: "Controlling a model through instructions, context, examples and output schemas.",
      why: "Turns sometimes-good answers into reliable, machine-readable output a backend can trust.",
      inside: ["system, developer and user prompts", "few-shot, chain-of-thought, chaining", "templates, versioning, evaluation", "structured outputs and function calling"],
      build: "A support assistant that classifies a question, extracts details and returns validated JSON.",
      maths: [6],
    },
    {
      n: 5, slug: "data-and-retrieval", book: 1, title: "Data engineering and retrieval", layer: "intelligence", weeks: [3, 4], hours: 40, depth: "very strong",
      what: "Connecting a model to private, live knowledge it was never trained on.",
      why: "The heart of most real AI products, and the place where SQL and Postgres skills pay off most.",
      inside: ["parsing, cleaning, chunking, metadata", "embeddings and similarity measures", "vector, keyword and hybrid search, reranking", "permission-aware retrieval and tenant isolation"],
      build: "Project 1: upload documents, chunk, embed into pgvector, answer with citations and per-document permissions.",
      maths: [2, 3, 4],
    },
    {
      n: 6, slug: "memory", book: 2, title: "Memory", layer: "intelligence", weeks: [5], hours: 20, depth: "strong",
      what: "Keeping what matters about a user and a conversation across sessions.",
      why: "Makes an assistant feel continuous, and draws the line between memory (about the user) and retrieval (about the world).",
      inside: ["short-term, long-term and working memory", "extraction, consolidation, expiry, deletion", "session state and persistence", "isolation between users, privacy and consent"],
      build: "An assistant that remembers preferences, projects and decisions after you close and reopen it.",
      maths: [5],
    },
    {
      n: 7, slug: "agents-and-tools", book: 2, title: "Agents and tools", layer: "agents", weeks: [6], hours: 20, depth: "very strong",
      what: "Systems that plan, call tools, observe the result and loop until the goal is done.",
      why: "Moves AI from writing text to doing work against APIs, databases, browsers and code.",
      inside: ["planning, decomposition, termination", "tool schemas, selection, errors, permissions", "ReAct, plan-and-execute, supervisors", "graphs, checkpoints, retries, MCP"],
      build: "Project 2: a research agent that searches, reads, cites and asks before any external action.",
      maths: [5],
    },
    {
      n: 8, slug: "guardrails-and-security", book: 2, title: "Guardrails and AI security", layer: "engineering", weeks: [7], hours: 8, depth: "strong",
      what: "Protecting an AI app from hostile input, leaks, unsafe output and runaway agents.",
      why: "The model cannot protect itself. This is what makes an AI feature safe to ship.",
      inside: ["direct and indirect prompt injection", "output validation, PII redaction, moderation", "least privilege and sandboxing for agents", "data poisoning and tenant isolation"],
      build: "Attack your own retrieval app (cross-user leaks, injected documents, key exposure) and add a check for each.",
      maths: [9],
    },
    {
      n: 9, slug: "routing-and-caching", book: 2, title: "Model routing and caching", layer: "engineering", weeks: [7], hours: 6, depth: "working knowledge",
      what: "Sending each request to the right model, and not paying twice for the same answer.",
      why: "Cuts cost and latency sharply, using the Redis and performance skills a backend engineer already has.",
      inside: ["rule, complexity and semantic routing", "fallback, cascading and failover", "exact, semantic and prompt caches", "streaming, batching, backoff"],
      build: "A router (easy to a small model, hard to a strong one, failure to a fallback) with Redis caching; measure the savings.",
      maths: [6, 10],
    },
    {
      n: 10, slug: "multimodal", book: 2, title: "Multimodal AI", layer: "application", weeks: [7], hours: 6, depth: "working knowledge",
      what: "Apps that read and produce images, audio and video, not only text.",
      why: "Many real products start from a photo, a scan, a call or a video.",
      inside: ["vision language models, OCR", "speech to text, text to speech, voice agents", "video understanding", "multimodal embeddings and retrieval"],
      build: "Upload an image and ask questions about it; then add audio transcription and a summary.",
      maths: [2],
    },
    {
      n: 11, slug: "fine-tuning", book: 2, title: "Fine-tuning and model adaptation", layer: "intelligence", weeks: [8], hours: 20, depth: "fundamentals and one exercise",
      what: "Changing a model's weights to fit a task, a format or a domain.",
      why: "You learn when prompting and retrieval are not enough, and when fine-tuning is the wrong tool.",
      inside: ["supervised fine-tuning, dataset preparation", "loss, overfitting, forgetting", "LoRA, QLoRA, adapters", "preference tuning, distillation"],
      build: "LoRA-tune a small open model to follow one strict output format.",
      maths: [7, 8, 11],
    },
    {
      n: 12, slug: "evals-and-testing", book: 3, title: "Evals and testing", layer: "engineering", weeks: [9], hours: 20, depth: "strong",
      what: "Measuring quality when the same input can give different outputs.",
      why: "The most overlooked skill: change a prompt, a model or the code, and prove nothing got worse.",
      inside: ["golden datasets and evaluation pipelines", "faithfulness and citation accuracy for retrieval", "task completion and tool choice for agents", "injection and leakage tests"],
      build: "A hundred questions with expected answers for your retrieval app, rerun after every change.",
      maths: [9, 11],
    },
    {
      n: 13, slug: "observability-and-tracing", book: 3, title: "Observability and tracing", layer: "engineering", weeks: [10], hours: 20, depth: "strong",
      what: "Seeing inside an AI request in production: prompts, retrieval, model calls, tools, cost.",
      why: "Ordinary monitoring cannot tell you why an answer was wrong or expensive. This can.",
      inside: ["structured logs per model, tool and prompt version", "traces and spans across the pipeline", "latency, time to first token, cost per request", "alerts, budgets, incidents"],
      build: "Trace one full request end to end and find where the time and the money go.",
      maths: [10],
    },
    {
      n: 14, slug: "deployment-and-llmops", book: 3, title: "Deployment and LLMOps", layer: "engineering", weeks: [11], hours: 12, depth: "strong",
      what: "Taking an AI app from a laptop to thousands of users, and keeping it running.",
      why: "A demo is not a product. This is how the work becomes something people use.",
      inside: ["containers, proxies, gateways", "cloud, GPUs, serverless, Kubernetes basics", "CI/CD, environments, secrets", "versioning, canary releases, recovery"],
      build: "Containerize Project 3, deploy it, and ship it through a CI/CD pipeline.",
      maths: [12],
    },
    {
      n: 15, slug: "architecture-and-system-design", book: 3, title: "AI architecture and system design", layer: "engineering", weeks: [11], hours: 8, depth: "very strong",
      what: "Designing AI systems that scale, recover from failure and stay affordable.",
      why: "Where backend experience becomes the edge: draw the system and defend every box.",
      inside: ["monoliths, services, events and queues", "scaling, circuit breakers, idempotency, backpressure", "multi-tenancy and consistency", "provider abstraction, capacity and cost"],
      build: "Draw the architecture of Project 3 with one line on why each component is there.",
      maths: [10],
    },
    {
      n: 16, slug: "application-layer", book: 3, title: "Application layer", layer: "application", weeks: [12], hours: 16, depth: "very strong",
      what: "The product people actually touch, tying every layer together.",
      why: "AI engineering is still software engineering; the frontend, backend and database carry the whole stack.",
      inside: ["chat UI, streaming, uploads, approval screens", "auth, multi-tenancy, background jobs", "Postgres, pgvector, Redis, agent state", "human in the loop, usage limits, feedback"],
      build: "Project 3: the full product with auth, upload, retrieval, agents, streaming chat, routing, guardrails, evals and tracing.",
      maths: [],
    },
    {
      n: 17, slug: "governance-and-privacy", book: 3, title: "Governance, privacy and compliance", layer: "engineering", weeks: [12], hours: 4, depth: "awareness",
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
    {
      n: 1, title: "Notation, functions, exponentials and logs",
      formula: String.raw`\log \prod_i p_i = \sum_i \log p_i`,
      why: "Every later formula is written in this notation, and logs are why a model can multiply a thousand tiny probabilities without them rounding to zero.",
      practice: "Multiply fifty probabilities of 0.01 in Python and watch the result underflow, then add their logs instead.",
      resource: "Mathematics for Machine Learning, chapters 1 and 2.1",
    },
    {
      n: 2, title: "Vectors, norms, dot product, similarity",
      formula: String.raw`\cos\theta = \frac{\mathbf{a} \cdot \mathbf{b}}{\lVert \mathbf{a} \rVert \, \lVert \mathbf{b} \rVert}`,
      why: "Embeddings are vectors, and semantic search is ranking them by this number.",
      practice: "Embed ten sentences, then show cosine, dot product and Euclidean distance rank them the same once they are normalized.",
      resource: "3Blue1Brown, Essence of linear algebra, episodes 1 to 3 and 9",
    },
    {
      n: 3, title: "Matrices and linear layers",
      formula: String.raw`\mathbf{y} = W\mathbf{x} + \mathbf{b}`,
      why: "A transformer is mostly matrix multiplication, and brute-force vector search is one matrix times one vector.",
      practice: "Score 10,000 random embeddings against one query with E @ q and take the top five.",
      resource: "3Blue1Brown, Essence of linear algebra, episodes 4 to 8",
    },
    {
      n: 4, title: "Retrieval maths: TF-IDF, BM25, ranking metrics",
      formula: String.raw`\text{RRF}(d) = \sum_r \frac{1}{k + \text{rank}_r(d)}`,
      why: "Hybrid search, reranking and retrieval evaluation are these formulas and nothing more.",
      practice: "Implement BM25 and reciprocal rank fusion over fifty short documents, and measure recall@5 and MRR.",
      resource: "Introduction to Information Retrieval, chapters 6, 8 and 11.4.3",
    },
    {
      n: 5, title: "Probability foundations",
      formula: String.raw`P(x_1, \ldots, x_T) = \prod_{t=1}^{T} P(x_t \mid x_{<t})`,
      why: "This is how a language model defines the probability of a text, and why a ten-step agent at 95% per step finishes only 60% of the time.",
      practice: "Simulate that ten-step agent 10,000 times and check the result against 0.95 to the tenth.",
      resource: "Blitzstein and Hwang, Introduction to Probability, chapters 1 to 4",
    },
    {
      n: 6, title: "Softmax and sampling",
      formula: String.raw`p_i = \frac{e^{z_i / T}}{\sum_j e^{z_j / T}}`,
      why: "Temperature, top-k and top-p, every generation setting an API takes, are this one function.",
      practice: "Apply temperature, top-k and top-p to eight hand-made logits and sample a thousand times.",
      resource: "3Blue1Brown, Neural networks, chapter 5",
    },
    {
      n: 7, title: "Calculus: derivatives, chain rule, gradients",
      formula: String.raw`\frac{dy}{dx} = \frac{dy}{du} \cdot \frac{du}{dx}`,
      why: "Training is following the gradient of the loss downhill, and backpropagation is the chain rule run backwards.",
      practice: "Build micrograd, a tiny autograd engine of about a hundred lines, and check one gradient numerically.",
      resource: "Andrej Karpathy, the micrograd video",
    },
    {
      n: 8, title: "Optimization, loss and low-rank matrices",
      formula: String.raw`W' = W + BA, \quad r \ll \min(d, k)`,
      why: "The optimizer, the learning rate and why LoRA trains 0.39% of the weights and still fits on a small GPU.",
      practice: "Fit a line with gradient descent and then with Adam, from scratch.",
      resource: "Mathematics for Machine Learning, chapters 4 and 7",
    },
    {
      n: 9, title: "Statistics for evals",
      formula: String.raw`\hat{p} \pm 1.96 \sqrt{\frac{\hat{p}(1-\hat{p})}{n}}`,
      why: "80% on a hundred questions is somewhere between 72% and 88%. Without this, noise ships as an improvement.",
      practice: "Compare two sets of a hundred pass and fail results with a bootstrap interval and McNemar's test.",
      resource: "StatQuest, on confidence intervals and the bootstrap",
    },
    {
      n: 10, title: "Production numbers: percentiles, throughput, cost",
      formula: String.raw`\mathbb{E}[c] = h \cdot c_{hit} + (1 - h) \cdot c_{miss}`,
      why: "Dashboards, budgets, routing and caching decisions are all these numbers.",
      practice: "Generate 10,000 log-normal latencies, read p50, p95 and p99, and cost a month with and without a 40% cache.",
      resource: "Google SRE book, chapter 4",
    },
    {
      n: 11, title: "Information theory: entropy, cross-entropy, perplexity",
      formula: String.raw`L(\theta) = -\frac{1}{T} \sum_{t=1}^{T} \log p_\theta(x_t \mid x_{<t})`,
      why: "What loss means when you fine-tune, what perplexity measures, and why a tuned model is held close to its base.",
      practice: "Compute the perplexity of a small open model on a paragraph from its token log-probabilities.",
      resource: "Chris Olah, Visual Information Theory",
    },
    {
      n: 12, title: "Transformer maths, end to end",
      formula: String.raw`\text{Attention}(Q, K, V) = \text{softmax}\left(\frac{QK^\top}{\sqrt{d_k}}\right) V`,
      why: "Read the attention formula, size a GPU for a model and explain why long contexts cost so much.",
      practice: "Write a calculator that prints a model's parameters, weight memory and KV cache per thousand tokens.",
      resource: "3Blue1Brown, Neural networks, chapter 6",
    },
  ] satisfies MathsWeek[],
  checklist: [
    {
      title: "AI fundamentals",
      items: [
        { text: "Explain how a language model works, at a high level", chapters: [2] },
        { text: "Explain tokens, context windows and inference", chapters: [2, 3] },
        { text: "Explain parameters and the transformer architecture", chapters: [2] },
        { text: "Compare proprietary and open-weight models", chapters: [2] },
        { text: "Explain GPU, VRAM, quantization and the KV cache", chapters: [3] },
      ],
    },
    {
      title: "Building on model APIs",
      items: [
        { text: "Integrate more than one model provider", chapters: [2, 4] },
        { text: "Design system and developer prompts", chapters: [4] },
        { text: "Implement structured outputs and function calling", chapters: [4] },
        { text: "Build a streaming AI API", chapters: [4, 16] },
        { text: "Manage conversation history and state", chapters: [4, 6] },
      ],
    },
    {
      title: "Retrieval and data",
      items: [
        { text: "Build an end-to-end document ingestion pipeline", chapters: [5] },
        { text: "Generate and store embeddings", chapters: [5] },
        { text: "Implement vector similarity search", chapters: [5] },
        { text: "Implement hybrid search and reranking", chapters: [5] },
        { text: "Build permission-aware retrieval with citations", chapters: [5] },
        { text: "Evaluate retrieval and answer quality", chapters: [5, 12] },
      ],
    },
    {
      title: "Agents and memory",
      items: [
        { text: "Build an agent on an orchestration graph", chapters: [7] },
        { text: "Implement tool calling and MCP", chapters: [7] },
        { text: "Build multi-step workflows", chapters: [7] },
        { text: "Implement persistent user memory", chapters: [6] },
        { text: "Implement human approval and failure recovery", chapters: [7, 16] },
      ],
    },
    {
      title: "Production engineering",
      items: [
        { text: "Implement guardrails and security checks", chapters: [8] },
        { text: "Implement model routing and caching", chapters: [9] },
        { text: "Monitor latency, tokens and cost", chapters: [13] },
        { text: "Implement evaluations for models and retrieval", chapters: [12] },
        { text: "Deploy with containers on a cloud provider", chapters: [14] },
        { text: "Build CI/CD and production monitoring", chapters: [13, 14] },
        { text: "Explain an AI architecture and its trade-offs", chapters: [15] },
      ],
    },
  ] satisfies CheckGroup[],
  request: [
    { name: "The question arrives", layer: "application", what: "An authenticated request reaches the API, is checked against the user's usage limit, and opens a stream so the answer can arrive as it is written.", chapters: [16] },
    { name: "Screened on the way in", layer: "engineering", what: "The input is checked for injected instructions and personal data before anything else sees it.", chapters: [8] },
    { name: "Memory is loaded", layer: "intelligence", what: "What we already know about this user (preferences, earlier decisions) and the recent turns of the conversation.", chapters: [6] },
    { name: "Knowledge is retrieved", layer: "intelligence", what: "The question is embedded, searched by meaning and by keyword, reranked, and filtered to what this user is allowed to read.", chapters: [5] },
    { name: "The prompt is assembled", layer: "intelligence", what: "Instructions, retrieved passages, memory, the question and an output schema, inside the context window's budget.", chapters: [4] },
    { name: "Cache, then route", layer: "engineering", what: "A cache hit answers for free. Otherwise the router picks the cheapest model that can do this request well.", chapters: [9] },
    { name: "The model runs", layer: "model", what: "Prefill reads the whole prompt in one pass; decode then writes one token at a time, each streamed back as it lands.", chapters: [2, 3] },
    { name: "Tools, in a loop", layer: "agents", what: "If the model asks for a tool, our code runs it with this user's permissions, and the result goes back in for another turn.", chapters: [7] },
    { name: "Checked on the way out", layer: "engineering", what: "The output is validated against its schema, citations are checked against the sources, and unsafe content is stopped.", chapters: [8] },
    { name: "Traced and measured", layer: "engineering", what: "Every step above leaves a span with its latency, tokens and cost, and a sample of answers is scored by the evals.", chapters: [12, 13] },
  ] satisfies Stage[],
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
