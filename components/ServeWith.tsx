// "Servera det i" på vinsidan: två produkter från Glas och vinsaker med dagens pris och butik.
// Länkarna är Adtraction-länkar, så rutan märks med annonsörerna överst (programvillkoren).

import Link from "next/link";
import GlassProductRow from "@/components/GlassProductRow";
import { GLASS_SECTIONS } from "@/lib/glasGuide";
import { withPrices, type GlassPriceCheck } from "@/lib/glasPrices";
import { GLASS_KIND, servingFor, servingProducts } from "@/lib/glasServing";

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
        {products.map((p) => (
          <li key={p.url}><GlassProductRow p={p} campaign="vinsida" kind={GLASS_KIND[p.name]} /></li>
        ))}
      </ul>
      <p className="text-sm font-semibold mt-4">
        <Link href={`/glas-och-vinsaker#${serving.section}`} className="underline underline-offset-4 hover:text-[var(--accent)]">Fler glas och vinsaker vi rekommenderar →</Link>
      </p>
    </section>
  );
}
