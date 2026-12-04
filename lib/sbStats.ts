// Vinet i Sverige ur Systembolagets försäljningsstatistik (försäljning per artikel, två år i rad).
// data/systembolaget-statistik.json tas fram med scripts/systembolaget-statistik.py när
// Systembolaget publicerar ett nytt år; här räknas andelar och förändringar ur den.

import raw from "../data/systembolaget-statistik.json";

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
  glogg: Pair;
  alcoholFreeWine: Pair;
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

  return {
    ...d,
    change: change(total),
    types: withChange(d.types),
    countries: withChange(d.countries),
    regions: withChange(d.regions),
    packaging: withChange(d.packaging),
    countryMovers: movers(d.countries),
    regionMovers: movers(d.regions),
    bib: bib ? { share: [share(bib.liters, 0), share(bib.liters)] as Pair, change: change(bib.liters) } : undefined,
    organicShare: [share(d.organic, 0), share(d.organic)] as Pair,
    naturalShare: share(d.natural.liters),
  };
}

export type SbStats = ReturnType<typeof sbStats>;
