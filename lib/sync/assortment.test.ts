import { describe, expect, it } from "vitest";
import { addManualEntry, emptyAssortment, scanAssortment, scoreStrict } from "./assortment";

describe("scoreStrict", () => {
  it("godkänner ekologiskt märkt och spontanjäst", () => {
    const r = scoreStrict({ isOrganic: true, production: "Spontanjäsning i betongtank, ofiltrerat." });
    expect(r).toEqual({ pass: true, reasons: ["ekologiskt enligt Systembolaget", '"spontan" i tillverkningen'] });
  });

  it("flaggar spontanjäst utan Systembolagets ekomärkning, även om producenten säger biodynamiskt", () => {
    expect(scoreStrict({ isOrganic: false, producerDescription: "Odlas biodynamiskt.", production: "Spontanjäst." }).reasons).toContain("kolla gårdens storlek och svavel");
    expect(scoreStrict({ isOrganic: false, production: "Jäst i ståltank." }).pass).toBe(false);
    expect(scoreStrict({ isOrganic: false, production: "Spontanjäst. Dosage 4 g/l." }).pass).toBe(false);
  });

  it("underkänner delvis spontanjäst", () => {
    expect(scoreStrict({ isOrganic: true, production: "Delvis spontanjäsning, resten med odlad jäst." }).pass).toBe(false);
    expect(scoreStrict({ isOrganic: true, production: "En del av vinet spontanjäses på fat." }).pass).toBe(false);
  });

  it("underkänner tillsatt jäst, dosage, socker och sterilfiltrering", () => {
    expect(scoreStrict({ isOrganic: true, production: "Spontanjäst basvin. Andra jäsningen med selekterad jäst." }).pass).toBe(false);
    expect(scoreStrict({ isOrganic: true, production: "Spontanjäst. Dosage 6 g/l." }).pass).toBe(false);
    expect(scoreStrict({ isOrganic: true, production: "Spontanjäst. Sterilfiltreras före buteljering." }).reasons).toContain("sterilfiltrerat");
  });

  it("låter nekade varningsord passera", () => {
    expect(scoreStrict({ isOrganic: true, production: "Spontanjäst, ingen dosage och utan filtrering. Ingen tillsatt jäst." }).pass).toBe(true);
    expect(scoreStrict({ isOrganic: true, production: "Naturlig jäst, brut nature." }).pass).toBe(true);
  });

  it("släpper igenom Systembolagets naturvinsmärkning med flagga, men inte med varningar", () => {
    expect(scoreStrict({ isNaturalWine: true, production: "Jäst i ståltank." }).reasons).toContain("bara Systembolagets märkning, granska noga");
    expect(scoreStrict({ isNaturalWine: true, production: "Jäst i ståltank." }).pass).toBe(true);
    expect(scoreStrict({ isNaturalWine: true, isOrganic: true, production: "Spontanjäst. Dosage 2 g/l." }).pass).toBe(false);
    expect(scoreStrict({ isNaturalWine: true, isOrganic: false, production: "Spontanjäst i amfora." })).toEqual({ pass: true, reasons: ["Systembolaget märker vinet som naturvin", "inte ekologiskt märkt av Systembolaget", '"spontan" i tillverkningen'] });
    expect(scoreStrict({ isNaturalWine: true, isOrganic: false, production: "Delvis spontanjäst." }).pass).toBe(false);
    expect(scoreStrict({ isNaturalWine: true, isOrganic: true, production: "Spontanjäst." })).toEqual({ pass: true, reasons: ["Systembolaget märker vinet som naturvin", "ekologiskt enligt Systembolaget", '"spontan" i tillverkningen'] });
  });
});

describe("scanAssortment", () => {
  it("läser inte om en färsk lista och lämnar kön orörd när tiden är slut", async () => {
    const now = "2026-12-16T01:00:00.000Z";
    const state = { ...emptyAssortment(), listedAt: "2026-12-15T01:00:00.000Z", queue: [{ nr: "123401", name: "Vin", producer: "P", wineType: "Rött vin", price: 199, launchDate: "" }] };
    const r = await scanAssortment(state, () => false, Date.now(), now);
    expect(r.listed).toBe(0);
    expect(r.state.queue).toHaveLength(1);
    expect(r.state.listedAt).toBe(state.listedAt);
  });

  it("hoppar över viner som redan finns på sajten", async () => {
    const state = { ...emptyAssortment(), listedAt: "2026-12-15T01:00:00.000Z", queue: [{ nr: "123401", name: "Vin", producer: "P", wineType: "Rött vin", price: 199, launchDate: "" }] };
    const r = await scanAssortment(state, (nr) => nr === "123401", Date.now(), "2026-12-16T01:00:00.000Z");
    expect(r.state.queue).toHaveLength(0);
  });
});

describe("addManualEntry", () => {
  const data = { productNumber: "7266001", productNameBold: "Earl D'Heilly Huberdeau", productNameThin: "Crémant de Bourgogne Rosé", producerName: "EARL D´Heilly Huberdeau", supplierName: "ExpertWine Naturvin", categoryLevel2: "Mousserande vin", priceInclVat: 259, productLaunchDate: "2026-04-13T00:00:00", images: [], isOrganic: true };

  it("lägger till vinet som kandidat med regelns skäl och tar bort det ur kön", () => {
    const state = { ...emptyAssortment(), queue: [{ nr: "7266001", name: "x", producer: "", wineType: "", price: 0, launchDate: "" }] };
    const r = addManualEntry(state, data, "2026-12-20T12:00:00.000Z")!;
    expect(r.entry).toMatchObject({ nr: "7266001", name: "Earl D'Heilly Huberdeau, Crémant de Bourgogne Rosé", supplier: "ExpertWine Naturvin", wineType: "Mousserande vin", price: 259, launchDate: "2026-04-13", status: "kandidat" });
    expect(r.entry.reasons).toEqual(["ekologiskt enligt Systembolaget", "inget om spontanjäsning", "klarar inte regeln", "tillagt för hand"]);
    expect(r.state.queue).toHaveLength(0);
    expect(r.state.entries).toHaveLength(1);
  });

  it("skriver aldrig över en befintlig post", () => {
    const first = addManualEntry(emptyAssortment(), data, "2026-12-20T12:00:00.000Z")!;
    expect(addManualEntry(first.state, data, "2026-12-21T12:00:00.000Z")).toBeNull();
  });
});
