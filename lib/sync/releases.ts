// Veckans genomgång av Systembolagets tillfälliga sortiment (beslut 2026-12-10).
// Listan över kommande släpp finns bara i Systembolagets interna sök-API, med nyckeln som
// ligger i deras webbkod. Admin har godkänt det tills Systembolaget svarat på en förfrågan.
// Varje nytt vin läses en gång från produktsidan och poängsätts med sajtens regel:
// ekologiskt eller biodynamiskt och spontanjäst räcker, om inget tyder på dosage eller tillsatt jäst.
// Spontanjäst utan ekomärkning blir också kandidat men flaggas (admin 2026-12-29: små gårdar
// certifierar sällan), så att gårdens storlek och svavel kan kollas.
// Kandidaterna godkänns i admin; godkända skapas som viner av nattens Systembolaget-synk.

import { mapLimit, USER_AGENT } from "../wineImages";
import { politeFetch } from "./feeds";
import { importerName } from "./systembolaget";

export type ReleaseStatus = "kandidat" | "godkand" | "avvisad" | "ej";

export type ReleaseEntry = {
  nr: string;
  name: string;
  producer: string;
  wineType: string;      // Systembolagets kategori, t.ex. "Rött vin"
  price: number;
  launchDate: string;    // YYYY-MM-DD
  supplier?: string;
  image?: string;
  status: ReleaseStatus;
  reasons: string[];     // vad som talar för, eller varför vinet inte klarar regeln
  checkedAt: string;     // ISO
  decidedAt?: string;    // när admin godkände eller avvisade
};

