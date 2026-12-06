"use client";

// Ett publikt Instagraminlägg om en bar, visat som Instagrams egen inbäddning
// (iframe) med bild eller video och en länk under. Inbäddningen sätter egna
// cookies, så den visas direkt bara för den som godkänt alla cookies. Andra
// ser ett kort och kan själva välja att ladda inlägget.

import { useEffect, useState } from "react";

const CONSENT_KEY = "cookie-consent";

// Inbäddningen fungerar bara med formen /p/<kod>/embed/, inte med kontonamnet i adressen.
export const instagramEmbedUrl = (post: string) => {
  const code = new URL(post).pathname.match(/\/(?:p|reel)\/([\w-]+)/)?.[1];
  return `https://www.instagram.com/p/${code}/embed/captioned/`;
};

export default function InstagramPost({ url }: { url: string }) {
  const [show, setShow] = useState(false);
  const account = new URL(url).pathname.split("/").filter(Boolean)[0];
  const isReel = url.includes("/reel/");

  // Läser cookiesamtycket en gång vid start.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    try {
      if (localStorage.getItem(CONSENT_KEY) === "all") setShow(true);
    } catch {}
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  const link = (
    <a href={url} target="_blank" rel="noopener" className="font-bold text-[var(--ink)] underline hover:text-[var(--accent)]">
      @{account} på Instagram →
    </a>
  );

  if (show) {
    return (
      <div>
        <iframe
          src={instagramEmbedUrl(url)}
          title={`${isReel ? "Video" : "Inlägg"} från @${account} på Instagram`}
          loading="lazy"
          allowFullScreen
          className={`w-full ${isReel ? "h-[760px]" : "h-[680px]"} border-2 border-[var(--ink)] bg-white`}
        />
        <p className="text-sm mt-2">{link}</p>
      </div>
    );
  }

  return (
    <div className="border-[3px] border-[var(--ink)] bg-[var(--paper)] p-4 flex flex-col gap-3">
      <p className="font-bold">@{account}</p>
      <p className="text-sm text-[var(--muted)]">{isReel ? "Video" : "Inlägg"} på Instagram</p>
      <div className="flex flex-wrap gap-3 text-sm">
        <button type="button" onClick={() => setShow(true)} className="font-bold border-2 border-[var(--ink)] rounded-full px-4 py-1.5 hover:bg-[var(--ink)] hover:text-[var(--paper)] transition-colors">
          Visa {isReel ? "videon" : "inlägget"} här
        </button>
        <span className="self-center">{link}</span>
      </div>
      <p className="text-xs text-[var(--muted)]">Om du väljer att visa inlägget här laddas det från Instagram, som kan sätta egna cookies.</p>
    </div>
  );
}
