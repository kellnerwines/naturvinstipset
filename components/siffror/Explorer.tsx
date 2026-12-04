"use client";

// Utforska datan: allt vin på Systembolaget, grupperat efter land, färg, förpackning, prisklass eller
// ekologiskt. Klicka på en rad för att gå ner i den (den blir ett filter och nästa gruppering väljs),
// sortera på valfri kolumn och ladda ner tabellen som CSV.

import { useMemo, useState } from "react";
import { download } from "./CsvButton";
import { ALL } from "./Charts";

export type Cube = {
  countries: string[]; types: string[]; packages: string[]; bands: number[];
  /** [land, färg, förpackning, eko, prisklass, liter första året, liter förra året, liter i år, artiklar i år, kronor i år] */
  rows: number[][];
};

type Dim = "land" | "farg" | "forpackning" | "pris" | "eko";
const ORDER: Dim[] = ["land", "farg", "pris", "forpackning", "eko"];
const LABEL: Record<Dim, string> = { land: "Land", farg: "Färg", forpackning: "Förpackning", pris: "Pris per 75 cl", eko: "Ekologiskt" };
const INDEX: Record<Dim, number> = { land: 0, farg: 1, forpackning: 2, eko: 3, pris: 4 };

type Col = "name" | "liters" | "share" | "change" | "trend" | "articles" | "kronor" | "bottle";
const COLS: { key: Col; label: (y: number, first: number) => string }[] = [
  { key: "name", label: () => "" },
  { key: "liters", label: (y) => `Liter ${y}` },
  { key: "share", label: () => "Andel" },
  { key: "change", label: (y) => `Mot ${y - 1}` },
  { key: "trend", label: (_, first) => `Sedan ${first}` },
  { key: "bottle", label: () => "Snittpris 75 cl" },
  { key: "kronor", label: () => "Kronor, uppskattat" },
  { key: "articles", label: () => "Artiklar" },
];

const nf = (x: number, d = 0) => x.toLocaleString("sv-SE", { maximumFractionDigits: d, minimumFractionDigits: d });
const signed = (x: number) => (Number.isFinite(x) ? `${x >= 0 ? "+" : "−"}${nf(Math.abs(x * 100), 1)} %` : "ny");
const millions = (x: number) => (x >= 1e9 ? `${nf(x / 1e9, 1)} mdr` : x >= 1e6 ? `${nf(x / 1e6, 1)} mn` : nf(x));
const select = "border-2 border-[var(--ink)] bg-[var(--paper)] text-[var(--fg)] text-sm font-semibold px-3 py-2 rounded-full max-w-full";

