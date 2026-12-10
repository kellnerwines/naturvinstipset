"use client";

// Frågar om veckobrevet vid tredje besöket. Ett besök räknas en gång per flik/session.
// Stängs popupen, eller har besökaren redan anmält sig, visas den aldrig igen. Den väntar
// tills åldersfrågan och kakbannern är besvarade, så att den inte hamnar ovanpå dem.

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import NewsletterSignup, { SUBSCRIBED_KEY } from "./NewsletterSignup";

const VISITS_KEY = "nyhetsbrev-besok";
const COUNTED_KEY = "nyhetsbrev-besok-raknat";
const DISMISSED_KEY = "nyhetsbrev-popup-stangd";
const SHOW_ON_VISIT = 3;
const DELAY_MS = 12_000;

export default function NewsletterPopup() {
  const [visible, setVisible] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    let visits = 0;
    try {
      if (localStorage.getItem(DISMISSED_KEY) || localStorage.getItem(SUBSCRIBED_KEY)) return;
      visits = Number(localStorage.getItem(VISITS_KEY) ?? 0);
      if (!sessionStorage.getItem(COUNTED_KEY)) {
        visits += 1;
        localStorage.setItem(VISITS_KEY, String(visits));
        sessionStorage.setItem(COUNTED_KEY, "1");
      }
    } catch {
      return; // Utan lagring går det inte att räkna besök eller minnas ett nej.
    }
    if (visits < SHOW_ON_VISIT) return;
    const timer = setInterval(() => {
      try {
        if (!sessionStorage.getItem("age-verified") || !localStorage.getItem("cookie-consent")) return;
      } catch {
        return;
      }
      clearInterval(timer);
      setVisible(true);
    }, DELAY_MS);
    return () => clearInterval(timer);
  }, []);

  function close() {
    try { localStorage.setItem(DISMISSED_KEY, "1"); } catch {}
    setVisible(false);
  }

  if (!visible || pathname.startsWith("/nyhetsbrev") || pathname.startsWith("/admin")) return null;

  return (
    <div role="dialog" aria-modal="true" aria-label="Veckobrevet om tillfälliga släpp"
      className="fixed inset-0 z-[9000] flex items-end sm:items-center justify-center p-4"
      style={{ background: "rgba(13,13,13,0.6)" }} onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div className="relative w-full max-w-lg">
        <button type="button" onClick={close} aria-label="Stäng och visa inte igen"
          className="absolute -top-3 -right-3 z-10 w-9 h-9 rounded-full bg-[var(--paper)] border-[3px] border-[var(--ink)] font-bold text-[var(--ink)] leading-none">
          ×
        </button>
        <NewsletterSignup />
      </div>
    </div>
  );
}
