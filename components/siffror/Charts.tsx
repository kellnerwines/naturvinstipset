"use client";

// Diagrammen på /siffror. Enkla staplar i HTML och SVG utan bibliotek: tunna staplar med rundad
// ände, en färg per serie, värdet vid stapelns ände och en ruta med detaljer vid hovring eller fokus.
// Varje diagram har en tabell under sig på sidan, så inget går bara att läsa ur färgen.

import { useState, type ReactNode } from "react";

/** Naturvinet (sajtens tryckfärg) och allt vin på Systembolaget. Kontrollerade för färgblindhet mot pappret. */
export const NATURAL = "#E9573F";
export const ALL = "#3A5BC0";

type Tip = { x: number; y: number; text: ReactNode } | null;

function useTip() {
  const [tip, setTip] = useState<Tip>(null);
  const show = (text: ReactNode) => ({
    onMouseEnter: (e: React.MouseEvent) => setTip({ x: e.clientX, y: e.clientY, text }),
    onMouseMove: (e: React.MouseEvent) => setTip({ x: e.clientX, y: e.clientY, text }),
    onMouseLeave: () => setTip(null),
    onFocus: (e: React.FocusEvent) => {
      const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
      setTip({ x: r.left + r.width / 2, y: r.top, text });
    },
    onBlur: () => setTip(null),
    tabIndex: 0,
  });
  const box = tip && (
    <div
      role="tooltip"
      className="fixed z-50 pointer-events-none max-w-[16rem] border-2 border-[var(--ink)] bg-[var(--paper)] px-3 py-2 text-sm text-[var(--fg)] shadow-[3px_3px_0_var(--ink)]"
      style={{ left: Math.min(tip.x + 12, (typeof window !== "undefined" ? window.innerWidth : 9999) - 270), top: tip.y + 14 }}
    >
      {tip.text}
    </div>
  );
  return { show, box };
}

const pct = (x: number, d = 0) => `${(x * 100).toLocaleString("sv-SE", { maximumFractionDigits: d, minimumFractionDigits: d })} %`;
const signed = (x: number) => `${x >= 0 ? "+" : "−"}${pct(Math.abs(x), 1)}`;

export function Legend({ items }: { items: { label: string; color: string }[] }) {
  return (
    <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-[var(--muted)] mt-4">
      {items.map((i) => (
        <span key={i.label} className="inline-flex items-center gap-2">
          <span className="inline-block w-3 h-3 rounded-sm" style={{ background: i.color }} />
          {i.label}
        </span>
      ))}
    </div>
  );
}

const UNITS = {
  kr: (v: number) => `${Math.round(v).toLocaleString("sv-SE")} kr`,
  viner: (v: number) => `${v} ${v === 1 ? "vin" : "viner"}`,
  andel: (v: number) => pct(v, v < 0.1 ? 1 : 0),
};

/** Liggande staplar, en serie. */
export function BarList({ rows, color = ALL, unit }: {
  rows: { label: string; sub?: string; value: number; tip?: string }[];
  color?: string;
  unit: keyof typeof UNITS;
}) {
  const format = UNITS[unit];
  const { show, box } = useTip();
  const max = Math.max(...rows.map((r) => r.value), 0) || 1;
  return (
    <div className="mt-5 space-y-2">
      {rows.map((r) => (
        <div key={r.label + (r.sub ?? "")} className="grid grid-cols-[minmax(6rem,9rem)_1fr] gap-3 items-center text-sm outline-none focus-visible:ring-2 focus-visible:ring-[var(--ink)]" {...show(r.tip ?? `${r.label}: ${format(r.value)}`)}>
          <span className="truncate font-semibold" title={r.label}>{r.label}{r.sub && <span className="font-normal text-[var(--muted)]"> {r.sub}</span>}</span>
          <span className="flex items-center gap-2 min-w-0">
            <span className="h-3.5 rounded-r-[4px] shrink-0" style={{ width: `${(r.value / max) * 78}%`, minWidth: 2, background: color }} />
            <span className="whitespace-nowrap text-[var(--muted)]">{format(r.value)}</span>
          </span>
        </div>
      ))}
      {box}
    </div>
  );
}

/** Två serier per rad, till exempel naturvinets andel mot hela vinförsäljningens. */
export function CompareBars({ rows, a, b }: {
  rows: { label: string; a: number; b: number; tip?: string }[];
  a: { label: string; color: string };
  b: { label: string; color: string };
}) {
  const { show, box } = useTip();
  const max = Math.max(...rows.flatMap((r) => [r.a, r.b]), 0) || 1;
  const bar = (v: number, color: string) => (
    <span className="flex items-center gap-2 min-w-0">
      <span className="h-2.5 rounded-r-[4px] shrink-0" style={{ width: `${(v / max) * 75}%`, minWidth: 2, background: color }} />
      <span className="whitespace-nowrap text-xs text-[var(--muted)]">{pct(v)}</span>
    </span>
  );
  return (
    <>
      <Legend items={[a, b]} />
      <div className="mt-4 space-y-3">
        {rows.map((r) => (
          <div key={r.label} className="grid grid-cols-[minmax(6rem,9rem)_1fr] gap-3 items-center text-sm outline-none focus-visible:ring-2 focus-visible:ring-[var(--ink)]"
            {...show(r.tip ?? <>{r.label}<br />{a.label}: {pct(r.a, 1)}<br />{b.label}: {pct(r.b, 1)}</>)}>
            <span className="truncate font-semibold">{r.label}</span>
            <span className="flex flex-col gap-[2px]">{bar(r.a, a.color)}{bar(r.b, b.color)}</span>
          </div>
        ))}
      </div>
      {box}
    </>
  );
}

