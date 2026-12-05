"use client";

// Ett publikt Instagraminlägg om en bar. Instagrams inbäddning sätter egna
// cookies, så inlägget laddas först när besökaren klickar. Innan dess syns
// bara ett kort med kontonamnet och en länk till inlägget.

import { useEffect, useState } from "react";

type Instgrm = { Embeds: { process: () => void } };

const SCRIPT = "https://www.instagram.com/embed.js";

export default function InstagramPost({ url }: { url: string }) {
  const [show, setShow] = useState(false);
  const account = new URL(url).pathname.split("/").filter(Boolean)[0];
  const isReel = url.includes("/reel/");

  useEffect(() => {
    if (!show) return;
    const w = window as Window & { instgrm?: Instgrm };
    if (w.instgrm) { w.instgrm.Embeds.process(); return; }
    if (document.querySelector(`script[src="${SCRIPT}"]`)) return;
    const s = document.createElement("script");
    s.src = SCRIPT;
    s.async = true;
    document.body.appendChild(s);
  }, [show]);

  if (show) {
    return (
      <div>
        <blockquote className="instagram-media" data-instgrm-permalink={url} data-instgrm-version="14" style={{ margin: 0, width: "100%", minWidth: 0 }}>
          <a href={url} target="_blank" rel="noopener">Se inlägget från @{account} på Instagram</a>
        </blockquote>
        <a href={url} target="_blank" rel="noopener" className="inline-block mt-2 text-sm font-bold text-[var(--ink)] underline hover:text-[var(--accent)]">@{account} på Instagram →</a>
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
        <a href={url} target="_blank" rel="noopener" className="font-bold text-[var(--ink)] underline self-center hover:text-[var(--accent)]">Öppna på Instagram →</a>
      </div>
      <p className="text-xs text-[var(--muted)]">Om du väljer att visa inlägget här laddas det från Instagram, som kan sätta egna cookies.</p>
    </div>
  );
}
