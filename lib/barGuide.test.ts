import { describe, expect, it } from "vitest";
import { bars } from "./bars";
import { barGuides, instagramEmbedUrl } from "./barGuide";

describe("barGuides", () => {
  it("hör bara till barer som finns", () => {
    const slugs = new Set(bars.map((b) => b.slug));
    for (const slug of Object.keys(barGuides)) expect(slugs.has(slug), slug).toBe(true);
  });

  it("har giltiga länkar och en källa per recension", () => {
    for (const [slug, g] of Object.entries(barGuides)) {
      const booking = g.booking;
      if (booking) expect(() => new URL(booking), slug).not.toThrow();
      const sources = (g.reviews ?? []).map((r) => r.source);
      expect(new Set(sources).size, slug).toBe(sources.length);
      for (const r of g.reviews ?? []) {
        expect(new URL(r.url).protocol, slug).toBe("https:");
        expect(r.summary.length, slug).toBeLessThan(300);
      }
    }
  });
});

describe("instagramEmbedUrl", () => {
  it("bygger inbäddningsadressen", () => {
    expect(instagramEmbedUrl("https://www.instagram.com/reel/ABC123/?igsh=x")).toBe("https://www.instagram.com/reel/ABC123/embed");
    expect(instagramEmbedUrl("https://www.instagram.com/p/ABC123")).toBe("https://www.instagram.com/p/ABC123/embed");
  });
});
