import { describe, expect, it } from "vitest";
import type { Wine } from "./blob";
import { withReleaseText } from "./wineTexts";
import { ASSORTMENT_TEXTS } from "./sync/assortmentTexts";

const wine = (over: Partial<Wine>) => ({ slug: "sb-7509301", description: "Ett rött vin från Österrike.", ...over }) as Wine;

describe("withReleaseText", () => {
  it("byter synkens autorad mot den redaktionella texten", () => {
    const w = withReleaseText(wine({}));
    expect(w.description).toBe(ASSORTMENT_TEXTS["7509301"].description);
    expect(w.longDescription).toBe(ASSORTMENT_TEXTS["7509301"].longDescription);
  });

  it("rör inte text som admin har skrivit", () => {
    expect(withReleaseText(wine({ description: "Vår egen text." })).description).toBe("Vår egen text.");
    expect(withReleaseText(wine({ lockedFields: ["description", "longDescription"] })).description).toBe("Ett rött vin från Österrike.");
    expect(withReleaseText(wine({ longDescription: "Lång text." })).longDescription).toBe("Lång text.");
  });

  it("lämnar viner utan text som de är", () => {
    const w = wine({ slug: "sb-1" });
    expect(withReleaseText(w)).toBe(w);
  });

  it("texterna är rimligt korta och utan dubbla mellanslag", () => {
    for (const [nr, t] of Object.entries(ASSORTMENT_TEXTS)) {
      expect(t.description.length, nr).toBeLessThanOrEqual(160);
      expect(t.description + t.longDescription, nr).not.toMatch(/ {2}/);
    }
  });
});
