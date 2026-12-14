import { describe, expect, it } from "vitest";
import type { Wine } from "./blob";
import { isEmail, newSinceLast, newsletterContent, resendTime, UNSUBSCRIBE } from "./newsletter";

const wine = (id: string, extra: Partial<Wine> = {}): Wine => ({
  id, slug: id, name: `Vin ${id}`, producer: "Producent & Co", country: "Frankrike", wineType: "Rött", description: "", price: "199",
  adminRating: 0, createdAt: "2026-12-01", published: true, primaryImageUrl: "/uploads/x.png", systembolagetUrl: "https://www.systembolaget.se/9490701", ...extra,
});

describe("newsletterContent", () => {
  const upcoming = [{ date: "2026-12-11", wines: [wine("a")] }, { date: "2026-12-18", wines: [wine("b"), wine("c")] }];
  const c = newsletterContent(upcoming);

  it("nämner säljdagarna i ämnesraden", () => {
    expect(c.subject).toBe("Naturvin i tillfälliga sortimentet: 11 december och 18 december");
  });

  it("har absoluta bildadresser, escapad text och avregistreringslänk", () => {
    expect(c.html).toContain('src="https://www.naturvinstipset.se/uploads/x.png"');
    expect(c.html).toContain("Producent &amp; Co");
    expect(c.html).toContain("Fredag 11 december");
    expect(c.html).toContain(UNSUBSCRIBE);
    expect(c.text).toContain(UNSUBSCRIBE);
  });
});

describe("newSinceLast", () => {
  it("hittar viner som inte var med i förra brevet", () => {
    const upcoming = [{ date: "2026-12-18", wines: [wine("a"), wine("b")] }];
    expect(newSinceLast(upcoming, ["a"]).map((w) => w.id)).toEqual(["b"]);
    expect(newSinceLast(upcoming).length).toBe(2);
  });
});

describe("resendTime", () => {
  it("gör om Resends tidsformat till ISO och lämnar okänt format orört", () => {
    expect(resendTime("2026-12-10 21:20:05.123+00")).toBe("2026-12-10T21:20:05.123Z");
    expect(resendTime("igår")).toBe("igår");
  });
});

describe("isEmail", () => {
  it("godtar vanliga adresser", () => {
    expect(isEmail("simon@example.se")).toBe(true);
    expect(isEmail("inte en adress")).toBe(false);
  });
});
