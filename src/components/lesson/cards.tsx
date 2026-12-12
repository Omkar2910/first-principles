import type { ReactNode } from "react";
import { Inline } from "./inline";

/* Lesson blocks that take structured props. All server components; string props support `code` and **bold**. */

type Lines = string | string[];
const asList = (v?: Lines) => (v === undefined ? [] : Array.isArray(v) ? v : [v]);

function Row({ label, tone, children }: { label: string; tone: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 px-4 py-3 sm:grid-cols-[7.5rem_1fr] sm:gap-4 sm:px-5">
      <dt className={`text-xs font-semibold tracking-wider uppercase ${tone}`}>{label}</dt>
      <dd className="text-sm leading-relaxed text-ink-700 dark:text-ink-300">{children}</dd>
    </div>
  );
}

function ListOrLine({ value }: { value: Lines }) {
  const items = asList(value);
  if (items.length === 1) return <Inline text={items[0]} />;
  return (
    <ul className="list-disc space-y-1 pl-4 marker:text-ink-400">
      {items.map((t) => (
        <li key={t}>
          <Inline text={t} />
        </li>
      ))}
    </ul>
  );
}

/**
 * A production failure, as a card: what you see, why it happens, how to fix it and how to stop it coming back.
 *
 *   <ErrorCase error="LazyInitializationException" symptom="…" cause="…" fix="…" prevent="…" />
 */
export function ErrorCase({
  error,
  symptom,
  cause,
  fix,
  prevent,
}: {
  error: string;
  symptom: Lines;
  cause: Lines;
  fix: Lines;
  prevent?: Lines;
}) {
  return (
    <section className="not-prose my-6 overflow-hidden rounded-2xl border border-rose-200 bg-white dark:border-rose-500/25 dark:bg-ink-900/40">
      <div className="flex items-center gap-2.5 border-b border-rose-200 bg-rose-50/80 px-4 py-2.5 sm:px-5 dark:border-rose-500/20 dark:bg-rose-500/[0.07]">
        <span className="rounded-md bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-rose-700 uppercase dark:bg-rose-500/20 dark:text-rose-300">
          Error
        </span>
        <code className="font-mono text-sm font-semibold break-all text-rose-900 dark:text-rose-200">{error}</code>
      </div>
      <dl className="divide-y divide-ink-100 dark:divide-ink-800">
        <Row label="Symptom" tone="text-ink-500">
          <ListOrLine value={symptom} />
        </Row>
        <Row label="Cause" tone="text-amber-700 dark:text-amber-400">
          <ListOrLine value={cause} />
        </Row>
        <Row label="Fix" tone="text-emerald-700 dark:text-emerald-400">
          <ListOrLine value={fix} />
        </Row>
        {prevent && (
          <Row label="Prevent" tone="text-sky-700 dark:text-sky-400">
            <ListOrLine value={prevent} />
          </Row>
        )}
      </dl>
    </section>
  );
}

/**
 * What an annotation (or config switch) does, what happens under the hood, and what it does NOT do.
 *
 *   <AnnotationCard name="@Transactional" does="…" underTheHood="…" doesNot={["…"]} seniorChecks={["…"]} />
 */
export function AnnotationCard({
  name,
  does,
  underTheHood,
  doesNot,
  seniorChecks,
}: {
  name: string;
  does: Lines;
  underTheHood?: Lines;
  doesNot?: Lines;
  seniorChecks?: Lines;
}) {
  return (
    <section className="not-prose my-6 overflow-hidden rounded-2xl border border-ink-200 bg-white dark:border-ink-800 dark:bg-ink-900/40">
      <div className="border-b border-ink-200 bg-ink-50 px-4 py-2.5 sm:px-5 dark:border-ink-800 dark:bg-ink-800/40">
        <code className="font-mono text-base font-semibold text-brand-700 dark:text-brand-300">{name}</code>
      </div>
      <dl className="divide-y divide-ink-100 dark:divide-ink-800">
        <Row label="Does" tone="text-emerald-700 dark:text-emerald-400">
          <ListOrLine value={does} />
        </Row>
        {underTheHood && (
          <Row label="Under the hood" tone="text-ink-500">
            <ListOrLine value={underTheHood} />
          </Row>
        )}
        {doesNot && (
          <Row label="Does NOT" tone="text-rose-700 dark:text-rose-400">
            <ListOrLine value={doesNot} />
          </Row>
        )}
        {seniorChecks && (
          <Row label="Senior checks" tone="text-violet-700 dark:text-violet-400">
            <ListOrLine value={seniorChecks} />
          </Row>
        )}
      </dl>
    </section>
  );
}

/**
 * A "what happens if…" scenario with a click-to-reveal answer. Works without JavaScript (<details>).
 *
 *   <WhatHappens question="…" answer="…" />
 */
export function WhatHappens({ question, answer }: { question: string; answer: Lines }) {
  return (
    <details className="group not-prose my-4 rounded-2xl border border-ink-200 bg-white open:border-brand-300 dark:border-ink-800 dark:bg-ink-900/40 dark:open:border-brand-500/40">
      <summary className="flex cursor-pointer list-none items-start gap-3 p-4 sm:px-5 [&::-webkit-details-marker]:hidden">
        <span className="mt-0.5 shrink-0 rounded-md bg-brand-100 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-brand-800 uppercase dark:bg-brand-500/20 dark:text-brand-200">
          What happens?
        </span>
        <span className="text-sm font-medium text-ink-900 dark:text-ink-100">
          <Inline text={question} />
        </span>
        <span className="ml-auto shrink-0 text-ink-400 transition-transform group-open:rotate-90" aria-hidden>
          ›
        </span>
      </summary>
      <div className="border-t border-ink-100 px-4 py-3 text-sm leading-relaxed text-ink-700 sm:px-5 dark:border-ink-800 dark:text-ink-300">
        <ListOrLine value={answer} />
      </div>
    </details>
  );
}

/**
 * A stack of layers, top to bottom.
 *
 *   <Layers title="…" items={[{ name: "Application", detail: "…" }, …]} />
 */
export function Layers({ items, title }: { items: { name: string; detail?: string }[]; title?: string }) {
  return (
    <figure className="not-prose my-8">
      {title && <figcaption className="mb-2 text-xs font-semibold tracking-wider text-ink-500 uppercase">{title}</figcaption>}
      <ol className="space-y-1.5">
        {items.map((l, i) => (
          <li
            key={l.name}
            className="flex flex-col gap-0.5 rounded-xl border border-ink-200 bg-white px-4 py-2.5 sm:flex-row sm:items-baseline sm:gap-4 dark:border-ink-800 dark:bg-ink-900/50"
            style={{ marginInline: `${Math.min(i, 6) * 0.5}rem` }}
          >
            <span className="shrink-0 font-semibold text-ink-900 sm:w-44 dark:text-ink-100">{l.name}</span>
            {l.detail && (
              <span className="text-sm text-ink-600 dark:text-ink-400">
                <Inline text={l.detail} />
              </span>
            )}
          </li>
        ))}
      </ol>
    </figure>
  );
}
