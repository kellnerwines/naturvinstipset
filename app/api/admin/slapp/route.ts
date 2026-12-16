// Admin godkänner eller avvisar ett vin ur genomgången av tillfälligt sortiment, eller (lista=sortiment)
// ur genomgången av hela vinsortimentet. Godkända skapas som viner av nattens Systembolaget-synk
// (lib/sync/systembolaget.ts).

import { NextRequest, NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { getAssortment, getReleases, saveAssortment, saveReleases } from "@/lib/blob";
import type { ReleaseEntry, ReleaseStatus } from "@/lib/sync/releases";

export const dynamic = "force-dynamic";

const ALLOWED: ReleaseStatus[] = ["godkand", "avvisad", "kandidat"];

const decide = (entries: ReleaseEntry[], nr: string, status: ReleaseStatus) => {
  const i = entries.findIndex((e) => e.nr === nr);
  if (i >= 0) entries[i] = { ...entries[i], status, decidedAt: new Date().toISOString() };
  return i >= 0;
};

export async function POST(req: NextRequest) {
  if (!(await isAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const form = await req.formData();
  const nr = String(form.get("nr") ?? "");
  const status = String(form.get("status") ?? "") as ReleaseStatus;
  const assortment = form.get("lista") === "sortiment";
  if (!ALLOWED.includes(status)) return NextResponse.json({ error: "Okänd status" }, { status: 400 });
  if (assortment) {
    const state = await getAssortment();
    if (!state || !decide(state.entries, nr, status)) return NextResponse.json({ error: "Okänt artikelnummer" }, { status: 404 });
    await saveAssortment(state);
  } else {
    const entries = await getReleases();
    if (!decide(entries, nr, status)) return NextResponse.json({ error: "Okänt artikelnummer" }, { status: 404 });
    await saveReleases(entries);
  }
  const back = assortment ? `/admin/sortiment${form.get("importor") ? `#${encodeURIComponent(String(form.get("importor")))}` : ""}` : "/admin/slapp";
  return NextResponse.redirect(new URL(back, req.url), 303);
}