export default function Explorer({ cube, year, first }: { cube: Cube; year: number; first: number }) {
  const [dim, setDim] = useState<Dim>("land");
  const [filters, setFilters] = useState<Partial<Record<Dim, number>>>({});
  const [sort, setSort] = useState<{ col: Col; desc: boolean }>({ col: "liters", desc: true });
  const [minLiters, setMinLiters] = useState(0);

  const name = (d: Dim, v: number) => {
    if (d === "land") return cube.countries[v];
    if (d === "farg") return cube.types[v];
    if (d === "forpackning") return cube.packages[v];
    if (d === "eko") return v ? "Ekologiskt" : "Inte ekologiskt";
    const from = cube.bands[v], to = cube.bands[v + 1];
    return to ? (from ? `${from}–${to - 1} kr` : `Under ${to} kr`) : `${from} kr och mer`;
  };
  const values = (d: Dim) => {
    if (d === "land") return cube.countries.map((_, i) => i).sort((a, b) => cube.countries[a].localeCompare(cube.countries[b], "sv"));
    if (d === "farg") return cube.types.map((_, i) => i);
    if (d === "forpackning") return cube.packages.map((_, i) => i);
    if (d === "eko") return [1, 0];
    return cube.bands.map((_, i) => i);
  };

  const filtered = useMemo(() => cube.rows.filter((r) => (Object.entries(filters) as [Dim, number][]).every(([d, v]) => r[INDEX[d]] === v)), [cube, filters]);
  const total = useMemo(() => filtered.reduce((a, r) => a + r[7], 0), [filtered]);

  const groups = useMemo(() => {
    const m = new Map<number, number[]>();
    for (const r of filtered) {
      const k = r[INDEX[dim]], g = m.get(k) ?? [0, 0, 0, 0, 0];
      for (let i = 0; i < 5; i++) g[i] += r[5 + i];
      m.set(k, g);
    }
    // g: [liter första året, liter förra året, liter i år, artiklar i år, kronor i år]
    const rows = [...m].map(([k, g]) => ({
      key: k, name: name(dim, k), liters: g[2], share: total ? g[2] / total : 0,
      change: g[1] ? (g[2] - g[1]) / g[1] : Infinity, trend: g[0] ? (g[2] - g[0]) / g[0] : Infinity,
      articles: g[3], kronor: g[4], bottle: g[2] ? (g[4] / g[2]) * 0.75 : 0, prev: g[1], firstLiters: g[0],
    })).filter((r) => r.liters >= minLiters && (r.liters > 0 || r.articles > 0));
    const dir = sort.desc ? -1 : 1;
    // Prisklasserna sorteras i sin egen ordning när man sorterar på namn.
    return rows.sort((a, b) => (sort.col === "name" ? (dim === "pris" || dim === "eko" ? a.key - b.key : a.name.localeCompare(b.name, "sv")) : (a[sort.col] === b[sort.col] ? 0 : a[sort.col] > b[sort.col] ? 1 : -1)) * dir || b.liters - a.liters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtered, dim, sort, minLiters, total]);

  const max = Math.max(...groups.map((g) => g.liters), 1);
  const free = ORDER.filter((d) => filters[d] === undefined);
  const drill = (key: number) => {
    const next = { ...filters, [dim]: key };
    setFilters(next);
    const rest = ORDER.filter((d) => next[d] === undefined);
    if (rest.length) setDim(rest[0]);
  };
  const unset = (d: Dim) => { const next = { ...filters }; delete next[d]; setFilters(next); };

  const head = (c: (typeof COLS)[number]) => {
    const active = sort.col === c.key;
    return (
      <th key={c.key} className="p-3 font-bold text-[var(--ink)] text-left whitespace-nowrap" aria-sort={active ? (sort.desc ? "descending" : "ascending") : "none"}>
        <button type="button" onClick={() => setSort({ col: c.key, desc: active ? !sort.desc : c.key !== "name" })} className="inline-flex items-center gap-1 hover:text-[var(--accent)]">
          {c.label(year, first) || LABEL[dim]}
          <span aria-hidden className={active ? "" : "opacity-30"}>{active && !sort.desc ? "▲" : "▼"}</span>
        </button>
      </th>
    );
  };

  const csv = () => download(`systembolaget-vin-${[...Object.entries(filters).map(([d, v]) => name(d as Dim, v as number)), LABEL[dim]].join("-").toLowerCase().replace(/[^a-z0-9åäö]+/g, "-")}.csv`, [
    [LABEL[dim], `Liter ${first}`, `Liter ${year - 1}`, `Liter ${year}`, "Andel", `Förändring mot ${year - 1}`, `Förändring sedan ${first}`, "Snittpris 75 cl kr", "Kronor uppskattat", "Artiklar"],
    ...groups.map((g) => [g.name, g.firstLiters, g.prev, g.liters, Math.round(g.share * 10000) / 10000, Number.isFinite(g.change) ? Math.round(g.change * 1000) / 1000 : "", Number.isFinite(g.trend) ? Math.round(g.trend * 1000) / 1000 : "", Math.round(g.bottle), Math.round(g.kronor), g.articles]),
  ]);

  return (
    <div>
      <p className="text-sm font-bold text-[var(--muted)] mt-5">Gruppera efter</p>
      <div className="flex flex-wrap gap-2 mt-2" role="group" aria-label="Gruppera efter">
        {free.map((d) => (
          <button key={d} type="button" aria-pressed={d === dim} onClick={() => setDim(d)}
            className={`text-sm font-bold border-2 border-[var(--ink)] px-4 py-1.5 rounded-full ${d === dim ? "bg-[var(--ink)] text-[var(--paper)]" : "text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--paper)]"}`}>
            {LABEL[d]}
          </button>
        ))}
      </div>

      <p className="text-sm font-bold text-[var(--muted)] mt-4">Filtrera</p>
      <div className="flex flex-wrap gap-2 mt-2">
        {ORDER.map((d) => (
          <select key={d} aria-label={LABEL[d]} value={filters[d] ?? ""} className={select}
            onChange={(e) => (e.target.value === "" ? unset(d) : setFilters({ ...filters, [d]: Number(e.target.value) }))}>
            <option value="">{d === "eko" ? "Eko och inte eko" : `Alla: ${LABEL[d].toLowerCase()}`}</option>
            {values(d).map((v) => <option key={v} value={v}>{name(d, v)}</option>)}
          </select>
        ))}
        <select aria-label="Minsta volym" value={minLiters} onChange={(e) => setMinLiters(Number(e.target.value))} className={select}>
          {[0, 10_000, 100_000, 1_000_000].map((m) => <option key={m} value={m}>{m ? `Minst ${nf(m)} liter` : "Alla volymer"}</option>)}
        </select>
      </div>

      {Object.keys(filters).length > 0 && (
        <div className="flex flex-wrap items-center gap-2 mt-4 text-sm">
          <span className="text-[var(--muted)]">Urval:</span>
          {(Object.entries(filters) as [Dim, number][]).map(([d, v]) => (
            <button key={d} type="button" onClick={() => unset(d)} className="border-2 border-[var(--ink)] bg-[var(--ink)] text-[var(--paper)] font-bold px-3 py-1 rounded-full" aria-label={`Ta bort ${name(d, v)}`}>
              {name(d, v)} ×
            </button>
          ))}
          <button type="button" onClick={() => setFilters({})} className="underline underline-offset-2 text-[var(--muted)] hover:text-[var(--fg)]">Rensa</button>
        </div>
      )}

      <p className="text-sm text-[var(--muted)] mt-4">
        {nf(total)} liter i urvalet {year}. Klicka på en kolumn för att sortera{free.length > 1 ? " och på en rad för att gå ner i den" : ""}.
      </p>

      <div className="mt-3 overflow-x-auto border-2 border-[var(--ink)] bg-[var(--paper)]">
        <table className="w-full min-w-[52rem] text-sm">
          <thead><tr className="border-b-2 border-[var(--ink)]">{COLS.map(head)}</tr></thead>
          <tbody>
            {groups.map((g) => (
              <tr key={g.key} className={`border-b border-[var(--rule-xs)] last:border-0 ${free.length > 1 ? "cursor-pointer hover:bg-[var(--bg)]" : ""}`} onClick={() => free.length > 1 && drill(g.key)}>
                <td className="p-3 font-semibold">
                  {free.length > 1 ? <button type="button" className="text-left underline underline-offset-2 decoration-[var(--rule)] hover:text-[var(--accent)]" onClick={(e) => { e.stopPropagation(); drill(g.key); }}>{g.name}</button> : g.name}
                </td>
                <td className="p-3 whitespace-nowrap">
                  <span className="flex items-center gap-2">
                    <span className="h-2.5 rounded-r-[4px] shrink-0" style={{ width: `${(g.liters / max) * 3.5}rem`, minWidth: 2, background: ALL }} />
                    {millions(g.liters)}
                  </span>
                </td>
                <td className="p-3 whitespace-nowrap">{nf(g.share * 100, g.share < 0.01 ? 2 : 1)} %</td>
                <td className="p-3 whitespace-nowrap">{signed(g.change)}</td>
                <td className="p-3 whitespace-nowrap">{signed(g.trend)}</td>
                <td className="p-3 whitespace-nowrap">{g.bottle ? `${nf(g.bottle)} kr` : "–"}</td>
                <td className="p-3 whitespace-nowrap">{millions(g.kronor)} kr</td>
                <td className="p-3">{nf(g.articles)}</td>
              </tr>
            ))}
            {!groups.length && <tr><td colSpan={8} className="p-4 text-[var(--muted)]">Inget vin med de här filtren.</td></tr>}
          </tbody>
        </table>
      </div>
      <button type="button" onClick={csv} className="mt-3 text-sm font-bold underline underline-offset-2 decoration-2 text-[var(--ink)] hover:text-[var(--accent)]">Ladda ner tabellen (CSV)</button>
    </div>
  );
}
