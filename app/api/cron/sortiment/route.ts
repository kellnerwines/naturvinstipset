// Genomgången av hela Systembolagets vinsortiment (lib/sync/assortment.ts).
// Vercel Cron anropar GET varje timme på natten med "Authorization: Bearer $CRON_SECRET";
// "Läs vidare nu" i admin skickar POST. Listan hämtas om en gång i veckan, och däremellan läses
// bara kön. När kön är tom gör körningen ingenting. Kandidaterna granskas i /admin/sortiment.

import { readFile } from "fs/promises";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { getAssortment, getReleases, getWines, saveAssortment } from "@/lib/blob";
import { emptyAssortment, scanAssortment, type AssortmentState } from "@/lib/sync/assortment";
import { sameNumber, sbNumber } from "@/lib/sync/systembolaget";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

/** Första genomgången gjordes lokalt 2026-12-16 och ligger i data/sb-sortiment.json; den används tills Blob har en egen. */
async function seed(): Promise<AssortmentState> {
  try {
    return JSON.parse(await readFile(path.join(process.cwd(), "data", "sb-sortiment.json"), "utf-8"));
  } catch {
    return emptyAssortment();
  }
}

async function run() {
  const started = Date.now();
  const now = new Date(started).toISOString();
  const [state, wines, releases] = await Promise.all([getAssortment(), getWines(), getReleases()]);
  const known = [
    ...wines.flatMap((w) => [sbNumber(w.systembolagetUrl), ...(w.offers ?? []).map((o) => sbNumber(o.url))]),
    ...releases.map((e) => e.nr),
  ].filter((n): n is string => !!n);
  const skip = (nr: string) => known.some((n) => sameNumber(n, nr));
  // Viner som har kommit upp på sajten eller i släppen sedan de lästes behöver inte granskas här.
  const start = state ?? (await seed());
  const before = start.entries.length;
  start.entries = start.entries.filter((e) => e.status === "godkand" || !skip(e.nr));
  const r = await scanAssortment(start, skip, started + 250_000, now);
  // Tom kö och färsk lista: inget att spara.
  if (!state || r.listed || r.added.length || r.state.entries.length !== before || r.state.queue.length !== state.queue.length) await saveAssortment(r.state);
  const candidates = r.added.filter((e) => e.status === "kandidat").length;
  return {
    summary: `${r.listed ? `${r.listed} ekologiska och naturvinsmärkta viner listade. ` : ""}${r.added.length} viner lästa, ${candidates} kandidater, ${r.state.queue.length} kvar i kön${r.errors.length ? `, ${r.errors.length} fel` : ""}.`,
    added: r.added.map((e) => `${e.nr} ${e.name} (${e.status})`),
    errors: r.errors,
  };
}

export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const cron = !!secret && req.headers.get("authorization") === `Bearer ${secret}`;
  if (!cron && !(await isAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json(await run());
}

export async function POST() {
  if (!(await isAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json(await run());
}
