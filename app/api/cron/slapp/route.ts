// Veckans genomgång av Systembolagets tillfälliga sortiment (lib/sync/releases.ts).
// Vercel Cron anropar GET varje måndag med "Authorization: Bearer $CRON_SECRET";
// "Hämta släpp nu" i admin skickar POST. Nya kandidater väntar på godkännande i /admin/slapp.

import { NextRequest, NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { getReleases, saveReleases } from "@/lib/blob";
import { scanReleases } from "@/lib/sync/releases";
import { swedishToday } from "@/lib/temporaryReleases";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

async function run() {
  const started = Date.now();
  const now = new Date(started).toISOString();
  const { entries, added, errors } = await scanReleases(await getReleases(), swedishToday(), started + 250_000, now);
  await saveReleases(entries);
  const candidates = added.filter((e) => e.status === "kandidat").length;
  return {
    summary: `${added.length} nya viner lästa, ${candidates} kandidater att granska${errors.length ? `, ${errors.length} fel` : ""}.`,
    added: added.map((e) => `${e.nr} ${e.name} (${e.status})`),
    errors,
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
