// Anmälan till veckobrevet (lib/newsletter.ts): adressen sparas som väntande och får ett
// bekräftelsemejl. Svaret är detsamma oavsett om adressen redan väntar, så listan går inte att fiska i.

import { randomBytes } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getPendingSignups, savePendingSignups } from "@/lib/blob";
import { isEmail, newsletterConfig, sendConfirmation } from "@/lib/newsletter";

export const dynamic = "force-dynamic";

const PENDING_DAYS = 7;
const RESEND_AFTER_MS = 10 * 60_000;

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  // Fält som människor inte ser; fylls det i är det en robot.
  if (typeof body?.website === "string" && body.website) return NextResponse.json({ ok: true });
  if (!isEmail(email)) return NextResponse.json({ error: "Kontrollera mejladressen" }, { status: 400 });
  if (!newsletterConfig()) return NextResponse.json({ error: "Veckobrevet är inte igång än. Försök igen snart." }, { status: 503 });

  const now = Date.now();
  const pending = (await getPendingSignups()).filter((p) => now - Date.parse(p.createdAt) < PENDING_DAYS * 86_400_000);
  const earlier = pending.find((p) => p.email === email);
  // Samma adress får högst ett bekräftelsemejl per tio minuter.
  if (earlier && now - Date.parse(earlier.createdAt) < RESEND_AFTER_MS) return NextResponse.json({ ok: true });

  const token = randomBytes(24).toString("base64url");
  await savePendingSignups([...pending.filter((p) => p.email !== email), { token, email, createdAt: new Date(now).toISOString() }]);
  try {
    await sendConfirmation(email, token);
  } catch {
    return NextResponse.json({ error: "Mejlet kunde inte skickas just nu. Försök igen om en stund." }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
