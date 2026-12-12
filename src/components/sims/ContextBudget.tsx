"use client";

import { useState } from "react";
import { Button, SimFrame, Slider, Stat } from "./ui";

/** A context window budget: what each part costs, and what happens as tool results pile up. */
export function ContextBudget() {
  const [windowK, setWindowK] = useState(200);
  const [system, setSystem] = useState(3_000);
  const [tools, setTools] = useState(6_000);
  const [retrieved, setRetrieved] = useState(12_000);
  const [steps, setSteps] = useState(10);
  const [perStep, setPerStep] = useState(4_000);
  const [compacted, setCompacted] = useState(false);
  const [price, setPrice] = useState(3); // $ per 1M input tokens

  const windowTokens = windowK * 1000;
  const history = compacted ? 3_000 + perStep * 2 : steps * perStep;
  const parts = [
    { name: "System prompt", value: system, color: "bg-sky-500" },
    { name: "Tool definitions", value: tools, color: "bg-violet-500" },
    { name: "Retrieved documents", value: retrieved, color: "bg-emerald-500" },
    { name: compacted ? "Summary + last 2 steps" : "History and tool results", value: history, color: "bg-amber-500" },
  ];
  const used = parts.reduce((a, p) => a + p.value, 0);
  const pct = Math.min(100, (used / windowTokens) * 100);
  const over = used > windowTokens;
  const crowded = !over && pct > 60;
  // Input cost of the next call: every call resends everything in the window.
  const nextCall = (Math.min(used, windowTokens) * price) / 1e6;

  return (
    <SimFrame title="Context window budget" hint="Every model call resends everything in the window. Add agent steps and watch history crowd out everything else; then compact.">
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider label="Context window" value={windowK} min={32} max={1000} step={8} unit="k tok" onChange={setWindowK} />
        <Slider label="System prompt" value={system} min={500} max={20_000} step={500} unit=" tok" onChange={setSystem} />
        <Slider label="Tool definitions" value={tools} min={0} max={40_000} step={1_000} unit=" tok" onChange={setTools} />
        <Slider label="Retrieved documents" value={retrieved} min={0} max={100_000} step={2_000} unit=" tok" onChange={setRetrieved} />
        <Slider label="Agent steps so far" value={steps} min={0} max={80} onChange={(v) => { setSteps(v); setCompacted(false); }} />
        <Slider label="Tokens added per step (tool output)" value={perStep} min={200} max={20_000} step={200} unit=" tok" onChange={setPerStep} />
        <Slider label="Input price" value={price} min={0.1} max={20} step={0.1} unit=" $/M tok" onChange={setPrice} />
      </div>
      <div className="mt-5">
        <div className="flex h-6 w-full overflow-hidden rounded-md bg-ink-100 dark:bg-ink-800">
          {parts.map((p) => (
            <div key={p.name} className={p.color} style={{ width: `${Math.min(100, (p.value / windowTokens) * 100)}%` }} title={`${p.name}: ${p.value.toLocaleString()} tokens`} />
          ))}
        </div>
        <div className="mt-2 flex flex-wrap gap-3 text-xs text-ink-600 dark:text-ink-400">
          {parts.map((p) => (
            <span key={p.name} className="flex items-center gap-1">
              <span className={`inline-block h-2.5 w-2.5 rounded-sm ${p.color}`} />
              {p.name}: {p.value.toLocaleString()}
            </span>
          ))}
        </div>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-3">
        <Stat label="Window used" value={`${Math.round(pct)}%`} tone={over ? "text-red-600" : crowded ? "text-amber-600" : ""} />
        <Stat label="Input cost of the next call" value={`$${nextCall.toFixed(3)}`} />
        <Stat label="State" value={over ? "Over the limit" : crowded ? "Crowded" : "Healthy"} tone={over ? "text-red-600" : crowded ? "text-amber-600" : "text-emerald-600"} />
      </div>
      <div className="mt-4 flex items-center gap-3">
        <Button primary onClick={() => setCompacted(true)}>Compact history</Button>
        <span className="text-xs text-ink-500">
          Compaction replaces old steps with a ~3k-token summary plus the last two steps. Quality usually drops well before the hard limit, so compact early.
        </span>
      </div>
    </SimFrame>
  );
}
