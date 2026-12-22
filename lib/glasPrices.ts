// Daglig priskoll för Glas och vinsaker (lib/glasGuide.ts). Nordic Nest och KitchenTime hör
// till samma koncern och har samma adresser, så deras produkter slås upp hos båda. Lägsta pris
// vinner; vid lika pris KitchenTime, som har lägre frakt. Övriga butiker (Vinkylen, Bagaren och
// Kocken, Designtorget) har egna adresser, och deras produkter kollas bara hos butiken själv.
//
// Rea: butikerna stryker nästan alltid över leverantörens rekommenderade pris ("Rek. pris ...
// är inte vårt tidigare pris"), och det är ingen rea. Bara när butiken själv visar priset i rött
// (kampanj) är det överstrukna priset butikens tidigare pris, det lägsta under 30 dagar före
// sänkningen. Vi räknar aldrig fram egna "ordinarie priser".

import type { GlassProduct, GlassSection, GlassShop } from "./glasGuide";

export const SHOP_ORIGIN: Record<GlassShop, string> = {
  "Nordic Nest": "https://www.nordicnest.se",
  KitchenTime: "https://www.kitchentime.se",
  Vinkylen: "https://www.vinkylen.se",
  "Bagaren och Kocken": "https://www.bagarenochkocken.se",
  Designtorget: "https://designtorget.se",
};
/** Butiker med samma adresser och bilder, där samma produkt kan jämföras. */
const SISTER_SHOPS: GlassShop[] = ["Nordic Nest", "KitchenTime"];
const shopsFor = (shop: GlassShop) => (SISTER_SHOPS.includes(shop) ? SISTER_SHOPS : [shop]);

export type ShopOffer = { priceSek: number; listPriceSek?: number; inStock: boolean };
export type GlassPrice = ShopOffer & { shop: GlassShop };
export type GlassPriceCheck = { checkedAt: string; prices: Record<string, GlassPrice> };

/** Adressen utan butik, t.ex. "/varumarken/riedel/karaff-cabernet/?variantId=609355-01". */
export function productKey(url: string): string {
  const u = new URL(url);
  return u.pathname + u.search;
}

const num = (v: unknown) => (typeof v === "string" || typeof v === "number" ? Number(v) : NaN);

/** Kampanjpris: butiken visar huvudproduktens pris i rött. */
export function isCampaign(html: string): boolean {
  const i = html.indexOf('data-test-id="pdp-price-area"');
  return i >= 0 && html.slice(i, i + 2000).includes('data-test-id="price-red-color"');
}

/** Läser pris, lagerstatus och (vid kampanj) butikens tidigare pris ur produktsidans JSON-LD. */
export function parseOffer(html: string, variantId: string): ShopOffer | null {
  const campaign = isCampaign(html);
  for (const m of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)) {
    let data: unknown;
    try { data = JSON.parse(m[1]); } catch { continue; }
    for (const p of (Array.isArray(data) ? data : [data]) as Record<string, unknown>[]) {
      if (p?.["@type"] !== "Product" || (variantId && p.sku && String(p.sku) !== variantId)) continue;
      const offers = ([] as Record<string, unknown>[]).concat((p.offers as Record<string, unknown>[]) ?? []);
      const o = offers[0];
      if (!o) continue;
      const specs = ([] as Record<string, unknown>[]).concat((o.priceSpecification as Record<string, unknown>[]) ?? []);
      const current = specs.find((s) => !s.priceType);
      const struck = specs.find((s) => String(s.priceType ?? "").endsWith("StrikethroughPrice"));
      const price = num(current?.price ?? o.price);
      if (!(price > 0)) continue;
      const list = num(struck?.price);
      const availability = String(o.availability ?? "");
      return {
        priceSek: Math.round(price),
        ...(campaign && list > price ? { listPriceSek: Math.round(list) } : {}),
        inStock: !/OutOfStock|Discontinued/.test(availability),
      };
    }
  }
  return null;
}

/** Billigast vinner, vid lika pris KitchenTime. Slutsålt väljs bara om inget annat finns. */
export function pickBest(offers: Partial<Record<GlassShop, ShopOffer | null>>): GlassPrice | null {
  const all = (Object.entries(offers) as [GlassShop, ShopOffer | null][])
    .filter((e): e is [GlassShop, ShopOffer] => !!e[1])
    .map(([shop, o]) => ({ shop, ...o }));
  const pool = all.some((o) => o.inStock) ? all.filter((o) => o.inStock) : all;
  pool.sort((a, b) => a.priceSek - b.priceSek || Number(b.shop === "KitchenTime") - Number(a.shop === "KitchenTime"));
  return pool[0] ?? null;
}

/** Guiden med senaste priskollen inlagd. Produkter som saknas i kollen behåller sina uppgifter. */
export function withPrices(sections: GlassSection[], check: GlassPriceCheck | null): GlassSection[] {
  if (!check) return sections;
  return sections.map((s) => ({
    ...s,
    products: s.products.map((p): GlassProduct => {
      const hit = check.prices[productKey(p.url)];
      if (!hit) return p;
      if (hit.shop === p.shop) return { ...p, priceSek: hit.priceSek, listPriceSek: hit.listPriceSek };
      const origin = SHOP_ORIGIN[hit.shop];
      const swap = (u: string) => origin + u.slice(new URL(u).origin.length);
      return { ...p, shop: hit.shop, priceSek: hit.priceSek, listPriceSek: hit.listPriceSek, url: swap(p.url), image: swap(p.image) };
    }),
  }));
}

/** Rabatt i procent enligt butikens egna priser, avrundad nedåt. */
export const discountPct = (p: GlassProduct) =>
  p.listPriceSek && p.listPriceSek > p.priceSek ? Math.floor((1 - p.priceSek / p.listPriceSek) * 100) : 0;

/** Slår upp alla produkter, fyra åt gången. */
export async function checkGlassPrices(products: GlassProduct[], fetchHtml: (url: string) => Promise<string | null>, now = new Date()): Promise<{ check: GlassPriceCheck; missing: string[] }> {
  const prices: Record<string, GlassPrice> = {};
  const missing: string[] = [];
  const queue = [...new Map(products.map((p) => [productKey(p.url), p.shop] as const))];
  const worker = async () => {
    for (let item = queue.shift(); item; item = queue.shift()) {
      const [key, own] = item;
      const params = new URLSearchParams(key.split("?")[1] ?? "");
      const variant = params.get("variantId") ?? params.get("v") ?? "";
      const offers: Partial<Record<GlassShop, ShopOffer | null>> = {};
      for (const shop of shopsFor(own)) {
        const html = await fetchHtml(SHOP_ORIGIN[shop] + key);
        offers[shop] = html ? parseOffer(html, variant) : null;
      }
      const best = pickBest(offers);
      if (best) prices[key] = best;
      else missing.push(key);
    }
  };
  await Promise.all(Array.from({ length: 4 }, worker));
  return { check: { checkedAt: now.toISOString(), prices }, missing };
}
