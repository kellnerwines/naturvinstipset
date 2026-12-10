"use client";

// Anmälan till veckobrevet om naturvin i tillfälliga sortimentet (lib/newsletter.ts).

import { useState } from "react";

/** Sätts när någon har anmält sig, så att popupen (NewsletterPopup) inte visas igen. */
export const SUBSCRIBED_KEY = "nyhetsbrev-anmald";

export default function NewsletterSignup() {
  const [email, setEmail] = useState("");
  const [honey, setHoney] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    const res = await fetch("/api/nyhetsbrev", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, website: honey }),
    }).catch(() => null);
    if (res?.ok) {
      try { localStorage.setItem(SUBSCRIBED_KEY, "1"); } catch {}
      return setStatus("done");
    }
    setError((await res?.json().catch(() => ({})))?.error || "Något gick fel, försök igen.");
    setStatus("error");
  };

  return (
    <div className="bg-[var(--accent)] border-[3px] border-[var(--ink)] p-6 md:p-8">
      <h2 className="text-3xl md:text-4xl mb-2 text-[var(--fg)]">Få nya släpp i mejlen</h2>
      {status === "done" ? (
        <p className="text-[var(--fg)] font-bold">Kolla din mejl och bekräfta, så är du med.</p>
      ) : (
        <>
          <p className="text-[var(--fg)] mb-4">Ett mejl i veckan när det kommer naturvin i Systembolagets tillfälliga sortiment. Avsluta när du vill.</p>
          <form onSubmit={submit} className="flex flex-col sm:flex-row gap-3">
            <label htmlFor="nyhetsbrev-mejl" className="sr-only">Mejladress</label>
            <input id="nyhetsbrev-mejl" type="email" required autoComplete="email" placeholder="din@mejl.se" value={email} onChange={(e) => setEmail(e.target.value)}
              className="flex-1 min-w-0 bg-[var(--paper)] border-[3px] border-[var(--ink)] px-4 py-3 text-[var(--ink)]" />
            <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" value={honey} onChange={(e) => setHoney(e.target.value)} />
            <button type="submit" disabled={status === "loading"}
              className="rounded-full bg-[var(--ink)] text-[var(--paper)] border-[3px] border-[var(--ink)] font-bold px-6 py-3 hover:bg-[var(--paper)] hover:text-[var(--ink)] transition-colors disabled:opacity-50">
              {status === "loading" ? "Skickar..." : "Mejla mig"}
            </button>
          </form>
          {status === "error" ? <p className="text-sm text-[var(--fg)] font-bold mt-3">{error}</p> : null}
        </>
      )}
    </div>
  );
}
