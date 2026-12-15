// "Servera det i" på vinsidan: två produkter från Glas och vinsaker med dagens pris och butik.
// Länkarna är Adtraction-länkar, så rutan märks med annonsörerna överst (programvillkoren).

import Image from "next/image";
import Link from "next/link";
import { outboundUrl } from "@/lib/clicks/util";
import { affiliateUrl, GLASS_SECTIONS } from "@/lib/glasGuide";
import { discountPct, withPrices, type GlassPriceCheck } from "@/lib/glasPrices";
import { servingFor, servingProducts } from "@/lib/glasServing";

const kr = (n: number) => `${n.toLocaleString("sv-SE")} kr`;

export default function ServeWith({ wine, prices }: { wine: { wineType: string; fyllighet?: number | null }; prices: GlassPriceCheck | null }) {
  const serving = servingFor(wine);
  const products = servingProducts(withPrices(GLASS_SECTIONS, prices), serving.names);
  if (!products.length) return null;
  const shops = [...new Set(products.map((p) => p.shop))].join(" och ");
  return (
    <section className="mb-14 max-w-2xl border-[3px] border-[var(--ink)] bg-[var(--paper)] p-5">
      <p className="text-xs font-semibold text-[var(--muted)] mb-1">Annons: reklam för {shops}</p>
      <h2 className="text-3xl mb-2">Servera det i</h2>
      <p className="text-[15px] leading-relaxed mb-4">{serving.text}</p>
      <ul className="space-y-3">
        {products.map((p) => {
          const href = affiliateUrl(p.shop, outboundUrl(p.url, p.shop, "vinsida"));
          const pct = discountPct(p);
          return (
            <li key={p.url}>
              <a href={href} target="_blank" rel="noopener nofollow sponsored" className="flex items-center gap-4 group">
                <span className="relative block w-16 h-16 shrink-0 bg-[#ffffff] border-2 border-[var(--ink)]">
                  <Image src={p.image} alt="" fill sizes="64px" className="object-contain p-1" />
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block text-sm font-bold text-[var(--accent)]">{p.brand}</span>
                  <span className="block font-bold leading-snug group-hover:underline underline-offset-4">{p.name}</span>
                  {p.size ? <span className="block text-sm text-[var(--muted)]">{p.size}</span> : null}
                </span>
                <span className="text-right shrink-0">
                  <span className={`block font-bold ${pct ? "text-[var(--accent)]" : ""}`}>{kr(p.priceSek)}{pct ? ` (−${pct} %)` : ""}</span>
                  <span className="block text-sm font-semibold underline underline-offset-4 decoration-[var(--rule)]">{p.shop} →</span>
                </span>
              </a>
            </li>
          );
        })}
      </ul>
      <p className="text-sm font-semibold mt-4">
        <Link href={`/glas-och-vinsaker#${serving.section}`} className="underline underline-offset-4 hover:text-[var(--accent)]">Fler glas och vinsaker vi rekommenderar →</Link>
      </p>
    </section>
  );
}
