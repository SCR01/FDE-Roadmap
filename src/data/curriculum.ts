import { Chapter } from "../types";

export const TOTAL_CHECKPOINTS = 24;
export const X_PROFILE_HANDLE = "@SCR01111";
export const X_PROFILE_URL = "https://x.com/SCR01111";

export const CURRICULUM_CHAPTERS: Chapter[] = [
  {
    id: "chapter-01",
    number: "01",
    shortTitle: "Engineering foundations",
    title: "Engineering foundations",
    timeline: "Week 1",
    focusArea: "Systems fluency & operational rigor",
    objective:
      "Build the core computer science, Linux, networking, and version-control habits that let you step into an unfamiliar enterprise environment and debug calmly under pressure.",
    introParagraph:
      "Forward Deployed Engineers rarely inherit greenfield repositories. You walk into legacy networks, partial documentation, and real production traffic on day two. Strong fundamentals compress the time between landing on a problem and forming a trustworthy hypothesis.",
    fieldNote:
      "The fastest engineers in the room are usually the ones who read HTTP headers, inspect DNS resolution, and check process logs before rewriting a single line of application code.",
    resources: [
      {
        id: "r1-1",
        title: "The Twelve-Factor App",
        source: "12factor.net",
        type: "Essay",
        url: "https://12factor.net/",
        note: "The canonical mental model for portable, configuration-driven services that move cleanly from laptop to production.",
      },
      {
        id: "r1-2",
        title: "Missing Semester of Your CS Education",
        source: "MIT CSAIL",
        type: "Guide",
        url: "https://missing.csail.mit.edu/",
        note: "Practical shell scripting, SSH workflows, Git internals, debugging tools, and profiling you will use every single week.",
      },
      {
        id: "r1-3",
        title: "High Performance Browser Networking (Primer on TCP, TLS, HTTP)",
        source: "hpbn.co",
        type: "Guide",
        url: "https://hpbn.co/",
        note: "Clear explanations of latency, handshakes, proxies, and why customer firewalls break naive assumptions.",
      },
    ],
    build: {
      title: "Production Diagnostic Kit",
      summary:
        "Create a clean, portable CLI diagnostic repository that verifies network reachability, TLS certificates, DNS records, environment variables, and service health endpoints against any target host, outputting structured JSON and human-readable summaries.",
      deliverables: [
        "Shell or Python CLI supporting --url, --timeout, and --json flags",
        "Automated GitHub Actions workflow running linting and unit tests",
        "Concise README with a troubleshooting playbook for common 4xx/5xx and TLS errors",
      ],
      stack: "Bash, Git, curl/dig, GitHub Actions, Make",
      estimatedTime: "6–8 hours",
    },
    checkpoints: [
      {
        id: "ch01-c1",
        label: "Trace a full HTTP request lifecycle from DNS lookup through TLS handshake to response headers on a live endpoint.",
      },
      {
        id: "ch01-c2",
        label: "Use Git rebasing, bisect, and clean pull-request history to isolate and revert a simulated regression.",
      },
      {
        id: "ch01-c3",
        label: "Ship the Production Diagnostic Kit repo with deterministic tests and zero hardcoded environment values.",
      },
    ],
  },
  {
    id: "chapter-02",
    number: "02",
    shortTitle: "Python, APIs & backend",
    title: "Python, APIs and backend engineering",
    timeline: "Weeks 2–3",
    focusArea: "Typed services & resilient integrations",
    objective:
      "Design typed, observable backend services that connect reliably to messy external APIs, enforce strict data contracts, and persist state safely in relational databases.",
    introParagraph:
      "Most real-world deployments live or die at the integration boundary. Your backend must tolerate flaky webhooks, inconsistent vendor schemas, rate limits, and partial retries without corrupting customer data or silently dropping records.",
    fieldNote:
      "Treat every third-party payload as untrusted input. Validate at the edge with strict schemas, design every write to be idempotent, and log correlation IDs from the start.",
    resources: [
      {
        id: "r2-1",
        title: "FastAPI Official Documentation & User Guide",
        source: "fastapi.tiangolo.com",
        type: "Docs",
        url: "https://fastapi.tiangolo.com/",
        note: "Industry-standard typed Python framework for building OpenAPI-documented REST and streaming services quickly.",
      },
      {
        id: "r2-2",
        title: "Pydantic v2 Validation & Serialization",
        source: "docs.pydantic.dev",
        type: "Docs",
        url: "https://docs.pydantic.dev/",
        note: "Runtime schema enforcement for messy enterprise payloads, configuration files, and structured AI outputs.",
      },
      {
        id: "r2-3",
        title: "PostgreSQL Tutorial & Indexing Documentation",
        source: "postgresql.org",
        type: "Docs",
        url: "https://www.postgresql.org/docs/current/indexes.html",
        note: "Master relational modeling, transactions, B-tree/GIN indexes, and reading EXPLAIN ANALYZE output.",
      },
      {
        id: "r2-4",
        title: "Stripe Engineering: Designing Robust and Predictable APIs with Idempotency",
        source: "stripe.com/blog",
        type: "Essay",
        url: "https://stripe.com/blog/idempotency",
        note: "A timeless field manual on making mutating backend endpoints safe to retry over unreliable networks.",
      },
    ],
    build: {
      title: "Idempotent Webhook & Data Ingestion Service",
      summary:
        "Build a typed FastAPI service backed by PostgreSQL that receives simulated enterprise event webhooks, verifies HMAC signatures, deduplicates retries via idempotency keys, queues background processing, and exposes clean status endpoints.",
      deliverables: [
        "FastAPI service with strict Pydantic v2 request/response models and OpenAPI schema",
        "PostgreSQL migrations with composite unique constraints and indexed audit log table",
        "Structured JSON logging with request correlation IDs and graceful retry backoff",
      ],
      stack: "Python 3.12, FastAPI, Pydantic v2, PostgreSQL, SQLAlchemy, pytest",
      estimatedTime: "10–14 hours",
    },
    checkpoints: [
      {
        id: "ch02-c1",
        label: "Implement HMAC signature verification and idempotency keys so duplicate requests never double-write.",
      },
      {
        id: "ch02-c2",
        label: "Optimize a slow relational query using EXPLAIN ANALYZE and verify the speedup with an explicit index.",
      },
      {
        id: "ch02-c3",
        label: "Reach 85%+ integration test coverage covering validation failures, timeouts, and concurrent retries.",
      },
    ],
  },
  {
    id: "chapter-03",
    number: "03",
    shortTitle: "LLMs & AI engineering",
    title: "LLMs and AI application engineering",
    timeline: "Weeks 4–5",
    focusArea: "Reliable model systems & evaluations",
    objective:
      "Move beyond prompt tinkering to build deterministic, evaluated, cost-aware AI features with structured outputs, streaming interfaces, and measurable quality gates.",
    introParagraph:
      "Anyone can record a compelling two-minute demo with a frontier model. A Forward Deployed Engineer gets hired to make that system pass 98% of messy customer edge cases on Tuesday morning without blowing the latency or token budget.",
    fieldNote:
      "Write your evaluation harness before tuning your prompt. If you cannot measure whether a change made the system better across fifty real examples, you are guessing in production.",
    resources: [
      {
        id: "r3-1",
        title: "OpenAI API Documentation: Structured Outputs & Streaming",
        source: "platform.openai.com",
        type: "Docs",
        url: "https://platform.openai.com/docs/guides/structured-outputs",
        note: "Learn JSON Schema constrained generation, streaming responses, and reliable parsing patterns.",
      },
      {
        id: "r3-2",
        title: "Google Gemini API Developer Guide",
        source: "ai.google.dev",
        type: "Docs",
        url: "https://ai.google.dev/gemini-api/docs",
        note: "Multimodal inputs, long-context workflows, structured generation, and latency/cost tiering across model families.",
      },
      {
        id: "r3-3",
        title: "Hamel Husain: Your AI Product Needs Evals",
        source: "hamel.dev",
        type: "Essay",
        url: "https://hamel.dev/blog/posts/evals/",
        note: "The single most pragmatic blueprint for error analysis, golden datasets, and automated regression checks.",
      },
    ],
    build: {
      title: "Structured Triage Engine with Golden Eval Suite",
      summary:
        "Build a backend classification and extraction pipeline that transforms unstructured customer support tickets into strictly typed JSON records (severity, category, affected component, recommended next step) paired with a reproducible evaluation script.",
      deliverables: [
        "Extraction pipeline supporting model fallback, token accounting, and latency timing",
        "Golden dataset of 40 realistic tickets (including ambiguous and adversarial cases)",
        "Automated eval CLI comparing accuracy, schema compliance, and cost across two prompts or models",
      ],
      stack: "Python, Pydantic, LLM SDK, AsyncIO, CSV/JSONL eval reports",
      estimatedTime: "10–12 hours",
    },
    checkpoints: [
      {
        id: "ch03-c1",
        label: "Enforce schema-valid structured outputs with automatic retry and clear fallback behavior on malformed responses.",
      },
      {
        id: "ch03-c2",
        label: "Assemble a 40-case golden dataset containing edge cases and run automated pass/fail regression scoring.",
      },
      {
        id: "ch03-c3",
        label: "Document measured p50/p95 latency and estimated cost per 1,000 requests comparing two model configurations.",
      },
    ],
  },
  {
    id: "chapter-04",
    number: "04",
    shortTitle: "RAG & vector retrieval",
    title: "RAG, vector databases and retrieval",
    timeline: "Weeks 6–7",
    focusArea: "Grounded knowledge & citation quality",
    objective:
      "Architect hybrid retrieval pipelines that ground answers strictly in customer documents, respect document permissions, and surface verifiable source citations.",
    introParagraph:
      "In enterprise settings, hallucination is rarely a model problem — it is a retrieval problem. Bad chunking, missing metadata filters, ignored tables, and stale indexes silently ruin answer quality long before the LLM writes a single token.",
    fieldNote:
      "Start with hybrid search (BM25 lexical + dense embeddings) plus metadata filtering and a reranker. Dense-only vector search routinely fails on exact SKUs, policy numbers, and error codes.",
    resources: [
      {
        id: "r4-1",
        title: "pgvector: Open-Source Vector Similarity Search for Postgres",
        source: "github.com/pgvector",
        type: "Repository",
        url: "https://github.com/pgvector/pgvector",
        note: "Why keeping relational metadata, access permissions, and embeddings inside one Postgres instance simplifies operations.",
      },
      {
        id: "r4-2",
        title: "Anthropic: Contextual Retrieval",
        source: "anthropic.com",
        type: "Essay",
        url: "https://www.anthropic.com/news/contextual-retrieval",
        note: "Concrete benchmarks showing how contextual chunk headers and hybrid BM25 reduce retrieval failure rates dramatically.",
      },
      {
        id: "r4-3",
        title: "Elasticsearch / BM25 & Hybrid Retrieval Overview",
        source: "elastic.co",
        type: "Guide",
        url: "https://www.elastic.co/guide/en/elasticsearch/reference/current/knn-search.html",
        note: "Understand lexical scoring, Reciprocal Rank Fusion (RRF), and approximate nearest neighbor tradeoffs.",
      },
    ],
    build: {
      title: "Permission-Aware Hybrid Document Assistant",
      summary:
        "Ingest a collection of technical handbooks, changelogs, and policy PDFs/Markdown files into PostgreSQL with pgvector and full-text search. Build a query API that filters by tenant/role, fuses lexical and semantic scores, and returns cited answers with exact chunk excerpts.",
      deliverables: [
        "Incremental ingestion pipeline with deterministic document hashing and layout-aware chunking",
        "Hybrid retrieval SQL combining tsvector BM25 ranking with pgvector cosine similarity via RRF",
        "Retrieval benchmark measuring Recall@5 and MRR across 25 written queries before and after tuning",
      ],
      stack: "PostgreSQL, pgvector, Python, Markdown/PDF parser, reranker",
      estimatedTime: "12–16 hours",
    },
    checkpoints: [
      {
        id: "ch04-c1",
        label: "Compare vector-only retrieval against hybrid BM25 + vector retrieval on exact-term queries and measure Recall@5.",
      },
      {
        id: "ch04-c2",
        label: "Enforce document-level access filters directly inside the retrieval query so unauthorized chunks never reach the prompt.",
      },
      {
        id: "ch04-c3",
        label: "Return inline source citations mapping every factual claim back to an exact document section and snippet.",
      },
    ],
  },
  {
    id: "chapter-05",
    number: "05",
    shortTitle: "Agents & orchestration",
    title: "AI agents and tool orchestration",
    timeline: "Week 8",
    focusArea: "Bounded autonomy & human control",
    objective:
      "Design reliable multi-step workflows that combine LLM reasoning with typed tool calls, explicit state machines, approval checkpoints, and strict execution guardrails.",
    introParagraph:
      "Unconstrained autonomous loops look impressive on Twitter and fail unpredictably in enterprise workflows. Production agents succeed because the surrounding harness constrains state transitions, validates every tool argument, and keeps humans in the loop for irreversible actions.",
    fieldNote:
      "Choose the simplest control flow that solves the task. A deterministic workflow with one smart model call almost always beats a recursive five-agent loop on latency, debuggability, and reliability.",
    resources: [
      {
        id: "r5-1",
        title: "Anthropic: Building Effective Agents",
        source: "anthropic.com",
        type: "Essay",
        url: "https://www.anthropic.com/engineering/building-effective-agents",
        note: "Essential taxonomy distinguishing predictable workflows from autonomous loops, with crisp guidance on when to escalate.",
      },
      {
        id: "r5-2",
        title: "Model Context Protocol (MCP) Specification",
        source: "modelcontextprotocol.io",
        type: "Spec",
        url: "https://modelcontextprotocol.io/introduction",
        note: "Standardized interface for exposing internal data sources, APIs, and safe tool schemas to AI applications.",
      },
      {
        id: "r5-3",
        title: "Temporal Architecture & Durable Execution Guide",
        source: "docs.temporal.io",
        type: "Docs",
        url: "https://docs.temporal.io/",
        note: "Mental model for long-running stateful workflows, retries, timeouts, and human-in-the-loop pause/resume semantics.",
      },
    ],
    build: {
      title: "Guarded Operations Copilot with Approval Gates",
      summary:
        "Create a tool-using backend workflow that investigates a simulated incident by reading logs, checking database status, and querying runbooks — then drafts a remediation action that pauses cleanly for explicit human confirmation before executing.",
      deliverables: [
        "Typed tool registry exposing read-only diagnostic tools and one gated write action",
        "Bounded execution loop with step budget, cycle detection, and full trace persistence",
        "Approval checkpoint endpoint that resumes or cancels paused runs safely",
      ],
      stack: "Python, MCP/function calling, SQLite/Postgres state log, REST API",
      estimatedTime: "10–12 hours",
    },
    checkpoints: [
      {
        id: "ch05-c1",
        label: "Implement strict argument validation and a hard maximum step budget across every tool-calling run.",
      },
      {
        id: "ch05-c2",
        label: "Persist a replayable execution trace capturing every model decision, tool input, tool output, and latency span.",
      },
      {
        id: "ch05-c3",
        label: "Demonstrate a human-in-the-loop gate where a destructive action halts cleanly until explicitly approved or rejected.",
      },
    ],
  },
  {
    id: "chapter-06",
    number: "06",
    shortTitle: "Cloud & distributed systems",
    title: "Cloud, deployment and distributed systems",
    timeline: "Weeks 9–10",
    focusArea: "Containers, observability & resilience",
    objective:
      "Package, deploy, monitor, and harden multi-service systems inside customer cloud accounts using containers, Infrastructure as Code, OpenTelemetry, and safe rollout practices.",
    introParagraph:
      "A model running on localhost has zero business value. Forward Deployed Engineers bridge the last mile: private VPCs, IAM least-privilege policies, container hardening, CI/CD pipelines, alert thresholds, and incident runbooks customers can actually operate.",
    fieldNote:
      "Design every deployment so a customer engineer can understand how to restart it, rotate its secrets, inspect its traces, and roll back a bad release at 2:00 a.m. without calling you.",
    resources: [
      {
        id: "r6-1",
        title: "Docker Official Documentation & Multi-Stage Builds",
        source: "docs.docker.com",
        type: "Docs",
        url: "https://docs.docker.com/build/building/multi-stage/",
        note: "Build small, reproducible, non-root container images suitable for security-reviewed enterprise environments.",
      },
      {
        id: "r6-2",
        title: "OpenTelemetry Concepts & Instrumentation Docs",
        source: "opentelemetry.io",
        type: "Docs",
        url: "https://opentelemetry.io/docs/concepts/",
        note: "Vendor-neutral tracing, metrics, and log correlation across API gateways, workers, and LLM calls.",
      },
      {
        id: "r6-3",
        title: "Google Site Reliability Engineering (Free Online Book)",
        source: "sre.google",
        type: "Guide",
        url: "https://sre.google/sre-book/table-of-contents/",
        note: "Foundational chapters on SLOs, error budgets, cascading failures, and blameless postmortems.",
      },
      {
        id: "r6-4",
        title: "Terraform / OpenTofu Infrastructure Basics",
        source: "developer.hashicorp.com",
        type: "Docs",
        url: "https://developer.hashicorp.com/terraform/docs",
        note: "Reproducible cloud provisioning so dev, staging, and customer environments never drift silently.",
      },
    ],
    build: {
      title: "Observed Multi-Service Deployment Stack",
      summary:
        "Containerize your API, worker, and PostgreSQL/pgvector database with non-root multi-stage Dockerfiles, wire OpenTelemetry traces and RED metrics (Rate, Errors, Duration), and deploy to a public cloud environment with automated rollback.",
      deliverables: [
        "Hardened Docker Compose and production deployment manifest with health/readiness probes",
        "Distributed tracing showing end-to-end latency breakdown across API, retrieval, and model call",
        "One-page SLO & incident runbook defining alert thresholds and rollback procedure",
      ],
      stack: "Docker, Cloud Run / Fly.io / AWS, OpenTelemetry, Terraform, GitHub Actions",
      estimatedTime: "12–16 hours",
    },
    checkpoints: [
      {
        id: "ch06-c1",
        label: "Ship minimal multi-stage container images running as a non-root user with zero secrets baked into layers.",
      },
      {
        id: "ch06-c2",
        label: "Trace a live request end-to-end from ingress through database query and external API call in an observability dashboard.",
      },
      {
        id: "ch06-c3",
        label: "Execute a simulated bad deployment, trigger your readiness failure or alert, and roll back cleanly in under 5 minutes.",
      },
    ],
  },
  {
    id: "chapter-07",
    number: "07",
    shortTitle: "Customer engineering",
    title: "Customer engineering and problem solving",
    timeline: "Week 11",
    focusArea: "Discovery, scoping & executive clarity",
    objective:
      "Translate ambiguous business pain into sharp technical architectures, earn trust from skeptical stakeholders, and run tight weekly deployment loops that compound real adoption.",
    introParagraph:
      "This is the multiplier that separates a strong backend engineer from a world-class Forward Deployed Engineer. Most failed field deployments do not crash with a stack trace — they fail because the team solved a slightly wrong problem nobody actually needed.",
    fieldNote:
      "Spend the first forty-eight hours shadowing the operator who actually lives inside the spreadsheet, ERP, or queue every day. Watch what they click, not just what the VP describes.",
    resources: [
      {
        id: "r7-1",
        title: "The Mom Test (Summary & Field Principles)",
        source: "momtestbook.com",
        type: "Guide",
        url: "https://www.momtestbook.com/",
        note: "How to ask discovery questions that uncover real workflows and budget priorities instead of polite compliments.",
      },
      {
        id: "r7-2",
        title: "Pragmatic Engineer: Writing Technical Design Docs",
        source: "blog.pragmaticengineer.com",
        type: "Essay",
        url: "https://newsletter.pragmaticengineer.com/",
        note: "How clear one-pagers, explicit tradeoffs, and non-goals align product, security, and engineering leaders fast.",
      },
      {
        id: "r7-3",
        title: "Stripe Press & Editorial Technical Communication Patterns",
        source: "stripe.com/docs",
        type: "Guide",
        url: "https://docs.stripe.com/",
        note: "Study how precision writing, progressive disclosure, and runnable examples reduce friction for technical buyers.",
      },
    ],
    build: {
      title: "Customer Discovery & Deployment Blueprint",
      summary:
        "Pick a concrete operational bottleneck (e.g., freight invoice reconciliation, clinical prior authorization, or security questionnaire triage) and author a complete field engagement package: discovery notes, crisp 2-page RFC, phased rollout plan, and executive readout.",
      deliverables: [
        "Problem statement quantifying baseline cycle time, error rate, and business impact",
        "2-page technical RFC detailing data flows, security boundaries, failure modes, and non-goals",
        "Week-by-week pilot plan with explicit success criteria and user adoption metrics",
      ],
      stack: "Markdown, architecture diagrams (Excalidraw / Mermaid), spreadsheet ROI model",
      estimatedTime: "6–8 hours",
    },
    checkpoints: [
      {
        id: "ch07-c1",
        label: "Write a crisp 2-page technical RFC with explicit assumptions, security constraints, and a clear 'Out of Scope' section.",
      },
      {
        id: "ch07-c2",
        label: "Record a 3-minute walkthrough demo focused strictly on customer workflow outcomes rather than internal framework jargon.",
      },
      {
        id: "ch07-c3",
        label: "Draft a pilot success scorecard pairing one technical metric (latency/accuracy) with one business metric (hours saved).",
      },
    ],
  },
  {
    id: "chapter-08",
    number: "08",
    shortTitle: "Capstone & FDE portfolio",
    title: "Production capstone and FDE portfolio",
    timeline: "Week 12",
    focusArea: "End-to-end proof of deployed impact",
    objective:
      "Unite backend engineering, hybrid retrieval, guarded orchestration, cloud observability, and crisp communication into one publicly verifiable production system.",
    introParagraph:
      "Hiring managers for Forward Deployed roles do not skim lists of tutorials. They look for proof that you can own an ambiguous problem end to end, make disciplined engineering tradeoffs, ship it live, and explain the architecture like a partner.",
    fieldNote:
      "One deeply engineered, deployed capstone with a real URL, honest eval numbers, an architecture diagram, and a short failure-analysis postmortem outweighs ten unfinished weekend demos.",
    resources: [
      {
        id: "r8-1",
        title: "Architecture Decision Records (ADRs)",
        source: "adr.github.io",
        type: "Guide",
        url: "https://adr.github.io/",
        note: "Document why you chose specific tools, databases, and tradeoffs so reviewers see senior engineering judgment.",
      },
      {
        id: "r8-2",
        title: "Writing a Great Postmortem / Engineering Case Study",
        source: "sre.google",
        type: "Essay",
        url: "https://sre.google/sre-book/postmortem-culture/",
        note: "Sharing what broke during deployment and how you hardened it builds more credibility than pretending it was effortless.",
      },
      {
        id: "r8-3",
        title: "README Driven Development",
        source: "tom.preston-werner.com",
        type: "Essay",
        url: "https://tom.preston-werner.com/2010/08/23/readme-driven-development.html",
        note: "Frame your capstone repository so an interviewer grasps the problem, architecture, and live proof in 30 seconds.",
      },
    ],
    build: {
      title: "Live Deployed End-to-End Field System",
      summary:
        "Combine your earlier modules into one cohesive, live deployed web application solving a real industry workflow — complete with authentication or tenant scoping, grounded RAG with citations, guarded tool actions, automated evaluation metrics, and a crisp case study.",
      deliverables: [
        "Live public deployment URL with clean interactive interface and sample workspace data",
        "Architecture diagram, 3 Architecture Decision Records (ADRs), and honest eval results",
        "Concise portfolio case study and 4-minute Loom/video walkthrough showing edge-case handling",
      ],
      stack: "Full-stack TypeScript/Python, Postgres + pgvector, Docker, Cloud Hosting, OpenTelemetry",
      estimatedTime: "16–20 hours",
    },
    checkpoints: [
      {
        id: "ch08-c1",
        label: "Deploy your end-to-end capstone to a live URL and verify error states, cold starts, and mobile responsiveness.",
      },
      {
        id: "ch08-c2",
        label: "Publish your repository README with architecture diagram, 3 ADRs, benchmark numbers, and reproducible setup commands.",
      },
      {
        id: "ch08-c3",
        label: "Publish a concise public write-up summarizing the problem, engineering tradeoffs, lessons learned, and live link.",
      },
    ],
  },
];

export const LANDING_STATS = [
  { value: "08", label: "Chapters", detail: "Foundations to capstone" },
  { value: "24", label: "Checkpoints", detail: "Verifiable proof of work" },
  { value: "12", label: "Weeks", detail: "Self-paced field rhythm" },
  { value: "01", label: "Production Capstone", detail: "Live deployed portfolio system" },
];
