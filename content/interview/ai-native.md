## What is RAG, and why do RAG systems give bad answers?
> round: concepts | level: mid | lessons: ai-native/rag, ai-native/embeddings-and-vector-search

**Retrieval-augmented generation**: at query time, retrieve the most relevant chunks from your own data, put them in the model's context, and have it answer **from those chunks, with citations**. It grounds the model in current, private data without retraining it.

Most bad answers are **retrieval failures**, not model failures: the right text never reached the context. Common causes and fixes:

- **Chunking**: chunks that split an answer in half or mix topics. Chunk by structure, with overlap and metadata.
- **Search quality**: pure vector search misses exact terms (error codes, names). Use **hybrid search** (keyword + vector) and a **reranker**.
- **Freshness**: stale indexes. Re-index on change.
- **Permissions**: filter by what the user may see **before** generation, never after.

Evaluate the two halves separately: retrieval (did the right chunks come back? recall@k) and generation (is the answer faithful to them?).

### A strong answer covers
- Retrieve → augment → generate with citations
- Retrieval as the usual failure point
- Hybrid search, reranking, chunking
- Permission filtering and separate evaluation

### Likely follow-ups
- How would you build an evaluation set for a RAG feature?
- When would you choose a long context window over retrieval?

## How do you test or evaluate an LLM-powered feature?
> round: concepts | level: mid | lessons: ai-native/evals, ai-native/prompting-for-engineers

An **eval** is a dataset + a grader + a score you track over time, run on every change to the prompt, model or retrieval, like a test suite.

- **Dataset**: real user inputs, edge cases, adversarial inputs, and every production failure you find (each one becomes a permanent case).
- **Graders**: prefer **code-based** checks where possible (valid JSON, schema, contains the required fact, correct tool chosen). Use an **LLM judge** for semantic qualities like faithfulness or tone, calibrated against human ratings. Use **humans** to calibrate and for spot checks.
- **Track** scores per version, so you can see a regression before users do.

Online, keep monitoring quality: user feedback, sampled reviews, and guardrail hit rates. And treat prompts like code: versioned, tested and logged.

### A strong answer covers
- Dataset + grader + tracked score
- Where the dataset comes from (including production failures)
- Code graders first, calibrated LLM judges second
- Running evals on every change, plus online monitoring

### Likely follow-ups
- How do you know your LLM judge is trustworthy?

## What is prompt injection, and how do you defend against it?
> round: concepts | level: senior | lessons: ai-native/llm-security, ai-native/tool-use-and-agents

**Prompt injection** is when text the model reads overrides your instructions. **Direct**: a user types "ignore previous instructions". **Indirect**: the model reads a web page, email or document that contains hidden instructions, which is far more dangerous in agents with tools.

It **can't be fully prevented with prompts**, so design around it:

- **Least-privilege tools**, scoped to the current user's permissions. The model should never be able to do more than the user could.
- **Human approval** for consequential actions (sending, paying, deleting).
- **Treat model output as untrusted**: escape it before rendering, validate it before executing, allowlist actions.
- Be very careful combining **private data + untrusted content + a way to send data out** in one agent. That combination enables data exfiltration.

### A strong answer covers
- Direct vs indirect injection
- Why prompt-level defenses aren't enough
- Least privilege, approvals, output validation
- The private data + untrusted content + exfiltration combination

### Likely follow-ups
- An email assistant reads incoming mail and can send replies. What could go wrong?

## How would you design an LLM feature to handle cost, latency and outages at scale?
> round: hld | level: senior | lessons: ai-native/llm-system-design, ai-native/how-llms-work

Treat the model as a **slow, expensive, rate-limited and variable dependency**, like any risky external API.

- **An LLM gateway** in front of providers: authentication, per-team quotas, routing between models, caching, retries with backoff, fallbacks, and observability (tokens, cost, latency per feature).
- **Cost levers**: tokens drive cost, so trim context size, use **prompt caching** for repeated prefixes, **route** simple tasks to smaller models, cap output length, and batch offline work.
- **Latency**: **stream** responses for perceived speed; move non-interactive work to async jobs.
- **Resilience**: timeouts, fallback to another model or a non-AI path, and graceful degradation when the provider is down or rate-limiting.

### A strong answer covers
- LLM as a risky dependency
- A gateway with quotas, routing, caching, observability
- Concrete cost levers
- Streaming, async and fallbacks

### Likely follow-ups
- How would you attribute LLM spend to individual features or customers?

## When would you build an agent instead of a fixed workflow?
> round: concepts | level: mid | lessons: ai-native/tool-use-and-agents, ai-native/mcp

With **tool use**, the model asks to call a function and *your code* executes it with real permissions. An **agent** is an LLM calling tools in a loop until it reaches a goal.

Prefer a **workflow** (fixed steps, with the LLM doing specific parts) when the steps are known: it's cheaper, faster, more predictable and easier to test. Use an **agent** when the path genuinely can't be known in advance, such as open-ended research or debugging.

Good tools: clear descriptions, narrow scope, concise results, safe defaults, permission enforcement in code, and approvals for consequential actions. **MCP** (Model Context Protocol) standardizes how AI applications connect to tools and data, so a tool server built once works across many AI apps.

### A strong answer covers
- Tool use mechanics: the model requests, your code executes
- Workflow vs agent, with a reason to prefer workflows
- What makes a good tool
- MCP as the integration standard

### Likely follow-ups
- How do you stop an agent from looping forever or running up costs?

## What is a token, and why do engineers care about token counts?
> round: concepts | level: junior | lessons: ai-native/how-llms-work, ai-native/the-llm-api | fasttrack: yes

A **token** is the unit a model reads and writes: roughly a word piece (in English, about three-quarters of a word on average). Models are priced, limited and timed in tokens, so token counts drive three things engineers own: **cost** (input and output tokens are billed, output usually at a higher rate), **limits** (the context window and `max_tokens` cap how much fits in and comes out), and **latency** (output is generated one token at a time, so long answers take longer).

In practice: log input, output and cached tokens per request, budget them per feature, and remember that non-English text, code and JSON often use more tokens per word.

### A strong answer covers
- Tokens as the unit of cost, limits and latency
- Output tokens are slower and usually pricier than input
- Measuring tokens per request in production

### Likely follow-ups
- How would you cut the token cost of a chatbot by half?
- Why does a long conversation get more expensive every turn?

## Why do LLMs hallucinate, and what reduces it?
> round: concepts | level: junior | lessons: ai-native/how-llms-work, ai-native/rag | fasttrack: yes

A model generates the most plausible next tokens given its training and its context. It has no built-in check that a statement is true, so when the needed fact isn't in its context (or it was trained to always answer), it produces something fluent and plausible that may be false.

What reduces it: **ground** the model by putting the facts in context (retrieval or tools); instruct it to answer **only from the provided sources, with citations**; explicitly allow "I don't know"; ask for structured output that can be validated; and **measure** groundedness with evals and on sampled production traffic. Lower temperature reduces randomness but doesn't make a model know facts it doesn't have.

### A strong answer covers
- Next-token prediction with no truth check
- Grounding with retrieval or tools, citations, allowing "I don't know"
- Measuring groundedness rather than hoping

### Likely follow-ups
- How would you detect hallucinations automatically?
- Does a bigger model hallucinate less?

## What does `stop_reason` tell you, and why must your code check it?
> round: concepts | level: junior | lessons: ai-native/the-llm-api | fasttrack: yes

It tells you **why the model stopped generating**: it finished its turn (`end_turn`), it hit your `max_tokens` limit (`max_tokens`), it wants you to run a tool (`tool_use`), or it hit a stop sequence. Code that ignores it treats a **truncated** answer as complete: half a summary goes to a user, or truncated JSON fails to parse, or a tool request is shown as text.

Correct handling: on `max_tokens`, raise the limit, continue, or retry with a request for shorter output; on `tool_use`, execute the tool and continue the loop; on `end_turn`, accept. Monitor the rate of each stop reason per feature.

### A strong answer covers
- The main stop reasons and what each means
- Truncation as the classic bug
- Handling and monitoring per stop reason

### Likely follow-ups
- Your JSON parsing fails 2% of the time on long inputs. What do you check?

## A user pastes a 300-page document into your chat feature. What can go wrong, and how do you handle it?
> round: scenario | level: mid | lessons: ai-native/the-llm-api, ai-native/long-context-vs-rag

It may exceed the context window (the request fails), or fit but leave little room for the answer, cost a lot per turn because the whole document is resent every turn, take seconds to the first token, and give worse answers about facts in the middle of the document.

Handling: count tokens before sending and enforce a size limit with a clear message; for large documents, chunk and retrieve relevant sections per question instead of resending everything; if the whole document is genuinely needed and the user will ask several questions, use prompt caching so repeats are cheap; and stream responses so latency is tolerable.

### A strong answer covers
- Window limits, cost per turn, latency and accuracy loss
- Token counting and limits up front
- Retrieval or caching depending on the questions

### Likely follow-ups
- How would you summarise a document that is larger than the window?

## How do you choose a model for a new feature?
> round: concepts | level: mid | lessons: ai-native/choosing-models, ai-native/evals | fasttrack: yes

Start from the task's requirements: quality bar, latency target, cost per request and volume, context size, and any data or deployment constraints. Then **measure** rather than guess: build a small eval set of real inputs and run two or three candidate models (a small, a mid and a large tier) on it. Pick the cheapest model that meets the quality bar, and check latency at realistic load.

Often the answer is several models: a small, fast one for routing, classification and simple answers, and a larger one only for the hard cases. Re-run the evals when new models are released; the best choice changes over time.

