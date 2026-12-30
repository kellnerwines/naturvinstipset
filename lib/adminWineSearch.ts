// Sökningen i adminpanelens vinlista: namn, producent, årgång, land, region, druva, importör,
// butik, slug och artikelnummer. Accenter och versaler spelar ingen roll, och alla ord måste träffa.

import type { Wine } from "./blob";

const fold = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

export function matchesWineSearch(w: Wine, query: string): boolean {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const hay = fold([
    w.name, w.producer, w.year, w.country, w.region, w.grape, w.wineType, w.importer, w.shop, w.slug,
    w.systembolagetUrl, ...(w.offers ?? []).map((o) => `${o.shop} ${o.url}`),
  ].filter(Boolean).join(" "));
  return words.every((word) => hay.includes(word));
}
