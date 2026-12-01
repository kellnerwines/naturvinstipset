import { describe, expect, it } from "vitest";
import { combinedRating, type Wine } from "./blob";
import { buildWineProductJsonLd } from "./wineJsonLd";

const base: Wine = {
  id: "1", slug: "saroto-palhete-2024", name: "Saroto Palhete", year: "2024", producer: "Barroca da Malhada",
  country: "Portugal", wineType: "Rött", description: "", adminRating: 4, createdAt: "", published: true, primaryImageUrl: "/bilder/saroto.png",
};
const score = { combinedRating: 4, communityCount: 0 };

describe("JSON-LD för vin (avsnitt 9)", () => {
  it("en Offer per säljställe med säljare och lagerstatus", () => {
    const ld = buildWineProductJsonLd({
      ...base,
      offers: [
        { shop: "Systembolaget", url: "https://www.systembolaget.se/produkt/vin/saroto-1/", price: 246, inStock: true, lastSyncedAt: "" },
        { shop: "Flaskvis", url: "https://www.flaskvis.se/produkt/saroto/", price: 229, inStock: false, lastSyncedAt: "" },
      ],
    }, score);
    const offers = ld!.offers as Record<string, unknown>[];
    expect(offers).toHaveLength(2);
    expect(offers[0]).toMatchObject({ price: "246", priceCurrency: "SEK", availability: "https://schema.org/InStock", seller: { name: "Systembolaget" } });
    expect(offers[1]).toMatchObject({ price: "229", availability: "https://schema.org/OutOfStock", seller: { name: "Flaskvis" } });
  });

  it("gamla viner utan offers får en Offer från Systembolaget", () => {
    const ld = buildWineProductJsonLd({ ...base, systembolagetUrl: "https://www.systembolaget.se/produkt/vin/x-123456/", price: "199" }, score);
    expect(ld!.offers).toEqual([expect.objectContaining({ price: "199", url: "https://www.systembolaget.se/produkt/vin/x-123456/", seller: { "@type": "Organization", name: "Systembolaget" } })]);
  });

  it("betyg anges på skalan 1–5 och 0 (ej betygsatt) ger ingen review", () => {
    const rated = buildWineProductJsonLd(base, score)!;
    expect(rated.review).toMatchObject({ reviewRating: { ratingValue: 4, bestRating: 5, worstRating: 1 } });
    const unrated = buildWineProductJsonLd({ ...base, adminRating: 0, price: "199" }, score)!;
    expect(unrated.review).toBeUndefined();
    expect(unrated.offers).toHaveLength(1);
  });

  it("utan bild blir det inga offers, och utan betyg ingen Product alls", () => {
    const noImage = { ...base, primaryImageUrl: undefined, price: "199" };
    const ld = buildWineProductJsonLd(noImage, score)!;
    expect(ld.offers).toBeUndefined();
    expect(ld.image).toBeUndefined();
    expect(buildWineProductJsonLd({ ...noImage, adminRating: 0 }, score)).toBeNull();
  });
});

describe("betyg utan vårt eget betyg (granskning 2026-12-01)", () => {
  it("besökarnas snitt räknas utan adminRating 0", () => {
    const ratings = [
      { id: "a", wineId: "1", stars: 4, fingerprint: "a", createdAt: "" },
      { id: "b", wineId: "1", stars: 5, fingerprint: "b", createdAt: "" },
    ];
    const unrated = { ...base, adminRating: 0 };
    expect(combinedRating(unrated, ratings)).toBe(4.5);
    expect(combinedRating(unrated, [])).toBe(0);
    const ld = buildWineProductJsonLd(unrated, { combinedRating: 4.5, communityCount: 2 })!;
    expect(ld.review).toBeUndefined();
    expect(ld.aggregateRating).toMatchObject({ ratingValue: 4.5, reviewCount: 2 });
  });

  it("med vårt betyg blir besökarnas snitt detsamma som förut", () => {
    const ratings = [{ id: "a", wineId: "1", stars: 5, fingerprint: "a", createdAt: "" }];
    const score = combinedRating(base, ratings);
    expect(score).toBe(4.5);
    expect(buildWineProductJsonLd(base, { combinedRating: score, communityCount: 1 })!.aggregateRating).toMatchObject({ ratingValue: 5, reviewCount: 1 });
  });

  it("alkoholhalten finns bara med när den är känd", () => {
    const props = (w: Wine) => (buildWineProductJsonLd(w, score)!.additionalProperty as { name: string; value: string }[]).map((p) => p.name);
    expect(props({ ...base, alcohol: 12.5 })).toContain("Alkoholhalt");
    expect(props(base)).not.toContain("Alkoholhalt");
  });
});