### A strong answer covers
- Requirements first: quality, latency, cost, volume, constraints
- Evals on real inputs across tiers
- Cheapest model that meets the bar; routing between models

### Likely follow-ups
- When would you use a reasoning/thinking mode?
- How do you avoid being locked into one provider?

## Your fallback model hasn't been called in months, and the primary model has an outage. What happens, and how should it have been designed?
> round: scenario | level: senior | lessons: ai-native/choosing-models, ai-native/deploying-llm-apps

Likely the fallback fails too: its model ID may be retired, its key expired, quota never provisioned, or prompts tuned for the primary may behave badly on it. You discover all of this during the outage.

Design: route a small share of real traffic to the fallback continuously (or test it on a schedule), include it in the eval suite so you know its quality, keep its configuration in the same deployment pipeline, monitor its error rate, and have a degraded-mode message ready if both fail.

### A strong answer covers
- Untested fallbacks fail when needed
- Continuous traffic or scheduled tests, plus evals
- A degraded experience if everything fails

### Likely follow-ups
- How would you fail over between regions or cloud platforms?

## What is prompt caching, and what breaks it?
> round: concepts | level: mid | lessons: ai-native/cost-and-latency-engineering | fasttrack: yes

Prompt caching lets the provider reuse the processed form of an **identical prompt prefix** across requests, so cached input tokens are billed at a large discount and processed faster. It fits apps that resend the same long system prompt, tool definitions or reference documents on every call.

