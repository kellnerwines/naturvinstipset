// Admin lägger till ett vin i genomgången av hela vinsortimentet med artikelnummer, när listan har
// missat det. Produktsidan läses direkt och vinet hamnar bland kandidaterna för importören.

import { NextRequest, NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { getAssortment, getWines, saveAssortment } from "@/lib/blob";
import { addManualEntry, emptyAssortment } from "@/lib/sync/assortment";
import { politeFetch } from "@/lib/sync/feeds";
import { productData } from "@/lib/sync/releases";
import { importerName } from "@/lib/sync/systembolaget";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  if (!(await isAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const nr = String((await req.formData()).get("nr") ?? "").replace(/\D/g, "");
  const back = (q: string, hash = "") => NextResponse.redirect(new URL(`/admin/sortiment?${q}${hash}`, req.url), 303);
  if (!/^\d{3,8}$/.test(nr)) return back("fel=nummer");
  if ((await getWines()).some((w) => w.slug === `sb-${nr}`)) return back(`fel=finns&nr=${nr}`);

  let data: Record<string, unknown> | undefined;
  try {
    data = productData(await (await politeFetch(`https://www.systembolaget.se/produkt/vin/${nr}/`, Date.now() + 20_000)).text());
  } catch {
    data = undefined;
  }
  if (!data || String(data.productNumber) !== nr) return back(`fel=saknas&nr=${nr}`);

  const added = addManualEntry((await getAssortment()) ?? emptyAssortment(), data, new Date().toISOString());
  if (!added) return back(`fel=lista&nr=${nr}`);
  await saveAssortment(added.state);
  const importer = added.entry.supplier ? importerName(added.entry.supplier) : "";
  return back(`tillagd=${nr}`, importer ? `#${encodeURIComponent(importer)}` : "");
}
