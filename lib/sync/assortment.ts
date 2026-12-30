// Genomgång av hela Systembolagets vinsortiment efter naturvin (beslut 2026-12-16).
// Samma källa och arbetsgång som tillfälliga släpp (releases.ts), men med en strängare regel:
// certifierat ekologiskt/biodynamiskt (Systembolagets märkning, inte producentens text) och
// uttryckligen spontanjäst, utan tecken på tillsatt jäst, dosage, tillsatt socker eller
// sterilfiltrering. Delvis spontanjäst räcker inte. Är vinet naturvinsmärkt av Systembolaget behövs
// ingen ekomärkning (admin 2026-12-29: många små gårdar certifierar inte). Naturvinsmärkt utan ord
// om spontanjäsning blir kandidat men flaggas: märkningen släppte igenom bland annat kooperativ och
// champagnehus i första genomgången, och produkttexten nämner ofta inte jäsningen alls. Spontanjäst
// helt utan märkning blir också en flaggad kandidat (men listan når bara dem som läggs till för hand).
//
// Listan hämtas ur sök-API:t (ekomärkta och naturvinsmärkta viner) en gång i veckan. Varje vin
// som inte redan finns på sajten eller i släppen läses sedan en gång från produktsidan, ett i
// sekunden och så många som hinns med per körning. Kandidaterna godkänns i /admin/sortiment;
// godkända skapas av nattens Systembolaget-synk.

import { mapLimit } from "../wineImages";
import { politeFetch } from "./feeds";
import { findSearchKey, productData, searchWines, type ReleaseEntry, type SearchProduct } from "./releases";

const SB = "https://www.systembolaget.se";
const RELIST_DAYS = 7;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Ett vin i kön: det som behövs ur söklistan för att skapa posten när produktsidan har lästs. */
export type QueuedWine = Omit<ReleaseEntry, "status" | "reasons" | "checkedAt" | "decidedAt">;
export type AssortmentState = { listedAt: string; queue: QueuedWine[]; entries: ReleaseEntry[] };
export const emptyAssortment = (): AssortmentState => ({ listedAt: "", queue: [], entries: [] });

