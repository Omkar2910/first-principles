# Curriculum v2: zero to hero

Spec for the next version of First Principles. Hand it to Claude Code one phase at a time.

## Goals

1. **Interview-ready from zero to senior** in AI engineering, SQL and databases, Java, Spring Boot, data engineering, production engineering and frontend (Angular).
2. **Concept first, picture first.** Every lesson opens with a plain-language explanation and one diagram before any detail.
3. **Production-grade.** Every topic covers what breaks in production: the error, the cause, the fix, how to prevent it, and what a senior checks.
4. **An interview layer on every track:** question banks by level, "what happens if" scenarios, error catalogs and timed debugging drills.

## Rules that apply to everything

- **Nothing personal or company-specific** in `content/` or `src/`. The site is public. Personal state stays in `localStorage` under `fp:*` keys.
- **Vendor-neutral core, Claude as the worked example.** Concepts are taught generically; Claude, Claude Code and MCP are the concrete examples. Interviews at other companies use other models.
- **Verified, not just generated.** Every factual claim is checked against official docs (JLS and JDK docs, Spring reference docs, Kubernetes docs, Angular docs, Anthropic docs, MCP spec). Those links go in `<GoDeeper>`. A lesson gets `reviewed:` only after a separate fact-check pass. `npm run check:links` must pass.
- **Small batches.** 3–4 lessons per Claude Code session, so each batch can be reviewed and studied before the next.
- Lesson slugs never change once published (progress is keyed by `track/slug`; the `NN-` prefix can be renumbered freely).

---

## Phase 0: platform upgrades (done)

### 0.1 Diagram system

`<Flow>` only draws a one-line strip. Add:

| Component | What it does | Use for |
|---|---|---|
| `<Diagram kind="flowchart\|sequence\|state" code={...} caption="" />` | Renders Mermaid on the client (lazy `import("mermaid")`, so only pages with diagrams load it). Themed from the site's CSS tokens; re-renders on dark-mode change; shows the source as a code block if rendering fails. | Architectures, request sequences ("what happens when"), state machines (bean lifecycle, pod lifecycle, agent loop) |
| `<StepThrough code={...} steps={[{title, body, highlight: ["nodeId"]}]} />` | One diagram, numbered steps; Next/Back highlights the nodes for that step and shows its explanation. | The "simplified way to understand" walkthroughs: Spring request lifecycle, `kubectl apply`, a RAG query, an agent turn |
| `<Layers items={[{name, detail}]} />` | Stacked layer diagram. | Context layers, OSI/TCP-IP, Spring container layers |

Keep `<Flow>` for simple strips.

### 0.2 New lesson blocks

| Block | Shape | Purpose |
|---|---|---|
| `<ConceptFirst>` | 3–5 plain sentences, no jargon, opens every lesson | The idea before the detail |
| `<ErrorCase error="" symptom="" cause="" fix="" prevent="" />` | Card | Production error catalogs; feeds a new `/interview/errors` index |
| `<AnnotationCard name="@Transactional" does="" underTheHood="" doesNot="" seniorChecks="" />` | Card | "What happens / what does not happen" for annotations and config |
| `<WhatHappens question="" answer="" />` | Click-to-reveal | Scenario questions inside lessons ("What happens if a @Transactional method calls another one in the same class?") |

All new blocks get extracted at build time like `<Quiz>` and `<KeyTakeaways>`, so they appear in Practice and Review.

### 0.3 Interview layer upgrades

- Interview question meta line gains two rounds: `scenario` ("what happens if…") and `debugging` (symptom → root cause). Add both to `ROUNDS` in `src/lib/interview.ts`.
- Add an optional `fasttrack: yes` meta flag for the 1–2-round Java/Spring Q&A interview set, and a "Fast track" filter on `/interview/questions`.
- **Debug drills:** a new drill type. The prompt is a stack trace, log excerpt, `kubectl describe` output or browser console; the learner writes the root cause and fix; the rubric reveals after a timer. Lives next to the HLD/LLD drills.
- **`/interview/errors`:** every `<ErrorCase>` across the site, searchable and filterable by track.

### 0.4 Lesson template v2 (update `docs/authoring.md`)

