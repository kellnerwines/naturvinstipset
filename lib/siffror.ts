// Naturvin i siffror (/siffror): allt räknas ur de publicerade vinerna när sidan visas,
// så siffrorna följer med när synken lägger till, tar bort eller ändrar priser.

import type { Wine } from "./blob";
import { buyLinks, SB } from "./buyLinks";
import { countriesOf, grapesIn, grapesOf, producersOf, type Entity } from "./entities";

/** Mittenvärde och spann för en serie tal. */
export type Summary = { n: number; median: number; min: number; max: number };
/** Ett vin med sitt värde, t.ex. lägsta pris. */
export type Value = { w: Wine; v: number };
/** En grupp (land, druva, färg …) med antal viner, andel och pris. */
export type Row = { name: string; slug?: string; count: number; share: number; price: Summary | null; sub?: string; top?: { name: string; count: number } };

/** Länder, druvor och regioner behöver så här många viner för att få en rad med pris i tabellerna. */
export const MIN_ROW = 5;

export function summary(xs: number[]): Summary | null {
  if (!xs.length) return null;
  const a = [...xs].sort((x, y) => x - y);
  const m = a.length >> 1;
  return { n: a.length, median: a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2, min: a[0], max: a[a.length - 1] };
}

/** Lägsta pris bland butikerna som har vinet i lager, samma pris som vinsidan visar. */
export function lowestPrice(w: Wine): number | undefined {
  const ps = buyLinks(w).map((l) => l.price).filter((p): p is number => !!p && p > 0);
  return ps.length ? Math.min(...ps) : undefined;
}

const share = (n: number, total: number) => (total ? n / total : 0);

function rows(groups: Iterable<Entity>, total: number, price: (w: Wine) => number | undefined): Row[] {
  return [...groups]
    .map((e) => ({
      name: e.name,
      slug: e.slug,
      count: e.wines.length,
      share: share(e.wines.length, total),
      price: summary(e.wines.map(price).filter((p): p is number => p !== undefined)),
      // Producenten med flest viner i gruppen, så att det syns när en enda producent drar upp priset.
      top: [...producersOf(e.wines).values()].map((p) => ({ name: p.name, count: p.wines.length })).sort((a, b) => b.count - a.count)[0],
    }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "sv"));
}

function counted(values: (string | undefined)[]): [string, number][] {
  const m = new Map<string, number>();
  for (const v of values) if (v?.trim()) m.set(v.trim(), (m.get(v.trim()) ?? 0) + 1);
  return [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "sv"));
}

const isVintage = (y: string | undefined) => /^\d{4}$/.test(y?.trim() ?? "");

export function numbers(all: Wine[]) {
  const wines = all.filter((w) => w.published && buyLinks(w).length);
  const count = wines.length;
  const priceOf = new Map(wines.map((w) => [w.id, lowestPrice(w)]));
  const price = (w: Wine) => priceOf.get(w.id);
  const priced: Value[] = wines.flatMap((w) => (price(w) !== undefined ? [{ w, v: price(w)! }] : []));
  const byPrice = [...priced].sort((a, b) => a.v - b.v || a.w.name.localeCompare(b.w.name, "sv"));

  // Var vinet går att köpa: på Systembolaget, eller bara med hemleverans från en webbutik.
  const shopsOf = (w: Wine) => new Set(buyLinks(w).map((l) => l.shop));
  const atSb = wines.filter((w) => shopsOf(w).has(SB));
  const shops = counted(wines.flatMap((w) => [...shopsOf(w)])).map(([name, n]) => {
    const ws = wines.filter((w) => shopsOf(w).has(name));
    return { name, count: n, share: share(n, count), price: summary(ws.map(price).filter((p): p is number => p !== undefined)), web: name !== SB };
  });
  const sbPrice = summary(atSb.map(price).filter((p): p is number => p !== undefined));
  const webPrice = summary(wines.filter((w) => !shopsOf(w).has(SB)).map(price).filter((p): p is number => p !== undefined));

  const types = counted(wines.map((w) => w.wineType)).map(([name, n]) => ({
    name,
    count: n,
    share: share(n, count),
    price: summary(wines.filter((w) => w.wineType === name).map(price).filter((p): p is number => p !== undefined)),
  }));

  const countries = rows(countriesOf(wines).values(), count, price);
  const grapes = rows(grapesIn(wines).values(), count, price);
  const producers = rows(producersOf(wines).values(), count, price);

  // Regioner hålls isär per land, så att samma namn i två länder inte slås ihop.
  const regionGroups = new Map<string, Entity & { country: string }>();
  for (const w of wines) {
    const region = w.region?.trim();
    if (!region) continue;
    const key = `${w.country}|${region}`;
    const g = regionGroups.get(key) ?? { slug: "", name: region, country: w.country, wines: [] };
    g.wines.push(w);
    regionGroups.set(key, g);
  }
  const regions = [...regionGroups.values()].flatMap((g) => rows([g], count, price).map((r) => ({ ...r, slug: undefined, sub: g.country })))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "sv"));

  const withGrapes = wines.filter((w) => grapesOf(w).length);
  const blends = withGrapes.filter((w) => grapesOf(w).length > 1).length;

  const importers = counted(wines.map((w) => w.importer));
  const withImporter = wines.filter((w) => w.importer?.trim()).length;

  const years = counted(wines.map((w) => w.year?.trim()).filter(isVintage)).sort((a, b) => Number(b[0]) - Number(a[0]));
  const vintaged = wines.filter((w) => isVintage(w.year));
  const byYear = [...vintaged].sort((a, b) => Number(a.year) - Number(b.year) || a.name.localeCompare(b.name, "sv"));
  const commonYear = [...years].sort((a, b) => b[1] - a[1])[0];

  // Lägst och högst mittenpris bland länder och färger med tillräckligt många viner.
  const ranked = <T extends { count: number; price: Summary | null }>(xs: T[]) =>
    xs.filter((x) => x.count >= MIN_ROW && x.price).sort((a, b) => a.price!.median - b.price!.median);
  const countryByPrice = ranked(countries);
  const typeByPrice = ranked(types);

  const synced = wines.flatMap((w) => (w.offers ?? []).map((o) => o.lastSyncedAt)).filter((d) => d && !Number.isNaN(Date.parse(d))).sort();

  return {
    count,
    checked: synced.length ? synced[synced.length - 1].slice(0, 10) : undefined,
    price: summary(priced.map((p) => p.v)),
    priced: priced.length,
    under: (limit: number) => priced.filter((p) => p.v < limit).length,
    cheapest: byPrice[0] as Value | undefined,
    dearest: byPrice[byPrice.length - 1] as Value | undefined,
    sb: { count: atSb.length, share: share(atSb.length, count), price: sbPrice },
    web: { count: count - atSb.length, share: share(count - atSb.length, count), price: webPrice },
    shops,
    types,
    countries,
    grapes,
    producers,
    regions,
    withRegion: wines.filter((w) => w.region?.trim()).length,
    blends: { withGrapes: withGrapes.length, blends, single: withGrapes.length - blends },
    importers,
    withImporter,
    years,
    vintaged: vintaged.length,
    nonVintage: count - vintaged.length,
    commonYear: commonYear ? { year: commonYear[0], count: commonYear[1] } : undefined,
    oldest: byYear[0],
    cheapestCountry: countryByPrice[0],
    dearestCountry: countryByPrice[countryByPrice.length - 1],
    cheapestType: typeByPrice[0],
    dearestType: typeByPrice[typeByPrice.length - 1],
  };
}

export type Numbers = ReturnType<typeof numbers>;
