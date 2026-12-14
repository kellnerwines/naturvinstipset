import type { MetadataRoute } from "next";
import { hasWinePage } from "@/lib/soldOut";
import { getWines, getBlogs, isPostLive } from "@/lib/blob";
import { bars } from "@/lib/bars";
import { ANSWER_PAGES } from "@/lib/answers";
import { SHOPS } from "@/lib/shops";
import { countriesOf, grapeIndexed, grapesIn, MIN_INDEXED, producersOf } from "@/lib/entities";
import { EN_PAGES } from "@/lib/i18n";

const BASE = "https://www.naturvinstipset.se";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [wines, blogs] = await Promise.all([getWines(), getBlogs()]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: BASE, lastModified: new Date(), changeFrequency: "daily",   priority: 1 },
    { url: `${BASE}/topp-100`,        lastModified: new Date(), changeFrequency: "daily",   priority: 0.9 },
    { url: `${BASE}/vad-ar-naturvin`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE}/blogg`,           lastModified: new Date(), changeFrequency: "weekly",  priority: 0.8 },
    { url: `${BASE}/sa-valjer-vi-naturvin`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/om-listan`,       lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/siffror`,         lastModified: new Date(), changeFrequency: "weekly",  priority: 0.8 },
    { url: `${BASE}/basta-naturvin-under-200-kr`,    lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/tillfalliga-slapp`,              lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/basta-naturvin-for-nyborjare`,   lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/basta-naturvin-till-mat`,        lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/rott`,     lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/vitt`,     lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/orange`,   lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/pet-nat`,  lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/bubbel`,   lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/smakprofil/mineralisk`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.7 },
    { url: `${BASE}/smakprofil/fruktig`,    lastModified: new Date(), changeFrequency: "weekly", priority: 0.7 },
    { url: `${BASE}/smakprofil/jordig`,     lastModified: new Date(), changeFrequency: "weekly", priority: 0.7 },
    { url: `${BASE}/smakprofil/latt`,       lastModified: new Date(), changeFrequency: "weekly", priority: 0.7 },
    { url: `${BASE}/smakprofil/funk`,       lastModified: new Date(), changeFrequency: "weekly", priority: 0.7 },
    { url: `${BASE}/vinprovning`,     lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE}/glas-och-vinsaker`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE}/om-oss`,         lastModified: new Date(), changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE}/kontakt`,        lastModified: new Date(), changeFrequency: "yearly", priority: 0.3 },
  ];

  // Sidorna som finns på engelska: hreflang på den svenska och en egen post för /en-adressen.
  const languages = (path: string) => {
    const sv = path === "/" ? BASE : `${BASE}${path}`;
    return { sv, en: `${BASE}/en${path === "/" ? "" : path}`, "x-default": sv };
  };
  for (const r of staticRoutes) {
    const path = r.url === BASE ? "/" : r.url.slice(BASE.length);
    if (EN_PAGES.includes(path)) r.alternates = { languages: languages(path) };
  }
  const englishRoutes: MetadataRoute.Sitemap = EN_PAGES.map((path) => ({
    url: languages(path).en, lastModified: new Date(), changeFrequency: "monthly", priority: path === "/" ? 0.8 : 0.6,
    alternates: { languages: languages(path) },
  }));

  const barCityRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE}/naturvinsbarer`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.9 },
  ];

  const barRoutes: MetadataRoute.Sitemap = bars.map((b) => ({
    url: `${BASE}/naturvinsbarer/${b.slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  // Alla publicerade viner, både från Systembolaget och från webbutikerna (BRIEF-KOMPASSEN.md, 9),
  // plus viner som bara är slut för stunden, så att deras sidor behåller sin plats (lib/soldOut.ts).
  // lastModified är senaste synken av vinets erbjudanden, annars när vinet skapades.
  const wineRoutes = wines
    .filter(hasWinePage)
    .map((w) => {
      const synced = (w.offers ?? []).map((o) => Date.parse(o.lastSyncedAt)).filter(Number.isFinite);
      const created = Date.parse(w.createdAt);
      const last = synced.length ? Math.max(...synced) : Number.isFinite(created) ? created : Date.now();
      return { url: `${BASE}/viner/${w.slug}`, lastModified: new Date(last), changeFrequency: "weekly" as const, priority: 0.8 };
    });

  // Producenter, druvor och länder med tillräckligt många viner; övriga har noindex och utelämnas.
  const live = wines.filter((w) => w.published);
  const entityRoutes: MetadataRoute.Sitemap = [
    ...["viner", "butiker", ...SHOPS.map((s) => `butiker/${s.slug}`)].map((p) => ({ url: `${BASE}/${p}`, lastModified: new Date(), changeFrequency: "daily" as const, priority: 0.8 })),
    ...["producenter", "druvor", "land"].map((p) => ({ url: `${BASE}/${p}`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.7 })),
    ...[...countriesOf(live).values()].filter((e) => e.wines.length >= MIN_INDEXED.country)
      .map((e) => ({ url: `${BASE}/land/${e.slug}`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.8 })),
    ...[...grapesIn(live).values()].filter((e) => grapeIndexed(e.slug, e.wines.length))
      .map((e) => ({ url: `${BASE}/druvor/${e.slug}`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.7 })),
    ...[...producersOf(live).values()].filter((e) => e.wines.length >= MIN_INDEXED.producer)
      .map((e) => ({ url: `${BASE}/producenter/${e.slug}`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.7 })),
  ];

  const blogRoutes = blogs
    .filter((b) => isPostLive(b))
    .map((b) => ({ url: `${BASE}/blogg/${b.slug}`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: 0.7 }));

  const answerRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE}/svar`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.7 },
    ...ANSWER_PAGES.map((p) => ({ url: `${BASE}/svar/${p.slug}`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.8 })),
  ];

  return [...staticRoutes, ...englishRoutes, ...answerRoutes, ...barCityRoutes, ...barRoutes, ...entityRoutes, ...wineRoutes, ...blogRoutes];
}
