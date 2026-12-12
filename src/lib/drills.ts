/**
 * Timed mock-interview drills. Rubric items are drawn from the matching lessons, which are the
 * fact-checked source; each item links back to where it's taught.
 */

export type Phase = { name: string; minutes: number; prompt: string };
export type RubricItem = { text: string; lesson: string };

export type DrillKind = "hld" | "lld" | "ai" | "debug";

export type Drill = {
  id: string;
  kind: DrillKind;
  title: string;
  level: "mid" | "senior";
  prompt: string;
  /** Debug drills only: the logs, stack trace or command output to diagnose. Shown as a code block. */
  evidence?: string;
  /** What the interviewer would say if asked; revealed on demand. */
  clarifications: string[];
  lesson: string;
  rubric: RubricItem[];
};

/** The six steps from "A Framework for System Design", 45 minutes in all. */
export const HLD_PHASES: Phase[] = [
  { name: "Clarify requirements", minutes: 5, prompt: "Functional and non-functional requirements. What's in and out of scope?" },
  { name: "Estimate", minutes: 4, prompt: "QPS, read:write ratio, storage. Only the numbers that change the design." },
  { name: "API", minutes: 4, prompt: "The few endpoints or messages, with inputs and outputs." },
  { name: "Data model", minutes: 5, prompt: "Entities, keys, access patterns, which store and why." },
  { name: "High-level design", minutes: 15, prompt: "Boxes and arrows for the main flows. Start simple." },
  { name: "Deep dives & trade-offs", minutes: 12, prompt: "The hardest part, failure modes, and what you'd change at 10× scale." },
];

/** The LLD approach from the parking-lot case study, 45 minutes in all. */
export const LLD_PHASES: Phase[] = [
  { name: "Clarify requirements", minutes: 5, prompt: "Use cases, actors, what varies, what's out of scope." },
  { name: "Entities & responsibilities", minutes: 8, prompt: "Nouns become classes; give each one job." },
  { name: "Variation points", minutes: 5, prompt: "What will change? Put an interface (strategy) there." },
  { name: "Core code", minutes: 17, prompt: "Write the main flow end to end." },
  { name: "Concurrency & edge cases", minutes: 6, prompt: "What happens with two requests at once? Invalid input?" },
  { name: "Walkthrough & extensions", minutes: 4, prompt: "Trace one scenario; show how the design flexes." },
];

/** AI system design: the HLD framework plus the parts LLM systems add (context, tools, evals, safety). */
export const AI_PHASES: Phase[] = [
  { name: "Clarify the task", minutes: 5, prompt: "Users, inputs, outputs, quality bar, what must never happen. Is an LLM even the right tool?" },
  { name: "Estimate", minutes: 4, prompt: "Requests per day, tokens per request, latency budget, cost per request." },
  { name: "Architecture", minutes: 12, prompt: "Workflow or agent? Components and the request path end to end." },
  { name: "Context, retrieval & tools", minutes: 10, prompt: "What goes in the context window, where it comes from, which tools and with which permissions." },
  { name: "Evals, safety & operations", minutes: 9, prompt: "How you measure quality, guard against injection and data leaks, observe and control cost." },
  { name: "Trade-offs & scale", minutes: 5, prompt: "What you'd change at 10x traffic, a cheaper model, or a stricter regulator." },
];

/** Debugging: read the evidence, form hypotheses, confirm, then fix and prevent. 15 minutes. */
export const DEBUG_PHASES: Phase[] = [
  { name: "Read the evidence", minutes: 3, prompt: "What exactly failed, where, and since when? Quote the line that matters." },
  { name: "Hypotheses", minutes: 4, prompt: "List two or three possible causes, most likely first." },
  { name: "Confirm", minutes: 3, prompt: "What would you check or run to prove which one it is?" },
  { name: "Fix & prevent", minutes: 5, prompt: "The fix now, and the change that stops it happening again." },
];

export const PHASES_BY_KIND: Record<DrillKind, Phase[]> = {
  hld: HLD_PHASES,
  lld: LLD_PHASES,
  ai: AI_PHASES,
  debug: DEBUG_PHASES,
};

