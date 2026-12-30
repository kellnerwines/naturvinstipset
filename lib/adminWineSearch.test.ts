import { describe, expect, it } from "vitest";
import { matchesWineSearch } from "./adminWineSearch";
import type { Wine } from "./blob";

const wine = {
  id: "1", slug: "sb-7695701", name: "Méndez Moya Mesclar", producer: "Bodega Méndez Moya", country: "Spanien",
  wineType: "Rött", description: "", adminRating: 0, createdAt: "", published: true, importer: "OM.DuoVin",
  offers: [{ shop: "Systembolaget", url: "https://www.systembolaget.se/7695701", price: 177, inStock: true, lastSyncedAt: "" }],
} as Wine;

describe("matchesWineSearch", () => {
  it("bryr sig inte om accenter eller versaler", () => {
    expect(matchesWineSearch(wine, "mendez")).toBe(true);
    expect(matchesWineSearch(wine, "MESCLAR")).toBe(true);
  });

  it("hittar artikelnummer, importör och land", () => {
    expect(matchesWineSearch(wine, "7695701")).toBe(true);
    expect(matchesWineSearch(wine, "duovin")).toBe(true);
    expect(matchesWineSearch(wine, "spanien")).toBe(true);
  });

  it("kräver att alla ord träffar", () => {
    expect(matchesWineSearch(wine, "moya rött")).toBe(true);
    expect(matchesWineSearch(wine, "moya vitt")).toBe(false);
  });

  it("visar allt när sökningen är tom", () => {
    expect(matchesWineSearch(wine, "  ")).toBe(true);
  });
});
