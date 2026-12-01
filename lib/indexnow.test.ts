import { existsSync, readFileSync } from "fs";
import { join } from "path";
import { describe, expect, it } from "vitest";
import { changedWineUrls, INDEXNOW_KEY, submitToIndexNow } from "./indexnow";

const report = (o: Partial<Parameters<typeof changedWineUrls>[0][number]>) => ({
  shop: "Flaskvis", seen: 1, added: [], changed: [], outOfStock: [], backInStock: [], unpublished: [], republished: [], errors: [], ...o,
});

describe("IndexNow", () => {
  it("nyckelfilen finns i public och innehåller nyckeln", () => {
    const file = join(__dirname, "..", "public", `${INDEXNOW_KEY}.txt`);
    expect(existsSync(file)).toBe(true);
    expect(readFileSync(file, "utf8").trim()).toBe(INDEXNOW_KEY);
  });

  it("skickar varje ändrad vinsida en gång", () => {
    const urls = changedWineUrls([report({ added: ["a"], changed: ["b"] }), report({ shop: "Systembolaget", outOfStock: ["b"], republished: ["c"] })]);
    expect(urls).toEqual(["a", "b", "c"].map((s) => `https://www.naturvinstipset.se/viner/${s}`));
  });

  it("skickar inget utanför produktion", async () => {
    expect(await submitToIndexNow(["https://www.naturvinstipset.se/viner/a"])).toBeNull();
  });
});
