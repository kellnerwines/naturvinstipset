// "Servera det i": vilka glas och vinsaker från Glas och vinsaker (lib/glasGuide.ts) som
// visas på en vinsida, utifrån vintyp och fyllighet. Produkterna pekas ut med namn, så att
// priskollen (lib/glasPrices.ts) bestämmer butik och pris.

import type { GlassProduct, GlassSection } from "./glasGuide";

type Serving = { text: string; section: string; names: string[] };

export function servingFor(w: { wineType: string; fyllighet?: number | null }): Serving {
  switch (w.wineType) {
    case "Rött":
      return (w.fyllighet ?? 0) >= 4
        ? { text: "Ett fylligare rött får gott om plats i ett stort rödvinsglas.", section: "vinglas", names: ["Veritas Cabernet-Merlot", "Authentis Borgogne"] }
        : { text: "Lätta röda naturviner trivs i ett kupigt Burgundy-glas, där doften samlas.", section: "vinglas", names: ["Definition Burgundy", "Authentis Borgogne"] };
    case "Orange":
      return { text: "Orangevin kan gärna få lite luft. Ett vitvinsglas räcker långt, en karaff hjälper till.", section: "karaffer", names: ["Veritas Riesling-Zinfandel", "Karaff Cabernet"] };
    case "Mousserande":
    case "Pét Nat":
      return { text: "Bubbel och pet-nat doftar mer i ett tulpanformat glas än i en smal flöjt.", section: "bubbel", names: ["Veritas champagneglas", "Authentis champagneglas"] };
    default:
      return { text: "Ett vitvinsglas med lite kupa samlar doften.", section: "vinglas", names: ["Veritas Riesling-Zinfandel", "Authentis vitvinsglas"] };
  }
}

/** Produkterna för vinet, i ordning; namn som inte finns i guiden hoppas över. */
export function servingProducts(sections: GlassSection[], names: string[]): GlassProduct[] {
  const all = sections.flatMap((s) => s.products);
  return names.map((n) => all.find((p) => p.name === n)).filter((p): p is GlassProduct => !!p);
}

/** I blogginlägg: en rad med bara [[produkt: Namn]] blir ett produktkort från guiden. */
export const PRODUCT_BLOCK = /^\[\[produkt:\s*(.+?)\s*\]\]$/;

/** Produktnamnen i ett blogginlägg, i den ordning de står. */
export const productBlockNames = (content: string) =>
  content.split(/\n+/).map((b) => b.trim().match(PRODUCT_BLOCK)?.[1]).filter((n): n is string => !!n);

/** "Nordic Nest, KitchenTime och Vinkylen". */
export const joinShops = (shops: string[]) =>
  shops.length > 1 ? `${shops.slice(0, -1).join(", ")} och ${shops.at(-1)}` : shops[0] ?? "";
