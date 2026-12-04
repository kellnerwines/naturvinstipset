// Vinet i Sverige ur Systembolagets försäljningsstatistik (försäljning per artikel, två år i rad).
// data/systembolaget-statistik.json tas fram med scripts/systembolaget-statistik.py när
// Systembolaget publicerar ett nytt år; här räknas andelar och förändringar ur den.

import raw from "../data/systembolaget-statistik.json";
import world from "../data/internationellt.json";

type Pair = [number, number];
export type SbRow = { name: string; country?: string; liters: Pair };

export type SbData = {
  source: { name: string; url: string; generated: string };
  years: Pair;
  wine: { liters: Pair; articles: Pair };
  types: SbRow[];
  countries: SbRow[];
  regions: SbRow[];
  packaging: SbRow[];
  organic: Pair;
  bottle: { median: number; over200: number; over300: number }[];
  top: { name: string; producer: string; country: string; package: string; liters: number }[];
  champagne: Pair;
  styles: { name: string; liters: Pair }[];
  glogg: Pair;
  alcoholFreeWine: Pair;
  cube: { countries: string[]; types: string[]; packages: string[]; bands: number[]; rows: number[][] };
  natural: {
    checked: string;
    wines: number;
    liters: Pair;
    top: { slug: string; name: string; producer: string; liters: Pair }[];
    mismatched: { slug: string; sb: string; artnr: string }[];
  };
};

/** Förändring från första till andra året, t.ex. -0.037 för minus 3,7 procent. */
export const change = ([a, b]: Pair) => (a ? (b - a) / a : 0);

/** Regioner och länder med minst så här många liter det senaste året räknas som vinnare och förlorare. */
export const MIN_MOVER_LITERS = 500_000;

export function sbStats(d: SbData = raw as unknown as SbData) {
  const total = d.wine.liters;
  const share = (x: Pair, i = 1) => (total[i] ? x[i] / total[i] : 0);
  const withChange = (rs: SbRow[]) => rs.map((r) => ({ ...r, change: change(r.liters), share: share(r.liters) }));
  const movers = (rs: SbRow[]) => {
    const big = withChange(rs).filter((r) => r.liters[1] >= MIN_MOVER_LITERS).sort((a, b) => b.change - a.change);
    return { up: big.slice(0, 5), down: big.slice(-5).reverse() };
  };
  const bib = d.packaging.find((p) => p.name === "Bag-in-box");

  // Ur kuben: liter och uppskattade kronor per prisklass och per land.
  const c = d.cube;
  const sum = (pick: (r: number[]) => boolean, col: number) => c.rows.reduce((a, r) => a + (pick(r) ? r[col] : 0), 0);
  const kronor: Pair = [sum(() => true, 9), sum(() => true, 10)];
  const bandLabel = (i: number) => (c.bands[i + 1] ? (c.bands[i] ? `${c.bands[i]}–${c.bands[i + 1] - 1} kr` : `Under ${c.bands[1]} kr`) : `${c.bands[i]} kr och mer`);
  const bands = c.bands.map((_, i) => {
    const l: Pair = [sum((r) => r[4] === i, 5), sum((r) => r[4] === i, 6)];
    return { name: bandLabel(i), liters: l, share: share(l), change: change(l) };
  });
  const countryValue = d.countries.slice(0, 12).map((x) => {
    const i = c.countries.indexOf(x.name);
    const kr = sum((r) => r[0] === i, 10), l = sum((r) => r[0] === i, 6);
    return { name: x.name, literShare: share(x.liters), kronorShare: kronor[1] ? kr / kronor[1] : 0, bottle: l ? (kr / l) * 0.75 : 0, organic: l ? sum((r) => r[0] === i && r[3] === 1, 6) / l : 0 };
  });

  return {
    ...d,
    change: change(total),
    types: withChange(d.types),
    styles: d.styles.map((x) => ({ ...x, change: change(x.liters) })),
    countries: withChange(d.countries),
    regions: withChange(d.regions),
    packaging: withChange(d.packaging),
    countryMovers: movers(d.countries),
    regionMovers: movers(d.regions),
    bib: bib ? { share: [share(bib.liters, 0), share(bib.liters)] as Pair, change: change(bib.liters) } : undefined,
    organicShare: [share(d.organic, 0), share(d.organic)] as Pair,
    naturalShare: share(d.natural.liters),
    kronor,
    avgBottle: [kronor[0] / total[0] * 0.75, kronor[1] / total[1] * 0.75] as Pair,
    bands,
    countryValue,
  };
}

export type SbStats = ReturnType<typeof sbStats>;

// ─── Internationellt ─────────────────────────────────────────────────────────

/** OIV:s och IWSR:s siffror (data/internationellt.json), med källornas egna förändringar i procent. */
export function worldStats() {
  const { oiv, iwsr } = world;
  return {
    oiv: {
      ...oiv,
      consumptionChange: oiv.changes.consumption,
      productionChange: oiv.changes.production,
      exportsVolumeChange: oiv.changes.exportsVolume,
      exportsValueChange: oiv.changes.exportsValue,
    },
    iwsr,
  };
}
