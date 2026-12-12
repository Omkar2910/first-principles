# Authoring guide

How to write lessons, use the lesson building blocks, and add interactive simulators. Read the [architecture doc](architecture.md) first if you're changing code rather than content.

## Adding a lesson

1. Create `content/<track-slug>/NN-lesson-slug.mdx`.
   - `NN` sets the order within the track. Renumber the following files if you insert in the middle.
   - `lesson-slug` becomes the URL: `/tracks/<track-slug>/lesson-slug`.
2. Add frontmatter:

```mdx
---
section: Optional group heading on the track page
title: The Life of a Request
description: One-line summary shown in lists, search and the lesson header.
minutes: 12
level: junior        # junior | mid | senior | lead
---
```

| Field | Required | Used for |
|---|---|---|
| `title` | yes | Page title, lists, search, review cards |
| `description` | yes | Subtitle, track list, search |
| `minutes` | yes | Reading-time badges and track totals |
| `level` | yes | Level badge (Beginner, Intermediate, Advanced, Leadership) |
| `section` | no | Groups *consecutive* lessons under a heading on the track page and sidebar |
| `reviewed` | no | ISO date (`2026-11-01`) the lesson was last fact-checked; shows the "Fact-checked" badge. Leave it out until the lesson has been reviewed. |

The parser handles flat `key: value` lines only: no nesting, lists or multi-line values.

3. Run `npm run dev` and open the lesson. New files are picked up automatically, and the lesson appears in its track, in search, on the roadmap counts, and (if it has `<KeyTakeaways>` and `<Quiz>`) in Review and Practice.

## The lesson template (v2)

Every lesson explains the idea in plain words and one picture **before** any detail, then covers what breaks in production, then checks understanding. Keep the shape consistent; learners rely on it.

```mdx
<ConceptFirst>
The whole idea in 3–5 plain sentences. No jargon a beginner wouldn't know.
</ConceptFirst>

<Diagram code={`flowchart LR …`} caption="…" />   or   <StepThrough code={`…`} steps={[…]} />

<Problem>
The concrete pain that makes this concept necessary.
</Problem>

## How it works

Explanation, code, tables, more diagrams, simulators…

<MentalModel>
An everyday analogy.
</MentalModel>

## In production

<ErrorCase error="…" symptom="…" cause="…" fix="…" prevent="…" />

<WhatHappens question="What happens if …?" answer="…" />   (two to four of these)

<Quiz question="…" options={["…", "…", "…", "…"]} answer={1} explanation="…" />

<Tradeoffs good={[…]} bad={[…]} />
<LevelTags junior="…" mid="…" senior="…" lead="…" />
<SeniorLens>What experienced engineers check, and what interviewers probe.</SeniorLens>
<KeyTakeaways>
- …
</KeyTakeaways>
<GoDeeper>Official documentation first, then the best articles and talks.</GoDeeper>
```

`content/scaling/04-caching.mdx` is the reference example. Older lessons that predate v2 are being upgraded track by track (see `docs/curriculum-v2.md`).

### Diagrams