```
<ConceptFirst>        plain-language idea, 3–5 sentences
<Diagram> or <StepThrough>   the one picture that explains it
<Problem>             why it exists
## How it works      detail, code, more diagrams
<MentalModel>         analogy
## In production      <ErrorCase> cards: what breaks and why
<SeniorLens>          what experienced engineers check
<WhatHappens> x2–4    scenario questions
<Quiz> x2–3, <KeyTakeaways>, <GoDeeper> (official docs first)
```

### 0.5 Retrofit existing tracks (ongoing, one track per weekend after Phase 1 starts)

Add `<ConceptFirst>` and at least one `<Diagram>`/`<StepThrough>` to each of the 120 lessons outside the AI track (the AI track is done), in this order: foundations, data, scaling, distributed-systems, hld, backend-first-principles, then the rest. Replace `<Flow>` wherever the real shape branches or loops.

---

## Phase 1: AI Engineering & Architecture (done: `ai-native` extended in place)

Rename the track to **AI Engineering & Architecture** (slug stays `ai-native`). 11 existing lessons are upgraded to template v2; 22 are new. Target: someone who can build, run and design LLM systems, and answer AI architect interview questions.

| NN | Slug | Status | Covers |
|---|---|---|---|
| | **Section: Models and the API** | | |
| 01 | how-llms-work | upgrade | Tokens, embeddings, attention intuition, training vs inference, sampling, why models hallucinate |
| 02 | the-llm-api | new | Messages and roles, system prompts, streaming, stop reasons, structured outputs, token counting, errors and rate limits |
| 03 | choosing-models | new | Capability vs cost vs latency, model routing and fallbacks, reasoning/thinking modes, when a smaller model wins |
| 04 | cost-and-latency-engineering | new | Prompt caching, batch processing, token budgets, streaming UX, cost math with the existing `LlmCostCalculator` |
| | **Section: Context engineering** | | |
| 05 | prompting-for-engineers | upgrade | Prompts as specs, examples, XML structure, output contracts |
| 06 | context-engineering | new | What goes in the window and in what order, compaction, memory, context rot, just-in-time retrieval |
| 07 | embeddings-and-vector-search | upgrade | Similarity, HNSW, pgvector, filtering, dimension and cost trade-offs |
| 08 | rag | upgrade | The full pipeline: ingest, chunk, embed, retrieve, generate, cite |
| 09 | advanced-retrieval | new | Hybrid search, reranking, contextual retrieval, query rewriting, knowledge graphs for code and docs, measuring retrieval quality |
| 10 | long-context-vs-rag | new | When to stuff, when to retrieve, cost and accuracy trade-offs |
| | **Section: Agents** | | |
| 11 | tool-use-and-agents | upgrade | Function calling, the agent loop, stop conditions |
| 12 | agent-patterns | new | Prompt chaining, routing, parallelization, orchestrator-workers, evaluator-optimizer; when not to use an agent |
| 13 | designing-tools | new | Tool names, descriptions and schemas, error messages models can act on, idempotency, permissions |
| 14 | mcp | upgrade | Architecture (host, client, server), transports, tools/resources/prompts, auth, security model |
| 15 | building-mcp-servers | new | A server in Java (Spring AI MCP) and TypeScript, testing it, versioning, a database MCP done safely |
| 16 | multi-agent-systems | new | Orchestrator and subagents, handoffs through files, shared state, failure modes, cost |
| 17 | long-running-agents | new | State, checkpoints, resumability, memory across sessions |
| 18 | human-in-the-loop | new | Approval gates, autonomy levels (explain-only up to fully automated), audit trails |
| | **Section: Coding agents and the AI SDLC** | | |
| 19 | working-with-coding-agents | upgrade | How a coding agent works inside: loop, tools, permissions, hooks, skills, subagents, project instruction files |
| 20 | spec-driven-development | new | Specs as context; Spec Kit and OpenSpec workflows; greenfield vs brownfield |
| 21 | context-for-existing-codebases | new | Context discovery, knowledge graphs, versioned context packs, readiness scoring, keeping context fresh |
| 22 | ai-in-the-sdlc | new | AI across roles (BA, design, dev, QA), artifacts and gates, metrics that show real benefit |
| | **Section: Production** | | |
| 23 | evals | upgrade | Golden sets, LLM-as-judge, regression evals in CI, agent and tool-use evals |
| 24 | observability-for-llm-apps | new | Tracing agent runs, OpenTelemetry GenAI conventions, cost and quality dashboards |
| 25 | llm-security | upgrade | Direct and indirect prompt injection, data exfiltration, private data + untrusted input + an outbound channel, sandboxing, least privilege |
| 26 | guardrails-and-governance | new | PII handling, policy enforcement, audit, responsible AI, model and vendor risk |
| 27 | llm-apps-in-java | new | Spring AI and LangChain4j, structured output to records, streaming over SSE, tool calling from Java |
| 28 | deploying-llm-apps | new | Direct API vs cloud platforms, AI gateways, rate limits, retries and fallbacks, secrets, data residency |
| | **Section: Architecture and the role** | | |
| 29 | llm-system-design | upgrade | The interview framework for LLM system design |
| 30 | reference-architectures | new | RAG platform, agent platform, enterprise context plane, AI gateway: each as a full diagram with trade-offs |
| 31 | ai-system-design-cases | new | Support agent, document Q&A with citations, code review agent, AI SDLC platform |
| 32 | the-ai-architect | new | Decisions an architect owns, build vs buy, rollout and maturity model, explaining AI to leadership |
| 33 | ai-native-engineer | existing | Career path |

