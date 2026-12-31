// Gemensam strukturerad data (schema.org) för sajten, SEO-AIO-AUDIT.md etapp A.
// Allt byggs ur samma data som syns på sidan; inget hittas på.

export const SITE = "https://www.naturvinstipset.se";
const ORG_ID = `${SITE}/#organization`;
const SITE_ID = `${SITE}/#website`;

/** Naturvinstipset som organisation och webbplats, en gång i layouten. */
export const siteJsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORG_ID,
    name: "Naturvinstipset",
    url: SITE,
    // Kvadratisk med vit bakgrund: den genomskinliga logo.png hamnade på grå platta i Googles miniatyr.
    logo: `${SITE}/logo-kvadrat.png`,
    image: `${SITE}/logo-kvadrat.png`,
    contactPoint: { "@type": "ContactPoint", contactType: "customer support", url: `${SITE}/kontakt`, availableLanguage: ["sv", "en"] },
    description: "Svensk guide till naturvin på Systembolaget och från webbutiker med hemleverans, med Vinkompassen, Topp 100 och naturvinsbarer i hela Sverige.",
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": SITE_ID,
    name: "Naturvinstipset",
    url: SITE,
    inLanguage: "sv-SE",
    publisher: { "@id": ORG_ID },
  },
];

/** Hänvisning till organisationen i andra scheman. */
export const publisherRef = { "@id": ORG_ID };

/** Brödsmulor: Start först, sedan sidorna i ordning. Sista posten är sidan själv. */
export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Start", path: "/" }, ...items].map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: `${SITE}${it.path}`,
    })),
  };
}

type ListWine = {
  slug: string;
  name: string;
  year?: string;
  producer?: string;
  wineType?: string;
  country?: string;
  region?: string;
  grape?: string;
  alcohol?: number;
  price?: string;
  offers?: { price: number; inStock: boolean }[];
};

/** Lägsta pris bland säljställen med vinet i lager, annars Systembolagets listpris. */
function lowestPrice(w: ListWine) {
  const inStock = (w.offers ?? []).filter((o) => o.inStock && o.price > 0).map((o) => o.price);
  if (inStock.length) return Math.min(...inStock);
  const p = Number(w.price);
  return p > 0 ? p : undefined;
}

/** "Producent, orange, Österrike, Burgenland, Grüner Veltliner, 12,5 %, från 249 kr": bara det som finns i datan. */
export function wineSummary(w: ListWine) {
  const price = lowestPrice(w);
  return [
    w.producer,
    w.wineType?.toLowerCase(),
    w.country,
    w.region,
    w.grape,
    w.alcohol ? `${String(w.alcohol).replace(".", ",")} %` : undefined,
    price ? `från ${price.toLocaleString("sv-SE")} kr` : undefined,
  ].filter(Boolean).join(", ");
}

/** Rankad lista med viner, i samma ordning som på sidan, med vininfo ur datan i varje post. */
export function wineItemListJsonLd(name: string, path: string, wines: ListWine[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    url: `${SITE}${path}`,
    itemListOrder: "https://schema.org/ItemListOrderDescending",
    numberOfItems: wines.length,
    itemListElement: wines.map((w, i) => {
      const description = wineSummary(w);
      return {
        "@type": "ListItem",
        position: i + 1,
        name: w.year && w.year !== "NV" ? `${w.name} ${w.year}` : w.name,
        url: `${SITE}/viner/${w.slug}`,
        ...(description ? { description } : {}),
      };
    }),
  };
}

/** Senaste gången synken läste sortiment eller pris för något vin (ISO), ur butikernas och Systembolagets avläsningar. */
export function lastSynced(wines: { offers?: { lastSyncedAt: string }[]; sbCheckedAt?: string }[]) {
  return wines.flatMap((w) => [...(w.offers ?? []).map((o) => o.lastSyncedAt), w.sbCheckedAt ?? ""]).filter(Boolean).sort().at(-1);
}

/** "31 december 2026", i svensk tid. */
export const svDate = (iso: string) =>
  new Date(iso).toLocaleDateString("sv-SE", { timeZone: "Europe/Stockholm", day: "numeric", month: "long", year: "numeric" });

/** FAQPage ur samma frågor och svar som visas på sidan. */
export function faqJsonLd(faq: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };
}

/** Innevarande år i Sverige, för titlar som "Bästa naturvin på Systembolaget 2026". */
export const currentYear = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Stockholm", year: "numeric" });

/** Länkarna mellan stil- och guidesidorna. Varje sida visar alla utom sig själv. */
export const GUIDE_LINKS = [
  { href: "/rott", label: "Rött naturvin" },
  { href: "/vitt", label: "Vitt naturvin" },
  { href: "/orange", label: "Orange naturvin" },
  { href: "/bubbel", label: "Naturvin med bubbel" },
  { href: "/pet-nat", label: "Pét nat" },
  { href: "/basta-naturvin-under-200-kr", label: "Under 200 kr" },
  { href: "/basta-naturvin-for-nyborjare", label: "För nybörjare" },
  { href: "/basta-naturvin-till-mat", label: "Till mat" },
];

/** Delningsbild med sidans rubrik (app/og), för listsidor utan egen bild. */
export function ogImages(title: string, under?: string) {
  const q = new URLSearchParams({ t: title, ...(under ? { u: under } : {}) });
  return [{ url: `/og?${q}`, width: 1200, height: 630, alt: title }];
}
