import { describe, expect, it } from "vitest";
import { productData, scoreProduct } from "./releases";

describe("scoreProduct", () => {
  it("godkänner ekologiskt och spontanjäst", () => {
    const r = scoreProduct({ isOrganic: true, production: "Druvorna macererade innan musten spontanjäste." });
    expect(r.pass).toBe(true);
    expect(r.reasons).toEqual(["ekologiskt enligt Systembolaget", '"spontan" i tillverkningen']);
  });

  it("räknar biodynamiskt i producentbeskrivningen och ingen tillsatt jäst", () => {
    const r = scoreProduct({ isOrganic: false, producerDescription: "Odlas biodynamiskt.", production: "Ingen tillsatt jäst används." });
    expect(r.pass).toBe(true);
  });

  it("underkänner dosage och tillsatt jäst", () => {
    const r = scoreProduct({ isOrganic: true, production: "För att vinet ska bli mousserande tillsätts socker och jäst. Spontanjäst basvin." });
    expect(r.pass).toBe(false);
  });

  it("kräver både odling och jäst", () => {
    expect(scoreProduct({ isOrganic: true, production: "Jäst i ståltank." }).pass).toBe(false);
  });

  it("släpper in spontanjäst utan ekomärkning men flaggar det", () => {
    expect(scoreProduct({ isOrganic: false, production: "Spontanjäst på fat." })).toEqual({ pass: true, reasons: ['"spontan" i tillverkningen', "inte ekologiskt märkt, kolla gårdens storlek och svavel"] });
    expect(scoreProduct({ isOrganic: false, production: "Spontanjäst basvin, sedan tillsatt jäst." }).pass).toBe(false);
  });

  it("litar på Systembolagets naturvinsmärkning", () => {
    expect(scoreProduct({ isNaturalWine: true }).pass).toBe(true);
  });
});

describe("productData", () => {
  it("hittar produkten i sidans __NEXT_DATA__", () => {
    const html = `<script id="__NEXT_DATA__" type="application/json">${JSON.stringify({
      props: { pageProps: { fallback: { '@"api","ecommerce","product","9490701",': { productNumber: "9490701" } } } },
    })}</script>`;
    expect(productData(html)?.productNumber).toBe("9490701");
    expect(productData("<html></html>")).toBeUndefined();
  });
});