const SB = "https://www.systembolaget.se";
const SEARCH = "https://api-extern.systembolaget.se/sb-api-ecommerce/v2/productsearch/search";
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Söknyckeln ur Systembolagets webbkod: sidans skriptfiler läses tills nyckeln hittas. */
export async function findSearchKey(deadline: number): Promise<string> {
  const html = await (await politeFetch(`${SB}/sortiment/tillfalligt-sortiment/`, deadline)).text();
  const scripts = [...new Set(html.match(/\/_next\/static\/[^"']+\.js/g) ?? [])];
  for (const s of scripts) {
    const js = await (await politeFetch(SB + s, deadline, "application/javascript")).text();
    const m = js.match(/NEXT_PUBLIC_API_KEY_APIM:"([0-9a-f]{16,})"/);
    if (m) return m[1];
  }
  throw new Error("hittade ingen söknyckel i Systembolagets webbkod");
}

export type SearchProduct = {
  productNumber: string; isOrganic?: boolean; isNaturalWine?: boolean; isDiscontinued?: boolean; assortmentText?: string; productNameBold: string; productNameThin?: string | null; producerName?: string | null;
  categoryLevel1?: string; categoryLevel2?: string; productLaunchDate?: string; price?: number; volume?: number;
  packagingLevel1?: string; supplierName?: string; images?: { imageUrl?: string }[];
};

/** Alla viner i tillfälligt sortiment med säljstart från och med `from` (YYYY-MM-DD). */
export const searchTemporaryWines = (key: string, from: string, deadline: number) =>
  searchWines(key, { "productLaunch.min": from, assortmentText: "Tillfälligt sortiment" }, deadline, 20);

/** Vinerna som matchar filtren, 30 per sida och en sida i sekunden. */
export async function searchWines(key: string, filters: Record<string, string>, deadline: number, maxPages: number): Promise<SearchProduct[]> {
  const out: SearchProduct[] = [];
  for (let page = 1; page <= maxPages; page++) {
    const q = new URLSearchParams({ page: String(page), size: "30", categoryLevel1: "Vin", ...filters });
    const res = await fetch(`${SEARCH}?${q}`, {
      headers: { "Ocp-Apim-Subscription-Key": key, "User-Agent": USER_AGENT, Origin: SB, Accept: "application/json" },
      signal: AbortSignal.timeout(Math.max(1000, Math.min(20000, deadline - Date.now()))),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`sök-API:t svarade ${res.status}`);
    const body = (await res.json()) as { products: SearchProduct[]; metadata: { nextPage: number } };
    out.push(...body.products);
    if (body.metadata.nextPage < 1) break;
    await sleep(1000);
  }
  return out;
}

const ORGANIC = /ekologisk|biodynam|demeter/i;
const WILD_YEAST = /spontan|naturlig jäst|vildjäst|inhemsk jäst|egen jäst|ingen tillsatt jäst|utan tillsatt jäst/i;
const ADDED_YEAST = /tillsätts socker och jäst|liqueur de tirage|odlad jäst|tillsatt jäst/i;

/** Sajtens regel tillämpad på produktdatan från vinets sida hos Systembolaget. */
export function scoreProduct(p: Record<string, unknown>): { pass: boolean; reasons: string[] } {
  const text = ["production", "producerDescription", "additionalInformation", "rawMaterial"].map((k) => (typeof p[k] === "string" ? p[k] : "")).join(" ");
  if (p.isNaturalWine) return { pass: true, reasons: ["Systembolaget märker vinet som naturvin"] };
  const reasons: string[] = [];
  const organic = !!p.isOrganic || ORGANIC.test(text);
  if (p.isOrganic) reasons.push("ekologiskt enligt Systembolaget");
  else if (organic) reasons.push(`${text.match(ORGANIC)![0].toLowerCase()} enligt producentbeskrivningen`);
  const wild = text.match(WILD_YEAST);
  if (wild) reasons.push(`"${wild[0].toLowerCase()}" i tillverkningen`);
  const added = /ingen tillsatt jäst|utan tillsatt jäst/i.test(text) ? null : text.match(ADDED_YEAST);
  if (added) return { pass: false, reasons: [...reasons, `"${added[0].toLowerCase()}" (dosage eller tillsatt jäst)`] };
  if (!wild) return { pass: false, reasons: [...reasons, ...(organic ? [] : ["inget om ekologisk eller biodynamisk odling"]), "inget om spontanjäsning"] };
  if (!organic) reasons.push("inte ekologiskt märkt, kolla gårdens storlek och svavel");
  return { pass: true, reasons };
}

/** Godkända viner som synken ska skapa, med importören som sajten visar den. */
export function approvedReleases(entries: ReleaseEntry[]): { nr: string; importer: string }[] {
  return entries.filter((e) => e.status === "godkand")
    .map((e) => ({ nr: e.nr, importer: e.supplier ? importerName(e.supplier) : "Systembolaget" }));
}

/** Produktdatan ur vinsidans __NEXT_DATA__ (samma källa som parseSystembolagetPage). */
export function productData(html: string): Record<string, unknown> | undefined {
  const m = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  if (!m) return undefined;
  try {
    const fallback = JSON.parse(m[1]).props?.pageProps?.fallback ?? {};
    const key = Object.keys(fallback).find((k) => /"ecommerce","product","\d+"/.test(k));
    return key ? fallback[key] : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Hämtar kommande släpp och poängsätter viner som inte setts förut. Befintliga poster
 * behålls som de är (admins beslut skrivs aldrig över); säljstart och pris följer Systembolaget.
 */
export async function scanReleases(existing: ReleaseEntry[], today: string, deadline: number, now: string): Promise<{ entries: ReleaseEntry[]; added: ReleaseEntry[]; errors: string[] }> {
  const errors: string[] = [];
  const key = await findSearchKey(deadline);
  const found = (await searchTemporaryWines(key, today, deadline))
    .filter((p) => (p.volume ?? 750) >= 500 && p.packagingLevel1 !== "Multipack");
  const byNr = new Map(existing.map((e) => [e.nr, e]));
  const fresh = found.filter((p) => !byNr.has(p.productNumber));

  const added = (await mapLimit(fresh, 1, async (p): Promise<ReleaseEntry | null> => {
    if (Date.now() > deadline - 5000) return null; // tas vid nästa körning
    await sleep(1000);
    try {
      const data = productData(await (await politeFetch(`${SB}/produkt/vin/${p.productNumber}/`, deadline)).text());
      if (!data) { errors.push(`${p.productNumber}: hittade ingen produktdata`); return null; }
      const { pass, reasons } = scoreProduct(data);
      const image = p.images?.[0]?.imageUrl;
      return {
        nr: p.productNumber, name: [p.productNameBold, p.productNameThin].filter(Boolean).join(", "), producer: p.producerName ?? "",
        wineType: p.categoryLevel2 ?? "", price: Math.round(p.price ?? 0), launchDate: (p.productLaunchDate ?? "").slice(0, 10),
        supplier: p.supplierName, image: image ? `${image}_400.png` : undefined,
        status: pass ? "kandidat" : "ej", reasons, checkedAt: now,
      };
    } catch (e) {
      if (!/tiden tog slut/.test((e as Error).message)) errors.push(`${p.productNumber}: ${(e as Error).message}`);
      return null;
    }
  })).filter((x): x is ReleaseEntry => !!x);

  const updated = existing.map((e) => {
    const p = found.find((x) => x.productNumber === e.nr);
    return p ? { ...e, launchDate: (p.productLaunchDate ?? e.launchDate).slice(0, 10), price: Math.round(p.price ?? e.price) } : e;
  });
  if (fresh.length > added.length + errors.length) errors.push(`${fresh.length - added.length - errors.length} viner läses vid nästa körning`);
  return { entries: [...updated, ...added], added, errors };
}