**New simulators:** `RagPipelineSim` (step a query through chunking, retrieval, reranking and generation), `AgentLoopStepper` (step through tool calls and stop conditions), `ContextBudget` (fill a context window and watch cost and what gets cut).

**Interview layer:** 120 questions (concepts, scenario, hld), 8 AI design drills (agent platform, RAG over filings, MCP gateway, eval pipeline, coding-agent rollout, support agent, multi-agent research system, AI gateway).

**Note for Claude-specific facts:** verify every product detail (features, limits, API fields) against docs.claude.com and the MCP spec at writing time; they change often.

---

## Phase 2: SQL and databases, from zero (new track `sql` + a deeper `data` track)

Data is the part of every system that outlives the code, and SQL comes up in almost every interview. This phase assumes you know nothing and ends at reading query plans and tuning a production PostgreSQL.

### 2.1 Platform: an SQL playground that runs in the browser

`<SqlPlayground dataset="shop" task="" expected={...} />` runs real PostgreSQL in the browser with PGlite (PostgreSQL compiled to WebAssembly), so it works on the static site with no server. Each playground loads a small sample dataset (`shop`, `hr`, `trades`, `events`), lets you write a query, runs it, and checks the result against the expected rows. Load PGlite lazily, only on pages with a playground. Your attempts are stored in `fp:sql:v1`.

Add a `/practice/sql` page that collects every playground exercise, filterable by topic and level, like the existing Practice page.

### 2.2 Track `sql`: SQL from Zero to Expert (new)

Every lesson has at least 5 playground exercises, easy to hard.

| NN | Slug | Covers |
|---|---|---|
| | **Section: Zero to 10** | |
| 01 | what-is-a-database | Tables, rows, columns, keys, why not just files; your first SELECT |
| 02 | select-and-filter | SELECT, WHERE, AND/OR, IN, BETWEEN, LIKE, ORDER BY, LIMIT |
| 03 | null-the-trap | Three-valued logic, IS NULL, COALESCE, why `NOT IN` with NULLs returns nothing |
| 04 | aggregates-and-group-by | COUNT, SUM, AVG, GROUP BY, HAVING, WHERE vs HAVING |
| 05 | joins | INNER, LEFT, RIGHT, FULL, CROSS, self joins; what row multiplication does to your totals |
| 06 | changing-data | INSERT, UPDATE, DELETE, UPSERT (`ON CONFLICT`), RETURNING, doing it safely |
| 07 | designing-tables | Data types, constraints (PK, FK, UNIQUE, CHECK, NOT NULL), normalisation 1NF to BCNF in plain words |
| | **Section: 10 to 50** | |
| 08 | subqueries-and-ctes | Scalar, correlated and EXISTS subqueries; WITH; recursive CTEs for hierarchies |
| 09 | window-functions | ROW_NUMBER, RANK, DENSE_RANK, LAG/LEAD, running totals, frames (ROWS vs RANGE) |
| 10 | classic-interview-queries | Nth highest salary, top-N per group, duplicates, gaps and islands, consecutive days, running balance, pivoting |
| 11 | dates-and-time-in-sql | Timestamps vs timestamptz, time zones, date ranges, generate_series |
| 12 | json-in-postgres | jsonb, operators, indexing JSON, when JSON columns are a mistake |
| 13 | views-functions-and-procedures | Views, materialized views, functions, triggers and their costs |
| | **Section: 50 to 100** | |
| 14 | reading-explain | EXPLAIN and EXPLAIN ANALYZE line by line: scans, join algorithms (nested loop, hash, merge), sort, estimates vs actuals |
| 15 | indexing-for-real-queries | B-tree, composite order, covering and partial indexes, GIN, BRIN, when an index is ignored |
| 16 | query-tuning-playbook | Finding slow queries (pg_stat_statements), rewriting, pagination (offset vs keyset), batching |
| 17 | concurrency-in-practice | Row locks, SELECT FOR UPDATE, SKIP LOCKED queues, optimistic locking with versions, deadlocks |
| 18 | sql-error-catalog | Common SQL and PostgreSQL errors as `<ErrorCase>`s: deadlock detected, unique violation, serialization failure, lock timeouts, "column must appear in GROUP BY", division by zero, and more |

