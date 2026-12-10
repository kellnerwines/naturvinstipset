// Automatiskt veckobrev: Vercel Cron anropar GET varje torsdag med "Authorization: Bearer $CRON_SECRET".
// Skickar bara när admin har slagit på automatiskt utskick och det finns nya godkända viner sedan förra brevet.

import { NextRequest, NextResponse } from "next/server";
import { getSettings } from "@/lib/blob";
import { newsletterConfig } from "@/lib/newsletter";
import { sendWeekly } from "@/lib/newsletterSend";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!(await getSettings()).newsletterAuto) return NextResponse.json({ summary: "Automatiskt utskick är av." });
  if (!newsletterConfig()) return NextResponse.json({ summary: "Resend är inte inställt." });
  return NextResponse.json({ summary: await sendWeekly("cron", true) });
}
