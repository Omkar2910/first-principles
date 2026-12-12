"use client";

import { useState } from "react";
import { Diagram } from "./Diagram";
import { Inline } from "./inline";

export type Step = {
  title: string;
  body: string;
  /** Flowchart node ids to highlight during this step. */
  highlight?: string[];
};

/**
 * One diagram, walked through a step at a time: each step highlights its nodes and explains what happens.
 *
 *   <StepThrough code={`flowchart LR …`} steps={[{ title: "…", body: "…", highlight: ["A"] }]} />
 */
export function StepThrough({ code, steps, caption }: { code: string; steps: Step[]; caption?: string }) {
  const [i, setI] = useState(0);
  const step = steps[i];
  const btn =
    "rounded-lg border border-ink-200 bg-white px-3 py-1.5 text-sm font-medium hover:border-brand-400 disabled:opacity-40 disabled:hover:border-ink-200 dark:border-ink-700 dark:bg-ink-900";

  return (
    <section className="not-prose my-8 rounded-2xl border border-ink-200 bg-ink-50/60 p-3 sm:p-4 dark:border-ink-800 dark:bg-ink-900/30">
      <div className="flex items-center justify-between gap-3 px-1 pt-1">
        <span className="text-xs font-semibold tracking-wider text-ink-500 uppercase">Step through it</span>
        <span className="text-xs text-ink-500 tabular-nums">
          {i + 1} / {steps.length}
        </span>
      </div>
      <div className="-my-4">
        <Diagram code={code} caption={caption} highlight={step.highlight ?? []} />
      </div>
      <div className="rounded-xl border border-ink-200 bg-white p-4 dark:border-ink-800 dark:bg-ink-900/60" aria-live="polite">
        <div className="flex items-baseline gap-2">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white">{i + 1}</span>
          <h4 className="font-display text-base font-semibold">{step.title}</h4>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-ink-700 dark:text-ink-300">
          <Inline text={step.body} />
        </p>
      </div>
      <div className="mt-3 flex items-center gap-2">
        <button className={btn} onClick={() => setI((n) => n - 1)} disabled={i === 0}>
          ← Back
        </button>
        <button className={btn} onClick={() => setI((n) => n + 1)} disabled={i === steps.length - 1}>
          Next →
        </button>
        <div className="ml-auto flex gap-1" role="tablist" aria-label="Steps">
          {steps.map((s, n) => (
            <button
              key={s.title}
              role="tab"
              aria-selected={n === i}
              aria-label={`Step ${n + 1}: ${s.title}`}
              onClick={() => setI(n)}
              className={`h-2 w-5 rounded-full transition-colors ${n === i ? "bg-brand-500" : "bg-ink-300 hover:bg-ink-400 dark:bg-ink-700"}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
