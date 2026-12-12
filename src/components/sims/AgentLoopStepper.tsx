"use client";

import { useState } from "react";
import { Button, Segmented, SimFrame, Stat } from "./ui";

type Step = {
  actor: "user" | "model" | "app" | "tool";
  label: string;
  detail: string;
  tokens: number;
  /** Only shown in the "risky write" scenario: the step that would need approval. */
  gate?: boolean;
};

const SCENARIOS: Record<string, { title: string; maxSteps: number; steps: Step[] }> = {
  lookup: {
    title: "Order lookup",
    maxSteps: 8,
    steps: [
      { actor: "user", label: "Where is ORD-009001?", detail: "The app sends the system prompt, tool definitions and the message.", tokens: 1800 },
      { actor: "model", label: "tool_use get_order_status", detail: 'The model decides it needs data and asks to call a tool with {"order_id": "ORD-009001"}. stop_reason is tool_use.', tokens: 60 },
      { actor: "app", label: "Validate and authorise", detail: "Your code checks the ID format and that this user owns the order. The model can't skip this.", tokens: 0 },
      { actor: "tool", label: "Order service returns SHIPPED, ETA 14 Oct", detail: "A short, model-friendly result, not the whole database row.", tokens: 120 },
      { actor: "model", label: "Final answer", detail: "With the result in context, the model answers. stop_reason is end_turn, so the loop ends.", tokens: 70 },
    ],
  },
  write: {
    title: "Refund (risky write)",
    maxSteps: 8,
    steps: [
      { actor: "user", label: "Refund my damaged item on ORD-009001", detail: "Same loop, but one of the tools has side effects.", tokens: 1900 },
      { actor: "model", label: "tool_use get_order_status", detail: "First it reads the order to check what was bought and when.", tokens: 60 },
      { actor: "tool", label: "Order delivered 3 days ago, $42.00", detail: "Read-only tool: runs automatically.", tokens: 140 },
      { actor: "model", label: "tool_use refund_order {amount: 42.00}", detail: "Now it wants to move money.", tokens: 80 },
      { actor: "app", label: "Approval gate", detail: "Irreversible and external: the app pauses and shows the user exactly what will happen. Enforced in code, not in the prompt.", tokens: 0, gate: true },
      { actor: "tool", label: "Refund created (idempotency key reused on retry)", detail: "If the call times out and the model retries, the same key stops a double refund.", tokens: 90 },
      { actor: "model", label: "Final answer", detail: "Confirms the refund and when it will arrive.", tokens: 80 },
    ],
  },
  loop: {
    title: "Runaway loop",
    maxSteps: 6,
    steps: [
      { actor: "user", label: "Find the customer's last complaint", detail: "A vague task and a vague tool.", tokens: 1700 },
      { actor: "model", label: "tool_use search {q: 'complaint'}", detail: "", tokens: 50 },
      { actor: "tool", label: "Error: 500", detail: "An unhelpful error gives the model nothing to act on.", tokens: 20 },
      { actor: "model", label: "tool_use search {q: 'complaint'}", detail: "It retries the same thing.", tokens: 50 },
      { actor: "tool", label: "Error: 500", detail: "", tokens: 20 },
      { actor: "model", label: "tool_use search {q: 'complaints'}", detail: "And again, with a tiny variation.", tokens: 50 },
      { actor: "tool", label: "Error: 500", detail: "", tokens: 20 },
      { actor: "model", label: "tool_use search {q: 'customer complaint'}", detail: "Without a step cap this could go on until the budget runs out.", tokens: 50 },
    ],
  },
};

const COLORS: Record<Step["actor"], string> = {
  user: "border-sky-400 bg-sky-50 dark:bg-sky-950/40",
  model: "border-brand-500 bg-brand-50 dark:bg-brand-950/30",
  app: "border-amber-400 bg-amber-50 dark:bg-amber-950/30",
  tool: "border-emerald-400 bg-emerald-50 dark:bg-emerald-950/30",
};

const ACTOR_LABEL: Record<Step["actor"], string> = { user: "User", model: "Model", app: "Your code", tool: "Tool" };

export function AgentLoopStepper() {
  const [scenario, setScenario] = useState<keyof typeof SCENARIOS>("lookup");
  const [shown, setShown] = useState(1);
  const s = SCENARIOS[scenario];
  const modelCalls = s.steps.slice(0, shown).filter((x) => x.actor === "model").length;
  const capped = modelCalls >= s.maxSteps || (scenario === "loop" && shown >= s.steps.length);
  const done = shown >= s.steps.length;
  // Each model call resends the whole history, so input tokens accumulate per call.
  let history = 0;
  let billedInput = 0;
  s.steps.slice(0, shown).forEach((x) => {
    if (x.actor === "model") billedInput += history;
    history += x.tokens;
  });

  const pick = (v: keyof typeof SCENARIOS) => {
    setScenario(v);
    setShown(1);
  };

  return (
    <SimFrame title="Step through an agent loop" hint="Pick a scenario and press Next. Watch who acts at each step, and how input tokens grow because every model call resends the whole history.">
      <Segmented
        options={[
          { value: "lookup", label: "Order lookup" },
          { value: "write", label: "Refund (risky write)" },
          { value: "loop", label: "Runaway loop" },
        ]}
        value={scenario}
        onChange={(v) => pick(v as keyof typeof SCENARIOS)}
      />
      <ol className="mt-4 space-y-2">
        {s.steps.slice(0, shown).map((x, i) => (
          <li key={i} className={`rounded-lg border-l-4 p-3 text-sm ${COLORS[x.actor]} ${x.gate ? "ring-2 ring-amber-500" : ""}`}>
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-semibold">
                {i + 1}. {ACTOR_LABEL[x.actor]}: {x.label}
              </span>
              {x.tokens > 0 && <span className="shrink-0 text-xs tabular-nums text-ink-500">+{x.tokens} tok</span>}
            </div>
            {x.detail && <p className="mt-1 text-ink-600 dark:text-ink-400">{x.detail}</p>}
          </li>
        ))}
      </ol>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Button primary onClick={() => setShown((n) => Math.min(n + 1, s.steps.length))}>
          Next step
        </Button>
        <Button onClick={() => setShown(1)}>Reset</Button>
        {done && scenario === "loop" && (
          <span className="text-sm font-medium text-red-600 dark:text-red-400">Stopped by a step cap. Fix: actionable tool errors and a clear goal.</span>
        )}
        {done && scenario !== "loop" && <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400">Loop ended: stop_reason end_turn.</span>}
      </div>
      <div className="mt-4 grid grid-cols-3 gap-3">
        <Stat label="Model calls" value={modelCalls} />
        <Stat label="History in context" value={`${history.toLocaleString()} tok`} />
        <Stat label="Input tokens billed so far" value={billedInput.toLocaleString()} tone={capped ? "text-red-600" : ""} />
      </div>
    </SimFrame>
  );
}
