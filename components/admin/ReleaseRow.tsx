// En rad i genomgången av Systembolagets viner i admin (/admin/slapp och /admin/sortiment),
// med knappar för att godkänna eller avvisa.

import type { ReleaseEntry, ReleaseStatus } from "@/lib/sync/releases";

type Target = { lista?: "sortiment"; importor?: string };

function Decide({ nr, status, label, primary, target }: { nr: string; status: ReleaseStatus; label: string; primary?: boolean; target: Target }) {
  return (
    <form action="/api/admin/slapp" method="post">
      <input type="hidden" name="nr" value={nr} />
      <input type="hidden" name="status" value={status} />
      {target.lista ? <input type="hidden" name="lista" value={target.lista} /> : null}
      {target.importor ? <input type="hidden" name="importor" value={target.importor} /> : null}
      <button className={`text-sm px-3 py-1 rounded border ${primary ? "bg-[var(--green-dark)] text-white border-[var(--green-dark)]" : "border-[var(--rule)]"}`}>{label}</button>
    </form>
  );
}

export default function ReleaseRow({ e, target = {} }: { e: ReleaseEntry; target?: Target }) {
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
        {e.status !== "godkand" ? <Decide nr={e.nr} status="godkand" label="Godkänn" primary={e.status === "kandidat"} target={target} /> : null}
        {e.status === "kandidat" || e.status === "godkand" ? <Decide nr={e.nr} status="avvisad" label="Avvisa" target={target} /> : null}
      </div>
    </li>
  );
}
