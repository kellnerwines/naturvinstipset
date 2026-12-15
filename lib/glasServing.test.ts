import { describe, expect, it } from "vitest";
import { GLASS_SECTIONS } from "./glasGuide";
import { servingFor, servingProducts } from "./glasServing";

describe("servingFor", () => {
  it("väljer glas efter vintyp och fyllighet", () => {
    expect(servingFor({ wineType: "Rött", fyllighet: 2 }).names[0]).toBe("Definition Burgundy");
    expect(servingFor({ wineType: "Rött", fyllighet: 4 }).names[0]).toBe("Veritas Cabernet-Merlot");
    expect(servingFor({ wineType: "Pét Nat" }).section).toBe("bubbel");
    expect(servingFor({ wineType: "Orange" }).section).toBe("karaffer");
    expect(servingFor({ wineType: "Rosé" }).names[0]).toBe("Veritas Riesling-Zinfandel");
  });
  it("alla namn finns i guiden", () => {
    for (const t of ["Rött", "Vitt", "Rosé", "Orange", "Mousserande", "Pét Nat"])
      for (const f of [1, 5]) {
        const s = servingFor({ wineType: t, fyllighet: f });
        expect(servingProducts(GLASS_SECTIONS, s.names)).toHaveLength(s.names.length);
        expect(GLASS_SECTIONS.some((x) => x.id === s.section)).toBe(true);
      }
  });
});