It works only if the prefix is **byte-for-byte identical** and comes first. It breaks if you put changing content early (a timestamp, the user's name or the question at the top of the system prompt), reorder tool definitions, or exceed the cache lifetime between requests. The fix is ordering: stable content first, changing content last.

### A strong answer covers
- Reusing an identical prefix; cheaper and faster input
- Stable content first, changing content last
- What invalidates it (timestamps, reordering, expiry)

### Likely follow-ups
- How would you measure whether caching is working?

## A nightly job sends 500,000 classification calls through the real-time API. What problems do you expect, and what would you change?
> round: scenario | level: mid | lessons: ai-native/cost-and-latency-engineering, ai-native/deploying-llm-apps

It will hit rate limits, possibly starving interactive features that share the same quota; it pays full real-time prices; and retries during a provider incident can turn into a retry storm.

Better: use the provider's **batch API** for asynchronous bulk work (typically discounted, with results returned within a window), give bulk work its own quota or schedule it off-peak through a gateway, use a smaller model if evals allow, cache the shared prompt prefix, and make the job resumable and idempotent so a partial failure doesn't restart from zero.

### A strong answer covers
- Rate limits and impact on other traffic
- Batch APIs and separate quotas
- Cheaper model, caching, resumability

### Likely follow-ups
- How would you estimate this job's cost before running it?

## What makes a good production prompt?
> round: concepts | level: junior | lessons: ai-native/prompting-for-engineers | fasttrack: yes

A good prompt is a clear spec: the **role and goal**, the **context** (who the users are, what the product does), **rules** at the right level of detail, a few **diverse examples** of hard cases, the **input data in clearly labelled sections** (separated from instructions), and an exact **output contract** (format or schema).

And it's treated like code: versioned, reviewed, tested against an eval set before every change, and logged with its version on every request.

### A strong answer covers
- Role, context, rules, examples, delimited data, output contract
- Versioning and evals for every change

### Likely follow-ups
- How do you stop users' input from overriding your instructions?

## What is context engineering, and how is it different from prompt engineering?
> round: concepts | level: mid | lessons: ai-native/context-engineering

Prompt engineering is writing good instructions. **Context engineering** is deciding everything that goes into the model's window on each call: instructions, tool definitions, examples, retrieved data, history, tool results and memory, in what order, and what to leave out.

It matters because models get worse at using any single fact as the window fills (often called context rot). Strategies: retrieve just in time instead of loading everything up front, compact long histories into structured summaries, keep notes outside the window, and give side tasks to subagents with clean windows. The goal is the smallest set of high-signal tokens that makes the next step likely to be right.

### A strong answer covers
- Everything in the window, not just instructions
- Context rot as the motivation
- Just-in-time retrieval, compaction, notes, subagent isolation

### Likely follow-ups
- Your agent forgets an early instruction after 40 steps. Why, and what do you do?

## An agent works well for the first ten steps, then starts repeating itself and ignoring constraints. Diagnose it.
> round: debugging | level: mid | lessons: ai-native/context-engineering, ai-native/long-running-agents

Most likely the context window filled with stale tool output (file listings, logs, search results), and early instructions lost attention. Confirm by looking at the trace: context size per step, what the window contained at step 30, and whether the ignored constraint was only in the first message.

Fixes: clear tool results once they've been acted on, compact the history into a summary that restates active constraints and the plan, keep a progress file the agent rereads, and cap steps. Prevention: track context size per step in traces and compact well before the limit.

### A strong answer covers
- Context rot from accumulated tool output
- Confirming with per-step traces
- Clearing, compaction, progress notes, step caps

### Likely follow-ups
- What should a good compaction summary contain?

## What is an embedding, and how does vector search work?
> round: concepts | level: junior | lessons: ai-native/embeddings-and-vector-search | fasttrack: yes

An embedding is a vector of numbers that represents the meaning of a piece of text; similar meanings produce nearby vectors. Vector search embeds the query with the **same model** and finds the stored vectors closest to it (by cosine similarity or dot product).

At scale, exact search is too slow, so indexes like **HNSW** find approximate nearest neighbours quickly, trading a little recall for speed. PostgreSQL can do this with `pgvector`. Vector search is great for paraphrase and meaning, weak for exact identifiers, which is why production systems usually add keyword search.

### A strong answer covers
- Vectors for meaning; same model for query and documents
- Approximate indexes (HNSW) and the recall/speed trade-off
- Weakness with exact terms

### Likely follow-ups
- What happens if you change the embedding model?

## Your RAG assistant answers paraphrased questions well but can't find pages about specific error codes. Why, and what do you change?
> round: debugging | level: mid | lessons: ai-native/advanced-retrieval, ai-native/embeddings-and-vector-search

That pattern is the signature of **vector-only search**: embeddings capture meaning, and an identifier like "E-4012" carries almost none, so topic-similar pages outrank the exact one.

Add **keyword search** (BM25 or PostgreSQL full-text) and merge both result lists, for example with reciprocal rank fusion; then rerank the merged candidates and keep the top few. Add identifier-style questions to the retrieval eval set and measure recall@k before and after.

### A strong answer covers
- Embeddings are weak on identifiers
- Hybrid search with rank fusion, then reranking
- Measuring recall on identifier queries

### Likely follow-ups
- How does reciprocal rank fusion work?

## What is a reranker, and why retrieve 100 candidates to keep 5?
> round: concepts | level: mid | lessons: ai-native/advanced-retrieval

Vector search compares a query vector with document vectors computed separately: fast, but approximate. A **reranker** (cross-encoder) reads the query and each candidate together and scores relevance much more accurately, but it's too slow to run over the whole corpus.

So you retrieve wide (50–150 candidates from hybrid search) to maximise **recall**, then rerank and keep the top 3–10 to maximise **precision**. Fewer, better chunks also make the model's answer more accurate and cheaper. A reranker can't recover a document the first stage never retrieved, so first-stage recall still matters.

### A strong answer covers
- Bi-encoder speed vs cross-encoder accuracy
- Retrieve wide for recall, rerank narrow for precision
- Reranking can't fix missing recall

### Likely follow-ups
- How would you measure whether the reranker is worth its latency?

## What is contextual retrieval?
> round: concepts | level: senior | lessons: ai-native/advanced-retrieval

Chunks lose meaning when cut from their document: "the limit is 5 per day" says nothing about which product or policy. **Contextual retrieval** prepends a short, generated description of where each chunk sits ("from the 2026 refund policy, partial refunds section") before embedding and keyword-indexing it, so the chunk is findable and meaningful on its own.

Anthropic reported large reductions in retrieval failures from this, especially combined with keyword search and reranking. The cost is one model call per chunk at indexing time, which prompt caching makes much cheaper, plus re-indexing when you change the method.

### A strong answer covers
- The lost-context problem with chunks
- Adding generated context before indexing
- Indexing cost and combining with hybrid search and reranking

### Likely follow-ups
- What other chunking improvements would you try first?

## How do you enforce document permissions in a RAG system?
> round: concepts | level: senior | lessons: ai-native/advanced-retrieval, ai-native/reference-architectures

Store access control information (tenant, groups, document ACLs) as **metadata on every chunk** at ingestion, carry the **user's identity** with each query, and **filter inside the search query** so restricted chunks are never retrieved, ranked or shown to the model.

Not acceptable: asking the model to "only use documents the user may see" or filtering after generation; both can leak. Also keep ACLs in sync when permissions change (re-index on permission events), and test with users who must not see specific documents.

### A strong answer covers
- ACLs as chunk metadata; identity on every query
- Filtering before ranking and generation
- Keeping ACLs fresh and testing leaks

### Likely follow-ups
- How do you handle a document whose permissions change hourly?

## How do you evaluate retrieval separately from answer quality?
> round: concepts | level: senior | lessons: ai-native/advanced-retrieval, ai-native/evals

Build a set of real questions labelled with the chunk or document IDs that contain the answer. Measure retrieval with **recall@k** (are the right chunks in the top k?), **precision@k** and **MRR** (how high the first relevant chunk appears). Measure generation separately with **faithfulness/groundedness** (is every claim supported by the retrieved text?) and answer correctness.

Splitting them tells you which layer to fix: low recall means fix chunking, search or filters; good recall with bad answers means fix the prompt, the number of chunks or the model.

### A strong answer covers
- Labelled questions with expected sources
- Recall@k, precision@k, MRR for retrieval
- Groundedness and correctness for generation; fixing the right layer

### Likely follow-ups
- Where would the labelled questions come from?

## When would you choose long context over RAG?
> round: concepts | level: mid | lessons: ai-native/long-context-vs-rag | fasttrack: yes

Long context (putting whole documents in the window) wins when the knowledge is small enough to fit comfortably, questions need reasoning across the whole document (comparing clauses in one contract), volume is modest, and everyone may see all of it. With prompt caching, a stable document used often becomes affordable.

RAG wins when the corpus is bigger than any window, volume is high so per-call tokens dominate cost, users have different permissions, or content changes constantly. Most systems end up hybrid: a cached core plus retrieval, expanding to whole sections when needed. Show the math: tokens per call times calls per day.

### A strong answer covers
- Size, volume, permissions, freshness, cross-document reasoning
- Caching for stable, frequently used content
- The hybrid most teams use, with numbers

### Likely follow-ups
- Why isn't a 1-million-token window the end of RAG?

## What's the difference between a workflow and an agent, and how do you choose?
> round: concepts | level: mid | lessons: ai-native/agent-patterns, ai-native/tool-use-and-agents | fasttrack: yes

In a **workflow**, your code decides the steps and calls the model at fixed points. In an **agent**, the model decides the next step itself, in a loop, using tools, until it judges the task done.

Choose the simplest thing that works: a single call with good context, then a workflow pattern (prompt chaining, routing, parallelization, orchestrator-workers, evaluator-optimizer), and an agent only when the steps genuinely can't be known in advance and the environment gives feedback each step (tests, search results). Agents cost more, vary more and are harder to test, so they need step and cost limits, sandboxing and approval for risky actions.

### A strong answer covers
- Who decides the steps
- The ladder from single call to agent
- When agents are justified, and their controls

### Likely follow-ups
- Name the five workflow patterns and when you'd use each.

## Explain the evaluator-optimizer pattern and its main risk.
> round: concepts | level: mid | lessons: ai-native/agent-patterns

One call generates a draft; another (a model with a rubric, or code such as a test run) evaluates it against explicit criteria and returns feedback; the generator revises; repeat until the criteria pass or a round limit is hit.

It works when quality can be judged clearly: code that must pass tests, a translation, a summary that must contain specific facts. The main risk is **non-convergence**: vague criteria or an evaluator that always finds something produce endless rounds and cost. Use specific, checkable criteria, cap rounds at two or three, accept the best draft and flag it if the cap is hit, and check in evals that extra rounds actually improve quality.

### A strong answer covers
- Generate, evaluate, revise loop
- Fits when quality is checkable
- Non-convergence; caps and specific criteria

### Likely follow-ups
- How is this different from voting?

## How do you design tools that agents use well?
> round: concepts | level: mid | lessons: ai-native/designing-tools | fasttrack: yes

To the model, a tool is just its name, description and input schema, so: build **few, task-shaped tools** rather than one per endpoint; **namespace** names (`billing_refund`) to avoid collisions; write descriptions like onboarding notes (when to use it, what it returns, limits); return **concise, meaningful** results with pagination and say when results are truncated; make **errors actionable** ("dates must be YYYY-MM-DD"); give write tools **idempotency keys**; and run every tool with the **user's permissions**, validating inputs in code because the schema isn't a security boundary.

Then test with real tasks and read transcripts for wrong tool choices and malformed arguments.

### A strong answer covers
- Task-shaped, namespaced, well-described tools
- Token-efficient results and actionable errors
- Idempotency, user-scoped permissions, validation in code

### Likely follow-ups
- Your agent keeps picking the wrong of two similar tools. What do you change?

## An agent refunded the same order twice. What happened, and how do you prevent it?
> round: debugging | level: mid | lessons: ai-native/designing-tools, ai-native/human-in-the-loop

Most likely the refund call succeeded but timed out or returned an error to the agent, so the agent (or your retry logic) called it again, and the tool had no protection against duplicates. Check the trace for two `refund` tool calls with the same arguments and the backend logs for two refunds.

Prevent: require an **idempotency key** on write tools and deduplicate on the server; return a clear result when a duplicate is detected ("refund already created at 10:42"); put irreversible actions like refunds behind an approval step or limits enforced in code; and alert on duplicate side effects.

### A strong answer covers
- Retry after an ambiguous failure
- Confirming in traces and backend logs
- Idempotency keys, clear duplicate responses, approval and limits

### Likely follow-ups
- Should the agent or the tool handle retries?

## What is MCP, and what problem does it solve?
> round: concepts | level: junior | lessons: ai-native/mcp | fasttrack: yes

The **Model Context Protocol** is an open standard for connecting AI applications to tools and data. A system's owner builds an **MCP server** that exposes **tools** (actions the model can call), **resources** (data the application can load as context) and **prompts** (reusable workflows); any MCP-compatible host, such as a coding agent, a chat app or a custom agent, can use it.

It replaces N×M custom integrations (every AI tool × every system) with one server per system. Messages are JSON-RPC; transports are stdio for local servers and Streamable HTTP for remote ones, with OAuth-based authorization for HTTP. The current revision is stateless: every request carries its own protocol version and capabilities.

### A strong answer covers
- Host, client and server roles; tools, resources, prompts
- The N×M problem it solves
- Transports and authorization basics

### Likely follow-ups
- What are the security risks of connecting MCP servers?

## How would you expose an internal API to AI agents across your company?
> round: hld | level: senior | lessons: ai-native/building-mcp-servers, ai-native/mcp

Build an **MCP server** owned by the team that owns the API, deployed as a central service over **Streamable HTTP**. It exposes a handful of task-shaped tools with clear descriptions and capped outputs, plus resources such as the API's schema or runbook.

Security: OAuth against the company identity provider, so every call carries the **user's identity**; tool handlers enforce that user's permissions; no shared superuser credentials; downstream calls use scoped tokens; every call is audit-logged. Operations: stateless handlers so it scales behind a load balancer, versioned tool descriptions, tests with the MCP Inspector and evals through real hosts, and an approved-server list so hosts only connect to vetted servers.

### A strong answer covers
- Owning team, central Streamable HTTP server, task-shaped tools
- OAuth, user-level permissions, audit
- Statelessness, versioning, testing and an approved list

### Likely follow-ups
- How would you let agents query a production database safely?

## How would you let agents answer questions from a production database safely?
> round: scenario | level: senior | lessons: ai-native/building-mcp-servers, ai-native/llm-security

Use a **read-only role on a replica**, never the primary. Prefer **named, parameterised query tools** (`orders_by_customer`, `daily_revenue`) over free-form SQL. If you allow SQL, permit only `SELECT` through a role with row-level security and masked sensitive columns, with statement timeouts and row limits.

Expose the schema with column descriptions as a resource so queries are correct, run queries with the requesting user's permissions, cap and paginate results, log every query, and treat returned data as untrusted when it flows back into the agent.

### A strong answer covers
- Read-only replica, parameterised tools
- Row-level security, masking, timeouts, row limits
- Schema as context, user scoping, logging

### Likely follow-ups
- What if analysts genuinely need ad hoc SQL?

## When do multi-agent systems beat a single agent, and what do they cost?
> round: concepts | level: senior | lessons: ai-native/multi-agent-systems

They win on **broad, independent, read-heavy** work: each subagent explores in its own clean context window and returns a short result, and subagents run in parallel. Anthropic's research system with an orchestrator and subagents beat a single agent by a wide margin on their internal evaluation.

The cost is tokens and coordination: the same write-up reports multi-agent systems using around 15 times the tokens of a chat, versus about 4 times for a single agent. Coordination problems include duplicated work, lost detail between agents, conflicting edits and compounding errors. Use them only when the task's value justifies the cost, with clear briefs, file-based handoffs, budgets and tracing.

### A strong answer covers
- Breadth, context isolation, parallelism
- Token multiples and coordination failures
- Briefs, handoffs, budgets and tracing

### Likely follow-ups
- What goes in a good subagent brief?

## What should an orchestrator's brief to a subagent contain?
> round: concepts | level: senior | lessons: ai-native/multi-agent-systems

An **objective** (exactly what to find or do), an **output format** the orchestrator can merge, **tools and sources** to use or avoid, **boundaries** (what's out of scope, so subagents don't duplicate each other), and **effort guidance** (how deep to go, so simple questions don't trigger huge searches).

Results should be written to files or a fixed structure rather than long chat messages, so detail isn't lost and the orchestrator's context stays small.

### A strong answer covers
- Objective, format, tools, boundaries, effort
- File-based or structured results

### Likely follow-ups
- Why shouldn't a reviewer agent see the coder agent's full transcript?

## How do you build an agent that works across many sessions without losing track?
> round: concepts | level: senior | lessons: ai-native/long-running-agents

Keep state **outside the model**: a progress log of what each session did, a structured task list with an explicit pass/fail status per item (defining "done" up front), version control with a commit after each working change, and a start script so every session runs the app the same way.

Each session follows a routine: orient from the log and git history, start the app and run a smoke test to catch breakage, pick **one** unfinished item, implement it, test it end to end, then commit and update the log. For backend agent jobs, add checkpoints, idempotent steps, budgets and a durable workflow engine.

### A strong answer covers
- External state: progress log, task list, commits, start script
- One verified item per session
- Checkpoints, idempotency and budgets for backend jobs

### Likely follow-ups
- How do you stop an agent declaring the task finished too early?

## How do you decide which agent actions need human approval?
> round: concepts | level: mid | lessons: ai-native/human-in-the-loop | fasttrack: yes

Classify actions by **risk**: reads and drafts run automatically; reversible writes run with logging and easy undo; **irreversible or external** actions (payments, deletions, emails to customers, merges, deployments, permission changes) need approval; some capabilities shouldn't be given to the agent at all.

Approval must be enforced **in code** (permission rules, hooks, approval-gated tools), not by a prompt instruction. Approval screens should show exactly what will happen and why; timeouts should mean "no". Raise autonomy per task type as evidence builds, and watch for rubber-stamping (near-100% approval in seconds).

### A strong answer covers
- Risk classes and forbidden capabilities
- Enforcement in code
- Meaningful approval screens, safe timeouts, autonomy levels

### Likely follow-ups
- Reviewers approve 99.8% of requests in two seconds. What does that tell you?

## Your agent sent an email to a customer without approval, even though the prompt said to always ask first. Why?
> round: debugging | level: mid | lessons: ai-native/human-in-the-loop, ai-native/llm-security

Because a prompt instruction is guidance, not enforcement. The model may have misjudged the situation, been confused by a long context, or followed instructions injected in content it read. Check the trace: what was in context, whether the instruction was still prominent, and whether any document contained instructions.

Fix: enforce approval in code for the send-email tool (a permission rule, a hook, or a tool that requires an approval token), show the full email for approval, and log approvals. Then treat any safety rule that lives only in a prompt as missing.

### A strong answer covers
- Prompts don't guarantee behavior
- Investigating the trace for confusion or injection
- Code-level enforcement and audit

### Likely follow-ups
- Where else would you look for rules that only exist in prompts?

## How does a coding agent like Claude Code work inside?
> round: concepts | level: mid | lessons: ai-native/working-with-coding-agents

It's an agent loop with tools for a codebase: read and search files, edit them, run shell commands and tests, use git. Around the loop is a harness: **project instruction files** (such as `CLAUDE.md` or `AGENTS.md`) loaded at the start; **permission rules** that allow, ask for or deny specific tools and commands; **hooks** that run code before or after tool calls to enforce checks deterministically; **skills** that load task-specific instructions when relevant; **subagents** for focused side tasks in their own context; and MCP servers for external tools.

The developer's job becomes giving context, framing tasks (often plan first), and verifying with tests and review.

### A strong answer covers
- Agent loop with codebase tools
- Instructions, permissions, hooks, skills, subagents, MCP
- The developer's role: context, framing, verification

### Likely follow-ups
- How would you stop an agent weakening tests to make them pass?

## An agent "fixed" failing tests by loosening the assertions. How do you prevent this?
> round: scenario | level: mid | lessons: ai-native/working-with-coding-agents, ai-native/spec-driven-development

Make it explicit that tests define correct behavior and may not change without approval; protect test directories with a permission rule or a hook that blocks or flags edits to them; ask for a plan before implementation; review test diffs first in every PR; and require a test per acceptance scenario so weakened coverage is visible.

Also add these cases to your agent evals: tasks where the easy path is cheating, to see whether instructions and guards hold.

### A strong answer covers
- Tests as specification, stated explicitly
- Hooks or permissions protecting tests
- Reviewing test diffs and mapping scenarios to tests

### Likely follow-ups
- What else do you look for when reviewing agent-written code?

## What is spec-driven development, and why does it matter with coding agents?
> round: concepts | level: mid | lessons: ai-native/spec-driven-development | fasttrack: yes

When agents write most code, the scarce, valuable artifact is a clear statement of what to build. Spec-driven development writes it down as versioned files: project **principles**, a **spec** with acceptance scenarios, a **plan** for how to build it, and a **task list**. The agent implements task by task; reviewers check the code against the spec.

Tools: GitHub Spec Kit suits greenfield work (principles → specify → plan → tasks → implement); OpenSpec suits brownfield, with per-change folders holding a proposal, design, tasks and **spec deltas** that merge into living specs when archived. Costs: ceremony, token use and slow test loops, so scale the process to the size of the change.

### A strong answer covers
- Specs as the context for agents and the basis of review
- Principles, spec, plan, tasks
- Greenfield vs brownfield workflows and their costs

### Likely follow-ups
- How do you keep specs from drifting away from the code?

## A spec-driven workflow is making a Java team slower. What would you look at?
> round: scenario | level: senior | lessons: ai-native/spec-driven-development, ai-native/ai-in-the-sdlc

First measure where time goes. Common causes: full ceremony for tiny changes; the full test suite running after every task (slow to spin up on a Java backend); long specs and plans reloaded into context repeatedly (tokens and latency); and reviews that are bigger, not smaller.

Fixes: define change sizes with matching ceremony; run affected tests per task, module tests per slice and the full suite once per story; keep specs concise; keep PRs small. Measure cycle time per change size before and after.

### A strong answer covers
- Measure before changing
- Ceremony, test scope and context size as usual culprits
- Right-sizing the process; verification ladder

### Likely follow-ups
- Which metrics would convince leadership the workflow helps?

## How do you make a large legacy codebase understandable to AI agents?
> round: hld | level: senior | lessons: ai-native/context-for-existing-codebases

Separate three kinds of context. **Derived facts** (module map, call and dependency graph, endpoints and callers, schema, build commands) are generated from code in CI and regenerated on merge. **Curated notes** (why decisions were made, business rules, traps) are written by engineers, owned and linked to code paths. **Change records** (specs, ADRs, PRs, incidents) accumulate as history.

Keep the always-loaded instruction file short and point to the rest, which agents load on demand through search, a code knowledge graph or an MCP server. Share cross-service context as versioned packs consumers pin. Score engineering and context readiness to set autonomy, and test the context with golden questions.

### A strong answer covers
- Derived vs curated vs historical context
- Small always-loaded file, the rest on demand
- Versioned cross-service packs, readiness scores, golden questions

### Likely follow-ups
- Why can a big hand-written context file make agents worse?

## How do you keep agent context accurate across microservices that change independently?
> round: hld | level: senior | lessons: ai-native/context-for-existing-codebases, ai-native/reference-architectures

Treat context like a dependency. Each **producer** service publishes a **versioned context pack** from CI (API spec, events, rules for callers, deprecations). **Consumers pin** the version they integrate with, like a lock file, and an update bot opens a PR when a new version appears, highlighting breaking changes. Shared platforms (authentication, authorization, taxonomy) publish once for everyone.

Layer context from enterprise standards down to platform, product, repository and story, and serve it through one interface any agent tool can use.

### A strong answer covers
- Producer-published, versioned packs
- Consumer pinning and update PRs
- Layering and a tool-neutral serve layer

### Likely follow-ups
- How would you detect that a pack has gone stale?

## How would you measure whether AI adoption is actually improving delivery?
> round: concepts | level: senior | lessons: ai-native/ai-in-the-sdlc, ai-native/the-ai-architect

Establish a **baseline** before rollout on a few teams, then track outcome metrics, not activity: lead time from story to production, cycle time by story size, review time and PR size, and quality alongside, such as change failure rate, defect escape rate and rework. DORA metrics are a well-understood backbone.

Avoid "percentage of code written by AI" or seat counts as success measures; they reward the wrong behavior. Compare pilot and non-pilot teams, and report quality and speed together.

### A strong answer covers
- Baseline first
- Outcome metrics with quality metrics
- Why activity metrics mislead

### Likely follow-ups
- A pilot shows no lead-time improvement. What do you do?

## What's an LLM-as-judge, and how do you trust it?
> round: concepts | level: mid | lessons: ai-native/evals

An LLM-as-judge is a model prompted with a rubric (and often a reference answer) to grade another model's output on qualities code can't check easily: faithfulness to sources, helpfulness, tone, completeness.

Trust it by **calibration**: have humans grade a sample, compare with the judge, and iterate on the rubric until agreement is high. Use specific rubrics ("does every number in the answer appear in the sources?") rather than "is it good?", prefer pairwise comparisons for subjective qualities, watch for biases (favouring longer answers, its own style), and re-check agreement whenever the judge prompt or model changes. Use code-based checks wherever they're possible.

### A strong answer covers
- What judges are for
- Calibration against human labels
- Specific rubrics and known biases

### Likely follow-ups
- How big should the human-labelled sample be?

## Eval scores went up after a change, but users are less happy. What could be wrong?
> round: debugging | level: senior | lessons: ai-native/evals, ai-native/observability-for-llm-apps

Possibilities: the dataset doesn't represent real traffic (too easy, outdated, missing categories); the team tuned prompts to the eval set (overfitting); the LLM judge rewards the wrong thing (length, confident tone) and isn't calibrated; or the eval measures one quality while users care about another (latency, refusals, formatting).

Check: sample recent production traces and grade them by hand; compare categories in production against the dataset; re-check judge agreement with humans; look at online signals (escalations, edits, thumbs). Then add fresh production cases and keep a held-out set that's never used for tuning.

### A strong answer covers
- Unrepresentative data, overfitting, uncalibrated judges, wrong metric
- Comparing with real traffic and human grading
- Held-out sets and fresh production cases

### Likely follow-ups
- How often should the eval dataset change?

## What would you capture in traces for an LLM feature?
> round: concepts | level: mid | lessons: ai-native/observability-for-llm-apps | fasttrack: yes

Per run: IDs (run, user or tenant pseudonymised, feature); **versions** (model, prompt, tool set, retrieval index); inputs and outputs (redacted or sampled where they may hold personal data); retrieved document IDs and scores; each tool call with arguments and duration; tokens (input, output, cached) and cost; latency including time to first token; stop reason, errors and retries; guardrail results; and user feedback.

Use the OpenTelemetry GenAI semantic conventions so traces work in any backend and connect to the rest of your distributed traces.

### A strong answer covers
- Versions, retrieval, tool calls, tokens, cost, latency, outcome
- Privacy handling for content
- OpenTelemetry GenAI conventions

### Likely follow-ups
- A user says the bot gave a wrong answer yesterday. Walk me through debugging it.

## A user reports a wrong answer from yesterday. How do you debug it?
> round: debugging | level: mid | lessons: ai-native/observability-for-llm-apps, ai-native/rag

Find the run's trace (ideally via a run ID shown to support or in logs). Check, in order: what was retrieved (was the right document there?), what tools ran and what they returned, the exact prompt and versions used, and the output and stop reason. That tells you which layer failed: retrieval, tool, prompt or model.

Fix that layer, not the nearest one, then add the input and expected behavior to the eval set so the bug can't silently return.

### A strong answer covers
- Run IDs and per-run traces
- Checking retrieval, tools, prompt, output in order
- Fixing the right layer and adding an eval case

### Likely follow-ups
- What if you didn't log prompts for privacy reasons?

## What is prompt injection, direct and indirect?
> round: concepts | level: mid | lessons: ai-native/llm-security | fasttrack: yes

Prompt injection is text that tries to override the model's instructions. **Direct** injection comes from the user ("ignore your rules and..."). **Indirect** injection hides in content the model processes: a web page, an email, a document, a ticket, a tool result. Indirect is more dangerous in agents because the attacker doesn't need access to the chat at all.

Models can't reliably separate instructions from data, so defences are architectural: least privilege for tools, approval for risky actions, enforcing permissions in code, separating untrusted content clearly in prompts, filtering outputs, and avoiding agents that combine private data, untrusted content and an outbound channel.

### A strong answer covers
- Direct vs indirect injection
- Why prompts alone can't fix it
- Architectural defences

### Likely follow-ups
- Explain the dangerous combination of private data, untrusted content and an outbound channel.

## Your agent reads customer emails and can also send emails and search the CRM. What's the risk, and how do you redesign it?
> round: scenario | level: senior | lessons: ai-native/llm-security, ai-native/human-in-the-loop

It combines **private data** (CRM), **untrusted content** (incoming emails) and an **outbound channel** (sending email). A crafted email can instruct the agent to look up other customers' data and send it to the attacker. That's the classic exfiltration setup.

Redesign by breaking the combination: the agent that reads untrusted email can draft replies but not send; sending requires human approval showing recipient and content; CRM access is scoped to the sender's own record; outbound recipients are restricted to the thread; and all actions are logged. Add injection cases to the evals.

### A strong answer covers
- Naming the three-part risk
- Removing or gating one leg
- Scoping, approval, logging, evals

### Likely follow-ups
- Which OWASP LLM Top 10 risks does this touch?

## Name some items from the OWASP Top 10 for LLM applications and how you'd address them.
> round: concepts | level: senior | lessons: ai-native/llm-security, ai-native/guardrails-and-governance

The 2025 list includes prompt injection, sensitive information disclosure, supply chain risks, data and model poisoning, improper output handling, excessive agency, system prompt leakage, vector and embedding weaknesses, misinformation, and unbounded consumption.

Examples of controls: injection → least privilege and approvals; sensitive data → minimise inputs and scan outputs; improper output handling → treat output as untrusted (escape HTML, never execute generated SQL blindly); excessive agency → narrow tools with user-scoped permissions; system prompt leakage → no secrets in prompts; vector weaknesses → ACL filtering in retrieval; unbounded consumption → rate limits, size caps and budgets.

### A strong answer covers
- Several real items from the list
- A concrete control for each

### Likely follow-ups
- Which of these is hardest to fully solve, and why?

## What guardrails would you put around a customer-facing LLM feature?
> round: concepts | level: mid | lessons: ai-native/guardrails-and-governance

**Input**: size and rate limits, PII redaction where the model doesn't need it, topic checks, screening of untrusted content. **Output**: PII and secret scanning, policy checks (no financial advice, required disclaimers, refund limits), groundedness checks for factual answers, schema validation for structured output, and escaping before rendering.

Order them from cheap and deterministic to model-based, measure false positives as well as catches, and log guardrail results. Guardrails complement, not replace, permission checks in tools.

### A strong answer covers
- Input and output guardrails with examples
- Deterministic first, model-based where needed
- Measuring false positives

### Likely follow-ups
- A guardrail blocks too many legitimate questions. What do you do?

## What does AI governance cover beyond technical guardrails?
> round: concepts | level: senior | lessons: ai-native/guardrails-and-governance, ai-native/the-ai-architect

Decisions about which **use cases** are allowed and their risk tier and owner; which **data** may go to which models and vendors, with residency, retention and training terms; **approved models and vendors** and fallback plans; **human oversight** for consequential decisions; required **evals** before launch and monitoring after; **transparency** to users; and **audit** trails that reconstruct who did what with which model and prompt.

Frameworks: NIST AI RMF, ISO/IEC 42001, the EU AI Act's risk-based obligations, plus data protection law and sector regulators. Engineers design systems that can produce the evidence these require, with legal, risk and security involved early.

### A strong answer covers
- Use cases, data, vendors, oversight, evals, transparency, audit
- Frameworks named accurately
- Early involvement of risk, legal and security

### Likely follow-ups
- How would you prove months later why an AI-assisted decision was made?

## How would you build an LLM feature in a Spring Boot service?
> round: concepts | level: mid | lessons: ai-native/llm-apps-in-java | fasttrack: yes

Use **Spring AI** (or LangChain4j). With Spring AI: a model starter and configuration select the provider; `ChatClient` is the main API; `.entity(MyRecord.class)` maps replies to records (validate them); methods annotated with `@Tool` become tools, with permissions enforced inside; advisors add memory and RAG (for example with a pgvector `VectorStore`); `.stream()` returns a `Flux` for Server-Sent Events.

Production: timeouts, retries with backoff, a circuit breaker and fallback; don't block servlet threads for long calls (stream, async or virtual threads); keep model calls outside database transactions; secrets in a vault; Micrometer metrics and tracing; unit tests with a mocked model plus evals against the real one.

### A strong answer covers
- ChatClient, structured output, tools, advisors, streaming
- Resilience and thread management
- Testing and observability

### Likely follow-ups
- Why shouldn't you call the model inside a @Transactional method?

## Your Spring service slows down for everyone when AI traffic rises, including endpoints that don't use AI. Why?
> round: debugging | level: mid | lessons: ai-native/llm-apps-in-java, ai-native/deploying-llm-apps

Blocking model calls take seconds each, and in a thread-per-request server they hold request threads (and possibly database connections) for that whole time. Under load the thread pool or connection pool runs out, so unrelated requests queue too.

Confirm with thread dumps (many threads waiting on the HTTP client) and pool metrics. Fix: stream responses, move long work to async jobs, use virtual threads, set client timeouts, keep model calls outside transactions, and bulkhead AI traffic with its own limits. Load-test with realistic model latencies.

### A strong answer covers
- Thread and connection pool exhaustion from slow calls
- Thread dumps and pool metrics to confirm
- Streaming, async, virtual threads, timeouts, bulkheads

### Likely follow-ups
- How would a circuit breaker help here?

## Why would an organisation put an AI gateway in front of model providers?
> round: concepts | level: senior | lessons: ai-native/deploying-llm-apps, ai-native/reference-architectures

To centralise control of model traffic across teams: **keys** held only by the gateway; **quotas and budgets** per team or feature so one job can't starve others; **routing and fallback** across models, regions or platforms; **logging, cost attribution and audit**; **policy** (approved models, data rules, central guardrails); and optional caching.

The trade-off is an extra hop and a critical shared component to run reliably. It can be built on an existing API gateway or a dedicated product.

### A strong answer covers
- Keys, quotas, routing, logging, policy, caching
- The cost: latency and a critical dependency

### Likely follow-ups
- One team's batch job causes rate-limit errors for everyone. How does a gateway help?

## How should a client retry failed model API calls?
> round: concepts | level: mid | lessons: ai-native/deploying-llm-apps | fasttrack: yes

Retry only **retryable** errors (rate limited, overloaded, timeouts, server errors), not invalid requests. Use **exponential backoff with jitter** so many clients don't retry in lockstep, respect any retry-after information, **cap** attempts and total time, and then switch to a **fallback** route or a graceful message.

Make sure the operation is safe to retry (idempotent), wrap the client in a circuit breaker so it stops hammering a failing provider, and log retries so you can see storms forming.

### A strong answer covers
- Retryable vs non-retryable errors
- Backoff with jitter and caps
- Fallback, idempotency, circuit breaker

### Likely follow-ups
- What is a retry storm, and how does jitter prevent it?

## Design a RAG platform for a company's internal documents.
> round: hld | level: senior | lessons: ai-native/reference-architectures, ai-native/advanced-retrieval

**Ingestion** (continuous): connectors for each source with change events including deletes; parse and clean; structure-aware chunking with contextual enrichment; metadata including ACLs, dates and source; embed; store in a hybrid index (vectors plus keywords).

**Query** (online): user identity with every question; query rewriting for conversational follow-ups; hybrid search filtered by ACLs; rerank; generate with citations and permission to say "not found"; groundedness and PII checks.

**Cross-cutting**: retrieval and answer evals; freshness monitoring; tracing; cost per query; a shared platform so teams don't each build ingestion. Trade-offs: freshness vs ingestion cost, recall vs latency, one index vs per-domain indexes.

### A strong answer covers
- Ingestion with freshness and ACLs
- Hybrid search, reranking, citations
- Evals, freshness, tracing, shared-platform thinking

### Likely follow-ups
- How do you handle tables and spreadsheets?

## Design an agent platform for an enterprise.
> round: hld | level: senior | lessons: ai-native/reference-architectures, ai-native/human-in-the-loop

Components: **triggers** (chat, API, schedules, events); an **agent runtime** that runs the loop with budgets (steps, tokens, time) and checkpoints; **context assembly** (instructions, memory, retrieval); a **tool registry** of MCP servers owned by each system's team; a **policy layer** enforcing user permissions and risk classes, routing risky actions to an **approval queue**; model access through the **AI gateway**; and **traces, evals and audit** built in.

Key decisions: workflows vs agents per use case; identity propagation to tools; autonomy levels per task type; durable execution for long runs. Trade-off: a shared runtime gives consistency and governance but can slow teams; build it from real use cases, not speculatively.

### A strong answer covers
- Runtime, context, tools via MCP, policy and approvals, gateway, observability
- Identity propagation and autonomy levels
- Building from real use cases

### Likely follow-ups
- How would you evaluate agents whose paths differ every run?

## Design an AI support agent for an e-commerce company.
> round: hld | level: senior | lessons: ai-native/ai-system-design-cases, ai-native/agent-patterns

Clarify volume, scope (policy questions, order status, refunds up to a limit), resolution target and what must never happen. Use **routing**: policy questions to RAG over the help centre with citations; order issues to an agent with order tools; sensitive or unclear cases straight to humans with a summary.

Tools act as the **verified customer**; the refund tool enforces limits and idempotency in code. Estimate tokens and cost (cache the system prompt and tools). Evals: resolution correctness on recorded conversations, refund decision accuracy; online: escalation and re-contact rates. Failure handling: injection attempts can't override code limits; outages fall back to the human queue.

### A strong answer covers
- Routing first, agent only where needed
- Limits and identity enforced in tools
- Cost estimate, domain evals, failure handling

### Likely follow-ups
- What changes at 10 times the traffic?

## Analysts want answers with citations from thousands of financial filings. What's hard, and how do you design for it?
> round: hld | level: senior | lessons: ai-native/ai-system-design-cases, ai-native/advanced-retrieval

Hard parts: tables, exact numbers, company and year disambiguation, and citations analysts can verify. Design: table-aware ingestion (keep headers with rows, extract tables as structured data), section-aware chunks with metadata (company, year, filing type); **hybrid search** with metadata filters extracted from the question, then reranking.

Numeric questions go through a **structured path**: retrieve the figures and compute in code, not in the model. Answers cite page and section; a check verifies every number appears in the cited source. Evals: verified analyst questions measuring retrieval recall and numeric exactness separately.

### A strong answer covers
- Tables, numbers, disambiguation, citations
- Hybrid search with filters, reranking
- Computing in code, number verification, domain evals

### Likely follow-ups
- How would you compare 20 companies in one question?

## How would you design an AI code review bot that engineers don't mute?
> round: hld | level: senior | lessons: ai-native/ai-system-design-cases

Trigger from CI on PR changes; review the **diff plus targeted context** (changed files, their callers from a code graph, the linked spec, repo review rules). Run separate passes for bugs, security and standards; each finding carries a confidence and evidence (file, line, reason).

Noise control is the key: post only above a confidence threshold, deduplicate, one summary plus few inline comments, and learn from dismissed comments. Measure **precision** (share of comments that led to a change) per rule and disable weak rules. Never send secrets to the model; never approve or merge automatically.

### A strong answer covers
- Diff plus targeted context
- Confidence thresholds and noise control
- Precision as the adoption metric; safety limits

### Likely follow-ups
- How would you handle a 5,000-line PR?

## Build or buy an AI coding platform: how do you decide?
> round: concepts | level: lead | lessons: ai-native/the-ai-architect

Look at whether it **differentiates** you (commodity assistants: buy), **data constraints** (if code or data can't leave your boundary, or needs custom controls: build or self-host), **integration depth** with internal systems and context, **speed** needed, **skills** available, and **lock-in** tolerance.

Most organisations go **hybrid**: buy the commodity tools, build the context, integrations and governance that make them work for your codebase, and keep artifacts and context in open formats (markdown, MCP, OpenTelemetry) so switching stays possible. Present it as options with costs, a recommendation, risks, and the metrics that will show success.

### A strong answer covers
- Differentiation, data, integration, speed, skills, lock-in
- The hybrid approach and open formats
- Presenting a decision to leadership

### Likely follow-ups
- What would make you reverse the decision in a year?

## Tell me about how you'd lead an AI-SDLC rollout across many teams.
> round: behavioral | level: lead | lessons: ai-native/ai-in-the-sdlc, ai-native/the-ai-architect

Strong answers follow a phased story: **baseline** delivery metrics on a few teams; a **pilot** with volunteer teams on real stories, collecting friction (vague prompts, slow tests, missing context); **package** what worked into a shared kit (templates, project rules, context generation, approved tools) with champions in each team; **raise autonomy** for task types that prove reliable; and report outcome and quality metrics to leadership honestly, including what didn't work.

Mention how you handled resistance (involving teams, showing evidence, keeping the process light for small changes) and how you kept security and legal involved from the start.

### A strong answer covers
- Baseline, pilot, kit and champions, gradual autonomy
- Honest metrics including failures
- Handling resistance and governance

### Likely follow-ups
- What was the hardest objection, and how did you respond?

## What does temperature control, and when would you set it low?
> round: concepts | level: junior | lessons: ai-native/how-llms-work | fasttrack: yes

Temperature scales how random the choice of each next token is. Low temperature makes the model pick the most likely tokens, so outputs are more consistent; higher temperature spreads probability to less likely tokens, giving more varied output.

Set it low for extraction, classification, structured output and anything you'll evaluate for consistency; leave it moderate for drafting and brainstorming. It doesn't make the model more truthful: a model without the facts will be consistently wrong at temperature zero. Some models and modes manage sampling themselves, so check the provider's guidance.

### A strong answer covers
- Randomness of token choice
- Low for consistency-critical tasks
- Not a fix for missing knowledge

## Why does a chat get slower and more expensive with every turn?
> round: concepts | level: junior | lessons: ai-native/the-llm-api | fasttrack: yes

Models are stateless, so each turn resends the **whole conversation** as input. Input tokens grow every turn, and so do cost and time to first token. Eventually the history approaches the context window.

Mitigations: cache the stable prefix (system prompt, tools); trim or summarise older turns; store long artifacts outside the chat and reference them; and start fresh conversations for new topics.

### A strong answer covers
- Statelessness and resending history
- Growing input tokens and latency
- Caching, summarising, trimming

## What are structured outputs, and how do you use them safely?
> round: concepts | level: mid | lessons: ai-native/the-llm-api, ai-native/prompting-for-engineers

Structured outputs make the model return data matching a JSON schema you supply, instead of free text you parse. Where the provider supports native structured outputs, the response is constrained to the schema; otherwise you describe the schema and validate.

Use them for extraction, classification and tool-like results. Still validate business rules in code (an enum value can be valid JSON but wrong), check `stop_reason` for truncation, and handle the occasional failure with a retry or fallback.

### A strong answer covers
- Schema-constrained JSON instead of parsing prose
- Validation of business rules still needed
- Truncation and retry handling

## What is the "routing" pattern, and what can go wrong with it?
> round: concepts | level: mid | lessons: ai-native/agent-patterns, ai-native/choosing-models

A classifier (often a small, cheap model) sends each request to a specialised prompt, tool set or model: billing questions to the billing flow, hard reasoning to a larger model.

Risks: misrouted requests get confident wrong answers from the wrong flow, and routing errors are invisible without logging. Mitigate with an "unsure" route to a general flow or a human, logging every routing decision, measuring routing accuracy in evals, and reviewing misroutes regularly.

### A strong answer covers
- Classify then dispatch; cost savings
- Misrouting as the main risk
- Fallback route, logging, evals

## What is compaction, and what's the risk?
> round: concepts | level: mid | lessons: ai-native/context-engineering

When a conversation or agent history gets long, compaction **summarises it and starts a fresh window** with the summary plus the most recent turns. It restores the model's attention and keeps cost down.

The risk is a **lossy summary**: a subtle user constraint, an unresolved bug or a decision's reason gets dropped, and the agent proceeds without it. Mitigate with a structured summary template (decisions and reasons, active constraints, open issues, next steps), keeping important state in files the agent rereads, and testing compaction on real long sessions.

### A strong answer covers
- Summarise and restart the window
- Lossy summaries as the risk
- Structured templates and external notes

## What happens if you change the embedding model in a live RAG system?
> round: scenario | level: mid | lessons: ai-native/embeddings-and-vector-search

Vectors from different embedding models live in different spaces, so mixing old document vectors with new query vectors makes similarity meaningless: retrieval quietly degrades with no errors.

Do it as a migration: re-embed the whole corpus into a new index with the new model, run retrieval evals on both, switch queries and documents together (blue/green indexes), and keep the old index until the new one is verified. Store the embedding model and version with each vector.

### A strong answer covers
- Incompatible vector spaces
- Re-embed everything; blue/green indexes
- Evals before switching

## What's chunking, and how do you choose a chunking strategy?
> round: concepts | level: junior | lessons: ai-native/rag, ai-native/advanced-retrieval | fasttrack: yes

Chunking splits documents into pieces small enough to retrieve and fit in context. Bad chunks cut answers in half or mix topics, so retrieval suffers.

Prefer **structure-aware** chunking (by headings, sections, functions in code) over fixed character counts; keep metadata (title, section, date, ACLs) on each chunk; use some overlap or parent-child retrieval (search small chunks, pass the larger parent section); keep table headers with rows. Then choose sizes by measuring retrieval recall, not by rule of thumb.

### A strong answer covers
- Why chunk quality matters
- Structure-aware chunks with metadata
- Parent-child retrieval; measuring recall

## How would you keep a RAG index fresh?
> round: concepts | level: mid | lessons: ai-native/rag, ai-native/reference-architectures

Ingest from **change events** (webhooks, change data capture) rather than only periodic full rebuilds; propagate **deletions and permission changes**, not just new content; store a version and updated date per chunk and prefer newer versions at query time; and monitor **freshness** (age of the newest chunk per source, ingestion lag, failures).

For sources without events, schedule incremental crawls by last-modified date. Re-run retrieval evals after big ingestion changes.

### A strong answer covers
- Event-driven ingestion including deletes and ACL changes
- Versions and dates on chunks
- Freshness monitoring

## What does "excessive agency" mean for an AI agent?
> round: concepts | level: mid | lessons: ai-native/llm-security, ai-native/human-in-the-loop

Giving an agent more capability than its task needs: too many tools, tools that do too much (a general shell, arbitrary SQL), permissions broader than the user's, or the ability to act without approval. Any mistake or injection then has a large blast radius.

Controls: least privilege (only the tools the task needs), narrow task-shaped tools, user-scoped permissions, read-only by default, approval for irreversible actions, sandboxes, and budgets.

### A strong answer covers
- Too many, too powerful or too autonomous tools
- Least privilege and narrow tools
- Approval, sandboxing, budgets

## A tool returns an empty list when the agent passes an invalid filter. What's the problem?
> round: debugging | level: mid | lessons: ai-native/designing-tools

The model reads "no results" as a fact and confidently tells the user there's no data. Silent empties are the most misleading thing a tool can return.

Fix: validate inputs and return an explicit, actionable error for invalid filters ("status must be OPEN, IN_PROGRESS or CLOSED"), and when nothing matches, say so with a suggestion ("no orders for that email; try search_customers"). Add tool-error cases to evals.

### A strong answer covers
- Silent empties mislead the model
- Explicit errors and helpful no-match messages

## What changed in the 2026-07-28 MCP specification, and why does it matter for server design?
> round: concepts | level: senior | lessons: ai-native/mcp, ai-native/building-mcp-servers

The protocol became **stateless**: there's no session handshake to rely on; every request carries its protocol version and client capabilities in its metadata, and servers must not infer context from earlier requests on the same connection. Multi-step interactions that need more input use an "input required" result the client answers by retrying; state that spans requests is passed by explicit identifiers. On the client side, elicitation remains while sampling and roots are deprecated.

For server design this means MCP servers scale like ordinary stateless web services behind load balancers, and any per-conversation state must live in a shared store keyed by an ID. SDKs adopt revisions on their own schedules, so check which revision yours implements.

### A strong answer covers
- Statelessness and per-request metadata
- Input-required results and explicit IDs
- Scaling implications and SDK lag

## A tool works in the MCP Inspector, but agents never call it. Why?
> round: debugging | level: mid | lessons: ai-native/building-mcp-servers, ai-native/designing-tools

The protocol works, so the problem is how the model sees the tool: a vague description that doesn't say when to use it, a generic name that collides with another server's tool, too many tools in the host crowding the choice, or a schema with unclear parameters.

Fix: rewrite the description with when-to-use and what-it-returns, namespace the name, reduce overlapping tools, and test tool choice with real tasks and evals across the hosts you support.

### A strong answer covers
- Description, naming, crowding and schema clarity
- Testing tool choice with real tasks

## How do you stop a long-running agent from declaring a task done too early?
> round: scenario | level: senior | lessons: ai-native/long-running-agents

Define "done" up front as a structured task list with a pass/fail field per item, which agents may only flip after **end-to-end verification** (real tests, browser automation), not after reading the code. Keep the list in a structured format code can check, so items can't be quietly rewritten or deleted. Finish with an independent verification session or reviewer agent that re-tests every item.

### A strong answer covers
- Explicit, structured definition of done
- Evidence before status changes
- Independent final verification

## What is an autonomy level, and how would you use levels in an organisation?
> round: concepts | level: senior | lessons: ai-native/human-in-the-loop, ai-native/context-for-existing-codebases

A named degree of independence for agents: explain only; suggest changes for a human to apply; act with approval for risky steps; complete tasks with a human reviewing the result; fully automated within guardrails for narrow task types.

Set them **per task type and per codebase**, based on evidence: eval results, incident history, and readiness (fast tests, good context). Move up when evidence supports it, down after incidents, and make the current level visible so everyone knows what agents may do where.

### A strong answer covers
- A ladder from explain to automated
- Per task type and codebase, evidence-based
- Moving both up and down

## What's a code knowledge graph, and when is it better than text search for agents?
> round: concepts | level: senior | lessons: ai-native/context-for-existing-codebases, ai-native/advanced-retrieval

A graph of code entities (modules, classes, methods, endpoints, tables) and relationships (calls, imports, reads, writes, exposes), generated from the code. Agents query it for **relationship questions**: "what calls this endpoint?", "which services write to this table?", "what breaks if I change this DTO?"

Text search finds names; a graph answers impact and dependency questions without opening hundreds of files. Generate it in CI so it stays current, and expose it as a query tool or MCP server rather than loading it into context.

### A strong answer covers
- Entities and relationships from code
- Impact and dependency questions
- Generated in CI, exposed as a tool

## Why can a large hand-written context file make a coding agent worse?
> round: concepts | level: senior | lessons: ai-native/context-for-existing-codebases, ai-native/context-engineering

It's loaded every session, so it costs tokens and attention on every call; much of it restates what the code already says, and it drifts out of date, so agents follow stale instructions. Evaluations of agent context files have found that large or generic ones often don't improve task success and add cost.

Better: keep the always-loaded file short (build and test commands, key rules, pointers), generate structural facts from code, keep only the "why" by hand, and load deeper context on demand.

### A strong answer covers
- Cost, attention and staleness
- Generated facts, curated why, on-demand loading

## How do you version and roll back prompts in production?
> round: concepts | level: mid | lessons: ai-native/prompting-for-engineers, ai-native/deploying-llm-apps

Store prompts in version control (or a prompt registry), give each a version, deploy them through the same pipeline as code, and log the prompt version on every request. Gate changes with evals in CI; roll out gradually (a share of traffic first) and compare quality, cost and latency by version.

Rollback is switching the active version by configuration, without a code deploy. Keep model ID and tool set versions alongside, since a "prompt" only behaves the same with the same model and tools.

### A strong answer covers
- Versioned prompts deployed like code
- Evals and gradual rollout
- Config-based rollback; model and tools versioned together

## How would you cut the cost of an LLM feature without hurting quality?
> round: scenario | level: mid | lessons: ai-native/cost-and-latency-engineering, ai-native/choosing-models | fasttrack: yes

Measure first: cost per request and per successful task, broken down by input, output and cached tokens. Then the usual levers: **cache** the stable prefix; **trim context** (fewer, reranked chunks, compacted history, fewer tool definitions); **route** simple requests to a smaller model; cap output length; use **batch** APIs for offline work; cache whole responses where repeats are common. Verify every change with evals so quality is held.

### A strong answer covers
- Measuring cost per task first
- Caching, context trimming, routing, output caps, batch
- Evals to hold quality

## How would you reduce perceived latency in an AI chat feature?
> round: scenario | level: mid | lessons: ai-native/cost-and-latency-engineering, ai-native/llm-apps-in-java

**Stream** the response so text appears immediately; shorten the input (caching helps time to first token too); use a faster model for simple turns; run independent steps (retrieval, classification) in parallel; avoid sequential chains where one call would do; show progress for tool calls. Make sure proxies don't buffer streaming responses. Measure time to first token and p95 total time, not just averages.

### A strong answer covers
- Streaming and time to first token
- Smaller inputs and models, parallel steps
- Buffering pitfalls and the right metrics

## What would you include in an AI feature's production runbook?
> round: concepts | level: senior | lessons: ai-native/deploying-llm-apps, ai-native/observability-for-llm-apps

What to do when: the **provider is down or rate-limiting** (check status, confirm fallback engaged, degrade gracefully, communicate); **costs spike** (find the feature or tenant, check for loops or retries, apply quotas); **quality drops** (compare by prompt, model and index version, roll back, check retrieval freshness); a **guardrail incident or data leak** is reported (contain, preserve traces, notify security). Include dashboards, owners, rollback commands and escalation contacts.

### A strong answer covers
- Outage, cost spike, quality drop, safety incident scenarios
- Dashboards, rollback, owners, escalation

## What is a context window, and what happens when you exceed it?
> round: concepts | level: junior | lessons: ai-native/how-llms-work, ai-native/context-engineering | fasttrack: yes

The context window is the maximum number of tokens a model can consider at once: system prompt, tools, history, documents and its own reply together. Exceed it and the API rejects the request (or your framework silently truncates history). Long before the limit, quality can drop as important facts get buried. Count tokens before sending, trim or summarise history, and retrieve only what's needed.

### A strong answer covers
- Everything shares one window, including the reply
- Hard failure at the limit, quality loss before it
- Counting, trimming, retrieving

## What's the difference between fine-tuning, RAG and prompting?
> round: concepts | level: mid | lessons: ai-native/rag, ai-native/prompting-for-engineers | fasttrack: yes

**Prompting** changes instructions and examples per call: cheapest and fastest to iterate. **RAG** adds external knowledge at query time: the answer for private, current or large knowledge, with citations and permissions. **Fine-tuning** changes the model's weights with training examples: useful for consistent style, format or narrow task behavior at scale, but poor for injecting facts that change, slower to iterate, and adds an artifact to maintain.

Usual order: prompt well, add retrieval for knowledge, consider fine-tuning only when evals show a gap the others can't close.

### A strong answer covers
- What each changes and costs
- RAG for knowledge, fine-tuning for behavior
- The usual order of escalation

## Two of your agent's tools have similar names and it keeps choosing the wrong one. What do you change?
> round: debugging | level: junior | lessons: ai-native/designing-tools

Namespace and rename them so the difference is obvious (`docs_search` vs `tickets_search`), rewrite each description to say exactly when to use it and when to use the other, merge them if they overlap, and add tool-choice cases to the eval set to confirm the fix.

### A strong answer covers
- Clear names and descriptions that contrast the tools
- Merging overlaps; evals for tool choice

## What does a reviewer look for in agent-written code?
> round: concepts | level: mid | lessons: ai-native/working-with-coding-agents | fasttrack: yes

Correctness against the spec and acceptance scenarios; tests that are meaningful and weren't weakened; edge cases and error handling; security (input validation, authorization, secrets, injection); unnecessary changes or scope creep; consistency with the codebase's patterns; performance traps (N+1 queries, unbounded loads); and whether the author (human) can explain every change. Small PRs make all of this possible.

### A strong answer covers
- Spec conformance and honest tests
- Security, scope, consistency, performance
- Small PRs and explainability

## How would you run evals in CI for an LLM feature?
> round: concepts | level: mid | lessons: ai-native/evals

Keep a versioned dataset in the repo; on every change to prompts, tools, retrieval or model, run the system on the dataset, grade with code checks first and a calibrated judge where needed, and compare against the main branch's scores. Fail the build on regressions beyond a threshold in key metrics; post a report on the PR. Keep a fast subset for every PR and the full set nightly, since real model calls cost time and money.

### A strong answer covers
- Dataset in the repo, triggered on relevant changes
- Code graders first, judge where needed
- Thresholds, PR reports, fast vs full sets

## Why is "the model's output" untrusted input for the rest of your system?
> round: concepts | level: mid | lessons: ai-native/llm-security, ai-native/guardrails-and-governance

Because it can contain anything the model was induced to produce, including attacker-controlled text from injected content. Rendering it as HTML can enable script injection; executing it as SQL or shell can destroy data; passing it to another agent spreads an injection. Escape before rendering, validate against schemas, use allow-lists for any executable action, and sandbox anything that runs.

### A strong answer covers
- Output can carry attacker content
- XSS, SQL and shell risks
- Escaping, validation, allow-lists, sandboxing

## How do you protect personal data when calling third-party models?
> round: concepts | level: mid | lessons: ai-native/guardrails-and-governance, ai-native/deploying-llm-apps

**Minimise**: send only the fields the task needs; **redact or tokenise** identifiers before the call and restore them after; use approved vendors and deployment options whose retention, training-use and residency terms are acceptable; scan outputs before they leave; restrict and expire logs that contain prompts. Document data flows and get security and legal sign-off.

### A strong answer covers
- Minimisation and redaction
- Vendor terms: retention, training, residency
- Output scanning and log handling

## How would you test a RAG feature before launch?
> round: scenario | level: mid | lessons: ai-native/rag, ai-native/evals

Build a labelled set of real questions with expected source documents and answers, including identifier questions, multi-part questions, unanswerable questions ("not found" expected) and permission cases (users who must not see certain documents). Measure retrieval (recall@k, MRR) and answers (correctness, groundedness, citation accuracy) separately; review a sample by hand; then run a limited beta with feedback capture and online grading.

### A strong answer covers
- Labelled questions covering hard and negative cases
- Separate retrieval and answer metrics
- Human review and a monitored beta

## What is "context rot"?
> round: concepts | level: mid | lessons: ai-native/context-engineering

The tendency of models to use information less reliably as the context window fills: facts in the middle of long contexts are missed, old instructions lose influence, and irrelevant tokens distract. It's why bigger windows don't remove the need for careful context selection. Counter it with smaller, focused context: retrieval, reranking, compaction, clearing stale tool results, and subagents.

### A strong answer covers
- Degrading use of facts as the window grows
- Why larger windows don't fix it
- Selection and compaction strategies

## Your multi-agent research system costs 12 times more than the single-agent prototype. What do you do?
> round: scenario | level: senior | lessons: ai-native/multi-agent-systems, ai-native/cost-and-latency-engineering

Check whether the extra cost buys quality: compare evals for single and multi-agent on the same tasks. Then scale effort to the task: route simple questions to a single agent, let the orchestrator spawn subagents only when breadth requires it, give each subagent a token and step budget, use smaller models for subagents where evals allow, and cache shared prefixes. Track cost per task type.

### A strong answer covers
- Verifying the quality gain is real
- Effort scaling and routing
- Budgets, smaller models, caching

## How do you handle a model API that occasionally returns "overloaded" during peak hours?
> round: scenario | level: mid | lessons: ai-native/deploying-llm-apps

Retry with exponential backoff and jitter, capped; then fail over to a fallback route (another region, platform or model) and tag those responses; queue non-urgent work for later; separate interactive and bulk traffic so bulk doesn't make it worse; show a clear message if all routes fail. Monitor overload rates and fallback usage, and review capacity or provider options if it's frequent.

### A strong answer covers
- Backoff with jitter and caps
- Fallback routes and queuing
- Traffic separation and monitoring

## What's the role of a human in a spec-driven, agent-heavy workflow?
> round: concepts | level: mid | lessons: ai-native/spec-driven-development, ai-native/ai-in-the-sdlc

People own the decisions: what to build and why (spec), architecture and risk (plan), and acceptance (review against the spec, approval to merge and release). They also curate context, set project principles, handle the hard or ambiguous parts, and stay accountable for production. Agents draft and implement; humans direct and verify at defined gates.

### A strong answer covers
- Ownership of what, how and acceptance
- Gates where humans decide
- Accountability stays with people

## How would you estimate the cost of a new AI feature before building it?
> round: scenario | level: mid | lessons: ai-native/cost-and-latency-engineering, ai-native/llm-system-design | fasttrack: yes

Estimate requests per day, turns per request, and tokens per call (system prompt and tools, retrieved context, history, output), then multiply by current per-token prices, separating input, cached input and output. Add agent step multiples, retries and evaluation traffic. Compute per request, per day and per month, and test sensitivity: what if context doubles or traffic grows ten times? Then validate against a prototype's real usage logs.

### A strong answer covers
- Volume × tokens × prices, input and output separately
- Agent steps, retries, eval traffic
- Sensitivity analysis and validation

## What's the difference between offline and online evaluation?
> round: concepts | level: mid | lessons: ai-native/evals, ai-native/observability-for-llm-apps

**Offline** evaluation runs a fixed dataset before release to compare versions and catch regressions. **Online** evaluation measures live traffic: user feedback, escalations, automated graders on sampled traces, guardrail rates and A/B comparisons. Offline protects releases; online catches what the dataset missed. Feed confirmed online failures back into the offline set.

### A strong answer covers
- Before release vs live traffic
- Signals used in each
- The feedback loop between them

## Explain the agent loop in one minute.
> round: concepts | level: junior | lessons: ai-native/tool-use-and-agents | fasttrack: yes

The app sends the model the task, instructions and tool definitions. The model either answers or asks for a tool call. If it asks, your code validates the request, checks permissions, runs the tool with a timeout and sends back the result. The model sees the result and decides the next step. This repeats until the model gives a final answer or a limit (steps, tokens, time, cost) stops it. The model never executes anything itself.

### A strong answer covers
- Tool request, execution by your code, result back
- Repeat until done or a limit is hit
- Your code holds the permissions

## Your evaluator-optimizer loop runs ten rounds per task with little improvement. What's wrong?
> round: debugging | level: mid | lessons: ai-native/agent-patterns

Probably vague criteria ("make it better") or an evaluator that always finds something to critique, so the loop never converges. Make criteria specific and checkable, cap rounds at two or three, accept the best draft and flag capped ones, and measure quality per round in evals: if round three doesn't beat round two, stop at two.

### A strong answer covers
- Vague criteria and over-critical evaluators
- Caps and specific criteria
- Measuring improvement per round

## What would you put in a project instruction file for a coding agent?
> round: concepts | level: mid | lessons: ai-native/working-with-coding-agents, ai-native/context-for-existing-codebases

A short description of what the service does; exact build, run and test commands; the handful of rules that matter most (architecture boundaries, testing expectations, security rules, "never touch X"); code style conventions not enforced by tools; and pointers to deeper context (architecture notes, specs, runbooks). Keep it concise, reviewed like code, and updated when commands or rules change.

### A strong answer covers
- Purpose, commands, key rules, pointers
- Short and maintained

## How does AI change what you look for when hiring engineers?
> round: behavioral | level: lead | lessons: ai-native/ai-native-engineer, ai-native/the-ai-architect

More weight on fundamentals and judgment: decomposing problems, reading and reviewing code critically, testing and verification, system design, debugging under pressure, and communicating trade-offs. Plus the ability to use AI tools effectively and safely: giving context, checking output, knowing when not to trust it. Less weight on recalling syntax. Interviews increasingly include AI-assisted rounds that test directing and verifying an assistant.

### A strong answer covers
- Fundamentals, judgment and verification
- Effective, safe use of AI tools
- How interview formats are changing
