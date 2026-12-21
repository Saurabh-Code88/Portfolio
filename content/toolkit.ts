export const toolkitCopy = {
  eyebrow: "Tools I build with",
  heading: "A practical backend toolkit",
  intro:
    "Grouped by the work they help me do, from model workflows to reliable delivery.",
  groups: [
    {
      name: "Backend and AI",
      note: "Build the product layer",
      tools: [
        "Node.js",
        "Python",
        "JavaScript",
        "Express",
        "FastAPI",
        "LangGraph",
        "Groq",
        "Gemini",
      ],
    },
    {
      name: "Data and retrieval",
      note: "Store, retrieve and reason",
      tools: ["PostgreSQL", "Redis", "pgvector", "Prisma"],
    },
    {
      name: "Queues and realtime",
      note: "Keep long-running work moving",
      tools: ["Bull", "Socket.io", "SSE", "Yjs", "Playwright"],
    },
    {
      name: "Product and execution",
      note: "Package and run systems",
      tools: ["React", "Docker", "Judge0", "CI/CD", "Monaco Editor"],
    },
  ],
} as const;

/** Cinematic grouping of the same verified skills; legacy layouts keep toolkitCopy. */
export const cinematicToolkitColumns = [
  [
    {
      name: "Programming languages",
      note: "Application and agent workflows",
      tools: ["Python", "JavaScript"],
    },
    {
      name: "Backend engineering",
      note: "APIs, queues and real-time systems",
      tools: ["Node.js", "Express", "FastAPI", "Bull", "Socket.io", "SSE"],
    },
    {
      name: "Databases and retrieval",
      note: "Persistence, caching and vector search",
      tools: ["PostgreSQL", "Redis", "Prisma", "pgvector"],
    },
  ],
  [
    {
      name: "Frontend engineering",
      note: "Interfaces and shared editing",
      tools: ["React", "Monaco Editor", "Yjs"],
    },
    {
      name: "AI and machine learning",
      note: "Agent workflows and model integration",
      tools: ["LangGraph", "Groq", "Gemini"],
    },
    {
      name: "Development tools",
      note: "Delivery, testing and code execution",
      tools: ["Docker", "CI/CD", "Playwright", "Judge0"],
    },
  ],
] as const;