/** Förändring i procent kring en nollinje: ökning åt höger, minskning åt vänster. */
export function DivergingBars({ rows }: { rows: { label: string; sub?: string; value: number; tip?: string }[] }) {
  const { show, box } = useTip();
  const max = Math.max(...rows.map((r) => Math.abs(r.value)), 0.0001);
  return (
    <>
      <Legend items={[{ label: "Ökade", color: ALL }, { label: "Minskade", color: NATURAL }]} />
      <div className="mt-4 space-y-2">
        {rows.map((r) => {
          const w = `${(Math.abs(r.value) / max) * 100}%`;
          const up = r.value >= 0;
          return (
            <div key={r.label + (r.sub ?? "")} className="grid grid-cols-[minmax(6rem,9rem)_1fr_1fr] items-center text-sm outline-none focus-visible:ring-2 focus-visible:ring-[var(--ink)]" {...show(r.tip ?? `${r.label}: ${signed(r.value)}`)}>
              <span className="truncate font-semibold pr-3" title={r.label}>{r.label}{r.sub && <span className="block text-xs font-normal text-[var(--muted)] truncate">{r.sub}</span>}</span>
              <span className="flex justify-end items-center gap-2 border-r border-[var(--rule)] pr-[2px] h-6">
                {!up && <><span className="whitespace-nowrap text-xs text-[var(--muted)]">{signed(r.value)}</span><span className="h-3.5 rounded-l-[4px]" style={{ width: w, minWidth: 2, maxWidth: "70%", background: NATURAL }} /></>}
              </span>
              <span className="flex items-center gap-2 pl-[2px] h-6">
                {up && <><span className="h-3.5 rounded-r-[4px]" style={{ width: w, minWidth: 2, maxWidth: "70%", background: ALL }} /><span className="whitespace-nowrap text-xs text-[var(--muted)]">{signed(r.value)}</span></>}
              </span>
            </div>
          );
        })}
      </div>
      {box}
    </>
  );
}

const FORMATS = {
  liter: (v: number) => (v >= 1e6 ? `${(v / 1e6).toLocaleString("sv-SE", { maximumFractionDigits: v < 1e7 ? 2 : 1 })} mn liter` : `${Math.round(v).toLocaleString("sv-SE")} liter`),
  andel: (v: number) => pct(v, 1),
  antal: (v: number) => `${Math.round(v).toLocaleString("sv-SE")} st`,
};

/** Trendruta: en linje över åren, med första och sista värdet och förändringen. Hovra på en punkt för året. */
export function TrendCard({ label, years, values, unit = "liter", href }: {
  label: string; years: number[]; values: number[]; unit?: keyof typeof FORMATS; href?: string;
}) {
  const { show, box } = useTip();
  const fmt = FORMATS[unit];
  const W = 220, H = 64, p = 6;
  const min = Math.min(...values), max = Math.max(...values);
  const x = (i: number) => p + (i * (W - 2 * p)) / Math.max(values.length - 1, 1);
  const y = (v: number) => (max === min ? H / 2 : p + (H - 2 * p) * (1 - (v - min) / (max - min)));
  const first = values[0], last = values[values.length - 1];
  const t = unit === "andel" ? last - first : first ? (last - first) / first : 0;
  const up = t >= 0;
  const body = (
    <>
      <p className="text-sm font-bold text-[var(--ink)]">{label}</p>
      <p className="mt-1 flex flex-wrap items-baseline gap-x-2">
        <span className="font-[family-name:var(--font-display)] font-black text-2xl sm:text-3xl leading-none whitespace-nowrap" style={{ color: up ? ALL : NATURAL }}>
          {unit === "andel" ? `${up ? "+" : "−"}${(Math.abs(t) * 100).toLocaleString("sv-SE", { maximumFractionDigits: 1 })} p` : signed(t)}
        </span>
        <span className="text-xs text-[var(--muted)]">{years[0]}–{years[years.length - 1]}</span>
      </p>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-16 mt-2" role="img" aria-label={`${label}: ${fmt(first)} ${years[0]}, ${fmt(last)} ${years[years.length - 1]}`}>
        <polyline points={values.map((v, i) => `${x(i)},${y(v)}`).join(" ")} fill="none" stroke={up ? ALL : NATURAL} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        {values.map((v, i) => (
          <g key={years[i]} {...show(`${label} ${years[i]}: ${fmt(v)}`)} className="outline-none">
            <rect x={x(i) - 14} y={0} width={28} height={H} fill="transparent" />
            <circle cx={x(i)} cy={y(v)} r={4} fill={up ? ALL : NATURAL} stroke="var(--paper)" strokeWidth={2} />
          </g>
        ))}
      </svg>
      <p className="text-xs text-[var(--muted)] flex justify-between"><span>{fmt(first)}</span><span>{fmt(last)}</span></p>
    </>
  );
  return (
    <div className="border-2 border-[var(--ink)] bg-[var(--paper)] p-4">
      {href ? <a href={href} className="block hover:opacity-80">{body}</a> : body}
      {box}
    </div>
  );
}
