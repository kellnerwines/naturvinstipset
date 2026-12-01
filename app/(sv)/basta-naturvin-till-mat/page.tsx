import type { Metadata } from "next";
import Link from "next/link";
import { getWines, getRatings } from "@/lib/blob";
import { guideOrder } from "@/lib/guideOrder";
import GuideWineList from "@/components/GuideWineList";
import GuideSeo from "@/components/GuideSeo";
import { ogImages } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  alternates: { canonical: "/basta-naturvin-till-mat" },
  title: "Bästa naturvinet till mat på Systembolaget eller från webbutiker med hemleverans",
  description:
    "Vilket naturvin passar till mat? Vi har samlat de bästa matvinerna bland naturviner på Systembolaget eller från webbutiker med hemleverans — med smakparametrar och direktlänkar.",
  openGraph: {
    images: ogImages("Naturvin till mat", "På Systembolaget och med hemleverans"),
    title: "Bästa naturvinet till mat på Systembolaget eller från webbutiker med hemleverans",
    description:
      "De bästa naturvinerna till mat på Systembolaget eller från webbutiker med hemleverans. Handplockade av Naturvinstipset.",
    url: "https://www.naturvinstipset.se/basta-naturvin-till-mat",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: "Bästa naturvinet till mat på Systembolaget eller från webbutiker med hemleverans",
  description:
    "De bästa naturvinerna till mat på Systembolaget eller från webbutiker med hemleverans. Handplockade av Naturvinstipset.",
  url: "https://www.naturvinstipset.se/basta-naturvin-till-mat",
  publisher: { "@type": "Organization", name: "Naturvinstipset" },
};

export default async function BastaNaturvinTillMatPage() {
  const [wines, ratings] = await Promise.all([getWines(), getRatings()]);

  // Matviner: hög fyllighet (≥3) eller hög syra (≥3) — viner med substans
  const filtered = guideOrder(wines
    .filter(
      (w) =>
        w.published &&
        ((w.fyllighet != null && w.fyllighet >= 3) ||
          (w.syra != null && w.syra >= 3))
    ), ratings);

  const sections = [
    {
      title: "Vita och orange viner till mat",
      wines: filtered.filter(
        (w) => w.wineType === "Vitt" || w.wineType === "Orange"
      ),
      tip: "Vitt vin med hög syra är klassiskt till fisk, skaldjur och ljusa rätter. Orange vin är fantastiskt till kryddiga rätter, ostar och grönsaker.",
    },
    {
      title: "Röda viner till mat",
      wines: filtered.filter((w) => w.wineType === "Rött"),
      tip: "Rött vin passar till kött och mörkare rätter. Välj fyllighet efter rätten — ett lätt rött med låg strävhet kan serveras kylt och fungerar nästan som ett vitt.",
    },
    {
      title: "Mousserande till mat",
      wines: filtered.filter(
        (w) => w.wineType === "Pét Nat" || w.wineType === "Mousserande"
      ),
      tip: "Mousserande naturvin fungerar till nästan allt — aperitif, förrätt, fisk och lättare rätter.",
    },
  ].filter((s) => s.wines.length > 0);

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
            Bästa naturvinet till mat
          </h1>
          <p className="text-base text-[var(--muted)] leading-relaxed max-w-lg">
            Grundregeln är enkel: vitt och lätt till ljusare rätter, rött och
            fylligare till mörkare rätter. Men naturvin är generöst — kolla
            fyllighet och strävhet på vinkortet så hittar du rätt match.
          </p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-6 py-12 space-y-16">
        {sections.length > 0 ? (
          sections.map((section) => (
            <div key={section.title}>
              <h2 className="text-xl font-bold text-[var(--fg)] mb-2">
                {section.title}
              </h2>
              <p className="text-sm text-[var(--muted)] mb-6">{section.tip}</p>
              <GuideWineList wines={section.wines} ratings={ratings} />
            </div>
          ))
        ) : (
          <GuideWineList wines={filtered} ratings={ratings} />
        )}

        <GuideSeo name="Bästa naturvinet till mat" path="/basta-naturvin-till-mat" crumbs={[{ name: "Naturvin till mat", path: "/basta-naturvin-till-mat" }]}
          wines={filtered} ratings={ratings} nouns={{ best: "naturvinet till mat", one: "naturvin till mat", many: "naturviner till mat" }} />

        <div className="pt-12 border-t border-[var(--rule)]">
          <p className="text-sm font-semibold text-[var(--muted)] mb-4 uppercase tracking-wider">
            Fler guider
          </p>
          <div className="flex flex-wrap gap-2">
            <Link href="/basta-naturvin-under-200-kr" className="text-sm font-bold border-2 border-[var(--ink)] text-[var(--ink)] px-4 py-2 rounded-full hover:bg-[var(--ink)] hover:text-[var(--paper)] transition-colors">Under 200 kr</Link>
            <Link href="/basta-naturvin-for-nyborjare" className="text-sm font-bold border-2 border-[var(--ink)] text-[var(--ink)] px-4 py-2 rounded-full hover:bg-[var(--ink)] hover:text-[var(--paper)] transition-colors">För nybörjare</Link>
            <Link href="/rott" className="text-sm font-bold border-2 border-[var(--ink)] text-[var(--ink)] px-4 py-2 rounded-full hover:bg-[var(--ink)] hover:text-[var(--paper)] transition-colors">Bästa röda naturvinet</Link>
            <Link href="/vitt" className="text-sm font-bold border-2 border-[var(--ink)] text-[var(--ink)] px-4 py-2 rounded-full hover:bg-[var(--ink)] hover:text-[var(--paper)] transition-colors">Bästa vita naturvinet</Link>
            <Link href="/orange" className="text-sm font-bold border-2 border-[var(--ink)] text-[var(--ink)] px-4 py-2 rounded-full hover:bg-[var(--ink)] hover:text-[var(--paper)] transition-colors">Bästa orangevinet</Link>
            <Link href="/pet-nat" className="text-sm font-bold border-2 border-[var(--ink)] text-[var(--ink)] px-4 py-2 rounded-full hover:bg-[var(--ink)] hover:text-[var(--paper)] transition-colors">Bästa pét nat</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
