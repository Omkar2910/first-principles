"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";

/**
 * Mermaid diagrams, rendered in the browser. Mermaid is large, so it is loaded on demand and only on
 * pages that have a diagram. Colors come from the site's palette and follow light/dark mode.
 *
 *   <Diagram kind="flowchart" code={`flowchart LR
 *     A[Client] --> B[API]`} caption="…" />
 *
 * `highlight` lists flowchart node ids to emphasise (used by <StepThrough>).
 */

type MermaidApi = typeof import("mermaid").default;

let mermaidPromise: Promise<MermaidApi> | null = null;
function loadMermaid() {
  mermaidPromise ??= import("mermaid").then((m) => m.default);
  return mermaidPromise;
}

/* Mermaid parses hex colors, not oklch, so the palette is repeated here as hex (stone + ember). */
const PALETTE = {
  light: {
    background: "#ffffff",
    primaryColor: "#ffffff",
    primaryTextColor: "#1c1917",
    primaryBorderColor: "#a8a29e",
    secondaryColor: "#f5f5f4",
    tertiaryColor: "#fafaf9",
    lineColor: "#78716c",
    textColor: "#1c1917",
    noteBkgColor: "#fdf0e8",
    noteBorderColor: "#e8a47f",
    clusterBkg: "#fafaf9",
    clusterBorder: "#d6d3d1",
    actorBkg: "#ffffff",
    actorBorder: "#a8a29e",
    signalColor: "#57534e",
    labelBoxBkgColor: "#f5f5f4",
    edgeLabelBackground: "#ffffff",
  },
  dark: {
    background: "#1c1917",
    primaryColor: "#292524",
    primaryTextColor: "#f5f5f4",
    primaryBorderColor: "#78716c",
    secondaryColor: "#292524",
    tertiaryColor: "#1c1917",
    lineColor: "#a8a29e",
    textColor: "#f5f5f4",
    noteBkgColor: "#3b2218",
    noteBorderColor: "#b4532a",
    clusterBkg: "#1c1917",
    clusterBorder: "#44403c",
    actorBkg: "#292524",
    actorBorder: "#78716c",
    signalColor: "#d6d3d1",
    labelBoxBkgColor: "#292524",
    edgeLabelBackground: "#1c1917",
  },
};

function subscribeTheme(cb: () => void) {
  const obs = new MutationObserver(cb);
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => obs.disconnect();
}
function useIsDark() {
  return useSyncExternalStore(
    subscribeTheme,
    () => document.documentElement.classList.contains("dark"),
    () => false,
  );
}

/* Mermaid keeps global config, so renders go one at a time. */
let queue: Promise<unknown> = Promise.resolve();
function renderSerially(id: string, code: string, dark: boolean): Promise<string> {
  const job = queue.then(async () => {
    const mermaid = await loadMermaid();
    const font = getComputedStyle(document.body).fontFamily;
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: "strict",
      theme: "base",
      fontFamily: font,
      themeVariables: { ...(dark ? PALETTE.dark : PALETTE.light), fontFamily: font, fontSize: "14px" },
      flowchart: { curve: "basis", padding: 12, htmlLabels: true },
      sequence: { mirrorActors: false, actorMargin: 40 },
    });
    const { svg } = await mermaid.render(id, code);
    return svg;
  });
  queue = job.catch(() => undefined);
  return job;
}

/** Flowchart nodes are rendered as `<g class="node" id="…-flowchart-NodeId-N">`. */
function nodeElements(root: HTMLElement, nodeId: string): Element[] {
  return [...root.querySelectorAll("g.node")].filter((g) => new RegExp(`(^|-)flowchart-${nodeId}-\\d+$`).test(g.id));
}

export function Diagram({
  code,
  caption,
  kind,
  highlight = [],
}: {
  code: string;
  caption?: string;
  /** Informational only; Mermaid reads the diagram type from the first line of `code`. */
  kind?: "flowchart" | "sequence" | "state" | "class" | "er";
  highlight?: string[];
}) {
  const dark = useIsDark();
  const rawId = useId();
  const id = `mmd-${rawId.replace(/[^a-zA-Z0-9]/g, "")}`;
  const box = useRef<HTMLDivElement>(null);
  const [svg, setSvg] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    renderSerially(`${id}-${dark ? "d" : "l"}`, code.trim(), dark).then(
      (out) => live && (setSvg(out), setFailed(false)),
      () => live && setFailed(true),
    );
    return () => {
      live = false;
    };
  }, [code, dark, id]);

  // Emphasise the highlighted nodes and fade the rest.
  useEffect(() => {
    const root = box.current;
    if (!root || !svg) return;
    const all = [...root.querySelectorAll("g.node")];
    const on = new Set(highlight.flatMap((h) => nodeElements(root, h)));
    for (const g of all) {
      g.classList.toggle("fp-dim", highlight.length > 0 && !on.has(g));
      g.classList.toggle("fp-on", on.has(g));
    }
  }, [svg, highlight]);

  return (
    <figure className="not-prose my-8" data-diagram={kind}>
      <div className="fp-diagram overflow-x-auto rounded-2xl border border-ink-200 bg-white p-4 sm:p-6 dark:border-ink-800 dark:bg-ink-900/60">
        {failed ? (
          <pre className="overflow-x-auto text-xs text-ink-600 dark:text-ink-400">
            <code>{code.trim()}</code>
          </pre>
        ) : svg ? (
          <div ref={box} className="flex justify-center [&_svg]:h-auto [&_svg]:max-w-full" dangerouslySetInnerHTML={{ __html: svg }} />
        ) : (
          <div className="h-40 animate-pulse rounded-xl bg-ink-100 dark:bg-ink-800/60" aria-label="Loading diagram" />
        )}
      </div>
      {caption && <figcaption className="mt-2 text-center text-xs text-ink-500">{caption}</figcaption>}
    </figure>
  );
}
