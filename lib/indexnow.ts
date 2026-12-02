// IndexNow: när synken ändrat viner får Bing och de andra IndexNow-sökmotorerna veta vilka
// vinsidor som är nya eller ändrade, i stället för att vänta på nästa genomsökning.
// Nyckeln är offentlig per definition; den ligger som textfil i public/.

import type { ShopReport } from "./sync/apply";
import { USER_AGENT } from "./wineImages";

export const INDEXNOW_KEY = "0d8d6e5284c64f53969403145826093a";
const HOST = "www.naturvinstipset.se";
const ENDPOINT = "https://api.indexnow.org/indexnow";
const MAX_URLS = 10_000;

/** Vinsidorna som synken lade till eller ändrade, inklusive lager och publicering. */
export function changedWineUrls(reports: ShopReport[]): string[] {
  const slugs = new Set(reports.flatMap((r) => [...r.added, ...r.changed, ...r.outOfStock, ...r.backInStock, ...r.unpublished, ...r.republished]));
  return [...slugs].slice(0, MAX_URLS).map((s) => `https://${HOST}/viner/${s}`);
}

/** Skickar adresserna. Bara i produktion; fel loggas men stoppar aldrig synken. */
export async function submitToIndexNow(urls: string[]): Promise<string | null> {
  if (!urls.length || process.env.VERCEL_ENV !== "production") return null;
  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8", "User-Agent": USER_AGENT },
      body: JSON.stringify({ host: HOST, key: INDEXNOW_KEY, keyLocation: `https://${HOST}/${INDEXNOW_KEY}.txt`, urlList: urls }),
      signal: AbortSignal.timeout(10_000),
    });
    return res.ok ? `IndexNow: ${urls.length} vinsidor skickade` : `IndexNow svarade ${res.status}`;
  } catch (e) {
    return `IndexNow gick inte att nå (${(e as Error).message})`;
  }
}
