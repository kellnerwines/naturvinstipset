// Vinet i Sverige ur Systembolagets försäljningsstatistik (försäljning per artikel, flera år i rad).
// data/systembolaget-statistik.json tas fram med scripts/systembolaget-statistik.py när
// Systembolaget publicerar ett nytt år; här räknas andelar och förändringar ur den.
// `liters` är de två senaste åren, `series` alla år och `trend` förändringen från första till sista året.

import raw from "../data/systembolaget-statistik.json";
import world from "../data/internationellt.json";

type Pair = [number, number];
type Series = number[];
export type SbRow = { name: string; country?: string; liters: Series };

export type SbData = {
  source: { name: string; url: string; generated: string };
  years: number[];
  wine: { liters: Series; articles: Series };
  types: SbRow[];
  countries: SbRow[];
  regions: SbRow[];
  packaging: SbRow[];
  organic: Series;
  bottle: { median: number; over200: number; over300: number }[];
  top: { name: string; producer: string; country: string; package: string; liters: number }[];
  champagne: Series;
  styles: { name: string; liters: Series }[];
  glogg: Series;
  alcoholFreeWine: Series;
  /** antal vinartiklar i 9-serien (tillfälligt sortiment och webblanseringar) som sålde något, per år */
  temporaryArticles: Series;
  /** rows: [land, färg, förpackning, eko, prisklass, liter per år …, artiklar per år …, kronor per år …] */
  cube: { countries: string[]; types: string[]; packages: string[]; bands: number[]; rows: number[][] };
  /** Fördjupning per region: produkterna som står för förändringen. */
  focus?: {
    region: string;
    liters: Series;
    types: { name: string; liters: Series }[];
    /** liter per prisklass (index som cube.bands) och år */
    bands: Series[];
    newArticles: { count: number; liters: number };
    products: number;
    top: { name: string; producer: string; type: string; package: string; volume: number; origin: string; bottle: number | null; liters: Series }[];
    /** Tillfälligt sortiment och webblanseringar (Systembolagets 9-serie) som sålde något, per år. */
    temporary: {
      articles: Series;
      liters: Series;
      /** andel av alla vinartiklar i 9-serien samma år */
      share: Series;
      medianPrice: (number | null)[];
      /** antal artiklar per prisklass (index som cube.bands) och år */
      bands: Series[];
      top: { name: string; producer: string; type: string; origin: string; price: number; volume: number; liters: number }[];
    };
  }[];
  natural: {
    checked: string;
    wines: number;
    liters: Series;
    top: { slug: string; name: string; producer: string; liters: Series }[];
    mismatched: { slug: string; sb: string; artnr: string }[];
  };
};

/** Förändring från första till andra värdet, t.ex. -0.037 för minus 3,7 procent. */
export const change = ([a, b]: Pair) => (a ? (b - a) / a : 0);
/** De två senaste åren ur en serie. */
export const lastTwo = (s: Series): Pair => [s[s.length - 2] ?? 0, s[s.length - 1] ?? 0];
/** Förändringen från seriens första till sista år. */
export const trend = (s: Series) => change([s[0], s[s.length - 1]]);

/** Regioner och länder med minst så här många liter det senaste året räknas som vinnare och förlorare. */
export const MIN_MOVER_LITERS = 500_000;

