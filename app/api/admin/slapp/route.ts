// Admin godkänner eller avvisar ett vin ur genomgången av tillfälligt sortiment.
// Godkända skapas som viner av nattens Systembolaget-synk (lib/sync/systembolaget.ts).

import { NextRequest, NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { getReleases, saveReleases } from "@/lib/blob";
import type { ReleaseStatus } from "@/lib/sync/releases";

export const dynamic = "force-dynamic";

const ALLOWED: ReleaseStatus[] = ["godkand", "avvisad", "kandidat"];

export async function POST(req: NextRequest) {
  if (!(await isAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const form = await req.formData();
  const nr = String(form.get("nr") ?? "");
  const status = String(form.get("status") ?? "") as ReleaseStatus;
  if (!ALLOWED.includes(status)) return NextResponse.json({ error: "Okänd status" }, { status: 400 });
  const entries = await getReleases();
  const i = entries.findIndex((e) => e.nr === nr);
  if (i < 0) return NextResponse.json({ error: "Okänt artikelnummer" }, { status: 404 });
  entries[i] = { ...entries[i], status, decidedAt: new Date().toISOString() };
  await saveReleases(entries);
  return NextResponse.redirect(new URL("/admin/slapp", req.url), 303);
}
