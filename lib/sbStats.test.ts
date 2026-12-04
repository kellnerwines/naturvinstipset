import { describe, expect, it } from "vitest";
import { change, sbStats, worldStats } from "./sbStats";

describe("Vinet på Systembolaget", () => {
  const s = sbStats();

  it("räknar förändring och andelar ur försäljningsfilen", () => {
    expect(s.years[1]).toBe(s.years[0] + 1);
    expect(change([100, 90])).toBeCloseTo(-0.1);
    expect(s.types.reduce((a, t) => a + t.share, 0)).toBeCloseTo(1);
    expect(s.regionMovers.up.every((r) => r.liters[1] >= 500_000)).toBe(true);
  });

  it("kuben summerar till samma liter som totalen", () => {
    expect(s.cube.rows.reduce((a, r) => a + r[6], 0) / s.wine.liters[1]).toBeCloseTo(1, 4);
    expect(s.bands.reduce((a, b) => a + b.share, 0)).toBeCloseTo(1, 4);
  });

  it("naturvinet har bara viner som matchats mot en artikel", () => {
    expect(s.natural.top.every((t) => t.slug && t.liters.length === 2)).toBe(true);
  });
});

describe("Vinet i världen", () => {
  it("använder OIV:s egna procent och stämmer ungefär med hektolitrarna", () => {
    const w = worldStats();
    expect(w.oiv.consumptionChange).toBe(-0.027);
    for (const c of w.oiv.countries) expect(Math.abs(c.change - change(c.mhl as [number, number]))).toBeLessThan(0.06);
  });
});