export const KIND_LABEL: Record<DrillKind, string> = {
  hld: "System design",
  lld: "Low-level design",
  ai: "AI system design",
  debug: "Debugging",
};

const FRAMEWORK = "hld/design-framework";

export const drills: Drill[] = [
  {
    id: "url-shortener",
    kind: "hld",
    title: "Design a URL shortener",
    level: "mid",
    prompt: "Design a service like bit.ly: users submit a long URL and get a short link; visiting the short link redirects to the original.",
    clarifications: [
      "Assume 100M new URLs per month and about 100 redirects per new URL.",
      "Custom aliases and expiry are nice to have.",
      "Redirects should be fast (tens of milliseconds) and highly available.",
    ],
    lesson: "hld/url-shortener",
    rubric: [
      { text: "Clarified scale and noticed the read:write ratio is very skewed toward reads", lesson: "hld/url-shortener" },
      { text: "Chose a code-generation scheme (ID ranges + base62, or random with a unique constraint) and explained collisions", lesson: "hld/url-shortener" },
      { text: "Made short codes non-enumerable (shuffled or random), not plain sequential IDs", lesson: "hld/url-shortener" },
      { text: "Put a cache in front of the redirect lookup and discussed what happens on a miss", lesson: "scaling/caching" },
      { text: "Chose 301 vs 302 deliberately and explained the effect on caching and analytics", lesson: "hld/url-shortener" },
      { text: "Kept analytics off the hot path (async events)", lesson: "hld/url-shortener" },
      { text: "Covered expiry, custom aliases and abuse (spam/phishing links)", lesson: "hld/url-shortener" },
      { text: "Followed a structure and stated trade-offs out loud", lesson: FRAMEWORK },
    ],
  },
  {
    id: "rate-limiter",
    kind: "hld",
    title: "Design a rate limiter",
    level: "mid",
    prompt: "Design a rate limiter for a public API that runs on many servers: each API key may make at most N requests per minute.",
    clarifications: [
      "Limits are per API key; some customers have higher limits.",
      "Short bursts are acceptable as long as the average stays within the limit.",
      "The API runs on 20+ instances behind a load balancer.",
    ],
    lesson: "scaling/rate-limiting",
    rubric: [
      { text: "Compared at least two algorithms (token bucket, fixed window, sliding window) and picked one for a reason", lesson: "scaling/rate-limiting" },
      { text: "Explained why per-instance counters fail with many servers", lesson: "scaling/stateless-and-stateful-services" },
      { text: "Used a shared atomic counter (e.g. Redis with a Lua script) or edge enforcement", lesson: "scaling/rate-limiting" },
      { text: "Returned 429 with Retry-After (and rate-limit headers) so clients can back off", lesson: "scaling/rate-limiting" },
      { text: "Decided fail-open vs fail-closed when the limiter's store is down", lesson: "scaling/rate-limiting" },
      { text: "Discussed where it runs: gateway, middleware or sidecar", lesson: "scaling/gateways-proxies-mesh" },
      { text: "Followed a structure and stated trade-offs out loud", lesson: FRAMEWORK },
    ],
  },
  {
    id: "news-feed",
    kind: "hld",
    title: "Design a news feed",
    level: "senior",
    prompt: "Design the home feed for a social network: users follow others and see a feed of recent posts from the people they follow.",
    clarifications: [
      "Hundreds of millions of daily users; most only read.",
      "Some accounts have tens of millions of followers.",
      "The feed can be a few seconds stale.",
    ],
    lesson: "hld/news-feed",
    rubric: [
      { text: "Identified fan-out on write vs fan-out on read as the core decision", lesson: "hld/news-feed" },
      { text: "Explained the celebrity problem and proposed a hybrid (push for most, pull for celebrities)", lesson: "hld/news-feed" },
      { text: "Stored post IDs in feeds and hydrated content from caches", lesson: "hld/news-feed" },
      { text: "Skipped fan-out work for inactive users", lesson: "hld/news-feed" },
      { text: "Outlined ranking as candidate generation → scoring → filtering", lesson: "hld/news-feed" },
      { text: "Used a queue for asynchronous fan-out", lesson: "scaling/message-queues" },
      { text: "Followed a structure and stated trade-offs out loud", lesson: FRAMEWORK },
    ],
  },
  {
    id: "chat-system",
    kind: "hld",
    title: "Design a chat system",
    level: "senior",
    prompt: "Design a messaging app like WhatsApp: one-to-one and small group chats, delivery receipts, and online presence.",
    clarifications: [
      "Users have several devices; messages must reach all of them.",
      "Messages must never be lost, and must appear in order within a conversation.",
      "Offline users get messages when they reconnect.",
    ],
    lesson: "hld/chat-system",
    rubric: [
      { text: "Used persistent connections (WebSocket) to gateway servers", lesson: "hld/chat-system" },
      { text: "Kept a session registry (user/device → gateway) to route between gateways", lesson: "hld/chat-system" },
      { text: "Persisted the message before pushing it, then acknowledged", lesson: "hld/chat-system" },
      { text: "Ordered messages with a per-conversation sequence and synced by sequence on reconnect", lesson: "hld/chat-system" },
      { text: "Made sends idempotent with client-generated message IDs", lesson: "hld/chat-system" },
      { text: "Treated presence as cheap, lossy and throttled", lesson: "hld/chat-system" },
      { text: "Handled offline users (push notification + sync)", lesson: "hld/chat-system" },
      { text: "Followed a structure and stated trade-offs out loud", lesson: FRAMEWORK },
    ],
  },
  {
    id: "notification-system",
    kind: "hld",
    title: "Design a notification system",
    level: "mid",
    prompt: "Design a service other teams call to send notifications over push, email and SMS.",
    clarifications: [
      "Both transactional (password reset, OTP) and bulk marketing messages.",
      "Users can choose channels and set quiet hours.",
      "Third-party providers sometimes fail or throttle.",
    ],
    lesson: "hld/notification-system",
    rubric: [
      { text: "Central API → preferences/templates/dedupe → queues → per-channel provider workers", lesson: "hld/notification-system" },
      { text: "Separated transactional from bulk traffic (priorities / separate queues)", lesson: "hld/notification-system" },
      { text: "Made sends idempotent and deduplicated", lesson: "distributed-systems/idempotency" },
      { text: "Retries with backoff, provider failover and a dead-letter queue", lesson: "hld/notification-system" },
      { text: "Treated preferences, quiet hours and unsubscribe as core requirements", lesson: "hld/notification-system" },
      { text: "Followed a structure and stated trade-offs out loud", lesson: FRAMEWORK },
    ],
  },
  {
    id: "payment-system",
    kind: "hld",
    title: "Design a payment system",
    level: "senior",
    prompt: "Design the payments backend for an e-commerce site: charge customers at checkout and pay out to sellers.",
    clarifications: [
      "Use an external payment service provider (PSP) for card processing.",
      "Correctness matters more than latency: no double charges, no lost money.",
      "Finance needs an audit trail.",
    ],
    lesson: "hld/payment-system",
    rubric: [
      { text: "Used a PSP and kept raw card data out of your systems", lesson: "hld/payment-system" },
      { text: "Modelled the payment as a state machine with guarded transitions", lesson: "hld/payment-system" },
      { text: "Used idempotency keys end to end, including webhook handling", lesson: "hld/payment-system" },
      { text: "Designed a double-entry, append-only ledger with derived balances", lesson: "hld/payment-system" },
      { text: "Treated a timeout as 'unknown', not 'failed', and resolved it by querying the PSP", lesson: "hld/payment-system" },
      { text: "Added daily reconciliation against PSP reports", lesson: "hld/payment-system" },
      { text: "Followed a structure and stated trade-offs out loud", lesson: FRAMEWORK },
    ],
  },
  {
    id: "search-autocomplete",
    kind: "hld",
    title: "Design search autocomplete",
    level: "mid",
    prompt: "Design the type-ahead suggestions for a search box: as the user types, show the top 5 completions.",
    clarifications: [
      "Billions of queries a day; suggestions must appear in well under 100 ms.",
      "Suggestions are ranked by popularity; trending terms should show up within minutes to hours.",
    ],
    lesson: "hld/search-autocomplete",
    rubric: [
      { text: "Used a trie with precomputed top-K at each node", lesson: "hld/search-autocomplete" },
      { text: "Separated the offline build path (aggregation) from the serving path", lesson: "hld/search-autocomplete" },
      { text: "Served immutable snapshots that are swapped in, not updated in place", lesson: "hld/search-autocomplete" },
      { text: "Sharded by prefix with replicas, and cached popular prefixes", lesson: "hld/search-autocomplete" },
      { text: "Debounced requests on the client", lesson: "hld/search-autocomplete" },
      { text: "Covered freshness (trending overlay) and filtering offensive suggestions", lesson: "hld/search-autocomplete" },
      { text: "Followed a structure and stated trade-offs out loud", lesson: FRAMEWORK },
    ],
  },
  {
    id: "ride-hailing",
    kind: "hld",
    title: "Design a ride-hailing service",
    level: "senior",
    prompt: "Design the core of Uber or Lyft: riders request a ride, nearby drivers are matched, and the trip is tracked.",
    clarifications: [
      "Drivers send their location every few seconds.",
      "A driver must never be assigned two rides at once.",
      "The service runs in many cities.",
    ],
    lesson: "hld/ride-hailing",
    rubric: [
      { text: "Noticed location updates dominate the load; kept latest positions in memory with TTLs", lesson: "hld/ride-hailing" },
      { text: "Used a geospatial index (geohash, quadtree or H3) for 'drivers near me'", lesson: "hld/ride-hailing" },
      { text: "Prevented double-booking with atomic, time-limited offers", lesson: "hld/ride-hailing" },
      { text: "Modelled the trip lifecycle and stored trips in a durable, consistent store", lesson: "hld/ride-hailing" },
      { text: "Sharded by city/region", lesson: "hld/ride-hailing" },
      { text: "Followed a structure and stated trade-offs out loud", lesson: FRAMEWORK },
    ],
  },
  {
    id: "video-streaming",
    kind: "hld",
    title: "Design a video streaming platform",
    level: "senior",
    prompt: "Design YouTube: creators upload videos, and viewers watch them on any device and network.",
    clarifications: [
      "Uploads can be several gigabytes.",
      "Viewers range from fibre to poor mobile connections.",
      "View counts are shown on each video.",
    ],
    lesson: "hld/video-streaming",
    rubric: [
      { text: "Uploaded directly to object storage via pre-signed URLs", lesson: "hld/video-streaming" },
      { text: "Processed asynchronously: transcode chunks in parallel into a bitrate ladder", lesson: "hld/video-streaming" },
      { text: "Packaged as HLS/DASH segments for adaptive bitrate playback", lesson: "hld/video-streaming" },
      { text: "Served segments from a CDN as static files", lesson: "scaling/cdn" },
      { text: "Counted views via events and aggregation, not a database update per view", lesson: "hld/video-streaming" },
      { text: "Followed a structure and stated trade-offs out loud", lesson: FRAMEWORK },
    ],
  },
  {
    id: "ticket-booking",
    kind: "hld",
    title: "Design a ticket booking system",
    level: "senior",
    prompt: "Design Ticketmaster: users pick seats for a concert and pay. Popular shows sell out in minutes.",
    clarifications: [
      "A seat must never be sold twice.",
      "Users get a few minutes to pay after choosing seats.",
      "On-sale moments bring huge traffic spikes.",
    ],
    lesson: "hld/ticket-booking",
    rubric: [
      { text: "Modelled the seat lifecycle: AVAILABLE → HELD (with TTL) → SOLD", lesson: "hld/ticket-booking" },
      { text: "Made holds atomic (conditional write / lock) so double-selling is impossible", lesson: "hld/ticket-booking" },
      { text: "Released expired holds automatically", lesson: "hld/ticket-booking" },
      { text: "Absorbed the spike with a virtual waiting room served from a CDN", lesson: "hld/ticket-booking" },
      { text: "Strongly consistent writes, cached/eventually consistent seat-map reads", lesson: "hld/ticket-booking" },
      { text: "Followed a structure and stated trade-offs out loud", lesson: FRAMEWORK },
    ],
  },
  {
    id: "parking-lot",
    kind: "lld",
    title: "Design a parking lot (LLD)",
    level: "mid",
    prompt: "Design the classes for a multi-floor parking lot: vehicles enter, get a spot that fits, and pay when they leave.",
    clarifications: [
      "Spots come in sizes (motorcycle, car, large); vehicles need a spot that fits.",
      "Pricing may differ by vehicle type and duration, and will change.",
      "Several entry gates operate at the same time.",
    ],
    lesson: "lld/lld-parking-lot",
    rubric: [
      { text: "Clarified requirements before writing classes", lesson: "lld/lld-parking-lot" },
      { text: "Identified entities with one clear responsibility each (lot, floor, spot, ticket, vehicle)", lesson: "lld/lld-parking-lot" },
      { text: "Used strategies for spot allocation, pricing and payment", lesson: "lld/behavioral-patterns" },
      { text: "Made find-and-occupy atomic so two gates can't take the same spot", lesson: "lld/lld-parking-lot" },
      { text: "Freed the spot only after payment", lesson: "lld/lld-parking-lot" },
      { text: "Discussed extensions to show the design flexes", lesson: "lld/lld-parking-lot" },
    ],
  },
  {
    id: "splitwise",
    kind: "lld",
    title: "Design Splitwise (LLD)",
    level: "mid",
    prompt: "Design the classes for an expense-sharing app: users add expenses split among group members and see who owes whom.",
    clarifications: [
      "Splits can be equal, exact amounts or percentages.",
      "Users want the fewest payments to settle up.",
    ],
    lesson: "lld/lld-splitwise",
    rubric: [
      { text: "Modelled split types as strategies with validation", lesson: "lld/lld-splitwise" },
      { text: "Used exact money in minor units and distributed rounding remainders", lesson: "lld/lld-splitwise" },
      { text: "Kept net balances with a zero-sum invariant", lesson: "lld/lld-splitwise" },
      { text: "Simplified debts greedily (largest creditor ↔ largest debtor), at most n−1 transfers", lesson: "lld/lld-splitwise" },
      { text: "Kept an immutable expense log with derived balances for edits and audits", lesson: "lld/lld-splitwise" },
    ],
  },
  {
    id: "ai-support-agent",
    kind: "ai",
    title: "Design an AI customer support agent",
    level: "senior",
    prompt: "Design an AI agent that resolves customer support requests for an e-commerce company: policy questions, order status and refunds.",
    clarifications: [
      "About 20,000 conversations a day, 6 turns on average.",
      "Refunds up to $100 may be automated; above that a human must approve.",
      "Target: 60% resolved without a human. It must never refund the wrong customer.",
    ],
    lesson: "ai-native/ai-system-design-cases",
    rubric: [
      { text: "Asked what must never happen and set a quality bar before choosing an architecture", lesson: "ai-native/ai-system-design-cases" },
      { text: "Used routing: RAG for policy questions, an agent only for order issues, humans for sensitive cases", lesson: "ai-native/agent-patterns" },
      { text: "Tools act as the verified customer; refund limit and idempotency enforced in code", lesson: "ai-native/designing-tools" },
      { text: "Estimated tokens and cost per conversation, with prompt caching", lesson: "ai-native/cost-and-latency-engineering" },
      { text: "Handover to humans includes a summary of the conversation", lesson: "ai-native/human-in-the-loop" },
      { text: "Defined evals (resolution correctness, refund accuracy) and online metrics (escalation, re-contact)", lesson: "ai-native/evals" },
      { text: "Addressed prompt injection and provider outages", lesson: "ai-native/llm-security" },
    ],
  },
  {
    id: "ai-filings-qa",
    kind: "ai",
    title: "Design document Q&A over financial filings",
    level: "senior",
    prompt: "Analysts want to ask questions about 50,000 company annual reports and get answers with exact page citations.",
    clarifications: [
      "Reports are PDFs of 100–400 pages with many tables.",
      "Numbers must be exact; analysts will check citations.",
      "New filings arrive daily; 500 analysts use the tool.",
    ],
    lesson: "ai-native/ai-system-design-cases",
    rubric: [
      { text: "Designed table-aware ingestion and section-aware chunking with metadata (company, year, section)", lesson: "ai-native/advanced-retrieval" },
      { text: "Used hybrid search with metadata filters and reranking", lesson: "ai-native/advanced-retrieval" },
      { text: "Computed numeric answers in code from retrieved figures, not in the model", lesson: "ai-native/ai-system-design-cases" },
      { text: "Required citations to page and section, with a check that numbers appear in the sources", lesson: "ai-native/guardrails-and-governance" },
      { text: "Handled freshness for daily filings and restated figures", lesson: "ai-native/rag" },
      { text: "Separate evals for retrieval recall and numeric exactness", lesson: "ai-native/evals" },
    ],
  },
  {
    id: "ai-agent-platform",
    kind: "ai",
    title: "Design an enterprise agent platform",
    level: "senior",
    prompt: "Your company wants one platform on which teams can build and run AI agents that use internal systems.",
    clarifications: [
      "About 40 teams, 200 internal systems, Azure-first.",
      "Some agents must act in production systems; finance data is regulated.",
      "Security wants every agent action auditable.",
    ],
    lesson: "ai-native/reference-architectures",
    rubric: [
      { text: "Separated the runtime (loop, budgets, checkpoints) from tools and context", lesson: "ai-native/reference-architectures" },
      { text: "Exposed internal systems as MCP servers owned by each system's team", lesson: "ai-native/building-mcp-servers" },
      { text: "Propagated user identity to tools; permissions enforced outside the model", lesson: "ai-native/building-mcp-servers" },
      { text: "Risk classes, approval queues and autonomy levels per task type", lesson: "ai-native/human-in-the-loop" },
      { text: "Model access through a gateway with quotas and fallback", lesson: "ai-native/deploying-llm-apps" },
      { text: "Tracing, evals and audit built into the platform", lesson: "ai-native/observability-for-llm-apps" },
      { text: "Proposed building from a few real use cases rather than speculatively", lesson: "ai-native/the-ai-architect" },
    ],
  },
  {
    id: "ai-mcp-gateway",
    kind: "ai",
    title: "Expose internal APIs to AI agents with MCP",
    level: "senior",
    prompt: "Design how AI agents across the company (coding agents, chat assistants, custom agents) get safe access to the ticketing system, the deployment API and a reporting database.",
    clarifications: [
      "Agents run both on developers' machines and as backend services.",
      "Users must only see tickets and data they already have access to.",
      "Deployments to production need a human approval today.",
    ],
    lesson: "ai-native/building-mcp-servers",
    rubric: [
      { text: "One MCP server per system, owned by that system's team, over Streamable HTTP", lesson: "ai-native/building-mcp-servers" },
      { text: "OAuth with the company identity provider; tools run with the user's permissions", lesson: "ai-native/mcp" },
      { text: "Database access read-only on a replica with parameterised tools, limits and masking", lesson: "ai-native/building-mcp-servers" },
      { text: "Deployment tool gated by approval enforced in code", lesson: "ai-native/human-in-the-loop" },
      { text: "Stateless servers that scale behind a load balancer", lesson: "ai-native/mcp" },
      { text: "Approved-server list, audit logs and treating tool results as untrusted", lesson: "ai-native/llm-security" },
    ],
  },
  {
    id: "ai-eval-pipeline",
    kind: "ai",
    title: "Design an evaluation pipeline for LLM features",
    level: "mid",
    prompt: "Design how your organisation evaluates LLM features before release and in production.",
    clarifications: [
      "Twelve LLM features across teams; prompts change weekly.",
      "Model providers release new versions every few months.",
      "Leadership wants to know quality is not getting worse.",
    ],
    lesson: "ai-native/evals",
    rubric: [
      { text: "Datasets per feature from real inputs, edge cases and production failures", lesson: "ai-native/evals" },
      { text: "Code-based graders first, LLM judges calibrated against humans", lesson: "ai-native/evals" },
      { text: "Evals run in CI on prompt, model, tool and retrieval changes, with regression thresholds", lesson: "ai-native/evals" },
      { text: "Online grading of sampled production traces and feedback signals", lesson: "ai-native/observability-for-llm-apps" },
      { text: "Confirmed production failures fed back into datasets", lesson: "ai-native/observability-for-llm-apps" },
      { text: "Retrieval and generation measured separately for RAG features", lesson: "ai-native/advanced-retrieval" },
    ],
  },
  {
    id: "ai-coding-agent-rollout",
    kind: "ai",
    title: "Roll out coding agents across an engineering organisation",
    level: "senior",
    prompt: "An organisation of 1,500 engineers wants AI involved across the software lifecycle. Design the approach and the platform.",
    clarifications: [
      "Mostly Java and Angular microservices, many of them 5–10 years old.",
      "Teams use different editors and agent tools.",
      "Leadership wants evidence of improvement within two quarters.",
    ],
    lesson: "ai-native/ai-in-the-sdlc",
    rubric: [
      { text: "Baseline delivery metrics before the rollout", lesson: "ai-native/ai-in-the-sdlc" },
      { text: "Artifacts (stories, specs, plans, tasks, test reports) as interfaces between stages, with human gates", lesson: "ai-native/spec-driven-development" },
      { text: "Generated and curated context for legacy services, shared across services as versioned packs", lesson: "ai-native/context-for-existing-codebases" },
      { text: "Readiness scores used to set agent autonomy per service", lesson: "ai-native/context-for-existing-codebases" },
      { text: "Phased rollout: pilot, shared kit with champions, then wider autonomy", lesson: "ai-native/ai-in-the-sdlc" },
      { text: "Tool-neutral formats so teams can use different agents", lesson: "ai-native/the-ai-architect" },
      { text: "Outcome metrics with quality metrics, not AI activity counts", lesson: "ai-native/ai-in-the-sdlc" },
    ],
  },
  {
    id: "ai-research-system",
    kind: "ai",
    title: "Design a multi-agent research assistant",
    level: "senior",
    prompt: "Design an assistant that researches a broad question across internal documents and the web and produces a cited report.",
    clarifications: [
      "Questions range from simple lookups to multi-day analyst tasks.",
      "Reports must cite every claim.",
      "Budget matters: cost per report should be predictable.",
    ],
    lesson: "ai-native/multi-agent-systems",
    rubric: [
      { text: "Orchestrator plans and delegates; subagents search in their own contexts", lesson: "ai-native/multi-agent-systems" },
      { text: "Subagent briefs with objective, output format, tools and boundaries", lesson: "ai-native/multi-agent-systems" },
      { text: "Effort scaled to question complexity; simple questions use one agent", lesson: "ai-native/multi-agent-systems" },
      { text: "Budgets per subagent and per report; token cost acknowledged", lesson: "ai-native/cost-and-latency-engineering" },
      { text: "Citations verified against sources before the report is returned", lesson: "ai-native/guardrails-and-governance" },
      { text: "Untrusted web content can't trigger actions (no outbound tools for readers)", lesson: "ai-native/llm-security" },
      { text: "Tracing per agent for debugging", lesson: "ai-native/observability-for-llm-apps" },
    ],
  },
  {
    id: "ai-gateway",
    kind: "ai",
    title: "Design an AI gateway for an organisation",
    level: "mid",
    prompt: "Twelve teams call model APIs directly with their own keys. Design a gateway for all model traffic.",
    clarifications: [
      "Some workloads are interactive chat, others are nightly batch jobs.",
      "Finance wants cost per team and per feature.",
      "Some data must stay in a specific region.",
    ],
    lesson: "ai-native/deploying-llm-apps",
    rubric: [
      { text: "Only the gateway holds provider keys; services authenticate to it (ideally with workload identity)", lesson: "ai-native/deploying-llm-apps" },
      { text: "Quotas and budgets per team; interactive and batch traffic separated", lesson: "ai-native/deploying-llm-apps" },
      { text: "Routing and tested fallbacks across models, regions or platforms", lesson: "ai-native/deploying-llm-apps" },
      { text: "Logging with team and feature tags for cost attribution and audit", lesson: "ai-native/observability-for-llm-apps" },
      { text: "Data residency enforced by routing rules; approved model list", lesson: "ai-native/guardrails-and-governance" },
      { text: "Acknowledged the gateway as a critical dependency: high availability and latency budget", lesson: "ai-native/reference-architectures" },
    ],
  },
  {
    id: "ai-debug-runaway-agent",
    kind: "debug",
    title: "An agent run that never finishes",
    level: "mid",
    prompt: "A support agent run was stopped by the platform after 50 steps and cost 30 times a normal run. Find the cause and the fix.",
    evidence: `run_id=r-8812 feature=support-agent prompt=v14 model=large
step 01 model  tool_use crm_search {"query":"complaint"}            in=6,210 out=41
step 02 tool   crm_search -> ERROR 500 Internal Server Error
step 03 model  tool_use crm_search {"query":"complaint"}            in=6,402 out=41
step 04 tool   crm_search -> ERROR 500 Internal Server Error
step 05 model  tool_use crm_search {"query":"complaints"}           in=6,594 out=43
...
step 49 model  tool_use crm_search {"query":"customer complaint"}   in=10,980 out=44
step 50 tool   crm_search -> ERROR 500 Internal Server Error
STOPPED: max_steps=50 reached; tokens_in_total=423,118`,
    clarifications: [
      "The CRM search service had a bad deploy that afternoon; it returned 500 for every request.",
      "The tool handler passes backend errors straight back to the model.",
      "There is no per-run token budget, only the 50-step cap.",
    ],
    lesson: "ai-native/designing-tools",
    rubric: [
      { text: "Spotted the repeated identical tool call failing with an unactionable error", lesson: "ai-native/designing-tools" },
      { text: "Noticed input tokens grow every step because history is resent", lesson: "ai-native/the-llm-api" },
      { text: "Fix: actionable tool errors and a retry policy in the tool, not in the model's loop", lesson: "ai-native/designing-tools" },
      { text: "Fix: lower step caps and a per-run token budget, plus a circuit breaker on failing tools", lesson: "ai-native/tool-use-and-agents" },
      { text: "Prevent: alert on runs hitting caps and on tool error rates", lesson: "ai-native/observability-for-llm-apps" },
    ],
  },
  {
    id: "ai-debug-rag-wrong-answer",
    kind: "debug",
    title: "A confident wrong answer from a RAG assistant",
    level: "mid",
    prompt: "A user asked what error E-4012 means and got a confident answer about a different error. Use the trace to find the cause.",
    evidence: `run_id=q-2207 feature=help-assistant index=v7 embed_model=embed-v3 prompt=v9
query: "What does error E-4012 mean when exporting a report?"
retrieval: mode=vector_only k=5
  1. score=0.86 doc=help/export-troubleshooting#slow-exports
  2. score=0.81 doc=help/reports-overview#sharing
  3. score=0.79 doc=help/export-formats#csv-vs-excel
  4. score=0.77 doc=release-notes/4.0#export-button
  5. score=0.74 doc=help/errors#E-4010
not in top 5: help/errors#E-4012 (vector rank 37)
model output: "E-4012 means the export format is not supported..." stop_reason=end_turn`,
    clarifications: [
      "The page for E-4012 exists and is up to date.",
      "The prompt does not tell the model it may say the answer was not found.",
      "Keyword search exists in the database but isn't used by the assistant.",
    ],
    lesson: "ai-native/advanced-retrieval",
    rubric: [
      { text: "Identified a retrieval failure: the right page ranked 37th with vector-only search", lesson: "ai-native/advanced-retrieval" },
      { text: "Explained why: identifiers carry little meaning for embeddings", lesson: "ai-native/embeddings-and-vector-search" },
      { text: "Fix: hybrid search with rank fusion, then reranking", lesson: "ai-native/advanced-retrieval" },
      { text: "Fix: allow 'not found' and require citations so the model doesn't invent an answer", lesson: "ai-native/rag" },
      { text: "Prevent: identifier questions in the retrieval eval set, measured with recall@k", lesson: "ai-native/evals" },
    ],
  },
];

export function getDrill(id: string) {
  return drills.find((d) => d.id === id);
}
