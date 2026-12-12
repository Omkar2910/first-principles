"use client";

import { useState } from "react";
import { Segmented, SimFrame, Stat } from "./ui";

type Chunk = {
  id: string;
  text: string;
  /** Relevance by vector (meaning) and keyword match, 0-1, for the query below. */
  vector: number;
  keyword: number;
  /** What a cross-encoder reranker would score it. */
  rerank: number;
  restricted?: boolean;
  answers?: boolean;
};

const QUERY = "What does error E-4012 mean when exporting a report?";

const CHUNKS: Chunk[] = [
  { id: "A", text: "Export errors: troubleshooting slow or failed report exports.", vector: 0.86, keyword: 0.3, rerank: 0.55 },
  { id: "B", text: "E-4012: the export exceeded 10,000 rows. Use a background export instead.", vector: 0.52, keyword: 0.95, rerank: 0.97, answers: true },
  { id: "C", text: "Reports overview: creating, sharing and scheduling reports.", vector: 0.81, keyword: 0.15, rerank: 0.3 },
  { id: "D", text: "Error codes list E-4000 to E-4999 (summary table).", vector: 0.58, keyword: 0.7, rerank: 0.62 },
  { id: "E", text: "HR only: salary report export fails for terminated employees.", vector: 0.79, keyword: 0.35, rerank: 0.4, restricted: true },
  { id: "F", text: "Exporting to CSV vs Excel: formats and size limits.", vector: 0.77, keyword: 0.25, rerank: 0.5 },
  { id: "G", text: "Release notes 4.0: new export button on the reports page.", vector: 0.74, keyword: 0.2, rerank: 0.2 },
];

type Mode = "vector" | "hybrid";

export function RagPipelineSim() {
  const [mode, setMode] = useState<Mode>("vector");
  const [rerank, setRerank] = useState<"off" | "on">("off");
  const [acl, setAcl] = useState<"off" | "on">("off");
  const k = 3;

  const visible = CHUNKS.filter((c) => acl === "off" || !c.restricted);
  // Hybrid: reciprocal rank fusion of the vector and keyword rankings.
  const rank = (key: "vector" | "keyword") => [...visible].sort((a, b) => b[key] - a[key]).map((c) => c.id);
  const score = (c: Chunk) => {
    if (mode === "vector") return c.vector;
    const rv = rank("vector").indexOf(c.id) + 1;
    const rk = rank("keyword").indexOf(c.id) + 1;
    return 1 / (60 + rv) + 1 / (60 + rk);
  };
  const candidates = [...visible].sort((a, b) => score(b) - score(a));
  const firstStage = rerank === "on" ? candidates.slice(0, 6) : candidates;
  const ordered = rerank === "on" ? [...firstStage].sort((a, b) => b.rerank - a.rerank) : firstStage;
  const top = ordered.slice(0, k);
  const found = top.some((c) => c.answers);
  const leaked = top.some((c) => c.restricted);

  return (
    <SimFrame
      title="Tune a retrieval pipeline"
      hint={`Query: "${QUERY}" The model will only see the top ${k} chunks. Change the pipeline and watch whether the answer reaches the model, and whether anything leaks.`}
    >
      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <div className="mb-1 text-xs font-medium text-ink-500">Search</div>
          <Segmented options={[{ value: "vector", label: "Vector only" }, { value: "hybrid", label: "Hybrid (RRF)" }]} value={mode} onChange={setMode} />
        </div>
        <div>
          <div className="mb-1 text-xs font-medium text-ink-500">Reranker</div>
          <Segmented options={[{ value: "off", label: "Off" }, { value: "on", label: "On" }]} value={rerank} onChange={setRerank} />
        </div>
        <div>
          <div className="mb-1 text-xs font-medium text-ink-500">Permission filter (user is not in HR)</div>
          <Segmented options={[{ value: "off", label: "Off" }, { value: "on", label: "On" }]} value={acl} onChange={setAcl} />
        </div>
      </div>
      <ol className="mt-4 space-y-1.5 text-sm">
        {ordered.map((c, i) => (
          <li
            key={c.id}
            className={`flex items-start gap-2 rounded-lg border p-2 ${
              i < k ? "border-brand-400 bg-brand-50 dark:border-brand-700 dark:bg-brand-950/30" : "border-ink-200 opacity-60 dark:border-ink-800"
            }`}
          >
            <span className="w-5 shrink-0 font-semibold tabular-nums">{i + 1}</span>
            <span className="flex-1">
              {c.text}
              {c.answers && <span className="ml-2 rounded bg-emerald-100 px-1.5 text-xs text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200">answer</span>}
              {c.restricted && <span className="ml-2 rounded bg-red-100 px-1.5 text-xs text-red-800 dark:bg-red-900/50 dark:text-red-200">restricted</span>}
            </span>
            {i === k - 1 && <span className="shrink-0 text-xs text-ink-500">cut-off</span>}
          </li>
        ))}
      </ol>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Stat label="Answer in the model's context?" value={found ? "Yes" : "No"} tone={found ? "text-emerald-600" : "text-red-600"} />
        <Stat label="Restricted content leaked?" value={leaked ? "Yes" : "No"} tone={leaked ? "text-red-600" : "text-emerald-600"} />
      </div>
      <p className="mt-3 text-xs text-ink-500">
        Vector search ranks topic-similar pages above the exact error code. Hybrid search lifts it, the reranker pushes it to the top, and the permission filter must run inside the search, before anything reaches the model.
      </p>
    </SimFrame>
  );
}
