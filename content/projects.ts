export type Project = {
  slug: string;
  title: string;
  oneLiner: string;
  problem: string;
  architecture: string;
  stack: string[];
  highlights: string[];
  metric: { label: string; value: string } | null;
  repoUrl: string;
  liveUrl: string | null;
  showcase: {
    name: string;
    summary: string;
    contribution: string;
    evidence: string;
    evidenceUrl: string;
    liveNote?: string;
    screenshot?: { src: string; alt: string; caption: string };
  };
};

export const projectsCopy = {
  listingIntro: "Selected backend and AI systems work.",
  selectorLabel: "Choose a project",
  contributionHeading: "My engineering",
  evidenceHeading: "Engineering evidence",
  sourceLabel: "GitHub Repository",
  caseStudyLabel: "Case Study",
  liveLabel: "Live Demo",
  evidenceLink: "Read the evidence",
  screenshotHeading: "Product workspace",
  highlightsHeading: "Highlights",
  metricHeading: "Metric",
  noResultNote: "No measured result provided yet.",
  pipelineQueueLabel: "PostgreSQL · persisted workflow and retry state",
  nodes: {
    support: ["FastAPI", "LangGraph", "Policy checks", "Tools + state"],
    ghostapply: ["Hunt", "Match", "Research", "Prepare"],
    kritique: ["Client", "API + queue", "LLM review", "SSE results"],
    collabcode: ["Editor clients", "Yjs CRDT", "Socket.io", "Judge0"],
    urlShortener: ["Client", "Express API", "Base62 + cache", "PostgreSQL"],
  },
  nodeDescriptions: {
    support: [
      "Signed sessions",
      "Gemini / Groq",
      "Human review if needed",
      "PostgreSQL",
    ],
    ghostapply: [
      "Employer sources",
      "Hybrid retrieval",
      "Source evidence",
      "Candidate review",
    ],
    kritique: [
      "Starts a review",
      "Bull / Redis jobs",
      "Reviews code",
      "Streams the result",
    ],
    collabcode: [
      "Shared editing",
      "Conflict-free changes",
      "WebSocket transport",
      "Runs code",
    ],
    urlShortener: [
      "Short-link request",
      "Layered handlers",
      "In-memory lookups",
      "Persistent records",
    ],
  },
  diagramNotes: {
    support: "Policy authorizes tools · risky actions require human approval",
    ghostapply:
      "PostgreSQL persists progress · candidate controls applications",
    kritique: "Circuit breaker · Redis fallback",
    collabcode: "Judge0 supports execution in multiple languages",
    urlShortener: "Base62 identifiers · in-memory cache · stateless API",
  },
} as const;