const WILD_YEAST = /spontan|naturlig jäst|vildjäst|inhemsk jäst|egen jäst|ingen tillsatt jäst|utan tillsatt jäst/i;
const PARTLY_WILD = /delvis spontan|del av [^.]{0,40}spontan|spontan[^.]{0,40}(?:delvis|en del av)/i;
// Ord som betyder motsatsen ("ingen tillsatt jäst", "utan dosage") tas bort innan varningsorden söks.
const NEGATED = /(?:ingen|utan|inte någon|inte|ej|noll|zero)\s+(?:tillsatt\s+|tillsatta\s+)?(?:jäst|dosage|socker|filtrering|sterilfiltrering)|dosage\s+z[eé]ro|brut nature/gi;
const WARNINGS: [RegExp, string][] = [
  [/tillsatt jäst|tillsätts (?:socker och )?jäst|jäst tillsätts|odlad jäst|selekterad jäst|kultiverad jäst|inokuler|jästkultur/i, "tillsatt jäst"],
  [/dosage|liqueur d[e'’]/i, "dosage"],
  [/tillsatt socker|socker tillsätts|chaptalis/i, "tillsatt socker"],
  [/sterilfiltr/i, "sterilfiltrerat"],
];

/** Den stränga regeln, tillämpad på produktdatan från vinets sida hos Systembolaget. */
export function scoreStrict(p: Record<string, unknown>): { pass: boolean; reasons: string[] } {
  const text = ["production", "producerDescription", "additionalInformation", "rawMaterial"].map((k) => (typeof p[k] === "string" ? p[k] : "")).join(" ");
  const warnings = WARNINGS.filter(([re]) => re.test(text.replace(NEGATED, ""))).map(([, label]) => label);
  const reasons: string[] = p.isNaturalWine ? ["Systembolaget märker vinet som naturvin"] : [];
  if (p.isOrganic) reasons.push("ekologiskt enligt Systembolaget");
  else reasons.push("inte ekologiskt märkt av Systembolaget");
  const wild = text.match(WILD_YEAST);
  const partly = PARTLY_WILD.test(text);
  if (partly) reasons.push("bara delvis spontanjäst");
  else if (wild) reasons.push(`"${wild[0].toLowerCase()}" i tillverkningen`);
  else reasons.push("inget om spontanjäsning");
  reasons.push(...warnings);
  const strict = (!!p.isOrganic || !!p.isNaturalWine) && !!wild && !partly && !warnings.length;
  if (!strict && p.isNaturalWine && !partly && !warnings.length) return { pass: true, reasons: [...reasons, "bara Systembolagets märkning, granska noga"] };
  if (!strict && wild && !partly && !warnings.length) return { pass: true, reasons: [...reasons, "kolla gårdens storlek och svavel"] };
  return { pass: strict, reasons };
}

function toQueued(p: SearchProduct): QueuedWine {
  const image = p.images?.[0]?.imageUrl;
  return {
    nr: p.productNumber, name: [p.productNameBold, p.productNameThin].filter(Boolean).join(", "), producer: p.producerName ?? "",
    wineType: p.categoryLevel2 ?? "", price: Math.round(p.price ?? 0), launchDate: (p.productLaunchDate ?? "").slice(0, 10),
    supplier: p.supplierName, image: image ? `${image}_400.png` : undefined,
  };
}

/**
 * Ett vin som admin lägger till för hand med artikelnummer, när listan har missat det (t.ex. ett tips
 * från en importör). Det hamnar alltid bland kandidaterna så att admin ser det, med regelns skäl.
 */
export function addManualEntry(state: AssortmentState, data: Record<string, unknown>, now: string): { state: AssortmentState; entry: ReleaseEntry } | null {
  const nr = String(data.productNumber ?? "");
  if (!nr || state.entries.some((e) => e.nr === nr)) return null;
  const { pass, reasons } = scoreStrict(data);
  const price = Math.round(Number(data.price ?? data.priceInclVat ?? 0)); // produktsidan har priceInclVat, söklistan price
  const entry: ReleaseEntry = { ...toQueued({ ...(data as unknown as SearchProduct), price }), status: "kandidat", reasons: [...reasons, ...(pass ? [] : ["klarar inte regeln"]), "tillagt för hand"], checkedAt: now };
  return { state: { ...state, queue: state.queue.filter((q) => q.nr !== nr), entries: [...state.entries, entry] }, entry };
}

/**
 * En körning: listar om sortimentet när listan är äldre än en vecka, och läser sedan produktsidor
 * ur kön tills tiden är slut. `skip(nr)` är sant för viner som redan finns på sajten eller i släppen.
 * Befintliga poster behålls som de är (admins beslut skrivs aldrig över); priset följer Systembolaget.
 */
export async function scanAssortment(state: AssortmentState, skip: (nr: string) => boolean, deadline: number, now: string): Promise<{ state: AssortmentState; added: ReleaseEntry[]; listed: number; errors: string[] }> {
  const errors: string[] = [];
  let { listedAt, queue, entries } = state;
  let listed = 0;

  if (!listedAt || Date.parse(now) - Date.parse(listedAt) > RELIST_DAYS * 86_400_000) {
    const key = await findSearchKey(deadline);
    const lists = [];
    for (const filters of [{ otherSelections: "Naturvin" }, { label: "Ekologiskt" }] as Record<string, string>[]) lists.push(...(await searchWines(key, filters, deadline, 200)));
    const found = [...new Map(lists.map((p) => [p.productNumber, p])).values()]
      .filter((p) => (p.volume ?? 750) >= 500 && p.packagingLevel1 !== "Multipack" && !p.isDiscontinued);
    listed = found.length;
    const seen = new Set(entries.map((e) => e.nr));
    entries = entries.map((e) => {
      const p = found.find((x) => x.productNumber === e.nr);
      return p ? { ...e, price: Math.round(p.price ?? e.price) } : e;
    });
    queue = found.filter((p) => !seen.has(p.productNumber) && !skip(p.productNumber)).map(toQueued);
    listedAt = now;
  }

  const todo = queue.filter((q) => !skip(q.nr));
  const done = new Set<string>();
  const added = (await mapLimit(todo, 1, async (q): Promise<ReleaseEntry | null> => {
    if (Date.now() > deadline - 5000) return null; // tas vid nästa körning
    await sleep(1000);
    try {
      const data = productData(await (await politeFetch(`${SB}/produkt/vin/${q.nr}/`, deadline)).text());
      done.add(q.nr);
      if (!data) { errors.push(`${q.nr}: hittade ingen produktdata`); return null; }
      const { pass, reasons } = scoreStrict(data);
      return { ...q, status: pass ? "kandidat" : "ej", reasons, checkedAt: now };
    } catch (e) {
      const msg = (e as Error).message;
      if (/HTTP 404/.test(msg)) done.add(q.nr);
      if (!/tiden tog slut/.test(msg)) errors.push(`${q.nr}: ${msg}`);
      return null;
    }
  })).filter((x): x is ReleaseEntry => !!x);

  return { state: { listedAt, queue: todo.filter((q) => !done.has(q.nr)), entries: [...entries, ...added] }, added, listed, errors };
}
