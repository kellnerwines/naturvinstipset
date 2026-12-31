// "Servera det i": vilka glas och vinsaker från Glas och vinsaker (lib/glasGuide.ts) som
// visas på en vinsida, utifrån vintyp och fyllighet: vitt och rosé får vitvinsglas, rött rödvinsglas, bubbel bubbelglas. Produkterna pekas ut med namn, så att
// priskollen (lib/glasPrices.ts) bestämmer butik och pris.

import type { GlassProduct, GlassSection } from "./glasGuide";

type Serving = { text: string; section: string; names: string[] };

/** Vilken sorts glas produkten är, visas ovanför namnet så att det syns att glaset passar vinet. */
export const GLASS_KIND: Record<string, string> = {
  "Veritas Riesling-Zinfandel": "Vitvinsglas",
  "Authentis vitvinsglas": "Vitvinsglas",
  "Veritas Cabernet-Merlot": "Rödvinsglas",
  "Definition Burgundy": "Rödvinsglas",
  "Authentis Borgogne": "Rödvinsglas",
  "Veritas champagneglas": "Bubbelglas",
  "Authentis champagneglas": "Bubbelglas",
};

const WHITE = ["Veritas Riesling-Zinfandel", "Authentis vitvinsglas"];

export function servingFor(w: { wineType: string; fyllighet?: number | null }): Serving {
  const full = (w.fyllighet ?? 0) >= 4;
  switch (w.wineType) {
    case "Rött":
      return full
        ? { text: "Ett fylligt rött vin får gott om plats i ett stort rödvinsglas.", section: "vinglas", names: ["Veritas Cabernet-Merlot", "Authentis Borgogne"] }
        : { text: "Lätta röda naturviner trivs i ett kupigt rödvinsglas av Burgundy-typ, där doften samlas.", section: "vinglas", names: ["Definition Burgundy", "Authentis Borgogne"] };
    case "Orange":
      return { text: "Orangevin dricks ur ett vitvinsglas. Har det legat länge på skalen mår det bra av lite luft, gärna i en karaff.", section: "vinglas", names: WHITE };
    case "Rosé":
      return { text: "Rosé serveras kyld i ett vitvinsglas, som håller doften samlad.", section: "vinglas", names: WHITE };
    case "Mousserande":
    case "Pét Nat":
      return { text: "Bubbel och pet-nat doftar mer i ett tulpanformat bubbelglas än i en smal flöjt.", section: "bubbel", names: ["Veritas champagneglas", "Authentis champagneglas"] };
    default:
      return full
        ? { text: "Ett fylligt vitt vin får gärna ta plats i ett vitvinsglas med ordentlig kupa.", section: "vinglas", names: ["Authentis vitvinsglas", "Veritas Riesling-Zinfandel"] }
        : { text: "Ett vitt vin samlar doften bäst i ett vitvinsglas med lite kupa.", section: "vinglas", names: WHITE };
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