export const projects: Project[] = [
  {
    slug: "support-resolution-agent",
    title: "Support resolution agent",
    oneLiner:
      "A support resolution workflow with deterministic policies and human approval.",
    problem:
      "Customer support resolution needs policy enforcement and human review for risky actions.",
    architecture:
      "FastAPI routes signed sessions into LangGraph. Gemini and Groq propose actions; deterministic policy checks and human approval gate database tools. PostgreSQL stores conversations and resumable state. Diagram: support-resolution-agent.",
    stack: [
      "Python",
      "FastAPI",
      "LangGraph",
      "Gemini",
      "Groq",
      "PostgreSQL",
      "Docker",
    ],
    highlights: [
      "Deterministic policy engine",
      "Human approval step",
      "Offline tests",
      "19-ticket eval suite",
      "Demo UI",
    ],
    metric: null,
    repoUrl: "https://github.com/Saurabh-Code88/AI-customer-support",
    liveUrl: "https://ai-customer-support-0j1q.onrender.com/",
    showcase: {
      name: "Northstar",
      summary:
        "Stateful customer support with policy-checked actions and human approval.",
      contribution:
        "Built the workflow, deterministic policy checks, transactional refund safeguards and resumable conversation state.",
      evidence:
        "Repository records offline tests and mocked evaluations. Refunds recheck eligibility in the transaction; retries use idempotency safeguards.",
      evidenceUrl: "https://github.com/Saurabh-Code88/Northstar#verification",
      liveNote:
        "Public demo uses synthetic data and simulated workflows. Real AI execution requires private reviewer access.",
      screenshot: {
        src: "https://raw.githubusercontent.com/Saurabh-Code88/Northstar/main/docs/screenshots/customer-workspace.png",
        alt: "Northstar customer support workspace with synthetic customer scenarios",
        caption:
          "Repository screenshot using disposable synthetic data, not production metrics.",
      },
    },
  },
  {
    slug: "ghostapply",
    title: "GhostApply: agentic job search engine",
    oneLiner:
      "An agentic job search engine built around a fault-tolerant four-stage pipeline.",
    problem:
      "Early-career candidates need to separate relevant roles from eligibility conflicts before spending time on applications.",
    architecture:
      "Hunt, Match, Research and Prepare run with PostgreSQL-backed progress and retry state. Local MiniLM embeddings and PostgreSQL full-text search combine with pgvector ranking; Groq is optional. Candidates control submission. Diagram: ghostapply-pipeline.",
    stack: [
      "React",
      "Node.js",
      "Express",
      "PostgreSQL",
      "pgvector",
      "Prisma",
      "Groq",
      "Docker",
    ],
    highlights: [
      "Hybrid retrieval with local embeddings, full-text search and pgvector",
      "Persisted workflow runs, partial failures and retry state",
      "JWT authentication",
      "CI/CD",
    ],
    metric: null,
    repoUrl: "https://github.com/Saurabh-Code88/GhostApply",
    liveUrl: "https://ghostapply-lrte.onrender.com/",
    showcase: {
      name: "GhostApply",
      summary:
        "Evidence-grounded job discovery, eligibility matching and application preparation.",
      contribution:
        "Built durable orchestration, incremental retrieval indexing and eligibility-aware matching with human-controlled preparation.",
      evidence:
        "Release records constrained-runtime acceptance and migration rehearsals. Retrieval falls back when optional generation fails; owner-scoped access protects records.",
      evidenceUrl:
        "https://github.com/Saurabh-Code88/GhostApply#production-release",
      liveNote:
        "Private beta. Public registration is disabled; access requires an existing account.",
      screenshot: {
        src: "https://raw.githubusercontent.com/Saurabh-Code88/GhostApply/main/docs/screenshots/v4/discover.png",
        alt: "GhostApply discovery workspace showing employer-source job search and filters",
        caption:
          "Actual v4 repository capture. Listings and counts are point-in-time observations.",
      },
    },
  },
  {
    slug: "kritique",
    title: "Kritique: AI code review",
    oneLiner:
      "An asynchronous AI code review service that streams results to the client.",
    problem:
      "LLM inference time can exceed API response time, so review jobs run asynchronously and stream results over SSE.",
    architecture:
      "API enqueues review jobs on Bull/Redis so API latency is decoupled from LLM inference time; results stream to the client over SSE; a circuit breaker with Redis fallback handles upstream outages. Diagram: kritique-review-flow.",
    stack: [
      "Node.js",
      "Express",
      "React",
      "PostgreSQL",
      "Prisma",
      "Redis",
      "Bull",
      "SSE",
      "Docker",
    ],
    highlights: [
      "10 languages",
      "Severity-classified feedback",
      "Persistent review history",
      "20 concurrent review jobs without request drops",
    ],
    metric: {
      label: "First token and perceived latency",
      value:
        "First token in 800 ms vs. 8–12 s for a full response (about 70% lower perceived latency)",
    },
    repoUrl: "https://github.com/Saurabh-Code88/KRITIQUE",
    liveUrl: null,
    showcase: {
      name: "Kritique",
      summary:
        "Queued AI code reviews with results streamed back as they arrive.",
      contribution:
        "Built the asynchronous review path: API jobs, Bull workers, Redis pub/sub and SSE delivery with persistent review history.",
      evidence:
        "Separate workers decouple inference from HTTP requests. Existing portfolio latency and concurrency measurements are local observations, not a service guarantee.",
      evidenceUrl: "https://github.com/Saurabh-Code88/KRITIQUE#architecture",
    },
  },
  {
    slug: "collabcode",
    title: "CollabCode: real-time collaborative editor",
    oneLiner:
      "A real-time collaborative editor with conflict-free shared editing and code execution.",
    problem:
      "Multiple clients need conflict-free shared edits over WebSockets, with code execution in multiple languages.",
    architecture:
      "Yjs CRDT keeps edits conflict-free across clients over WebSockets; Judge0 executes code in multiple languages. Diagram: collabcode-realtime-editing.",
    stack: [
      "React",
      "Node.js",
      "Yjs (CRDT)",
      "Socket.io",
      "Monaco Editor",
      "Judge0",
      "Groq",
      "Redis",
    ],
    highlights: [
      "Presence awareness",
      "Personal and Interview modes",
      "AI hints",
    ],
    metric: null,
    repoUrl: "https://github.com/Saurabh-Code88/collab-code",
    liveUrl: "https://collab-code-s8vw.vercel.app/",
    showcase: {
      name: "CollabCode",
      summary:
        "Shared code editing and execution for personal work and technical interviews.",
      contribution:
        "Integrated Yjs document sync, Socket.io transport and Judge0 execution with presence and mode-specific AI assistance.",
      evidence:
        "Yjs merges concurrent edits. The repository documents Redis-backed room persistence and server-enforced AI restrictions in interview mode; no load benchmark is claimed here.",
      evidenceUrl: "https://github.com/Saurabh-Code88/collab-code#-features",
    },
  },
  {
    slug: "distributed-url-shortener",
    title: "Distributed URL shortener",
    oneLiner:
      "A distributed URL shortener with cache-first reads and a stateless design.",
    problem:
      "Read-heavy short-link redirects need stable identifiers, persistent destinations and efficient lookups.",
    architecture:
      "Layered Express handlers store destinations in PostgreSQL through Prisma. Base62 encodes unique database IDs; an in-memory cache supports lookups. Redis and rate limiting are extension points, not implemented guarantees. Diagram: url-shortener-cache-flow.",
    stack: ["Node.js", "Express", "PostgreSQL", "Prisma"],
    highlights: [],
    metric: null,
    repoUrl: "https://github.com/Saurabh-Code88/Distributed-URL-shortner",
    liveUrl: null,
    showcase: {
      name: "URL shortener",
      summary:
        "Short links and persistent redirects through a layered backend service.",
      contribution:
        "Built the routes, controllers and services around Base62 identifiers, Prisma storage and a lookup cache.",
      evidence:
        "Database IDs provide the basis for unique Base62 codes. The repository documents the read-optimized design; no published performance benchmark is available.",
      evidenceUrl:
        "https://github.com/Saurabh-Code88/Distributed-URL-shortner#-system-design-overview",
    },
  },
];
