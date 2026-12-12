"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { ErrorCaseItem } from "@/lib/content";
import { Inline } from "@/components/lesson/inline";

type Item = ErrorCaseItem & { href: string };

function Lines({ label, tone, items }: { label: string; tone: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div className="grid gap-1 sm:grid-cols-[6rem_1fr] sm:gap-3">
      <div className={`text-[11px] font-semibold tracking-wider uppercase ${tone}`}>{label}</div>
      <ul className="space-y-1 text-sm text-ink-700 dark:text-ink-300">
        {items.map((t) => (
          <li key={t}>
            <Inline text={t} />
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ErrorCatalog({ items, tracks }: { items: Item[]; tracks: { slug: string; title: string }[] }) {
  const [q, setQ] = useState("");
  const [track, setTrack] = useState("all");
  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return items.filter(
      (e) =>
        (track === "all" || e.track === track) &&
        (!needle || [e.error, ...e.symptom, ...e.cause, ...e.fix].join(" ").toLowerCase().includes(needle)),
    );
  }, [items, q, track]);

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-ink-200 bg-white p-4 sm:flex-row sm:items-center dark:border-ink-800 dark:bg-ink-900/40">
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search errors, symptoms, causes…"
          className="w-full rounded-lg border border-ink-300 bg-white px-3 py-1.5 text-sm sm:max-w-sm dark:border-ink-700 dark:bg-ink-900"
        />
        <select
          value={track}
          onChange={(e) => setTrack(e.target.value)}
          className="rounded-lg border border-ink-300 bg-white px-2 py-1.5 text-sm dark:border-ink-700 dark:bg-ink-900"
        >
          <option value="all">All tracks</option>
          {tracks.map((t) => (
            <option key={t.slug} value={t.slug}>
              {t.title}
            </option>
          ))}
        </select>
        <span className="text-sm text-ink-500 sm:ml-auto">
          {shown.length} of {items.length}
        </span>
      </div>
      <ul className="space-y-3">
        {shown.map((e) => (
          <li key={e.href + e.error}>
            <details className="group rounded-2xl border border-ink-200 bg-white dark:border-ink-800 dark:bg-ink-900/40">
              <summary className="flex cursor-pointer list-none items-start gap-3 p-4 [&::-webkit-details-marker]:hidden">
                <code className="font-mono text-sm font-semibold break-all text-rose-800 dark:text-rose-300">{e.error}</code>
                <span className="ml-auto shrink-0 text-xs text-ink-500">{e.lessonTitle}</span>
              </summary>
              <div className="space-y-2.5 border-t border-ink-100 p-4 dark:border-ink-800">
                <Lines label="Symptom" tone="text-ink-500" items={e.symptom} />
                <Lines label="Cause" tone="text-amber-700 dark:text-amber-400" items={e.cause} />
                <Lines label="Fix" tone="text-emerald-700 dark:text-emerald-400" items={e.fix} />
                <Lines label="Prevent" tone="text-sky-700 dark:text-sky-400" items={e.prevent} />
                <Link href={e.href} className="inline-block pt-1 text-sm font-medium text-brand-700 hover:underline dark:text-brand-400">
                  Open the lesson →
                </Link>
              </div>
            </details>
          </li>
        ))}
      </ul>
    </div>
  );
}
