import type { Metadata } from "next";
import Link from "next/link";
import { getWines, getRatings } from "@/lib/blob";
import { guideOrder } from "@/lib/guideOrder";
import GuideWineList from "@/components/GuideWineList";
import GuideSeo from "@/components/GuideSeo";
import { ogImages } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  alternates: { canonical: "/basta-naturvin-under-200-kr" },
  title: "Bästa naturvinet under 200 kr på Systembolaget eller från webbutiker med hemleverans",
  description:
    "Vi har samlat de bästa naturvinerna under 200 kr på Systembolaget eller från webbutiker med hemleverans. Handplockade av Sveriges seriösaste naturvinsimportörer — med direktlänkar och smakparametrar.",
  openGraph: {
    images: ogImages("Naturvin under 200 kr", "På Systembolaget och med hemleverans"),
    title: "Bästa naturvinet under 200 kr på Systembolaget eller från webbutiker med hemleverans",
    description:
      "De bästa naturvinerna under 200 kr på Systembolaget eller från webbutiker med hemleverans — handplockade med direktlänkar.",
    url: "https://www.naturvinstipset.se/basta-naturvin-under-200-kr",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: "Bästa naturvinet under 200 kr på Systembolaget eller från webbutiker med hemleverans",
  description:
    "De bästa naturvinerna under 200 kr på Systembolaget eller från webbutiker med hemleverans. Handplockade av Naturvinstipset.",
  url: "https://www.naturvinstipset.se/basta-naturvin-under-200-kr",
  publisher: { "@type": "Organization", name: "Naturvinstipset" },
};

export default async function BastaNaturvinUnder200Page() {
  const [wines, ratings] = await Promise.all([getWines(), getRatings()]);

  const filtered = guideOrder(wines
    .filter((w) => {
      if (!w.published) return false;
      if (!w.price) return false;
      const price = parseFloat(w.price.replace(",", "."));
      return !isNaN(price) && price < 200;
    }), ratings);

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="border-b-[3px] border-[var(--ink)] pt-16 pb-14 px-6">
        <div className="max-w-2xl mx-auto">
          <p className="inline-block self-start bg-[var(--accent)] text-[var(--fg)] border-2 border-[var(--ink)] text-sm font-bold px-2 py-0.5 mb-4">
            Guide
          </p>
          <h1 className="text-5xl md:text-7xl mb-4">
            Bästa naturvinet under 200 kr
          </h1>
          <p className="text-base text-[var(--muted)] leading-relaxed max-w-lg">
            Naturvin behöver inte kosta skjortan. Vi har samlat de bästa
            naturvinerna under 200 kr på Systembolaget eller från webbutiker med hemleverans — handplockade av Sveriges
            seriösaste naturvinsimportörer och betygsatta av vår redaktion och
            community.
          </p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-6 py-12">
        <p className="text-sm text-[var(--muted)] mb-8">
          {filtered.length} vin{filtered.length !== 1 ? "er" : ""} under 200 kr
        </p>
        <GuideWineList wines={filtered} ratings={ratings} />
        <GuideSeo name="Bästa naturvinet under 200 kr" path="/basta-naturvin-under-200-kr" crumbs={[{ name: "Naturvin under 200 kr", path: "/basta-naturvin-under-200-kr" }]}
          wines={filtered} ratings={ratings} nouns={{ best: "naturvinet under 200 kr", one: "naturvin under 200 kr", many: "naturviner under 200 kr" }} />

        <div className="mt-16 pt-12 border-t border-[var(--rule)]">
          <p className="text-sm font-semibold text-[var(--muted)] mb-4 uppercase tracking-wider">
            Fler guider
          </p>
          <div className="flex flex-wrap gap-2">
            <Link href="/basta-naturvin-for-nyborjare" className="text-sm font-bold border-2 border-[var(--ink)] text-[var(--ink)] px-4 py-2 rounded-full hover:bg-[var(--ink)] hover:text-[var(--paper)] transition-colors">För nybörjare</Link>
            <Link href="/rott" className="text-sm font-bold border-2 border-[var(--ink)] text-[var(--ink)] px-4 py-2 rounded-full hover:bg-[var(--ink)] hover:text-[var(--paper)] transition-colors">Bästa röda naturvinet</Link>
            <Link href="/vitt" className="text-sm font-bold border-2 border-[var(--ink)] text-[var(--ink)] px-4 py-2 rounded-full hover:bg-[var(--ink)] hover:text-[var(--paper)] transition-colors">Bästa vita naturvinet</Link>
            <Link href="/orange" className="text-sm font-bold border-2 border-[var(--ink)] text-[var(--ink)] px-4 py-2 rounded-full hover:bg-[var(--ink)] hover:text-[var(--paper)] transition-colors">Bästa orangevinet</Link>
            <Link href="/pet-nat" className="text-sm font-bold border-2 border-[var(--ink)] text-[var(--ink)] px-4 py-2 rounded-full hover:bg-[var(--ink)] hover:text-[var(--paper)] transition-colors">Bästa pét nat</Link>
            <Link href="/basta-naturvin-till-mat" className="text-sm font-bold border-2 border-[var(--ink)] text-[var(--ink)] px-4 py-2 rounded-full hover:bg-[var(--ink)] hover:text-[var(--paper)] transition-colors">Till mat</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
