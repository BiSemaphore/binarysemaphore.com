/**
 * The AI engineering stack: the structure of the guide at /ai-stack (parts,
 * chapters, maths notes, the checklist, the glossary) as data. The chapters'
 * prose lives in Postgres (src/lib/chapters.ts); this file is what surrounds
 * it, and is configuration rather than content, which is why it lives in git.
 *
 * There are no weeks, hours or schedules here, on purpose: the guide is read
 * in order at the reader's own pace (owner, 2026-11-30).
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
  what: string;
  why: string;
  inside: string[];
  build: string;
  maths: number[];
};

export type MathsNote = {
  n: number;
  title: string;
  /** The one formula the note is about, in TeX, typeset on the server. */
  formula: string;
  why: string;
  practice: string;
  resource: string;
};

export type CheckGroup = { title: string; items: { text: string; chapters: number[] }[] };

export type Stage = { name: string; layer: LayerId; what: string; chapters: number[] };

export const aiStack = {
  repo: "https://github.com/shahid-io/copper-lantern",
  copy: {
    edge: "Do not drop backend strengths to become an AI engineer; combine them. Python, Go, TypeScript, SQL, Postgres, Redis, APIs and system design are the foundation. Models, retrieval, agents and production engineering go on top.",
    askNext: "Draw the next card",
    checkLabel: "what you can explain",
    checkTitle: ["twenty-eight things", "you can explain."],
    checkHint: "Tick one when you could explain it out loud, without notes. Saved in this browser only.",
    checkCount: "can explain",
    reset: "Clear progress",
    done: "done",
    requestLabel: "one request",
    requestPrev: "Back a step",
    requestNext: "Next step",
    guide: {
      label: "AI stack engineering",
      title: "AI,",
      aside: "from the ground up.",
      lead: "Software with a model inside it: how it works, how to build it, and how to run it safely. Seventeen chapters in three parts, read in order, at your own pace.",
      who: "Written for people who can already write some code. Words you may not know are underlined where they first appear: tap one for a plain meaning.",
      howLabel: "How it works",
      how: [
        { title: "Read a chapter", text: "Top to bottom. The diagrams move when you click them." },
        { title: "Build the small thing", text: "Every chapter ends with something to make on your own machine." },
        { title: "Tick what you can explain", text: "If you could explain it to a friend without notes, tick it." },
      ],
      start: "Start with chapter 1",
      continue: "Continue reading",
      allChapters: "See all chapters",
      hereLabel: "Where you are",
      notStarted: "You have not started yet. Chapter 1 is the place to begin.",
      chaptersRead: "chapters finished",
      canExplain: "Things you can explain",
      savedNote: "Kept in this browser only.",
      mapLabel: "Contents",
      expandAll: "Show every section",
      collapseAll: "Fold the sections",
      views: { label: "Show the contents as", cards: "Cards", tree: "Tree", map: "Map", links: "Links" },
      // The links view (guide/contents-links.tsx): which chapter leans on
      // which, from the "(chapter 5)" citations in the chapters themselves.
      links: {
        label: "How the chapters lean on each other",
        hint: "Every line is a chapter pointing back to another, coloured by the part it comes from. Pick a chapter to see what it leans on and what leans on it.",
        legend: "Lines run from the part a chapter is in",
        leansOn: "Leans on",
        leanedOnBy: "Leaned on by",
        none: "nothing yet",
        pick: "Pick a chapter to see its links.",
        mostLeanedOn: "Most leaned on",
        chaptersWord: "chapters",
        read: "Read chapter",
      },
      map: {
        label: "The guide as a map",
        hint: "The same contents, drawn as branches. The dark line runs from the start to where you are; open a part or a chapter to follow it further.",
        swipe: "Slide the map sideways to follow a branch.",
      },
      tree: {
        label: "The guide as a tree",
        hint: "Every chapter sits in a part, and every section in a chapter. Open a row to see what is under it; the path to where you are starts open.",
        count: { guide: "parts", part: "chapters", chapter: "sections" },
        open: "Open",
        fold: "Fold",
      },
      mapTitle: ["Seventeen chapters,", "in three parts."],
      mapHint: "Read them in order. Each one builds on the one before.",
      part: "Part",
      partBuild: "At the end of this part you can build",
      here: "You are here",
      finished: "Finished",
      soon: "Being written",
      shelfLabel: "Keep these handy",
      shelfTitle: ["The whole picture,", "on one shelf."],
      shelfHint: "Come back to these while you read.",
      tabs: { stack: "The stack", request: "One request", maths: "The maths", checklist: "28 things to explain", questions: "8 questions", traps: "Traps to avoid" },
      mathsNote: "maths note",
      usedIn: "used in",
      chapter: "chapter",
      chapterCap: "Chapter",
      crumbHome: "AI, from the ground up",
      before: "Before this",
      inThis: "In this chapter",
      // The trail on narrow screens (guide/chapter-trail.tsx).
      trailOpen: "Sections in this chapter",
      trailTop: "Back to the chapter's start",
      trailClose: "Close",
      sectionOf: "Section",
      sections: "sections",
      readCount: "read",
      of: "of",
      endTitle: ["You reached the end", "of the chapter."],
      backToMap: "Back to all chapters",
      backHint: "See where this chapter fits in the guide.",
      stackIntro: "An AI application is built in layers. Each chapter teaches one of them; the engineering on the right runs through all of them.",
      questionsIntro: "Whatever you meet in these chapters, a new database, a model, a framework, ask it these. Draw a card.",
      mathsIntro: "Work each one by hand with tiny numbers first, then in NumPy, then check it against a library. Each note says which chapters lean on it.",
      nextChapter: "Next chapter",
      unwritten: "This chapter is being written. Here is what it will cover; until then, the full topic list is in our notes.",
    },
    // Diagram parts with a dotted underline open a short note on hover,
    // keyboard focus or tap (src/components/ai-stack/diagrams/tip.tsx).
    figures: {
      hint: "Hover or tap a dotted part for more.",
    },
    search: {
      label: "Search the book",
      placeholder: "chunking, KV cache, embeddings",
      searching: "searching",
      none: "Nothing in the written chapters yet. Try another word.",
    },
    reader: {
      chapter: "chapter",
      why: "Why it matters",
      build: "Build this",
      maths: "The maths underneath",
      check: "Check yourself",
      checkHint: "Tick what you could explain to someone else, out loud, without notes.",
      done: "I have finished this chapter",
      notes: "The topic list on GitHub",
    },
    // "Ask an AI about it" at the end of a chapter: a prompt to copy into any
    // assistant. {topic} is the whole chapter or one section.
    ask: {
      title: "Ask an AI about it",
      hint: "Still unsure about something? Pick what you want to understand and how you want it explained, then copy the prompt into any AI assistant you use.",
      topicLabel: "What to ask about",
      wholeChapter: "The whole chapter",
      kindLabel: "How you want it explained",
      promptLabel: "Your prompt",
      copy: "Copy prompt",
      copied: "Copied",
      copyFailed: "Select the text and copy it",
      // Names the guide's home and links the exact page, so an assistant that
      // can browse reads the chapter itself, and a reader who clicks the link
      // in its answer arrives tagged as coming from a copied prompt.
      context: 'I am reading the AI engineering guide by Binary Semaphore, on binarysemaphore.com. I am on chapter {n}, "{chapter}": {what} The page is here: {url}',
      source: "Use that page as the source where you can, and explain in your own words.",
      utm: "utm_source=ai-prompt&utm_medium=copied-prompt&utm_campaign=ai-stack",
      topicChapter: "the ideas in this chapter",
      topicSection: 'the section "{section}"',
      kinds: [
        { id: "simple", title: "Explain it simply", line: "One everyday picture, then plain words.", prompt: "Explain {topic} to me as if I can write code but have never studied AI. Start with one everyday picture, then the idea in plain words, then one small concrete example. Avoid jargon; if you need a term, define it." },
        { id: "confused", title: "Clear up a confusion", line: "It asks what you are missing first.", prompt: "I am confused about {topic}. Before you explain, ask me two or three short questions to find exactly what I am missing. Then explain only that part, and check that I have understood it." },
        { id: "deeper", title: "Go deeper", line: "How it works underneath, with the maths.", prompt: "Explain how {topic} actually works underneath, step by step. Include the maths where it matters, worked with small numbers, and say which details matter when this runs in production." },
        { id: "quiz", title: "Quiz me", line: "Five questions, easy to hard.", prompt: "Quiz me on {topic}. Ask five questions, from easy to hard, one at a time. Wait for my answer each time before saying whether I am right and why." },
        { id: "code", title: "Show me in code", line: "A small runnable example to break.", prompt: "Show me {topic} in a short, runnable Python example with comments. Then tell me one change that would break it, and what I would see when it breaks." },
        { id: "mistakes", title: "Where people go wrong", line: "Common mistakes and how to avoid them.", prompt: "What are the most common mistakes and misconceptions engineers have about {topic}? For each one, say what goes wrong in a real application and how to avoid it." },
      ],
    },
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
    { n: 1, title: "Foundation and retrieval" },
    { n: 2, title: "Advanced AI applications" },
    { n: 3, title: "Production AI engineering" },
  ],
  chapters: [
    {
      n: 1, slug: "python-and-ml", book: 1, title: "Python and ML fundamentals", layer: "foundations",
      what: "The language of the AI ecosystem and the maths behind models.",
      why: "Almost every AI library, example and model tool is Python first, and the basic maths makes every later chapter easier.",
      inside: ["async, type hints, Pydantic, virtual environments", "NumPy, Pandas, Jupyter", "supervised and unsupervised learning, neural networks"],
      build: "A small Pandas and scikit-learn classifier in a notebook.",
      maths: [1],
    },
    {
      n: 2, slug: "foundation-models", book: 1, title: "Foundation models", layer: "model",
      what: "What a language model is and how it produces text.",
      why: "You can explain why models hallucinate and why context windows matter, and choose a model as an engineering decision.",
      inside: ["transformers, attention, next-token prediction", "tokens, tokenization, embeddings", "base vs instruct, reasoning and multimodal models", "open-weight vs proprietary, and their limits"],
      build: "The same small app on three providers; compare quality, latency, tokens, price and structured output.",
      maths: [3, 5, 12],
    },
    {
      n: 3, slug: "compute-and-inference", book: 1, title: "Compute and inference", layer: "model",
      what: "The hardware and the process that run a model.",
      why: "Compute decides the cost, speed and scale of every AI feature. You need to reason about it, not program GPUs.",
      inside: ["CPU vs GPU vs TPU, VRAM vs RAM", "prefill vs decode, tokens per second, time to first token", "batching, quantization, KV cache", "serving and distributed inference"],
      build: "Run a small model with Ollama; compare quantized versions on latency and memory.",
      maths: [12],
    },
    {
      n: 4, slug: "prompts-and-model-apis", book: 1, title: "Prompt engineering and LLM APIs", layer: "intelligence",
      what: "Controlling a model through instructions, context, examples and output schemas.",
      why: "Turns sometimes-good answers into reliable, machine-readable output a backend can trust.",
      inside: ["system, developer and user prompts", "few-shot, chain-of-thought, chaining", "templates, versioning, evaluation", "structured outputs and function calling"],
      build: "A support assistant that classifies a question, extracts details and returns validated JSON.",
      maths: [6],
    },
    {
      n: 5, slug: "data-and-retrieval", book: 1, title: "Data engineering and retrieval", layer: "intelligence",
      what: "Connecting a model to private, live knowledge it was never trained on.",
      why: "The heart of most real AI products, and the place where SQL and Postgres skills pay off most.",
      inside: ["parsing, cleaning, chunking, metadata", "embeddings and similarity measures", "vector, keyword and hybrid search, reranking", "permission-aware retrieval and tenant isolation"],
      build: "Project 1: upload documents, chunk, embed into pgvector, answer with citations and per-document permissions.",
      maths: [2, 3, 4],
    },
    {
      n: 6, slug: "memory", book: 2, title: "Memory", layer: "intelligence",
      what: "Keeping what matters about a user and a conversation across sessions.",
      why: "Makes an assistant feel continuous, and draws the line between memory (about the user) and retrieval (about the world).",
      inside: ["short-term, long-term and working memory", "extraction, consolidation, expiry, deletion", "session state and persistence", "isolation between users, privacy and consent"],
      build: "An assistant that remembers preferences, projects and decisions after you close and reopen it.",
      maths: [5],
    },
    {
      n: 7, slug: "agents-and-tools", book: 2, title: "Agents and tools", layer: "agents",
      what: "Systems that plan, call tools, observe the result and loop until the goal is done.",
      why: "Moves AI from writing text to doing work against APIs, databases, browsers and code.",
      inside: ["planning, decomposition, termination", "tool schemas, selection, errors, permissions", "ReAct, plan-and-execute, supervisors", "graphs, checkpoints, retries, MCP"],
      build: "Project 2: a research agent that searches, reads, cites and asks before any external action.",
      maths: [5],
    },
    {
      n: 8, slug: "guardrails-and-security", book: 2, title: "Guardrails and AI security", layer: "engineering",
      what: "Protecting an AI app from hostile input, leaks, unsafe output and runaway agents.",
      why: "The model cannot protect itself. This is what makes an AI feature safe to ship.",
      inside: ["direct and indirect prompt injection", "output validation, PII redaction, moderation", "least privilege and sandboxing for agents", "data poisoning and tenant isolation"],
      build: "Attack your own retrieval app (cross-user leaks, injected documents, key exposure) and add a check for each.",
      maths: [9],
    },
    {
      n: 9, slug: "routing-and-caching", book: 2, title: "Model routing and caching", layer: "engineering",
      what: "Sending each request to the right model, and not paying twice for the same answer.",
      why: "Cuts cost and latency sharply, using the Redis and performance skills a backend engineer already has.",
      inside: ["rule, complexity and semantic routing", "fallback, cascading and failover", "exact, semantic and prompt caches", "streaming, batching, backoff"],
      build: "A router (easy to a small model, hard to a strong one, failure to a fallback) with Redis caching; measure the savings.",
      maths: [6, 10],
    },
    {
      n: 10, slug: "multimodal", book: 2, title: "Multimodal AI", layer: "application",
      what: "Apps that read and produce images, audio and video, not only text.",
      why: "Many real products start from a photo, a scan, a call or a video.",
      inside: ["vision language models, OCR", "speech to text, text to speech, voice agents", "video understanding", "multimodal embeddings and retrieval"],
      build: "Upload an image and ask questions about it; then add audio transcription and a summary.",
      maths: [2],
    },
    {
      n: 11, slug: "fine-tuning", book: 2, title: "Fine-tuning and model adaptation", layer: "intelligence",
      what: "Changing a model's weights to fit a task, a format or a domain.",
      why: "You learn when prompting and retrieval are not enough, and when fine-tuning is the wrong tool.",
      inside: ["supervised fine-tuning, dataset preparation", "loss, overfitting, forgetting", "LoRA, QLoRA, adapters", "preference tuning, distillation"],
      build: "LoRA-tune a small open model to follow one strict output format.",
      maths: [7, 8, 11],
    },
    {
      n: 12, slug: "evals-and-testing", book: 3, title: "Evals and testing", layer: "engineering",
      what: "Measuring quality when the same input can give different outputs.",
      why: "The most overlooked skill: change a prompt, a model or the code, and prove nothing got worse.",
      inside: ["golden datasets and evaluation pipelines", "faithfulness and citation accuracy for retrieval", "task completion and tool choice for agents", "injection and leakage tests"],
      build: "A hundred questions with expected answers for your retrieval app, rerun after every change.",
      maths: [9, 11],
    },
    {
      n: 13, slug: "observability-and-tracing", book: 3, title: "Observability and tracing", layer: "engineering",
      what: "Seeing inside an AI request in production: prompts, retrieval, model calls, tools, cost.",
      why: "Ordinary monitoring cannot tell you why an answer was wrong or expensive. This can.",
      inside: ["structured logs per model, tool and prompt version", "traces and spans across the pipeline", "latency, time to first token, cost per request", "alerts, budgets, incidents"],
      build: "Trace one full request end to end and find where the time and the money go.",
      maths: [10],
    },
    {
      n: 14, slug: "deployment-and-llmops", book: 3, title: "Deployment and LLMOps", layer: "engineering",
      what: "Taking an AI app from a laptop to thousands of users, and keeping it running.",
      why: "A demo is not a product. This is how the work becomes something people use.",
      inside: ["containers, proxies, gateways", "cloud, GPUs, serverless, Kubernetes basics", "CI/CD, environments, secrets", "versioning, canary releases, recovery"],
      build: "Containerize Project 3, deploy it, and ship it through a CI/CD pipeline.",
      maths: [12],
    },
    {
      n: 15, slug: "architecture-and-system-design", book: 3, title: "AI architecture and system design", layer: "engineering",
      what: "Designing AI systems that scale, recover from failure and stay affordable.",
      why: "Where backend experience becomes the edge: draw the system and defend every box.",
      inside: ["monoliths, services, events and queues", "scaling, circuit breakers, idempotency, backpressure", "multi-tenancy and consistency", "provider abstraction, capacity and cost"],
      build: "Draw the architecture of Project 3 with one line on why each component is there.",
      maths: [10],
    },
    {
      n: 16, slug: "application-layer", book: 3, title: "Application layer", layer: "application",
      what: "The product people actually touch, tying every layer together.",
      why: "AI engineering is still software engineering; the frontend, backend and database carry the whole stack.",
      inside: ["chat UI, streaming, uploads, approval screens", "auth, multi-tenancy, background jobs", "Postgres, pgvector, Redis, agent state", "human in the loop, usage limits, feedback"],
      build: "Project 3: the full product with auth, upload, retrieval, agents, streaming chat, routing, guardrails, evals and tracing.",
      maths: [],
    },
    {
      n: 17, slug: "governance-and-privacy", book: 3, title: "Governance, privacy and compliance", layer: "engineering",
      what: "Making AI systems responsible, transparent and lawful.",
      why: "Larger clients ask about this first; designing for it from day one beats retrofitting.",
      inside: ["bias, fairness, human oversight", "consent, retention, deletion, residency", "GDPR and India's DPDP Act", "audit trails, documentation, data lineage"],
      build: "A one-page data and privacy note for Project 3: what is stored, for how long, and who can see it.",
      maths: [],
    },
  ] satisfies Chapter[],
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
  ] satisfies MathsNote[],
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
  glossary: {
    model: "A program that has learned patterns from a huge amount of text, and uses them to predict what text should come next.",
    token: "A small piece of text, often part of a word, that a model reads and writes one at a time.",
    embedding: "A list of numbers that stands for the meaning of a piece of text. Texts that mean similar things get lists that point in a similar direction.",
    vector: "A list of numbers, which you can picture as an arrow pointing somewhere in space.",
    chunk: "A short passage cut from a longer document, small enough to search for and quote on its own.",
    index: "A structure that lets a database find matching rows quickly, without reading every row.",
    prompt: "Everything sent to a model in one request: the instructions, any documents, and the question.",
    retrieval: "Finding the passages that are relevant to a question before asking the model to answer it.",
    rag: "Retrieval-augmented generation: look up the relevant passages first, then give them to the model with the question.",
    "cosine similarity": "How closely two vectors point the same way: 1 means the same direction, 0 means unrelated.",
    bm25: "A classic way to score documents by the words they share with a search, giving rare words more weight.",
    reranker: "A slower, more careful model that reorders a short list of search results so the best come first.",
    "row-level security": "A database rule that decides, row by row, who is allowed to read or change it.",
    agent: "A program that gives a model tools and runs it in a loop: the model picks an action, the code carries it out, and the result goes back in until the goal is met.",
    "tool call": "A structured request from a model to run one of your functions, with arguments filled in. Your code decides whether to run it.",
    mcp: "Model Context Protocol: an open standard for offering tools and data to any AI application, so one server works with many clients.",
    "prompt injection": "Text that tries to give a model new instructions, typed by a user or hidden in a document, web page or tool result the model reads.",
    "semantic cache": "A cache that matches a new question to an earlier one by meaning, not exact wording, and reuses the earlier answer.",
    "vision encoder": "The part of a multimodal model that turns an image into a sequence of embeddings the language model can read like tokens.",
    "fine-tuning": "Training an existing model a little more on your own examples, so its weights change to fit a task or format.",
    lora: "Low-rank adaptation: fine-tuning that freezes the model and trains two small matrices per layer whose product is the change.",
    "golden set": "A fixed collection of inputs with known good answers, rerun after every change to see whether quality went up or down.",
    "llm as judge": "Using a model to grade another model's answers against written criteria, checked against human grades before it is trusted.",
    trace: "The record of one request's journey through a system, made of nested spans, so you can see where its time and money went.",
    span: "One timed step inside a trace, with its start, its length and what happened in it.",
    "canary release": "Sending a new version a small share of traffic first, and widening it only while errors, quality and speed stay within limits.",
    backpressure: "Slowing or refusing new work when a system is full, instead of accepting more than it can finish.",
    idempotency: "The property that doing the same request twice has the same effect as doing it once, so retries are safe.",
    "data lineage": "A record of where each piece of data came from and what was built from it, so it can be traced, corrected or deleted.",
    "context window": "The most text a model can take in at once, counted in tokens: the prompt and the answer together.",
  },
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
    { n: 1, name: "Knowledge assistant", what: "Upload documents, parse, chunk, embed into pgvector, answer with citations and per-document permissions." },
    { n: 2, name: "Research and workflow agent", what: "Project 1 plus an orchestration graph, tools, web search, MCP, memory and human approval." },
    { n: 3, name: "Production AI product", what: "Project 2 plus a web front end, an API, Redis, routing, guardrails, evals, tracing, containers and CI/CD." },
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

