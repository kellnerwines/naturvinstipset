import { describe, expect, it } from "vitest";
import { GLASS_SECTIONS } from "./glasGuide";
import { GLASS_KIND, servingFor, servingProducts } from "./glasServing";

describe("servingFor", () => {
  it("väljer glas efter vintyp och fyllighet", () => {
    expect(servingFor({ wineType: "Rött", fyllighet: 2 }).names[0]).toBe("Definition Burgundy");
    expect(servingFor({ wineType: "Rött", fyllighet: 4 }).names[0]).toBe("Veritas Cabernet-Merlot");
    expect(servingFor({ wineType: "Pét Nat" }).section).toBe("bubbel");
    expect(servingFor({ wineType: "Orange" }).names[0]).toBe("Veritas Riesling-Zinfandel");
    expect(servingFor({ wineType: "Rosé" }).names[0]).toBe("Veritas Riesling-Zinfandel");
  });
  it("vitt, rosé och orange får vitvinsglas, rött rödvinsglas och bubbel bubbelglas", () => {
    const kinds = (t: string, f: number) => servingFor({ wineType: t, fyllighet: f }).names.map((n) => GLASS_KIND[n]);
    for (const f of [1, 5]) {
      for (const t of ["Vitt", "Rosé", "Orange"]) expect(kinds(t, f)).toEqual(["Vitvinsglas", "Vitvinsglas"]);
      expect(kinds("Rött", f)).toEqual(["Rödvinsglas", "Rödvinsglas"]);
      for (const t of ["Mousserande", "Pét Nat"]) expect(kinds(t, f)).toEqual(["Bubbelglas", "Bubbelglas"]);
    }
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