### 2.3 Track `data`: add a section, Inside the database

Keep the existing 11 lessons and add these after them (renumbering is safe):

| Slug | Covers |
|---|---|
| storage-and-pages | How rows are stored: pages, heap files, TOAST, row width |
| b-tree-internals | How a B-tree lookup, insert and page split actually work (`<StepThrough>`) |
| wal-and-crash-recovery | Write-ahead log, checkpoints, fsync, how a database survives a crash |
| mvcc-and-vacuum | PostgreSQL MVCC: tuple versions, visibility, vacuum, autovacuum, bloat, transaction ID wraparound |
| the-query-planner | Statistics, cost estimates, why the planner picks a bad plan, ANALYZE |
| locks-in-depth | Lock types and levels, lock queues, why an ALTER TABLE can freeze production |
| partitioning | Range, list and hash partitioning, partition pruning, when it helps |
| connections-at-scale | Process-per-connection, PgBouncer modes, pool sizing across many services |
| backup-and-recovery | Logical vs physical backups, point-in-time recovery, testing restores, RPO and RTO |
| running-postgres-in-production | Monitoring, key metrics and views, upgrades, managed services (RDS, Azure Database for PostgreSQL) |

**Interview layer:** 150 SQL questions (most runnable in the playground, about 60 tagged `fasttrack`), 60 database-internals questions, and 10 timed SQL challenges.

---

## Phase 3: Java for Production (new track `java`)

| NN | Slug | Covers |
|---|---|---|
| | **Section: Language core** | |
| 01 | how-java-runs | JDK/JRE/JVM, bytecode, JIT, classpath vs modules |
| 02 | objects-equality-immutability | equals/hashCode contract, String pool, immutability, records |
| 03 | oop-in-practice | Composition vs inheritance, interfaces, sealed types, enums |
| 04 | generics | Type erasure, wildcards (PECS), common compiler errors |
| 05 | exceptions-done-right | Checked vs unchecked, try-with-resources, custom exceptions, anti-patterns |
| 06 | collections-internals | ArrayList growth, HashMap buckets/resize/treeify, LinkedHashMap, TreeMap, fail-fast iterators |
| 07 | modern-java | Lambdas, streams internals, Optional, switch patterns, text blocks (8 → 21) |
| 08 | dates-money-and-text | java.time and time zones, BigDecimal and rounding, character encoding |
| | **Section: Concurrency** | |
| 09 | threads-and-the-memory-model | Threads, synchronized, volatile, happens-before |
| 10 | executors-and-futures | Thread pools and sizing, rejection policies, CompletableFuture |
| 11 | locks-atomics-concurrent-collections | ReentrantLock, read-write locks, CAS, ConcurrentHashMap |
| 12 | virtual-threads | How they work, pinning, structured concurrency |
| 13 | concurrency-bugs | Deadlock, races, pool starvation, ThreadLocal leaks, how to find each |
| | **Section: JVM and production** | |
| 14 | jvm-memory-and-gc | Heap, metaspace, stacks, G1 and ZGC, reading GC logs |
| 15 | class-loading-and-dependencies | ClassNotFoundException vs NoClassDefFoundError, NoSuchMethodError from version conflicts, Maven/Gradle dependency trees and BOMs |
| 16 | performance-and-profiling | JFR, async-profiler, JMH, avoiding benchmark traps |
| 17 | java-error-catalog | Every common production error as an `<ErrorCase>`: OutOfMemoryError variants, StackOverflowError, ConcurrentModificationException, NPE patterns, deadlock, and more |
| 18 | debugging-a-live-jvm | jcmd, jstack, jmap, heap dumps in Eclipse MAT, reading thread dumps |

