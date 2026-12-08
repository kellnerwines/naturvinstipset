import { describe, expect, it } from "vitest";
import { change, sbStats, trend, worldStats } from "./sbStats";

describe("Vinet på Systembolaget", () => {
  const s = sbStats();

  it("räknar förändring och andelar ur försäljningsfilen", () => {
    expect(s.years[1]).toBe(s.years[0] + 1);
    expect(change([100, 90])).toBeCloseTo(-0.1);
    expect(s.types.reduce((a, t) => a + t.share, 0)).toBeCloseTo(1);
    expect(s.regionMovers.up.every((r) => r.liters[1] >= 500_000)).toBe(true);
  });

  it("kuben summerar till samma liter som totalen, varje år", () => {
    const n = s.years.length;
    s.years.forEach((_, i) => expect(s.cube.rows.reduce((a, r) => a + r[5 + i], 0) / s.series[i]).toBeCloseTo(1, 4));
    expect(s.explorerCube.rows.reduce((a, r) => a + r[7], 0) / s.total[1]).toBeCloseTo(1, 4);
    expect(s.explorerCube.rows.reduce((a, r) => a + r[5], 0) / s.series[0]).toBeCloseTo(1, 4);
    expect(s.cube.rows.every((r) => r.length === 5 + 3 * n)).toBe(true);
    expect(s.bands.reduce((a, b) => a + b.share, 0)).toBeCloseTo(1, 4);
  });

  it("de två senaste åren och trenden över hela perioden", () => {
    expect(s.pair).toEqual(s.years.slice(-2));
    expect(s.total).toEqual(s.series.slice(-2));
    expect(trend([100, 50, 80])).toBeCloseTo(-0.2);
    expect(s.types.every((t) => t.series.length === s.years.length)).toBe(true);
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

describe("Fördjupning per region", () => {
  it("Bordeaux: produkterna summerar till regionen och drivarna förklarar ökningen", () => {
    const s = sbStats();
    const fc = s.focus.find((x) => x.region === "Bordeaux")!;
    expect(fc.liters[1] / s.regions.find((r) => r.name === "Bordeaux")!.liters[1]).toBeCloseTo(1, 4);
    expect(fc.types.reduce((a, t) => a + t.liters[1], 0)).toBe(fc.liters[1]);
    expect(fc.driversShare).toBeGreaterThanOrEqual(0.8);
    expect(fc.bands.reduce((a, b) => a + b.share[1], 0)).toBeCloseTo(1, 2);
  });
});
