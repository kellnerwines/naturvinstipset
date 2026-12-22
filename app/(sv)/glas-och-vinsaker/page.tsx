import type { Metadata } from "next";
import Image from "next/image";
import JsonLd from "@/components/JsonLd";
import { breadcrumbJsonLd } from "@/lib/seo";
import { outboundUrl } from "@/lib/clicks/util";
import { affiliateUrl, GLASS_SECTIONS, PRICES_CHECKED, type GlassProduct } from "@/lib/glasGuide";
import { discountPct, withPrices } from "@/lib/glasPrices";
import { getGlassPrices } from "@/lib/blob";

const TITLE = "Bästa vinglasen till naturvin – glas, karaffer och vinsaker";
const DESCRIPTION =
  "Vinglasen, karafferna och vinsakerna vi rekommenderar till naturvin: glas till rött, vitt och bubbel, korkskruvar, vinkylare och sätt att spara öppnat vin. Priserna jämförs varje dag.";
const URL = "https://www.naturvinstipset.se/glas-och-vinsaker";

// Allmänna råd om servering, inga påståenden om enskilda produkter.
const FAQ = [
  {
    q: "Vilket glas passar till naturvin?",
    a: "Samma som till annat vin. Lätta röda, som många röda naturviner är, trivs i ett kupigt Burgundy-glas. Vitt, orange och rosé fungerar fint i ett medelstort vitvinsglas, och bubbel och pet-nat i ett tulpanformat glas. Har du bara plats för en sort är ett mellanstort glas med lite kupa ett bra val.",
  },
  {
    q: "Behöver naturvin dekanteras?",
    a: "Sällan, men det kan hjälpa. Naturvin är ofta ofiltrerat och kan ha bottensats, och ibland är doften lite instängd när flaskan öppnas. Häller du över vinet i en karaff får det luft, och fällningen stannar i flaskan.",
  },
  {
    q: "Hur länge håller en öppnad flaska naturvin?",
    a: "Det skiljer sig mycket mellan viner. Med en propp eller vakuumpump och flaskan i kylen håller de flesta några dagar. Bubbel och pet-nat behöver en champagneförslutare för att behålla bubblorna.",
  },
  {
    q: "Varför länkar ni till olika butiker?",
    a: "Vi kollar priserna hos Nordic Nest och KitchenTime varje dag och länkar till den som är billigast. Kostar varan lika mycket väljer vi KitchenTime, som har lägre frakt. Vi får provision när du köper via länkarna, men du betalar samma pris.",
  },
];

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL },
};

// Priserna kommer från den dagliga priskollen (app/api/cron/glaspriser).
export const dynamic = "force-dynamic";

