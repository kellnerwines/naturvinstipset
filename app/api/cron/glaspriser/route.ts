// Daglig priskoll för Glas och vinsaker (lib/glasPrices.ts). Vercel Cron anropar GET med
// "Authorization: Bearer $CRON_SECRET"; inloggad admin kan också öppna adressen.

import { NextRequest, NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { saveGlassPrices } from "@/lib/blob";
import { glassProducts } from "@/lib/glasGuide";
import { checkGlassPrices } from "@/lib/glasPrices";
import { USER_AGENT } from "@/lib/wineImages";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

async function fetchHtml(url: string): Promise<string | null> {
  try {
    const res = await fetch(url, { headers: { "User-Agent": USER_AGENT }, cache: "no-store", signal: AbortSignal.timeout(20000) });
    return res.ok ? await res.text() : null;
  } catch {
    return null;
  }
}

export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const cron = !!secret && req.headers.get("authorization") === `Bearer ${secret}`;
  if (!cron && !(await isAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { check, missing } = await checkGlassPrices(glassProducts(), fetchHtml);
  // Gick inget att läsa (butikerna nere eller sidorna ändrade) behålls förra kollen.
  if (Object.keys(check.prices).length) await saveGlassPrices(check);
  const onSale = Object.values(check.prices).filter((p) => p.listPriceSek).length;
  return NextResponse.json({ summary: `${Object.keys(check.prices).length} priser lästa, ${onSale} på rea, ${missing.length} saknas.`, missing });
}
