import type { Metadata } from "next";
import { getWines } from "@/lib/blob";
import { EntityIndex } from "@/components/EntityPage";
import { shopCounts, SHOPS } from "@/lib/shops";

export const dynamic = "force-dynamic";

// Sidan rankar på "beställa vin online", så titeln säger det. Antalet webbutiker räknas från vinerna på listan.
export async function generateMetadata(): Promise<Metadata> {
  const counts = shopCounts((await getWines().catch(() => [])).filter((w) => w.published));
  const web = SHOPS.filter((s) => s.web && counts.get(s.name)).length;
  const title = `Beställa naturvin online: ${web ? `${web} ` : ""}webbutiker med hemleverans och Systembolaget`;
  const description =
    "Var du kan beställa naturvin online i Sverige: webbutiker med hemleverans och svensk alkoholskatt inräknad i priset, och Systembolaget med hemleverans eller hämtning i butik.";
  return { title, description, alternates: { canonical: "/butiker" }, openGraph: { title, description, url: "https://www.naturvinstipset.se/butiker" } };
}

export default async function ShopsPage() {
  const counts = shopCounts((await getWines()).filter((w) => w.published));
  const items = SHOPS.filter((s) => counts.get(s.name))
    .map((s) => ({ href: `/butiker/${s.slug}`, label: s.name, count: counts.get(s.name)!, sub: s.web ? `Webbutik, ${s.host}` : "Hämta i butik" }))
    .sort((a, b) => b.count - a.count);
  return (
    <EntityIndex
      title="Butiker med naturvin"
      intro="Här kan du beställa vinerna på Naturvinstipset online. Webbutikerna skickar hem till dig och säljer till svenska konsumenter med svensk alkoholskatt inräknad i priset, så det tillkommer ingen skatt i efterhand. Systembolaget har också hemleverans, eller så hämtar du i butik eller hos ett ombud."
      items={items}
      crumb="Butiker"
      path="/butiker"
    />
  );
}
