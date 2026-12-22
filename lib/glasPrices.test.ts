import { describe, expect, it } from "vitest";
import { checkGlassPrices, discountPct, parseOffer, pickBest, productKey, withPrices } from "./glasPrices";
import type { GlassSection } from "./glasGuide";

const page = (offers: unknown, sku = "609355-01", campaign = false) =>
  `<html><script type="application/ld+json">${JSON.stringify([{ "@type": "Product", sku, offers }])}</script>` +
  `<div data-test-id="pdp-price-area"><span data-test-id="${campaign ? "price-red-color" : "price-current"}">x</span></div></html>`;
const struck = [{ availability: "https://schema.org/InStock", priceSpecification: [
  { "@type": "UnitPriceSpecification", price: "426.00" },
  { "@type": "UnitPriceSpecification", price: "579.00", priceType: "https://schema.org/StrikethroughPrice" },
] }];

describe("parseOffer", () => {
  it("vid kampanj (rött pris) är det överstrukna priset butikens tidigare pris", () => {
    expect(parseOffer(page(struck, "609355-01", true), "609355-01")).toEqual({ priceSek: 426, listPriceSek: 579, inStock: true });
  });
  it("utan kampanj är det överstrukna priset bara rekommenderat pris och ingen rea", () => {
    expect(parseOffer(page(struck), "609355-01")).toEqual({ priceSek: 426, inStock: true });
  });
  it("utan överstruket pris blir det ingen rea", () => {
    const html = page([{ availability: "https://schema.org/BackOrder", priceSpecification: [{ price: "579.00" }] }]);
    expect(parseOffer(html, "609355-01")).toEqual({ priceSek: 579, inStock: true });
  });
  it("hoppar över andra varianter och slutsålt markeras", () => {
    expect(parseOffer(page([{ price: "100" }], "1-01"), "609355-01")).toBeNull();
    expect(parseOffer(page([{ price: "100", availability: "https://schema.org/OutOfStock" }]), "609355-01")?.inStock).toBe(false);
  });
});

describe("pickBest", () => {
  it("lägsta pris vinner, lika pris går till KitchenTime", () => {
    expect(pickBest({ "Nordic Nest": { priceSek: 170, inStock: true }, KitchenTime: { priceSek: 259, inStock: true } })?.shop).toBe("Nordic Nest");
    expect(pickBest({ "Nordic Nest": { priceSek: 250, inStock: true }, KitchenTime: { priceSek: 250, inStock: true } })?.shop).toBe("KitchenTime");
  });
  it("en butik med varan i lager går före en billigare som är slut", () => {
    expect(pickBest({ "Nordic Nest": { priceSek: 300, inStock: true }, KitchenTime: { priceSek: 200, inStock: false } })?.shop).toBe("Nordic Nest");
    expect(pickBest({ "Nordic Nest": null, KitchenTime: null })).toBeNull();
  });
});

describe("withPrices", () => {
  const sections: GlassSection[] = [{ id: "k", title: "K", intro: "", products: [{
    brand: "Riedel", name: "Karaff", priceSek: 375, shop: "Nordic Nest",
    url: "https://www.nordicnest.se/varumarken/riedel/karaff-cabernet/?variantId=609355-01",
    image: "https://www.nordicnest.se/assets/blobs/x.jpeg?preset=medium",
  }] }];
  it("byter butik, adress, bild och pris enligt kollen", () => {
    const key = productKey(sections[0].products[0].url);
    const p = withPrices(sections, { checkedAt: "2026-12-15T04:40:00Z", prices: { [key]: { shop: "KitchenTime", priceSek: 426, listPriceSek: 579, inStock: true } } })[0].products[0];
    expect(p).toMatchObject({ shop: "KitchenTime", priceSek: 426, listPriceSek: 579,
      url: "https://www.kitchentime.se/varumarken/riedel/karaff-cabernet/?variantId=609355-01",
      image: "https://www.kitchentime.se/assets/blobs/x.jpeg?preset=medium" });
    expect(discountPct(p)).toBe(26);
  });
  it("utan koll används filens uppgifter", () => {
    expect(withPrices(sections, null)).toBe(sections);
  });
});

describe("checkGlassPrices", () => {
  it("Vinkylens produkter kollas bara hos Vinkylen och behåller bilden", async () => {
    const vk = { brand: "Cavin", name: "Tundra 18", priceSek: 2575, shop: "Vinkylen" as const,
      url: "https://www.vinkylen.se/p/tundra-18?v=13679", image: "https://media.crystallize.com/x.png" };
    const asked: string[] = [];
    const html = `<script type="application/ld+json">${JSON.stringify({ "@type": "Product", sku: "13679", offers: { price: 2499, availability: "https://schema.org/InStock" } })}</script>`;
    const { check } = await checkGlassPrices([vk], async (u) => { asked.push(u); return html; });
    expect(asked).toEqual(["https://www.vinkylen.se/p/tundra-18?v=13679"]);
    const p = withPrices([{ id: "v", title: "", intro: "", products: [vk] }], check)[0].products[0];
    expect(p).toMatchObject({ priceSek: 2499, image: vk.image, url: vk.url, shop: "Vinkylen" });
  });
  it("Bagaren och Kocken och Designtorget läses utan variant i adressen", async () => {
    const dt = { brand: "Ferm Living", name: "Ripple vinglas", priceSek: 465, shop: "Designtorget" as const,
      url: "https://designtorget.se/vinglas-ripple-2-p-p6704/", image: "https://designtorget.se/image/14290/x.jpg" };
    const bk = { brand: "Pulltex", name: "Ishink", priceSek: 330, shop: "Bagaren och Kocken" as const,
      url: "https://www.bagarenochkocken.se/p/pulltex-ishink-transparent_31952/", image: "https://media.enad.io/x.jpg" };
    const pages: Record<string, string> = {
      [dt.url]: `<script type="application/ld+json">${JSON.stringify({ "@type": "Product", sku: "2007694", offers: { price: 465, availability: "OutOfStock" } })}</script>`,
      [bk.url]: `<script type="application/ld+json">${JSON.stringify({ "@type": "Product", sku: "31952", offers: [{ price: 299, availability: "https://schema.org/InStock" }] })}</script>`,
    };
    const { check, missing } = await checkGlassPrices([dt, bk], async (u) => pages[u] ?? null);
    expect(missing).toEqual([]);
    expect(check.prices[productKey(dt.url)]).toEqual({ shop: "Designtorget", priceSek: 465, inStock: false });
    expect(check.prices[productKey(bk.url)]).toEqual({ shop: "Bagaren och Kocken", priceSek: 299, inStock: true });
  });
});