`<Diagram>` renders [Mermaid](https://mermaid.js.org/intro/) in the browser. Mermaid loads lazily, only on pages that have a diagram, and takes its colors from the site palette in light and dark mode. If a diagram fails to parse, its source is shown instead, so check every new diagram in `npm run dev`.

- **Flowchart** (`flowchart LR` or `TD`) for architectures and data flow. Use short node ids (`A`, `API`, `DB`) and put the words in the label: `API[Order service]`, `DB[(Postgres)]`, `U([User])`.
- **Sequence** (`sequenceDiagram`) for "what happens when": who calls whom, in order.
- **State** (`stateDiagram-v2`) for lifecycles: a bean, a pod, an agent run.
- Keep a diagram to what one glance can take in (about 4–12 nodes). Split bigger pictures in two.
- Inside a template literal, avoid backticks and `${`.

`<StepThrough>` walks one **flowchart** step by step. Each step has a `title`, a `body` (plain text; `code` and **bold** work) and `highlight`, the node ids to emphasise; the rest fade. Use it for processes a reader should follow in order: a request lifecycle, `kubectl apply`, a RAG query, one agent turn.

## Building blocks reference

All of these are available in any lesson without importing.

| Component | Props | Notes |
|---|---|---|
| `<ConceptFirst>` | `title?`, children | Opens the lesson: the idea in plain words. Children are markdown. |
| `<Diagram>` | `code` (Mermaid source), `caption?`, `kind?` | See [Diagrams](#diagrams). |
| `<StepThrough>` | `code` (a Mermaid flowchart), `steps: { title, body, highlight?: string[] }[]`, `caption?` | Highlights each step's nodes in turn. |
| `<Layers>` | `items: { name, detail? }[]`, `title?` | A stack of layers, top to bottom. |
| `<ErrorCase>` | `error`, `symptom`, `cause`, `fix`, `prevent?` (each a string or string[]) | A production failure. Also collected into `/interview/errors` and the revision notes. |
| `<AnnotationCard>` | `name`, `does`, `underTheHood?`, `doesNot?`, `seniorChecks?` (strings or string[]) | What an annotation or setting does, and what it does **not** do. |
| `<WhatHappens>` | `question`, `answer` (string or string[]) | A click-to-reveal scenario. Also collected into the revision notes. |
| `<Problem>` | `title?`, children | Why the concept exists. Children are markdown. |
| `<MentalModel>` | `title?`, children | Analogy. |
| `<SeniorLens>` | `title?`, children | Expert and interviewer perspective. |
| `<KeyTakeaways>` | children: a markdown bullet list | **Each `- ` bullet becomes a line on the lesson's review card.** Bold and code markers are stripped for the card. |
| `<GoDeeper>` | children | Curated resources; links welcome. |
| `<Tradeoffs>` | `good: string[]`, `bad: string[]` | Two columns: "Gives you" and "Costs you". |
| `<LevelTags>` | `junior?`, `mid?`, `senior?`, `lead?` (strings) | Omitted levels are hidden. |
| `<Quiz>` | `question`, `options: string[]`, `answer` (0-based index), `explanation` | Also extracted into Practice. See the rules below. |
| `<Scenario>` | `situation`, `choices: { text, feedback, best? }[]` | Workplace judgment exercise; mark one choice `best: true`. |
| `<Flow>` | `nodes: string[]`, `labels?: string[]`, `caption?` | Left-to-right architecture strip. `labels[i]` annotates the arrow after `nodes[i]`. |
| Simulators | none | e.g. `<KafkaSim />`, `<LruCacheSim />`; the full list is in `src/components/sims/index.ts`. |

### Quiz rules

Practice mode and quiz statistics read quizzes straight from the MDX source, so:

- **Question text must be unique across the whole course.** It's the key for a learner's quiz history; changing it resets that question's history.
- Write the element as `<Quiz … />` (self-closing), with `question`, `answer` and `explanation` as plain string or number attributes and `options` as an array of string literals.
- Put the correct answer in different positions across a lesson's quizzes.
- Explanations should teach: say why the right answer is right *and* what's wrong with the most tempting distractor.

### Markdown features

- GitHub-flavored markdown: tables, strikethrough, task lists.
- Fenced code blocks are highlighted by Shiki in both themes. Add a language: ` ```java `, ` ```sql `, ` ```bash `.
- `##` and `###` headings get anchor ids and appear in the "On this page" outline. Use `##` for the main sections.
- MDX treats `<` and `{` as JSX. In prose, write `&lt;` or put the text in backticks.

## Writing style

- **Problem before solution.** Don't name a technique before the reader feels the need for it.
- **Concrete over abstract.** Use real numbers ("50 million rows", "~1 ms"), real products (Postgres, Kafka) and real failure stories.
- **Always state the cost.** If a section only lists benefits, it's not finished.
- **Short paragraphs, plain words.** Define jargon on first use.
- **Takeaways are memory hooks**, not a summary of every section: three to five bullets.

## Fact-checking a lesson

Lessons start as drafts. Before adding `reviewed:` to the frontmatter:

1. **List the checkable claims**: numbers, defaults, version-specific behavior, protocol and API details, names of standards and their items, attributions ("X coined Y").
2. **Check each against a primary source**: official docs, the spec or RFC, the standard itself (e.g. the OWASP list), the original paper or book. Secondary blog posts don't count on their own.
3. **Fix or soften** anything wrong or unverifiable. Pin time-sensitive facts to a version or date ("as of the 2026-07-28 MCP revision").
4. **Link every Go deeper reference** to the real page, and say in a few words why it's worth reading.
5. Run `npm run check:links`, then set `reviewed:` to today's date.

## Adding a simulator

1. Create `src/components/sims/MySim.tsx`:

```tsx
"use client";

import { useState } from "react";
import { SimFrame, Slider, Stat } from "./ui";

export function MySim() {
  const [load, setLoad] = useState(50);
  return (
    <SimFrame title="My simulator" hint="One sentence on what to try.">
      <Slider label="Load" value={load} min={0} max={100} unit="%" onChange={setLoad} />
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Stat label="Latency" value={`${Math.round(10 + load * load / 50)} ms`} />
      </div>
    </SimFrame>
  );
}
```

2. Export it from `src/components/sims/index.ts`. Every export there is automatically available in MDX, and the count on the home page updates.
3. Use it in a lesson: `<MySim />`.

Guidelines:

- Wrap simulators in `SimFrame` and use the helpers in `sims/ui.tsx` (`Slider`, `Segmented`, `Stat`, `Button`) so they match the rest of the app in both themes.
- Start in an interesting state, and let the reader *cause* the failure the lesson describes.
- Keep simulations deterministic enough that the lesson text's claims hold.
- If a simulator persists anything, use `createStore` from `src/lib/store.ts` with a `fp:` key so backups include it.

## Adding interview questions

Questions live in `content/interview/<track>.md`, one file per track. Each `##` heading is one question, followed by a meta line and the answer:

```markdown
## Why are stateless services easier to scale?
> round: concepts | level: mid | lessons: scaling/stateless-and-stateful-services, scaling/load-balancing

The model answer, in plain markdown: what you'd actually say, in a few short paragraphs.

### A strong answer covers
- The points an interviewer listens for

### Likely follow-ups
- Questions they'd ask next
```

- `round` is one of `concepts`, `scenario` ("what happens if…"), `debugging` (a symptom to diagnose), `hld`, `lld`, `behavioral`. `level` is `junior`, `mid`, `senior` or `lead`.
- Add `| fasttrack: yes` to put a question in the fast-track set: the core questions for short, one- or two-round Q&A interviews. The question bank has a "Fast track only" filter.
- `lessons` lists `track/slug` pairs. The build fails if one doesn't exist, and each listed lesson shows the question at its end.
- A question's ID is its track plus the slug of its text, and learners' ratings are keyed by it. Rewording a question resets its history.
- Model answers must agree with the lessons they cite. They're held to the same fact-checking standard: if you state a number, default or version, check it against a primary source.
- For behavioral questions, describe what the interviewer is assessing and what a good story shows. Don't invent example stories with made-up numbers.
- The files are MDX: write `&lt;` or use backticks for a literal `<` or `{`.

## Adding a design drill

Drills are defined in `src/lib/drills.ts`: a prompt, the clarifications an interviewer would give, a `kind` and a rubric. The kind sets the timed phases: `hld` uses the six-step framework (45 min), `lld` the LLD approach (45 min), `ai` the AI system design phases (45 min: adds context, tools, evals and safety), and `debug` a 15-minute read-hypothesise-confirm-fix loop. Debug drills also have `evidence`: the stack trace, logs or command output to diagnose, shown as a code block. Write evidence that is realistic but invented; never paste real logs that could contain secrets. Every rubric item links to the lesson that teaches it (`track/slug`), and the build fails if that lesson doesn't exist. Draw rubric items from the case-study lesson so the checklist and the lesson never disagree.

## Adding a track

1. Add an entry to `tracks` in `src/lib/tracks.ts` (`slug`, `number`, `title`, `tagline`, `description`, `stage`, `topics`).
2. Create `content/<slug>/` with at least one lesson. Tracks without lessons are not given a page.

## Checklist before you commit

- [ ] `npm run lint` and `npm run build` pass.
- [ ] The lesson renders in light and dark mode, and at phone width.
- [ ] Every quiz question is unique and its `answer` index is correct.
- [ ] `<KeyTakeaways>` has three to five standalone bullets.
- [ ] Code blocks have a language.
- [ ] `npm run check:links` reports no broken links.
- [ ] If you fact-checked it, `reviewed:` is set to today's date.
