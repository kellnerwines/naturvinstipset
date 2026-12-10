// Genomgången av Systembolagets tillfälliga sortiment i admin (lib/sync/releases.ts):
// kandidater enligt regeln godkänns eller avvisas, och övriga viner kan godkännas för hand.

import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAuthenticated } from "@/lib/auth";
import { getReleases } from "@/lib/blob";
import type { ReleaseEntry, ReleaseStatus } from "@/lib/sync/releases";
import { RECENT_DAYS, releaseDay, swedishToday } from "@/lib/temporaryReleases";
import SyncNowButton from "@/components/admin/SyncNowButton";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Tillfälliga släpp", robots: { index: false, follow: false } };

function Decide({ nr, status, label, primary }: { nr: string; status: ReleaseStatus; label: string; primary?: boolean }) {
  return (
    <form action="/api/admin/slapp" method="post">
      <input type="hidden" name="nr" value={nr} />
      <input type="hidden" name="status" value={status} />
      <button className={`text-sm px-3 py-1 rounded border ${primary ? "bg-[var(--green-dark)] text-white border-[var(--green-dark)]" : "border-[var(--rule)]"}`}>{label}</button>
    </form>
  );
}

function Row({ e }: { e: ReleaseEntry }) {
  return (
    <li className="flex items-start gap-4 py-3 border-t border-[var(--rule)]">
      {/* eslint-disable-next-line @next/next/no-img-element -- liten miniatyr direkt från Systembolaget, bara i admin */}
      {e.image ? <img src={e.image} alt="" className="w-10 h-14 object-contain shrink-0" /> : <div className="w-10 shrink-0" />}
      <div className="flex-1 min-w-0">
        <p className="font-semibold">
          <a href={`https://www.systembolaget.se/${e.nr}`} target="_blank" rel="noreferrer" className="hover:underline">{e.name}</a>
        </p>
        <p className="text-sm text-[var(--muted)]">{e.producer} · {e.wineType} · {e.price} kr · {e.supplier ?? "okänd leverantör"}</p>
        <p className="text-xs text-[var(--muted)] mt-1">{e.reasons.join(" · ")}</p>
      </div>
      <div className="flex gap-2 shrink-0">
        {e.status !== "godkand" ? <Decide nr={e.nr} status="godkand" label="Godkänn" primary={e.status === "kandidat"} /> : null}
        {e.status === "kandidat" || e.status === "godkand" ? <Decide nr={e.nr} status="avvisad" label="Avvisa" /> : null}
      </div>
    </li>
  );
}

export default async function SlappAdminPage() {
  if (!(await isAuthenticated())) redirect("/admin");
  const today = swedishToday();
  const from = new Date(Date.parse(today) - RECENT_DAYS * 86_400_000).toISOString().slice(0, 10);
  const entries = (await getReleases()).filter((e) => e.launchDate >= from).sort((a, b) => a.launchDate.localeCompare(b.launchDate) || a.name.localeCompare(b.name));
  const dates = [...new Set(entries.map((e) => e.launchDate))];
  const card = "border border-[var(--rule)] rounded-lg p-5";

  return (
    <div className="min-h-screen bg-white">
      <div className="bg-[var(--green-dark)] text-white px-6 py-4 flex items-center justify-between">
        <h1 className="font-bold">Tillfälliga släpp</h1>
        <Link href="/admin" className="text-sm text-white/80 hover:text-white">← Till admin</Link>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8 space-y-8">
        <div className={`${card} flex flex-wrap items-start justify-between gap-4`}>
          <div className="max-w-xl">
            <h2 className="font-bold">Naturvin i tillfälligt sortiment</h2>
            <p className="text-sm text-[var(--muted)] mt-1">
              Varje måndag läses Systembolagets kommande släpp in. Viner som är ekologiska eller biodynamiska och spontanjästa,
              utan dosage eller tillsatt jäst, blir kandidater. Godkända viner skapas på sajten vid nattens Systembolaget-synk och
              visas på <Link href="/tillfalliga-slapp" className="underline">/tillfalliga-slapp</Link>.
            </p>
          </div>
          <SyncNowButton estimateSeconds={120} endpoint="/api/cron/slapp" label="Hämta släpp nu" />
        </div>

        {dates.length === 0 ? <p className="text-sm text-[var(--muted)]">Inga släpp inlästa än.</p> : null}

        {dates.map((d) => {
          const day = entries.filter((e) => e.launchDate === d);
          const group = (s: ReleaseStatus[]) => day.filter((e) => s.includes(e.status));
          return (
            <div key={d} className={card}>
              <h2 className="font-bold mb-1 first-letter:uppercase">{releaseDay(d)}{d < today ? " (släppt)" : ""}</h2>
              <p className="text-xs text-[var(--muted)] mb-3">{day.length} viner · {group(["kandidat"]).length} att granska · {group(["godkand"]).length} godkända</p>
              {group(["kandidat"]).length ? <ul>{group(["kandidat"]).map((e) => <Row key={e.nr} e={e} />)}</ul> : null}
              {group(["godkand"]).length ? (
                <>
                  <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[var(--muted)] mt-4">Godkända</p>
                  <ul>{group(["godkand"]).map((e) => <Row key={e.nr} e={e} />)}</ul>
                </>
              ) : null}
              <details className="mt-3">
                <summary className="cursor-pointer text-sm text-[var(--muted)]">Övriga viner ({group(["ej", "avvisad"]).length})</summary>
                <ul>{group(["ej", "avvisad"]).map((e) => <Row key={e.nr} e={e} />)}</ul>
              </details>
            </div>
          );
        })}
      </div>
    </div>
  );
}
