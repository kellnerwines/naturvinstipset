// En produkt från Glas och vinsaker som rad med miniatyrbild, dagens pris och Adtraction-länk.
// Används i "Servera det i" på vinsidorna och i blogginlägg. Märkningen sköts av den som visar raden.

import Image from "next/image";
import { outboundUrl } from "@/lib/clicks/util";
import { affiliateUrl, type GlassProduct } from "@/lib/glasGuide";
import { discountPct } from "@/lib/glasPrices";

const kr = (n: number) => `${n.toLocaleString("sv-SE")} kr`;

/** `kind` (t.ex. "Vitvinsglas") skrivs före märket när raden rekommenderar ett glas till ett visst vin. */
export default function GlassProductRow({ p, campaign, kind }: { p: GlassProduct; campaign: string; kind?: string }) {
  const href = affiliateUrl(p.shop, outboundUrl(p.url, p.shop, campaign));
  const pct = discountPct(p);
  return (
    <a href={href} target="_blank" rel="noopener nofollow sponsored" className="flex items-center gap-4 group">
      <span className="relative block w-16 h-16 shrink-0 bg-[#ffffff] border-2 border-[var(--ink)]">
        <Image src={p.image} alt="" fill sizes="64px" className="object-contain p-1" />
      </span>
      <span className="flex-1 min-w-0">
        <span className="block text-sm font-bold text-[var(--accent)]">{kind ? `${kind} · ${p.brand}` : p.brand}</span>
        <span className="block font-bold leading-snug group-hover:underline underline-offset-4">{p.name}</span>
        {p.size ? <span className="block text-sm text-[var(--muted)]">{p.size}</span> : null}
      </span>
      <span className="text-right shrink-0">
        <span className={`block font-bold ${pct ? "text-[var(--accent)]" : ""}`}>{kr(p.priceSek)}{pct ? ` (−${pct} %)` : ""}</span>
        <span className="block text-sm font-semibold underline underline-offset-4 decoration-[var(--rule)]">{p.shop} →</span>
      </span>
    </a>
  );
}
