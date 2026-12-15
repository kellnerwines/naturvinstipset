import type { Metadata } from "next";
import Image from "next/image";
import JsonLd from "@/components/JsonLd";
import { breadcrumbJsonLd } from "@/lib/seo";
import { outboundUrl } from "@/lib/clicks/util";
import { affiliateUrl, GLASS_SECTIONS, PRICES_CHECKED, type GlassProduct } from "@/lib/glasGuide";

const TITLE = "Vinglas, karaffer och vinsaker vi rekommenderar";
const DESCRIPTION =
  "Naturvinstipsets val av vinglas till rött, vitt och bubbel, karaffer, korkskruvar och sätt att spara öppnat vin. Med pris och länk till butiken.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "https://www.naturvinstipset.se/glas-och-vinsaker" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "https://www.naturvinstipset.se/glas-och-vinsaker" },
};

const kr = (n: number) => `${n.toLocaleString("sv-SE")} kr`;
const checked = new Date(PRICES_CHECKED).toLocaleDateString("sv-SE", { day: "numeric", month: "long", year: "numeric" });

function ProductCard({ p }: { p: GlassProduct }) {
  const href = affiliateUrl(p.shop, outboundUrl(p.url, p.shop, "glas-och-vinsaker"));
  return (
    <article className="border-[3px] border-[var(--ink)] bg-[var(--paper)] flex flex-col">
      <a href={href} target="_blank" rel="noopener nofollow sponsored" className="block relative aspect-square bg-[#ffffff] border-b-[3px] border-[var(--ink)]" aria-label={`${p.brand} ${p.name} hos ${p.shop}`}>
        <Image src={p.image} alt={`${p.brand} ${p.name}`} fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 260px" className="object-contain p-4" title={`Bild: ${p.shop}`} />
      </a>
      <div className="p-4 flex flex-col flex-1">
        <p className="text-sm font-bold text-[var(--accent)]">{p.brand}</p>
        <h3 className="font-bold text-lg leading-snug mt-0.5">{p.name}</h3>
        {p.size ? <p className="text-sm text-[var(--muted)] mt-1">{p.size}</p> : null}
        {p.note ? <p className="text-[15px] leading-relaxed mt-3">{p.note}</p> : null}
        <div className="mt-auto pt-4 flex items-end justify-between gap-3">
          <p className="font-bold">{kr(p.priceSek)}</p>
          <a href={href} target="_blank" rel="noopener nofollow sponsored" className="text-sm font-semibold underline underline-offset-4 decoration-[var(--rule)] hover:decoration-[var(--fg)]">
            {p.shop} →
          </a>
        </div>
      </div>
    </article>
  );
}

export default function GlasOchVinsakerPage() {
  return (
    <div className="max-w-6xl mx-auto px-5 py-16">
      <JsonLd data={breadcrumbJsonLd([{ name: "Glas och vinsaker", path: "/glas-och-vinsaker" }])} />
      <p className="inline-block bg-[var(--accent)] text-[var(--fg)] border-2 border-[var(--ink)] text-sm font-bold px-2 py-0.5 mb-4">Guide</p>
      <h1 className="text-5xl md:text-7xl mb-6">Glas och vinsaker</h1>
      <p className="text-lg text-black/70 leading-relaxed max-w-2xl">
        Det här är glasen och tillbehören vi rekommenderar: vinglas, glas till bubbel, karaffer, korkskruvar, vinkylare och sånt som håller en öppnad flaska fräsch några dagar till. Vi har plockat ut dem bland det som finns i svenska webbutiker, och allt går att beställa hem.
      </p>
      <p className="text-sm text-black/70 max-w-2xl mt-3">
        <strong>Reklamlänkar:</strong> köper du något via länkarna till Nordic Nest eller KitchenTime får vi en liten provision. Du betalar samma pris, och vi väljer produkterna själva.
      </p>

      <nav aria-label="Avsnitt" className="flex flex-wrap gap-2 mt-8">
        {GLASS_SECTIONS.map((s) => (
          <a key={s.id} href={`#${s.id}`} className="border-2 border-[var(--ink)] px-3 py-1.5 text-sm font-semibold hover:bg-[var(--ink)] hover:text-[var(--paper)] transition-colors">
            {s.title}
          </a>
        ))}
      </nav>

      {GLASS_SECTIONS.map((s) => (
        <section key={s.id} id={s.id} className="mt-16 scroll-mt-24">
          <h2 className="text-4xl md:text-5xl mb-3">{s.title}</h2>
          <p className="text-black/70 max-w-2xl mb-6">{s.intro}</p>
          <div className="grid gap-5 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {s.products.map((p) => <ProductCard key={p.url} p={p} />)}
          </div>
        </section>
      ))}

      <p className="text-sm text-[var(--muted)] mt-16 max-w-2xl">
        Priserna är butikernas och lästes {checked}. De ändras ofta, så kolla priset hos butiken. Bilderna kommer från butikerna. Länkarna till Nordic Nest och KitchenTime är reklamlänkar via Adtraction och ger oss provision på köp. Övriga länkar ger ingen ersättning.
      </p>
    </div>
  );
}
