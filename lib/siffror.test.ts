import { describe, expect, it } from "vitest";
import type { Offer, Wine } from "./blob";
import { lowestPrice, numbers, summary } from "./siffror";
import { change, sbStats } from "./sbStats";

const offer = (shop: string, price: number, inStock = true): Offer => ({ shop, url: `https://${shop}/x`, price, inStock, lastSyncedAt: "2026-12-01T04:00:00Z" });
const wine = (id: string, o: Partial<Wine>): Wine => ({
  id, slug: id, name: id, producer: "P", country: "Frankrike", wineType: "Rött", description: "",
  adminRating: 3, createdAt: "", published: true, ...o,
});

describe("Naturvin i siffror", () => {
  it("medianen tar mitten, eller snittet av de två i mitten", () => {
    expect(summary([3, 1, 2])).toEqual({ n: 3, median: 2, min: 1, max: 3 });
    expect(summary([4, 1, 2, 3])?.median).toBe(2.5);
    expect(summary([])).toBeNull();
  });

  it("priset är det lägsta i lager", () => {
    expect(lowestPrice(wine("a", { offers: [offer("Flaskvis", 300), offer("Systembolaget", 250), offer("Vin & Natur", 99, false)] }))).toBe(250);
  });

  it("räknar bara publicerade viner och håller isär Systembolaget och webbutikerna", () => {
    const n = numbers([
      wine("a", { offers: [offer("Systembolaget", 200)], grape: "Gamay", region: "Beaujolais", year: "2023" }),
      wine("b", { offers: [offer("Flaskvis", 300)], grape: "Gamay, Pinot Noir", year: "NV", wineType: "Orange", importer: "Wine Rebels" }),
      wine("c", { offers: [offer("Vin & Natur", 400)], country: "Italien", region: "Piemonte", year: "2019" }),
      wine("d", { published: false, offers: [offer("Flaskvis", 9999)] }),
    ]);
    expect(n.count).toBe(3);
    expect(n.price).toEqual({ n: 3, median: 300, min: 200, max: 400 });
    expect(n.sb.count).toBe(1);
    expect(n.web.count).toBe(2);
    expect(n.grapes[0]).toMatchObject({ name: "Gamay", count: 2 });
    expect(n.blends).toEqual({ withGrapes: 2, blends: 1, single: 1 });
    expect(n.regions.map((r) => [r.name, r.sub])).toEqual([["Beaujolais", "Frankrike"], ["Piemonte", "Italien"]]);
    expect(n.nonVintage).toBe(1);
    expect(n.oldest?.slug).toBe("c");
    expect(n.withImporter).toBe(1);
    expect(n.dearest?.v).toBe(400);
    expect(n.under(300)).toBe(1);
    expect(n.checked).toBe("2026-12-01");
  });
});

describe("Vinet på Systembolaget", () => {
  it("räknar förändring och andelar ur försäljningsfilen", () => {
    const s = sbStats();
    expect(s.years[1]).toBe(s.years[0] + 1);
    expect(change([100, 90])).toBeCloseTo(-0.1);
    expect(s.types.reduce((a, t) => a + t.share, 0)).toBeCloseTo(1);
    expect(s.natural.top.every((t) => t.slug)).toBe(true);
    expect(s.regionMovers.up.every((r) => r.liters[1] >= 500_000)).toBe(true);
  });
});