export function sbStats(d: SbData = raw as unknown as SbData) {
  const n = d.years.length;
  const series = d.wine.liters;
  const total = lastTwo(series);
  const share = (x: Pair, i = 1) => (total[i] ? x[i] / total[i] : 0);
  const shareSeries = (s: Series) => s.map((v, i) => (series[i] ? v / series[i] : 0));
  const row = <T extends { liters: Series }>(r: T) => {
    const l = lastTwo(r.liters);
    return { ...r, series: r.liters, liters: l, change: change(l), trend: trend(r.liters), share: share(l) };
  };
  const movers = (rs: SbRow[]) => {
    const big = rs.map(row).filter((r) => r.liters[1] >= MIN_MOVER_LITERS).sort((a, b) => b.change - a.change);
    return { up: big.slice(0, 5), down: big.slice(-5).reverse() };
  };
  const bib = d.packaging.find((p) => p.name === "Bag-in-box");

  // Ur kuben: liter och uppskattade kronor per prisklass och per land.
  const c = d.cube;
  const L = (i: number) => 5 + i, A = (i: number) => 5 + n + i, K = (i: number) => 5 + 2 * n + i;
  const sum = (pick: (r: number[]) => boolean, col: number) => c.rows.reduce((a, r) => a + (pick(r) ? r[col] : 0), 0);
  const kronorSeries = d.years.map((_, i) => sum(() => true, K(i)));
  const kronor = lastTwo(kronorSeries);
  const bandLabel = (i: number) => (c.bands[i + 1] ? (c.bands[i] ? `${c.bands[i]}–${c.bands[i + 1] - 1} kr` : `Under ${c.bands[1]} kr`) : `${c.bands[i]} kr och mer`);
  const bands = c.bands.map((_, b) => row({ name: bandLabel(b), liters: d.years.map((__, i) => sum((r) => r[4] === b, L(i))) }));
  const countryValue = d.countries.slice(0, 12).map((x) => {
    const i = c.countries.indexOf(x.name);
    const kr = sum((r) => r[0] === i, K(n - 1)), l = sum((r) => r[0] === i, L(n - 1));
    return { name: x.name, literShare: share(lastTwo(x.liters)), kronorShare: kronor[1] ? kr / kronor[1] : 0, bottle: l ? (kr / l) * 0.75 : 0, organic: l ? sum((r) => r[0] === i && r[3] === 1, L(n - 1)) / l : 0 };
  });
  // Utforskaren behöver bara första, näst sista och sista årets liter, och sista årets artiklar och kronor.
  const explorerCube = { ...c, rows: c.rows.map((r) => [...r.slice(0, 5), r[L(0)], r[L(n - 2)], r[L(n - 1)], r[A(n - 1)], r[K(n - 1)]]) };

  return {
    ...d,
    pair: lastTwo(d.years) as Pair,
    span: [d.years[0], d.years[n - 1]] as Pair,
    series,
    total,
    change: change(total),
    trend: trend(series),
    types: d.types.map(row),
    styles: d.styles.map(row),
    countries: d.countries.map(row),
    regions: d.regions.map(row),
    packaging: d.packaging.map(row),
    countryMovers: movers(d.countries),
    regionMovers: movers(d.regions),
    bib: bib ? { share: [share(lastTwo(bib.liters), 0), share(lastTwo(bib.liters))] as Pair, shareSeries: shareSeries(bib.liters), change: change(lastTwo(bib.liters)) } : undefined,
    organicShare: [share(lastTwo(d.organic), 0), share(lastTwo(d.organic))] as Pair,
    organicShareSeries: shareSeries(d.organic),
    organic: lastTwo(d.organic),
    organicSeries: d.organic,
    champagne: lastTwo(d.champagne),
    glogg: lastTwo(d.glogg),
    alcoholFreeWine: lastTwo(d.alcoholFreeWine),
    alcoholFreeSeries: d.alcoholFreeWine,
    bottle: d.bottle,
    natural: { ...d.natural, series: d.natural.liters, liters: lastTwo(d.natural.liters), top: d.natural.top.map((t) => ({ ...t, liters: lastTwo(t.liters) })) },
    naturalShare: share(lastTwo(d.natural.liters)),
    kronor,
    avgBottle: [kronor[0] / total[0] * 0.75, kronor[1] / total[1] * 0.75] as Pair,
    bands,
    countryValue,
    explorerCube,
    focus: (d.focus ?? []).map((f) => {
      const l = lastTwo(f.liters);
      const growth = l[1] - l[0];
      const top = f.top.map((t) => ({ ...t, series: t.liters, liters: lastTwo(t.liters), added: lastTwo(t.liters)[1] - lastTwo(t.liters)[0] }));
      // Hur många av de största ökningarna som tillsammans står för minst 80 procent av regionens ökning.
      let acc = 0;
      const drivers = growth > 0 ? top.filter((t) => t.added > 0 && (acc < growth * 0.8 ? ((acc += t.added), true) : false)) : [];
      return {
        ...f,
        series: f.liters,
        liters: l,
        change: change(l),
        trend: trend(f.liters),
        growth,
        top,
        drivers,
        driversShare: growth > 0 ? drivers.reduce((a, t) => a + t.added, 0) / growth : 0,
        types: f.types.map((t) => ({ ...t, series: t.liters, liters: lastTwo(t.liters), change: change(lastTwo(t.liters)), trend: trend(t.liters) })),
        bands: f.bands.map((b, i) => ({ name: bands[i].name, share: [lastTwo(b)[0] / (l[0] || 1), lastTwo(b)[1] / (l[1] || 1)] as Pair })),
        temporary: {
          ...f.temporary,
          trend: trend(f.temporary.articles),
          litersTrend: trend(f.temporary.liters),
          bands: f.temporary.bands.map((b, i) => ({ name: bands[i].name, articles: b })),
        },
      };
    }),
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
