// Genomgången av hela Systembolagets vinsortiment i admin (lib/sync/assortment.ts), per importör:
// kandidater enligt den stränga regeln godkänns eller avvisas. Godkända skapas av nattens
// Systembolaget-synk. Listan per importör är också underlaget när vi hör av oss till importörerna.

import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAuthenticated } from "@/lib/auth";
import { getAssortment } from "@/lib/blob";
import type { ReleaseEntry, ReleaseStatus } from "@/lib/sync/releases";
import { importerName } from "@/lib/sync/systembolaget";
import SyncNowButton from "@/components/admin/SyncNowButton";
import Row from "@/components/admin/ReleaseRow";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Hela sortimentet", robots: { index: false, follow: false } };

const importer = (e: ReleaseEntry) => (e.supplier ? importerName(e.supplier) : "Okänd importör");

const ERRORS: Record<string, string> = {
  nummer: "Skriv ett artikelnummer med bara siffror.",
  finns: "Vinet finns redan på sajten.",
  lista: "Vinet finns redan i genomgången.",
  saknas: "Hittade inget vin med det numret hos Systembolaget.",
};

export default async function SortimentAdminPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  if (!(await isAuthenticated())) redirect("/admin");
  const { fel, nr, tillagd } = await searchParams;
  const state = await getAssortment();
  const entries = state?.entries ?? [];
  const count = (s: ReleaseStatus) => entries.filter((e) => e.status === s).length;
  const byImporter = new Map<string, ReleaseEntry[]>();
  for (const e of [...entries].sort((a, b) => a.name.localeCompare(b.name, "sv"))) byImporter.set(importer(e), [...(byImporter.get(importer(e)) ?? []), e]);
  const active = (list: ReleaseEntry[]) => list.filter((e) => e.status === "kandidat" || e.status === "godkand");
  const importers = [...byImporter.entries()].filter(([, l]) => active(l).length).sort((a, b) => active(b[1]).length - active(a[1]).length || a[0].localeCompare(b[0], "sv"));
  const quiet = [...byImporter.entries()].filter(([, l]) => !active(l).length).sort((a, b) => a[0].localeCompare(b[0], "sv"));
  const card = "border border-[var(--rule)] rounded-lg p-5";

  return (
    <div className="min-h-screen bg-white">
      <div className="bg-[var(--green-dark)] text-white px-6 py-4 flex items-center justify-between">
        <h1 className="font-bold">Hela sortimentet</h1>
        <Link href="/admin" className="text-sm text-white/80 hover:text-white">← Till admin</Link>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8 space-y-8">
        <div className={`${card} flex flex-wrap items-start justify-between gap-4`}>
          <div className="max-w-xl">
            <h2 className="font-bold">Naturvin i Systembolagets ordinarie sortiment</h2>
            <p className="text-sm text-[var(--muted)] mt-1">
              En gång i veckan listas alla viner som Systembolaget märker som ekologiska eller naturvin. Varje vin som inte redan
              finns på sajten läses en gång, ett i sekunden, några hundra per natt. Regeln är strängare än för tillfälliga släpp:
              ekologiskt märkt av Systembolaget och uttryckligen spontanjäst, utan tillsatt jäst, dosage,
              tillsatt socker eller sterilfiltrering. Godkända viner skapas vid nattens Systembolaget-synk.
            </p>
            <p className="text-sm mt-3">
              {state?.listedAt ? `Listat ${new Date(state.listedAt).toLocaleDateString("sv-SE")}. ` : "Inte listat än. "}
              {entries.length} lästa, {state?.queue.length ?? 0} kvar i kön · {count("kandidat")} att granska · {count("godkand")} godkända · {count("avvisad")} avvisade
            </p>
          </div>
          <SyncNowButton estimateSeconds={250} endpoint="/api/cron/sortiment" label="Läs vidare nu" />
        </div>

        <form action="/api/admin/sortiment" method="post" className={`${card} flex flex-wrap items-end gap-3`}>
          <div className="grow max-w-xl">
            <h2 className="font-bold">Lägg till med artikelnummer</h2>
            <p className="text-sm text-[var(--muted)] mt-1">
              För viner som listan har missat, t.ex. efter tips från en importör. Produktsidan läses direkt och vinet hamnar
              bland importörens kandidater, där du godkänner det som vanligt.
            </p>
            {fel ? <p className="text-sm text-red-700 mt-2">{ERRORS[fel] ?? "Något gick fel."}{nr ? ` (${nr})` : ""}</p> : null}
            {tillagd ? <p className="text-sm text-[var(--green-dark)] mt-2">{tillagd} är tillagt bland kandidaterna.</p> : null}
          </div>
          <input name="nr" inputMode="numeric" required placeholder="t.ex. 7266001" aria-label="Artikelnummer" className="border border-[var(--rule)] rounded px-3 py-2 text-sm w-40" />
          <button type="submit" className="text-sm font-semibold bg-[var(--green-dark)] text-white rounded px-4 py-2">Lägg till</button>
        </form>

        {importers.map(([name, list]) => {
          const group = (s: ReleaseStatus[]) => list.filter((e) => s.includes(e.status));
          const target = { lista: "sortiment" as const, importor: name };
          return (
            <div key={name} id={name} className={card}>
              <h2 className="font-bold mb-1">{name}</h2>
              <p className="text-xs text-[var(--muted)] mb-3">{list.length} lästa · {group(["kandidat"]).length} att granska · {group(["godkand"]).length} godkända</p>
              {group(["kandidat"]).length ? <ul>{group(["kandidat"]).map((e) => <Row key={e.nr} e={e} target={target} />)}</ul> : null}
              {group(["godkand"]).length ? (
                <>
                  <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[var(--muted)] mt-4">Godkända</p>
                  <ul>{group(["godkand"]).map((e) => <Row key={e.nr} e={e} target={target} />)}</ul>
                </>
              ) : null}
              <details className="mt-3">
                <summary className="cursor-pointer text-sm text-[var(--muted)]">Övriga viner ({group(["ej", "avvisad"]).length})</summary>
                <ul>{group(["ej", "avvisad"]).map((e) => <Row key={e.nr} e={e} target={target} />)}</ul>
              </details>
            </div>
          );
        })}

        {quiet.length ? (
          <div className={card}>
            <h2 className="font-bold mb-1">Importörer utan kandidater</h2>
            <p className="text-sm text-[var(--muted)]">{quiet.map(([name, l]) => `${name} (${l.length})`).join(", ")}</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
