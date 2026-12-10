// Veckobrevet i admin (lib/newsletter.ts): förhandsvisning, provutskick, utskick och automatik.

import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAuthenticated } from "@/lib/auth";
import { getPendingSignups, getSettings } from "@/lib/blob";
import { newsletterConfig } from "@/lib/newsletter";
import { weeklyNewsletter } from "@/lib/newsletterSend";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Veckobrevet", robots: { index: false, follow: false } };

const when = (iso: string) => new Date(iso).toLocaleString("sv-SE", { timeZone: "Europe/Stockholm", dateStyle: "short", timeStyle: "short" });

export default async function NyhetsbrevAdminPage({ searchParams }: { searchParams: Promise<{ msg?: string }> }) {
  if (!(await isAuthenticated())) redirect("/admin");
  const { msg } = await searchParams;
  const [{ log, fresh, content }, settings, pending] = await Promise.all([weeklyNewsletter(), getSettings(), getPendingSignups()]);
  const configured = !!newsletterConfig();
  const card = "border border-[var(--rule)] rounded-lg p-5";
  const btn = "text-sm px-3 py-1.5 rounded border border-[var(--rule)]";
  const primary = "text-sm px-3 py-1.5 rounded bg-[var(--green-dark)] text-white disabled:opacity-40";

  return (
    <div className="min-h-screen bg-white">
      <div className="bg-[var(--green-dark)] text-white px-6 py-4 flex items-center justify-between">
        <h1 className="font-bold">Veckobrevet</h1>
        <Link href="/admin" className="text-sm text-white/80 hover:text-white">← Till admin</Link>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8 space-y-8">
        {msg ? <p className="text-sm bg-[var(--amber-light)] rounded p-3">{msg}</p> : null}
        {!configured ? (
          <p className="text-sm bg-[var(--amber-light)] rounded p-3">
            Resend är inte inställt. Lägg in RESEND_API_KEY, RESEND_SEGMENT_ID och NEWSLETTER_FROM i Vercel. Tills dess svarar anmälan att veckobrevet inte är igång.
          </p>
        ) : null}

        <div className={card}>
          <h2 className="font-bold">Utskick</h2>
          <p className="text-sm text-[var(--muted)] mt-1 mb-4">
            Brevet innehåller alla godkända viner med kommande säljstart. {fresh.length} av dem fanns inte med i förra brevet.
            {" "}{pending.length} anmälningar väntar på bekräftelse; bekräftade prenumeranter syns i Resend.
          </p>
          <div className="flex flex-wrap gap-6 items-end">
            <form action="/api/admin/nyhetsbrev" method="post" className="flex gap-2 items-end">
              <input type="hidden" name="action" value="test" />
              <label className="text-sm">Prov till
                <input type="email" name="to" required className="block border border-[var(--rule)] rounded px-2 py-1 mt-1" />
              </label>
              <button className={btn} disabled={!configured || !content}>Skicka prov</button>
            </form>
            <form action="/api/admin/nyhetsbrev" method="post" className="flex gap-3 items-center">
              <input type="hidden" name="action" value="send" />
              <label className="text-sm flex items-center gap-2"><input type="checkbox" name="checked" required /> Jag har läst provet</label>
              <button className={primary} disabled={!configured || !content}>Skicka till alla prenumeranter</button>
            </form>
          </div>
        </div>

        <div className={`${card} flex flex-wrap items-center justify-between gap-4`}>
          <div className="max-w-xl">
            <h2 className="font-bold">Automatiskt utskick: {settings.newsletterAuto ? "på" : "av"}</h2>
            <p className="text-sm text-[var(--muted)] mt-1">När det är på skickas brevet torsdagar kl 8, men bara om det finns nya godkända viner sedan förra brevet.</p>
          </div>
          <form action="/api/admin/nyhetsbrev" method="post">
            <input type="hidden" name="action" value="auto" />
            <input type="hidden" name="on" value={settings.newsletterAuto ? "false" : "true"} />
            <button className={btn}>{settings.newsletterAuto ? "Stäng av" : "Slå på"}</button>
          </form>
        </div>

        {log.length ? (
          <div className={card}>
            <h2 className="font-bold mb-2">Skickade brev</h2>
            <ul className="text-sm space-y-1">{log.map((l) => <li key={l.sentAt}>{when(l.sentAt)} · {l.subject} · {l.wineIds.length} viner · {l.trigger === "cron" ? "automatiskt" : "admin"}</li>)}</ul>
          </div>
        ) : null}

        <div className={card}>
          <h2 className="font-bold mb-1">Förhandsvisning</h2>
          {content ? (
            <>
              <p className="text-sm text-[var(--muted)] mb-3">Ämne: {content.subject}</p>
              <iframe title="Förhandsvisning av veckobrevet" srcDoc={content.html} sandbox="" className="w-full h-[900px] border border-[var(--rule)] rounded" />
            </>
          ) : (
            <p className="text-sm text-[var(--muted)]">Inga godkända viner med kommande säljstart. Godkänn kandidater under <Link href="/admin/slapp" className="underline">Tillfälliga släpp</Link>.</p>
          )}
        </div>
      </div>
    </div>
  );
}
