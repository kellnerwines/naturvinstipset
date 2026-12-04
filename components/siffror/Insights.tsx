"use client";

// Snabba insikter överst på /siffror: korta påståenden som räknats fram ur datan, filtrerbara på ämne.
// Varje kort leder till diagrammet eller tabellen där siffran kommer ifrån.

import { useState } from "react";

/** `source` är källans namn, t.ex. "Systembolaget". */
export type Insight = { topic: string; big: string; text: string; href: string; source: string };

export default function Insights({ insights, topics }: { insights: Insight[]; topics: string[] }) {
  const [topic, setTopic] = useState("Alla");
  const shown = topic === "Alla" ? insights : insights.filter((i) => i.topic === topic);
  const chip = (t: string) =>
    `text-sm font-bold border-2 border-[var(--ink)] px-4 py-1.5 rounded-full transition-colors ${t === topic ? "bg-[var(--ink)] text-[var(--paper)]" : "text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--paper)]"}`;
  return (
    <div>
      <div className="flex flex-wrap gap-2 mt-5" role="group" aria-label="Välj ämne">
        {["Alla", ...topics].map((t) => (
          <button key={t} type="button" aria-pressed={t === topic} onClick={() => setTopic(t)} className={chip(t)}>
            {t} <span className="opacity-70">{t === "Alla" ? insights.length : insights.filter((i) => i.topic === t).length}</span>
          </button>
        ))}
      </div>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {shown.map((i) => (
          <li key={i.big + i.text}>
            <a href={i.href} className="group block h-full border-2 border-[var(--ink)] bg-[var(--paper)] p-5 hover:shadow-[4px_4px_0_var(--ink)] transition-shadow">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">{i.topic} · {i.source}</span>
              <span className="block mt-2 font-[family-name:var(--font-display)] font-black uppercase text-4xl leading-none text-[var(--ink)] break-words">{i.big}</span>
              <span className="block text-[var(--muted)] leading-relaxed mt-2">{i.text}</span>
              <span className="block mt-3 text-sm font-bold text-[var(--ink)] group-hover:text-[var(--accent)]">Se datan →</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