**Interview layer:** 150 questions (about 60 tagged `fasttrack`), 10 debug drills (thread dumps, heap histograms, stack traces).

---

## Phase 4: Spring Boot in Production (new track `spring-boot`)

| NN | Slug | Covers |
|---|---|---|
| | **Section: The container** | |
| 01 | why-spring | IoC and DI from first principles, what Boot adds |
| 02 | beans-and-the-container | BeanFactory vs ApplicationContext, bean definitions, lifecycle callbacks, BeanPostProcessor (as a `<StepThrough>`) |
| 03 | dependency-injection-deep | Constructor vs field injection, @Qualifier, @Primary, optional dependencies, circular dependencies (and why Boot rejects them by default) |
| 04 | bean-scopes | Singleton, prototype inside a singleton, request/session, thread safety of singletons |
| 05 | annotation-atlas | An `<AnnotationCard>` for every common annotation: @Component, @Service, @Repository (exception translation), @Controller, @RestController, @Configuration (proxyBeanMethods), @Bean, @Autowired, @Value, @ConfigurationProperties, @Transactional, @Async, @Scheduled, @Cacheable, @EventListener and more |
| 06 | auto-configuration | How it works, @Conditional annotations, starters, writing your own, reading the conditions report |
| 07 | configuration-and-profiles | Property source precedence, @ConfigurationProperties vs @Value, profiles, secrets |
| 08 | proxies-and-aop | JDK vs CGLIB proxies, self-invocation, final and private methods, advice order |
| | **Section: Web** | |
| 09 | request-lifecycle | Filters → DispatcherServlet → handler mapping → interceptors → argument resolvers → message converters → controller → exception resolvers (`<StepThrough>`) |
| 10 | rest-apis-in-spring | ResponseEntity, validation, versioning, pagination, idempotency keys |
| 11 | error-handling | @ControllerAdvice, ProblemDetail, what really causes 400, 404, 405, 415 and 500 |
| 12 | http-clients-and-resilience | RestClient, WebClient, timeouts, Resilience4j |
| 13 | webflux-and-reactive | When to use it, back-pressure, blocking calls on event loops |
| | **Section: Data** | |
| 14 | transactions-deep | Propagation, isolation, rollback rules (checked exceptions don't roll back by default), self-invocation, readOnly |
| 15 | jpa-and-hibernate | Persistence context, dirty checking, flush, lazy loading, N+1, LazyInitializationException, open-in-view |
| 16 | connection-pools | HikariCP sizing, timeouts, leak detection, slow queries |
| 17 | caching-and-redis | @Cacheable pitfalls, TTLs, serialization, cache stampede |
| 18 | messaging-with-kafka | Consumers, retries, dead-letter topics, idempotent consumers |
| | **Section: Security, async, testing, operations** | |
| 19 | spring-security | Filter chain, authN vs authZ, JWT resource server, OAuth2/OIDC with an identity provider such as Keycloak, method security, CORS and CSRF |
| 20 | async-and-scheduling | @Async proxies and executors, @Scheduled across many instances, distributed locks |
| 21 | testing-spring-apps | Test slices, @SpringBootTest, MockMvc, Testcontainers, contract tests |
| 22 | observability | Actuator, Micrometer, tracing, structured logs |
| 23 | spring-error-catalog | Startup and runtime failures as `<ErrorCase>`s: NoSuchBeanDefinitionException, NoUniqueBeanDefinitionException, circular references, BeanCreationException, DataSource not configured, port in use, LazyInitializationException, TransactionRequiredException, Hikari connection timeouts, 404 vs 405 vs 415, and more |
| 24 | production-checklist | Graceful shutdown, health probes, configuration, security headers, startup time |

**Interview layer:** 180 questions (about 80 tagged `fasttrack`, about 50 `scenario`), 10 debug drills.

---

## Phase 5: Data Engineering (new track `data-engineering`)

How data moves from the systems that create it to the people, reports and AI systems that use it. Starts from zero; ends at designing a pipeline in an interview.

| NN | Slug | Covers |
|---|---|---|
| | **Section: Foundations** | |
| 01 | what-data-engineering-is | Who uses data and how; OLTP vs OLAP; the data lifecycle in one diagram |
| 02 | file-formats | CSV, JSON, Avro, Parquet; row vs columnar storage and why it changes cost 10x |
| 03 | data-modeling-for-analytics | Facts and dimensions, star vs snowflake schema, grain, slowly changing dimensions (types 1, 2, 3) |
| 04 | warehouses-lakes-lakehouses | Warehouses (Snowflake, BigQuery, Redshift), data lakes, lakehouses with Delta Lake and Apache Iceberg |
| | **Section: Pipelines** | |
| 05 | etl-vs-elt | Extract, transform, load in both orders; when each fits |
| 06 | batch-pipelines | Incremental loads, watermarks, idempotent writes, backfills, reprocessing |
| 07 | file-ingestion | CSV and Excel ingestion, schema validation, bad rows, large files, reconciliation |
| 08 | spring-batch | Jobs, steps, chunk processing, readers/processors/writers, restartability, partitioning: ETL in Java |
| 09 | orchestration | DAGs, scheduling, retries, dependencies, SLAs; Airflow and Dagster compared |
| 10 | transformations-with-dbt | Models, tests, documentation, incremental models, lineage |
| 11 | spark-fundamentals | Distributed processing, partitions, shuffles, lazy evaluation, skew, when you don't need Spark |
| | **Section: Streaming** | |
| 12 | streaming-and-cdc | Event streams, change data capture (Debezium), the outbox pattern, ordering and exactly-once |
| 13 | stream-processing | Windows, event time vs processing time, late data, watermarks, state |
| | **Section: Quality, governance and use** | |
| 14 | data-quality-and-contracts | Tests, freshness, volume and schema checks, data contracts between teams |
| 15 | governance-lineage-privacy | Catalogs, lineage, access control, PII masking, retention, audit |
| 16 | data-for-ai | Preparing documents and tables for RAG, embedding pipelines, keeping vectors in sync with source data |
| 17 | azure-data-stack | Data Factory, Databricks on Azure, Microsoft Fabric, Synapse: what each is for |
| 18 | data-pipeline-error-catalog | Duplicates, late and missing data, schema drift, partial loads, silent nulls, backfill disasters |
| 19 | data-system-design | Interview framework plus cases: daily reporting pipeline, real-time dashboard, CDC into a warehouse, document ingestion for RAG |

**Interview layer:** 100 questions and 6 pipeline design drills.

---

## Phase 6: Shipping and Running in Production (new track `production`)

Existing `cloud-infra` lessons 03 (Docker), 04 (Kubernetes) and 07 (CI/CD) stay as introductions and link here.

| NN | Slug | Covers |
|---|---|---|
| 01 | commit-to-production | The whole path in one diagram: commit → build → test → scan → image → deploy → observe |
| 02 | docker-deep | Layers and caching, multi-stage builds, the JVM inside containers (memory limits), non-root and minimal images |
| 03 | kubernetes-architecture | Control plane, etcd, scheduler, kubelet; what happens on `kubectl apply` (`<StepThrough>`) |
| 04 | kubernetes-workloads | Deployment, StatefulSet, Job, Service types, Ingress, ConfigMap and Secret |
| 05 | probes-resources-scaling | Liveness, readiness and startup probes, requests and limits, OOMKilled, HPA |
| 06 | kubernetes-error-catalog | CrashLoopBackOff, ImagePullBackOff, Pending, OOMKilled, Evicted, ingress 502/503/504 |
| 07 | helm-and-gitops | Helm charts and values, Argo CD/Flux |
| 08 | ci-cd-pipelines-deep | Stages, caching, test gates, SAST/SCA/container scanning, artifacts, environments and approvals (GitHub Actions, Azure DevOps, Jenkins compared) |
| 09 | deployment-strategies | Rolling, blue-green, canary, feature flags, zero-downtime database migrations |
| 10 | azure-for-java-teams | AKS, ACR, App Service, Key Vault, Application Gateway, Azure Monitor |
| 11 | observability-in-practice | Logs, metrics, traces, OpenTelemetry, Prometheus and Grafana, alerting that isn't noise |
| 12 | incident-playbooks | Latency spike, error spike, pods restarting, database pool exhausted, memory leak after a release |

**Interview layer:** 100 questions, 10 debug drills (kubectl output, pipeline logs, dashboards).

---

## Phase 7: Frontend and Angular (new track `frontend`)

| NN | Slug | Covers |
|---|---|---|
| 01 | how-browsers-render | DOM, CSSOM, layout, paint, the critical rendering path |
| 02 | javascript-runtime | Event loop, microtasks, closures, `this`, promises and async/await |
| 03 | typescript-in-practice | Types that catch bugs, generics, utility types, strictness |
| 04 | angular-architecture | Components, standalone vs modules, dependency injection |
| 05 | change-detection-and-signals | zone.js, OnPush, zoneless, signals vs RxJS |
| 06 | rxjs-in-practice | switchMap vs mergeMap vs concatMap vs exhaustMap, unsubscribing and leaks |
| 07 | routing-forms-http | Lazy loading, guards, reactive forms, interceptors |
| 08 | state-management | Component state, services with signals, store libraries and when they're worth it |
| 09 | micro-frontends | Module/Native Federation, shared dependencies, versioning, deploying independently |
| 10 | frontend-performance | Bundle size, Core Web Vitals, virtual scrolling, trackBy |
| 11 | debugging-in-the-browser | DevTools network, performance and memory panels, source maps, Angular DevTools |
| 12 | frontend-error-catalog | ExpressionChangedAfterItHasBeenCheckedError, NullInjectorError, CORS errors, CSP violations, memory leaks |
| 13 | frontend-security-and-testing | XSS, CSP, auth tokens in the browser, unit and end-to-end testing |

**Interview layer:** 80 questions, 6 debug drills (console errors, network waterfalls, memory snapshots).

---

## Definition of done for every lesson

- [ ] Follows template v2: ConceptFirst, at least one Diagram or StepThrough, ErrorCases where relevant, SeniorLens, 2–4 WhatHappens, 2–3 Quizzes, KeyTakeaways, GoDeeper
- [ ] Every claim checked against an official source, linked in GoDeeper
- [ ] 6–10 questions added to `content/interview/<track>.md`, each linked back to the lesson
- [ ] `npm run lint`, `npm run build` and `npm run check:links` pass
- [ ] A separate review pass (a fresh agent) fact-checks the lesson before `reviewed:` is set

## Order and pace

| Phase | Effort (Claude Code sessions) | Why this order |
|---|---|---|
| 0. Platform | 2–3 | Everything after depends on the diagram system and new blocks |
| 1. AI Engineering | 8–10 | The internal AI role is the nearest opportunity |
| 2. SQL and databases | 6–7 (including the playground) | SQL is in almost every interview, and data outlives code |
| 3. Java | 5–6 | Needed for every interview, including AI roles in a Java shop |
| 4. Spring Boot | 6–8 | Same |
| 5. Data engineering | 5–6 | Every team runs on data pipelines; Spring Batch ties it to your stack |
| 6. Production | 4 | Senior signal; follow-up questions in every loop |
| 7. Frontend | 4 | Your daily stack; least new learning |

Study each batch the week it lands. Don't generate ahead of what you're studying.

## Claude Code prompts

**Phase 0:**

```
Read AGENTS.md, README.md, docs/architecture.md, docs/authoring.md and
docs/curriculum-v2.md. Implement Phase 0.1–0.4 only (the SQL playground comes with Phase 2). Next.js in this repo has
breaking changes: read node_modules/next/dist/docs before writing components.
Mermaid must load lazily on the client and follow the site's theme tokens in
light and dark mode. Convert one existing lesson (scaling/caching) to template
v2 as the reference example. Update docs/authoring.md and docs/architecture.md.
Run lint, build and check:links.
```

**Every content batch:**

```
Write lessons <NN–NN> of the <track> track per docs/curriculum-v2.md and the
template v2 in docs/authoring.md. Verify every factual claim against official
documentation and link those pages in GoDeeper. Do not set `reviewed`. Add 6–10
interview questions per lesson to content/interview/<track>.md. Then start a
separate subagent to fact-check the batch and list corrections; apply them.
Run lint, build and check:links.
```
