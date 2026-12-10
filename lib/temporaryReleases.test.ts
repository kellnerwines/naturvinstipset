import { describe, expect, it } from "vitest";
import type { Wine } from "./blob";
import { releaseDay, swedishToday, temporaryReleases } from "./temporaryReleases";

const wine = (id: string, extra: Partial<Wine>): Wine => ({
  id, slug: id, name: id, producer: "P", country: "Frankrike", wineType: "Rött", description: "",
  adminRating: 0, createdAt: "2026-12-01", published: true, sbTemporary: true, ...extra,
});

describe("temporaryReleases", () => {
  const wines = [
    wine("a", { sbLaunchDate: "2026-12-18", price: "249" }),
    wine("b", { sbLaunchDate: "2026-12-18", price: "189" }),
    wine("c", { sbLaunchDate: "2026-12-11" }),
    wine("d", { sbLaunchDate: "2026-12-04" }),
    wine("gammal", { sbLaunchDate: "2026-11-01" }),
    wine("fast", { sbLaunchDate: "2026-12-18", sbTemporary: false }),
    wine("dold", { sbLaunchDate: "2026-12-18", published: false }),
  ];

  it("delar upp i kommande och nyss släppta, billigast först", () => {
    const r = temporaryReleases(wines, "2026-12-11");
    expect(r.upcoming.map((x) => [x.date, x.wines.map((w) => w.id)])).toEqual([["2026-12-11", ["c"]], ["2026-12-18", ["b", "a"]]]);
    expect(r.recent.map((x) => x.date)).toEqual(["2026-12-04"]);
  });

  it("skriver datum på svenska", () => {
    expect(releaseDay("2026-12-11")).toBe("fredag 11 december");
    expect(swedishToday(new Date("2026-12-10T23:30:00Z"))).toBe("2026-12-11");
  });
});
