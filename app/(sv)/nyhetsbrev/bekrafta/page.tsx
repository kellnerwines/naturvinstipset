// Länken i bekräftelsemejlet leder hit. Bekräftelsen kräver ett knapptryck, så att
// e-postprogrammens länkskannrar inte anmäler någon.

import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Bekräfta veckobrevet", robots: { index: false, follow: false } };

export default async function BekraftaPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { t, klar, fel } = await searchParams;
  const button = "rounded-full bg-[var(--accent)] text-[var(--fg)] border-[3px] border-[var(--ink)] font-bold px-6 py-3 hover:bg-[var(--ink)] hover:text-[var(--paper)] transition-colors";

  return (
    <div className="max-w-xl mx-auto px-6 py-20">
      {klar ? (
        <>
          <h1 className="text-5xl mb-4">Klart!</h1>
          <p className="text-[var(--muted)] mb-8">Du får veckobrevet när det kommer nya naturvin i Systembolagets tillfälliga sortiment.</p>
          <Link href="/tillfalliga-slapp" className={button}>Se kommande släpp</Link>
        </>
      ) : fel === "1" || !t ? (
        <>
          <h1 className="text-5xl mb-4">Länken fungerar inte</h1>
          <p className="text-[var(--muted)] mb-8">Den är för gammal eller redan använd. Anmäl dig gärna igen.</p>
          <Link href="/tillfalliga-slapp" className={button}>Till tillfälliga släpp</Link>
        </>
      ) : (
        <>
          <h1 className="text-5xl mb-4">Bekräfta veckobrevet</h1>
          <p className="text-[var(--muted)] mb-8">Ett mejl i veckan om naturvin bland Systembolagets kommande tillfälliga släpp. Du kan avsluta när du vill.</p>
          {fel === "2" ? <p className="text-sm text-[var(--accent)] font-bold mb-4">Något gick fel. Försök igen om en stund.</p> : null}
          <form action="/api/nyhetsbrev/bekrafta" method="post">
            <input type="hidden" name="t" value={t} />
            <button type="submit" className={button}>Ja, skicka veckobrevet till mig</button>
          </form>
        </>
      )}
    </div>
  );
}
