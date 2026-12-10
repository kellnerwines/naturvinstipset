// Bekräftelse av anmälan till veckobrevet: knappen på /nyhetsbrev/bekrafta skickar hit.

import { NextRequest, NextResponse } from "next/server";
import { getPendingSignups, savePendingSignups } from "@/lib/blob";
import { addSubscriber } from "@/lib/newsletter";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const form = await req.formData().catch(() => null);
  const token = String(form?.get("t") ?? "");
  const pending = await getPendingSignups();
  const entry = token ? pending.find((p) => p.token === token) : undefined;
  if (!entry) return NextResponse.redirect(new URL("/nyhetsbrev/bekrafta?fel=1", req.url), 303);
  try {
    await addSubscriber(entry.email);
  } catch {
    return NextResponse.redirect(new URL(`/nyhetsbrev/bekrafta?t=${token}&fel=2`, req.url), 303);
  }
  await savePendingSignups(pending.filter((p) => p.token !== token));
  return NextResponse.redirect(new URL("/nyhetsbrev/bekrafta?klar=1", req.url), 303);
}
