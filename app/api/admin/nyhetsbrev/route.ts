// Veckobrevet i admin: provutskick, utskick till alla och automatiskt utskick av/på.

import { NextRequest, NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { getSettings, saveSettings } from "@/lib/blob";
import { isEmail, sendTest } from "@/lib/newsletter";
import { sendWeekly, weeklyNewsletter } from "@/lib/newsletterSend";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  if (!(await isAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const form = await req.formData().catch(() => null);
  const action = String(form?.get("action") ?? "");
  let msg: string;
  try {
    if (action === "test") {
      const to = String(form?.get("to") ?? "").trim();
      const { content } = await weeklyNewsletter();
      if (!isEmail(to)) msg = "Ange en giltig mejladress för provet.";
      else if (!content) msg = "Inga kommande släpp att skicka.";
      else { await sendTest(to, content); msg = `Provet skickat till ${to}.`; }
    } else if (action === "send") {
      msg = form?.get("checked") === "on" ? await sendWeekly("admin", false) : "Kryssa i att du har läst provet först.";
    } else if (action === "auto") {
      await saveSettings({ ...(await getSettings()), newsletterAuto: form?.get("on") === "true" });
      msg = form?.get("on") === "true" ? "Automatiskt utskick på." : "Automatiskt utskick av.";
    } else msg = "Okänd åtgärd.";
  } catch (e) {
    msg = `Fel: ${(e as Error).message}`;
  }
  return NextResponse.redirect(new URL(`/admin/nyhetsbrev?msg=${encodeURIComponent(msg)}`, req.url), 303);
}