const kr = (n: number) => `${n.toLocaleString("sv-SE")} kr`;
const dateSv = (d: string) => new Date(d).toLocaleDateString("sv-SE", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Stockholm" });

function ProductCard({ p }: { p: GlassProduct }) {
  const href = affiliateUrl(p.shop, outboundUrl(p.url, p.shop, "glas-och-vinsaker"));
  const pct = discountPct(p);
  return (
    <article className="border-[3px] border-[var(--ink)] bg-[var(--paper)] flex flex-col">
      <a href={href} target="_blank" rel="noopener nofollow sponsored" className="block relative aspect-square bg-[#ffffff] border-b-[3px] border-[var(--ink)]" aria-label={`${p.brand} ${p.name} hos ${p.shop}`}>
        <Image src={p.image} alt={`${p.brand} ${p.name}`} fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 260px" className="object-contain p-4" title={`Bild: ${p.shop}`} />
        {pct ? <span className="absolute top-2 left-2 bg-[var(--accent)] text-[var(--fg)] border-2 border-[var(--ink)] text-sm font-bold px-2 py-0.5">Rea −{pct} %</span> : null}
      </a>
      <div className="p-4 flex flex-col flex-1">
        <p className="text-sm font-bold text-[var(--accent)]">{p.brand}</p>
        <h3 className="font-bold text-lg leading-snug mt-0.5">{p.name}</h3>
        {p.size ? <p className="text-sm text-[var(--muted)] mt-1">{p.size}</p> : null}
        {p.note ? <p className="text-[15px] leading-relaxed mt-3">{p.note}</p> : null}
        <div className="mt-auto pt-4 flex items-end justify-between gap-3">
          <p className={`font-bold ${pct ? "text-[var(--accent)]" : ""}`}>{kr(p.priceSek)}</p>
          <a href={href} target="_blank" rel="noopener nofollow sponsored" className="text-sm font-semibold underline underline-offset-4 decoration-[var(--rule)] hover:decoration-[var(--fg)]">
            {p.shop} →
          </a>
        </div>
        {pct ? <p className="text-xs text-[var(--muted)] mt-1">Butikens tidigare pris <s>{kr(p.listPriceSek!)}</s></p> : null}
      </div>
    </article>
  );
}

export default async function GlasOchVinsakerPage() {
  const check = await getGlassPrices().catch(() => null);
  const sections = withPrices(GLASS_SECTIONS, check);
  const checked = dateSv(check?.checkedAt ?? PRICES_CHECKED);
  // Glasen till jämförelsetabellen; antalet läses ur storleken ("2-pack", "6 st"), set utan antal får inget styckpris.
  const glasses = sections.filter((s) => s.id === "vinglas" || s.id === "bubbel").flatMap((s) =>
    s.products.map((p) => ({ p, use: s.id === "bubbel" ? "Bubbel" : /champagne/i.test(p.name) ? "Bubbel" : /vitvin|Riesling/i.test(p.name) ? "Vitt" : /set/i.test(p.size ?? "") ? "Set med karaff" : "Rött", count: Number(/(\d+)-pack|(\d+) st/.exec(p.size ?? "")?.slice(1).find(Boolean) ?? 0) })));
  const onSale = sections.flatMap((s) => s.products).filter((p) => discountPct(p) > 0).sort((a, b) => discountPct(b) - discountPct(a));
  return (
    <div className="max-w-6xl mx-auto px-5 py-16">
      <JsonLd data={breadcrumbJsonLd([{ name: "Glas och vinsaker", path: "/glas-och-vinsaker" }])} />
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "ItemList", name: TITLE, url: URL,
        itemListElement: sections.flatMap((s) => s.products).map((p, i) => ({ "@type": "ListItem", position: i + 1, name: `${p.brand} ${p.name}`, url: `${URL}#${sections.find((s) => s.products.includes(p))!.id}` })),
      }} />
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "FAQPage",
        mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      }} />
      <p className="inline-block bg-[var(--accent)] text-[var(--fg)] border-2 border-[var(--ink)] text-sm font-bold px-2 py-0.5 mb-4">Guide</p>
      <h1 className="text-5xl md:text-7xl mb-6">Vinglas och vinsaker till naturvin</h1>
      <p className="text-lg text-black/70 leading-relaxed max-w-2xl">
        Det här är glasen och tillbehören vi rekommenderar: vinglas, glas till bubbel, karaffer, korkskruvar, vinkylare, vinkylskåp och sånt som håller en öppnad flaska fräsch några dagar till. Vi har plockat ut dem bland det som finns i svenska webbutiker, och allt går att beställa hem.
      </p>
      {/* Märkningen följer Adtractions villkor för Nordic Nest och KitchenTime: högst upp, med annonsörernas namn. */}
      <p className="text-sm text-black/70 max-w-2xl mt-3">
        <strong>Sidan innehåller reklam genom annonslänkar för Nordic Nest, KitchenTime, Vinkylen, Bagaren och Kocken och Designtorget.</strong> Köper du något via länkarna får vi en liten provision. Du betalar samma pris, och vi väljer produkterna själva.
      </p>

      <nav aria-label="Avsnitt" className="flex flex-wrap gap-2 mt-8">
        {onSale.length ? (
          <a href="#rea" className="border-2 border-[var(--ink)] bg-[var(--accent)] px-3 py-1.5 text-sm font-semibold hover:bg-[var(--ink)] hover:text-[var(--paper)] transition-colors">Rea just nu</a>
        ) : null}
        {sections.map((s) => (
          <a key={s.id} href={`#${s.id}`} className="border-2 border-[var(--ink)] px-3 py-1.5 text-sm font-semibold hover:bg-[var(--ink)] hover:text-[var(--paper)] transition-colors">
            {s.title}
          </a>
        ))}
      </nav>

      {onSale.length ? (
        <section id="rea" className="mt-16 scroll-mt-24">
          <h2 className="text-4xl md:text-5xl mb-3">Rea just nu</h2>
          <p className="text-black/70 max-w-2xl mb-6">Av det vi rekommenderar är det här nedsatt just nu. Reapriset och det tidigare priset är butikens egna, lästa {checked}.</p>
          <div className="grid gap-5 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {onSale.map((p) => <ProductCard key={p.url} p={p} />)}
          </div>
        </section>
      ) : null}

      {sections.map((s) => (
        <section key={s.id} id={s.id} className="mt-16 scroll-mt-24">
          <h2 className="text-4xl md:text-5xl mb-3">{s.title}</h2>
          <p className="text-black/70 max-w-2xl mb-6">{s.intro}</p>
          <div className="grid gap-5 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {s.products.map((p) => <ProductCard key={p.url} p={p} />)}
          </div>
        </section>
      ))}

      <section id="jamfor-vinglas" className="mt-16 scroll-mt-24">
        <h2 className="text-4xl md:text-5xl mb-3">Jämför vinglasen</h2>
        <p className="text-black/70 max-w-2xl mb-6">Alla glas på sidan, med storlek och pris per glas så att paketen går att jämföra.</p>
        <div className="overflow-x-auto border-[3px] border-[var(--ink)] bg-[var(--paper)]">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b-[3px] border-[var(--ink)] text-left">
                <th className="p-3">Glas</th><th className="p-3">Till</th><th className="p-3">Antal och storlek</th><th className="p-3 text-right">Pris</th><th className="p-3 text-right">Per glas</th><th className="p-3">Butik</th>
              </tr>
            </thead>
            <tbody>
              {glasses.map(({ p, use, count }) => (
                <tr key={p.url} className="border-b border-[var(--rule)] last:border-0">
                  <td className="p-3 font-semibold"><span className="text-[var(--accent)]">{p.brand}</span> {p.name}</td>
                  <td className="p-3 whitespace-nowrap">{use}</td>
                  <td className="p-3 whitespace-nowrap">{p.size ?? ""}</td>
                  <td className={`p-3 text-right whitespace-nowrap font-bold ${discountPct(p) ? "text-[var(--accent)]" : ""}`}>{kr(p.priceSek)}</td>
                  <td className="p-3 text-right whitespace-nowrap">{count ? kr(Math.round(p.priceSek / count)) : ""}</td>
                  <td className="p-3 whitespace-nowrap">
                    <a href={affiliateUrl(p.shop, outboundUrl(p.url, p.shop, "glas-och-vinsaker"))} target="_blank" rel="noopener nofollow sponsored" className="underline underline-offset-4">{p.shop}</a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="fragor" className="mt-16 max-w-2xl scroll-mt-24">
        <h2 className="text-4xl md:text-5xl mb-8">Vanliga frågor</h2>
        <div className="space-y-8">
          {FAQ.map((f) => (
            <div key={f.q}>
              <h3 className="font-bold text-lg mb-2">{f.q}</h3>
              <p className="text-[17px] leading-relaxed">{f.a}</p>
            </div>
          ))}
        </div>
      </section>

      <p className="text-sm text-[var(--muted)] mt-16 max-w-2xl">
        Priserna är butikernas och lästes {checked}. Vi kollar dem varje dag och länkar till den butik som är billigast, men kolla priset hos butiken innan du köper. Bilderna kommer från butikerna. Alla länkar på sidan är reklamlänkar via Adtraction och ger oss provision på köp.
      </p>
    </div>
  );
}
