import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import JsonLd from "@/components/JsonLd";
import { ALL, BarList, CompareBars, DivergingBars, NATURAL } from "@/components/siffror/Charts";
import CsvButton from "@/components/siffror/CsvButton";
import Explorer from "@/components/siffror/Explorer";
import Insights, { type Insight } from "@/components/siffror/Insights";
import { breadcrumbJsonLd, ogImages, publisherRef, SITE } from "@/lib/seo";
import { change, MIN_MOVER_LITERS, sbStats } from "@/lib/sbStats";

/*
  Vin i siffror: vad som säljs i Sverige, för den som skriver om vin. Underlaget är Systembolagets
  försäljning per artikel för hela vinsortimentet (data/systembolaget-statistik.json, framtagen med
  scripts/systembolaget-statistik.py), inte Naturvinstipsets eget urval, som är handplockat och inte
  säger något om marknaden. Naturvinet redovisas bara där det går att mäta: viner från vår lista som
  säljs på Systembolaget, som en nedre gräns. Inga siffror är handskrivna.
*/

const TITLE = "Vin i siffror";
const DESCRIPTION = "Vad svenskarna köper för vin: försäljningen på Systembolaget per färg, land, region, prisklass och förpackning, och var naturvinet står. Diagram, tabeller och data att ladda ner. Fritt att använda.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/siffror" },
  openGraph: {
    images: ogImages(TITLE, "Vintrender i Sverige, ur Systembolagets försäljning"),
    title: `${TITLE} – Naturvinstipset`,
    description: DESCRIPTION,
    url: `${SITE}/siffror`,
  },
};

const f = (x: number) => x.toLocaleString("sv-SE", { maximumFractionDigits: 1 });
const kr = (x: number) => `${f(Math.round(x))} kr`;
const pct = (x: number) => `${Math.round(x * 100)} %`;
/** +5,5 % eller −3,7 % */
const delta = (x: number) => `${x >= 0 ? "+" : "−"}${Math.abs(x * 100).toLocaleString("sv-SE", { maximumFractionDigits: 1, minimumFractionDigits: 1 })} %`;
const unsigned = (x: number) => delta(x).replace(/^[+−]/, "");
/** 196,8 miljoner liter, 95 790 liter */
const liters = (x: number) => (x >= 1_000_000 ? `${(x / 1_000_000).toLocaleString("sv-SE", { maximumFractionDigits: 1 })} miljoner liter` : `${f(x)} liter`);
const billions = (x: number) => `${(x / 1e9).toLocaleString("sv-SE", { maximumFractionDigits: 1 })} mdr kr`;
const pctFine = (x: number) => `${(x * 100).toLocaleString("sv-SE", { maximumFractionDigits: x < 0.01 ? 2 : 1 })} %`;
const date = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("sv-SE", { day: "numeric", month: "long", year: "numeric" });
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

const link = "underline underline-offset-2 decoration-2 hover:text-[var(--accent)]";

function Table({ head, children }: { head: string[]; children: ReactNode }) {
  return (
    <div className="mt-3 overflow-x-auto border-2 border-[var(--ink)] bg-[var(--paper)]">
      <table className="w-full min-w-[30rem] text-sm">
        <thead>
          <tr className="text-left border-b-2 border-[var(--ink)]">
            {head.map((h, i) => <th key={h} className={`p-3 font-bold text-[var(--ink)] ${i ? "" : "w-2/5"}`}>{h}</th>)}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

/** Tabellen bakom ett diagram, hopfälld så att sidan går att skumma. */
function AsTable({ children, label = "Visa som tabell" }: { children: ReactNode; label?: string }) {
  return (
    <details className="mt-4 group">
      <summary className="cursor-pointer text-sm font-bold text-[var(--ink)] hover:text-[var(--accent)] list-none">
        <span className="group-open:hidden">+ {label}</span><span className="hidden group-open:inline">– Dölj tabellen</span>
      </summary>
      {children}
    </details>
  );
}

function SbTable({ rows, label, year }: { rows: { name: string; country?: string; liters: [number, number]; share: number; change: number }[]; label: string; year: number }) {
  return (
    <Table head={[label, `Liter ${year}`, "Andel", "Förändring"]}>
      {rows.map((r) => (
        <tr key={`${r.name}|${r.country ?? ""}`} className="border-b border-[var(--rule-xs)] last:border-0 align-top">
          <td className="p-3 font-semibold">
            {r.name}
            {r.country && <span className="block text-xs font-normal text-[var(--muted)]">{r.country}</span>}
          </td>
          <td className="p-3 whitespace-nowrap">{f(r.liters[1])}</td>
          <td className="p-3 whitespace-nowrap">{pctFine(r.share)}</td>
          <td className="p-3 whitespace-nowrap">{r.liters[0] ? delta(r.change) : "ny"}</td>
        </tr>
      ))}
    </Table>
  );
}

function Part({ id, eyebrow, title, children }: { id: string; eyebrow: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 mt-20 pt-12 border-t-[3px] border-[var(--ink)] first:mt-0 first:pt-0 first:border-0">
      <p className="text-sm font-bold uppercase tracking-wider text-[var(--muted)]">{eyebrow}</p>
      <h2 className="text-4xl md:text-5xl mt-1">{title}</h2>
      {children}
    </section>
  );
}

function H3({ id, children }: { id?: string; children: ReactNode }) {
  return <h3 id={id} className="scroll-mt-24 text-2xl md:text-3xl mt-14 font-[family-name:var(--font-display)] font-black uppercase text-[var(--ink)]">{children}</h3>;
}

function Lead({ children }: { children: ReactNode }) {
  return <p className="text-[var(--muted)] leading-relaxed mt-2">{children}</p>;
}

const TOPICS = ["Volym", "Pris", "Länder och regioner", "Stil och förpackning", "Naturvin"];

export default function NumbersPage() {
  const sb = sbStats();
  const [y0, y1] = sb.years;
  const bottle = sb.bottle[1];
  const rel = (p: [number, number]) => change(p);
  const naturalChange = rel(sb.natural.liters);
  const under100 = sb.bands.filter((_, i) => (sb.cube.bands[i + 1] ?? Infinity) <= 100).reduce((a, b) => a + b.share, 0);
  const typesByChange = [...sb.types].sort((a, b) => a.change - b.change);
  const bigCountries = sb.countries.slice(0, 8);
  const bigUp = bigCountries.filter((c) => c.change > 0).sort((a, b) => b.change - a.change);
  const valueGap = [...sb.countryValue].sort((a, b) => (b.kronorShare - b.literShare) - (a.kronorShare - a.literShare))[0];
  const down = sb.countryMovers.down[0];
  const regionUp = sb.regionMovers.up[0];

  const insights: Insight[] = [];
  const add = (i: Insight | false | 0 | undefined | null) => { if (i) insights.push(i); };
  add({ topic: "Volym", source: "Systembolaget", href: "#farg", big: delta(sb.change), text: `Så mycket ${sb.change < 0 ? "minskade" : "ökade"} vinförsäljningen på Systembolaget från ${y0} till ${y1}, till ${liters(sb.wine.liters[1])}.` });
  add(typesByChange.length > 1 && { topic: "Volym", source: "Systembolaget", href: "#farg", big: delta(typesByChange[0].change), text: `för ${lower(typesByChange[0].name)}, som ${typesByChange[0].change < 0 ? "tappade" : "ökade"} mest av färgerna. ${typesByChange[typesByChange.length - 1].name} klarade sig bäst med ${delta(typesByChange[typesByChange.length - 1].change)}.` });
  add(bottle?.median && { topic: "Pris", source: "Systembolaget", href: "#pris", big: kr(bottle.median), text: `kostar den typiska vinflaskan på Systembolaget. Hälften av alla liter i 75 cl-flaska säljs billigare, och bara ${pctFine(bottle.over200)} kostar 200 kr eller mer.` });
  add({ topic: "Pris", source: "Systembolaget", href: "#pris", big: pct(under100), text: `av allt vin säljs för under 100 kr räknat per 75 cl, boxar och flaskor tillsammans. Snittet är ${kr(sb.avgBottle[1])} per 75 cl.` });
  add({ topic: "Pris", source: "Systembolaget", href: "#pris", big: billions(sb.kronor[1]), text: `lade svenskarna ungefär på vin på Systembolaget ${y1}, uppskattat ur sålda liter och artiklarnas pris.` });
  add(down && { topic: "Länder och regioner", source: "Systembolaget", href: "#lander", big: delta(down.change), text: `för vin från ${down.name}, det största tappet bland länderna. Från ${liters(down.liters[0])} till ${liters(down.liters[1])}.` });
  add(bigUp[0] && { topic: "Länder och regioner", source: "Systembolaget", href: "#lander", big: delta(bigUp[0].change), text: `för ${bigUp[0].name}, som ökade mest av de åtta största vinländerna medan vinet i stort ${sb.change < 0 ? "minskade" : "ökade"}.${bigUp.length === 1 ? " Det är det enda av dem som ökade." : ""}` });
  add(valueGap && { topic: "Länder och regioner", source: "Systembolaget", href: "#varde", big: pct(valueGap.kronorShare), text: `av pengarna som läggs på vin går till ${valueGap.name}, men bara ${pct(valueGap.literShare)} av litrarna. Snittpriset är ${kr(valueGap.bottle)} per 75 cl.` });
  add(regionUp && regionUp.change > 0 && { topic: "Länder och regioner", source: "Systembolaget", href: "#regioner", big: delta(regionUp.change), text: `för ${regionUp.name} i ${regionUp.country}, den region som ökade mest av dem som säljer över ${f(MIN_MOVER_LITERS / 1_000_000)} miljon liter.` });
  add(sb.bib && { topic: "Stil och förpackning", source: "Systembolaget", href: "#forpackning", big: pct(sb.bib.share[1]), text: `av vinet säljs i bag-in-box, mot ${pct(sb.bib.share[0])} året innan. Boxvinet minskade ${unsigned(sb.bib.change)}.` });
  add({ topic: "Stil och förpackning", source: "Systembolaget", href: "#farg", big: pct(sb.organicShare[1]), text: `av vinet är ekologiskt märkt, mot ${pct(sb.organicShare[0])} året innan.` });
  add(sb.alcoholFreeWine[0] > 0 && { topic: "Stil och förpackning", source: "Systembolaget", href: "#farg", big: delta(rel(sb.alcoholFreeWine)), text: `för alkoholfritt vin, till ${liters(sb.alcoholFreeWine[1])}, medan vinet med alkohol ${sb.change < 0 ? "minskade" : "ökade"}.` });
  add(sb.champagne[0] > 0 && { topic: "Stil och förpackning", source: "Systembolaget", href: "#farg", big: delta(rel(sb.champagne)), text: `för champagne. Glöggen ${sb.glogg[1] < sb.glogg[0] ? "minskade" : "ökade"} ${unsigned(rel(sb.glogg))}.` });
  add(sb.natural.liters[0] > 0 && { topic: "Naturvin", source: "Systembolaget", href: "#naturvin", big: delta(naturalChange), text: `för de naturviner på Systembolaget som vi har kunnat räkna, medan allt vin ${sb.change < 0 ? "minskade" : "ökade"} ${unsigned(sb.change)}.` });
  add({ topic: "Naturvin", source: "Systembolaget", href: "#naturvin", big: pctFine(sb.naturalShare), text: `av vinförsäljningen på Systembolaget är naturvin som vi kan mäta, ${liters(sb.natural.liters[1])}. Det verkliga talet är högre, eftersom Systembolaget inte märker naturvin.` });

  const url = `${SITE}/siffror`;
  const nav = [["#insikter", "Snabba insikter"], ["#vinet", "Vinet i Sverige"], ["#utforska", "Utforska datan"], ["#naturvin", "Naturvinet"], ["#anvand", "Använd siffrorna"]];

  return (
    <div>
      <JsonLd data={[
        {
          "@context": "https://schema.org",
          "@type": "Dataset",
          name: TITLE,
          description: DESCRIPTION,
          url,
          inLanguage: "sv",
          dateModified: sb.source.generated,
          creator: publisherRef,
          publisher: publisherRef,
          isAccessibleForFree: true,
          license: "https://creativecommons.org/licenses/by/4.0/",
          spatialCoverage: { "@type": "Place", name: "Sverige" },
          temporalCoverage: `${y0}/${y1}`,
          keywords: ["vintrender", "vinförsäljning", "Systembolaget", "naturvin", "vinpriser", "bag-in-box", "ekologiskt vin"],
          variableMeasured: ["Försäljning i liter", "Uppskattad försäljning i kronor", "Antal artiklar", "Land", "Region", "Färg", "Förpackning", "Prisklass", "Ekologiskt"],
          isBasedOn: { "@type": "Dataset", name: sb.source.name, url: sb.source.url, creator: { "@type": "Organization", name: "Systembolaget" } },
        },
        breadcrumbJsonLd([{ name: TITLE, path: "/siffror" }]),
      ]} />

      <div className="border-b-[3px] border-[var(--ink)] pt-16 pb-14 px-6">
        <div className="max-w-3xl mx-auto">
          <p className="inline-block self-start bg-[var(--accent)] text-[var(--fg)] border-2 border-[var(--ink)] text-sm font-bold px-2 py-0.5 mb-4">Data</p>
          <h1 className="text-5xl md:text-7xl mb-4">{TITLE}</h1>
          <p className="text-base text-[var(--muted)] leading-relaxed max-w-xl">
            Vad svenskarna köper för vin, ur Systembolagets försäljning av alla {f(sb.wine.articles[1])} vinartiklar som såldes {y1}: {liters(sb.wine.liters[1])}, jämfört med {y0}. Och var naturvinet står. För den som skriver om vin, fritt att använda.
          </p>
          <nav className="flex flex-wrap gap-2 mt-6 text-sm font-bold" aria-label="På sidan">
            {nav.map(([href, label]) => (
              <a key={href} href={href} className="border-2 border-[var(--ink)] text-[var(--ink)] px-4 py-2 rounded-full hover:bg-[var(--ink)] hover:text-[var(--paper)] transition-colors">{label}</a>
            ))}
          </nav>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-6 py-12">
        <Part id="insikter" eyebrow="Kort sagt" title="Snabba insikter">
          <Lead>Räknat ur försäljningsdatan. Välj ett ämne, och klicka på en insikt för att se siffrorna bakom.</Lead>
          <Insights insights={insights} topics={TOPICS} />
        </Part>

        <Part id="vinet" eyebrow={`Systembolagets försäljning ${y0}–${y1}`} title="Vinet i Sverige">
          <Lead>Sålda liter per artikel, sammanräknat. Vin är här rött, vitt, rosé och mousserande. Restauranger, webbutiker och resandeinförsel finns inte med.</Lead>

          <H3 id="farg">Färger och stilar</H3>
          <Lead>Förändringen i sålda liter från {y0} till {y1}. Allt vin tillsammans: {delta(sb.change)}.</Lead>
          <DivergingBars rows={[
            ...sb.types.map((t) => ({ label: t.name, value: t.change, tip: `${t.name}: ${liters(t.liters[1])} ${y1}, ${pctFine(t.share)} av allt vin, ${delta(t.change)}` })),
            { label: "Champagne", value: rel(sb.champagne), tip: `Champagne: ${liters(sb.champagne[1])} ${y1}, ${delta(rel(sb.champagne))}` },
            { label: "Ekologiskt", value: rel(sb.organic), tip: `Ekologiskt märkt vin: ${liters(sb.organic[1])} ${y1}, ${pct(sb.organicShare[1])} av allt vin` },
            { label: "Alkoholfritt vin", value: rel(sb.alcoholFreeWine), tip: `Alkoholfritt vin: ${liters(sb.alcoholFreeWine[1])} ${y1}` },
            { label: "Glögg", value: rel(sb.glogg), tip: `Glögg och glühwein: ${liters(sb.glogg[1])} ${y1}` },
          ]} />
          <AsTable>
            <SbTable rows={sb.types} label="Färg" year={y1} />
          </AsTable>

          <H3 id="pris">Vad vinet kostar</H3>
          <Lead>
            Andel av sålda liter per prisklass, med priset omräknat till 75 cl så att boxar och flaskor går att jämföra. Snittet är {kr(sb.avgBottle[1])} per 75 cl. Bland flaskorna på 75 cl kostar den typiska {bottle?.median ? kr(bottle.median) : "–"}.
          </Lead>
          <BarList color={ALL} unit="andel" rows={sb.bands.map((b) => ({ label: b.name, value: b.share, tip: `${b.name} per 75 cl: ${liters(b.liters[1])}, ${pctFine(b.share)} av allt vin, ${delta(b.change)} mot ${y0}` }))} />
          <AsTable>
            <SbTable rows={sb.bands} label="Pris per 75 cl" year={y1} />
          </AsTable>

          <H3 id="lander">Länderna</H3>
          <Lead>Förändringen för de 15 största vinländerna.</Lead>
          <DivergingBars rows={sb.countries.slice(0, 15).map((c) => ({ label: c.name, value: c.change, tip: `${c.name}: ${liters(c.liters[1])} ${y1}, ${pctFine(c.share)} av allt vin, ${delta(c.change)}` }))} />
          <AsTable>
            <SbTable rows={sb.countries} label="Land" year={y1} />
            <CsvButton filename={`systembolaget-vin-per-land-${y1}.csv`} rows={[["Land", `Liter ${y0}`, `Liter ${y1}`, "Förändring"], ...sb.countries.map((c) => [c.name, c.liters[0], c.liters[1], Math.round(c.change * 1000) / 1000])]} />
          </AsTable>

          <H3 id="varde">Liter eller kronor</H3>
          <Lead>Landets andel av sålda liter bredvid andelen av pengarna, uppskattat ur artiklarnas pris. Länder med dyrare vin tar en större del av kronorna än av litrarna.</Lead>
          <CompareBars
            a={{ label: "Andel av litrarna", color: ALL }}
            b={{ label: "Andel av kronorna", color: NATURAL }}
            rows={sb.countryValue.map((c) => ({ label: c.name, a: c.literShare, b: c.kronorShare }))}
          />
          <AsTable>
            <Table head={["Land", "Andel liter", "Andel kronor", "Snittpris 75 cl", "Ekologiskt"]}>
              {sb.countryValue.map((c) => (
                <tr key={c.name} className="border-b border-[var(--rule-xs)] last:border-0">
                  <td className="p-3 font-semibold">{c.name}</td>
                  <td className="p-3 whitespace-nowrap">{pctFine(c.literShare)}</td>
                  <td className="p-3 whitespace-nowrap">{pctFine(c.kronorShare)}</td>
                  <td className="p-3 whitespace-nowrap">{kr(c.bottle)}</td>
                  <td className="p-3 whitespace-nowrap">{pct(c.organic)}</td>
                </tr>
              ))}
            </Table>
          </AsTable>

          <H3 id="regioner">Vinnare och förlorare</H3>
          <Lead>Regionerna som ökade och minskade mest, bland dem som sålde minst {f(MIN_MOVER_LITERS / 1_000_000)} miljon liter {y1}.</Lead>
          <DivergingBars rows={[...sb.regionMovers.up, ...sb.regionMovers.down.slice().reverse()].map((r) => ({ label: r.name, sub: r.country, value: r.change, tip: `${r.name}, ${r.country}: ${liters(r.liters[1])} ${y1}, ${delta(r.change)}` }))} />
          <AsTable label="Visa alla regioner">
            <SbTable rows={sb.regions} label="Region" year={y1} />
            <CsvButton filename={`systembolaget-vin-per-region-${y1}.csv`} rows={[["Region", "Land", `Liter ${y0}`, `Liter ${y1}`, "Förändring"], ...sb.regions.map((r) => [r.name, r.country, r.liters[0], r.liters[1], Math.round(r.change * 1000) / 1000])]} />
          </AsTable>

          <H3 id="forpackning">Förpackningarna</H3>
          <Lead>Andel av sålda liter {y1}.</Lead>
          <BarList color={ALL} unit="andel" rows={sb.packaging.slice(0, 8).map((p) => ({ label: p.name, value: p.share, tip: `${p.name}: ${liters(p.liters[1])} ${y1}, ${delta(p.change)}` }))} />
          <AsTable>
            <SbTable rows={sb.packaging} label="Förpackning" year={y1} />
          </AsTable>

          <H3 id="topp">Mest sålda vinerna {y1}</H3>
          <Table head={["Vin", "Förpackning", `Liter ${y1}`]}>
            {sb.top.map((t) => (
              <tr key={`${t.producer}|${t.name}`} className="border-b border-[var(--rule-xs)] last:border-0 align-top">
                <td className="p-3 font-semibold">{t.name}<span className="block text-xs font-normal text-[var(--muted)]">{t.producer}, {t.country}</span></td>
                <td className="p-3">{t.package}</td>
                <td className="p-3 whitespace-nowrap">{f(t.liters)}</td>
              </tr>
            ))}
          </Table>
        </Part>

        <Part id="utforska" eyebrow="Gräv själv" title="Utforska datan">
          <Lead>Allt vin på Systembolaget {y1}. Välj vad du vill gruppera efter och klicka dig nedåt: ett land, sedan färgerna i landet, sedan prisklasserna. Sortera på valfri kolumn och ladda ner det du hittat.</Lead>
          <Explorer cube={sb.cube} year={y1} />
        </Part>

        <Part id="naturvin" eyebrow="Det som går att mäta" title="Naturvinet">
          <Lead>
            Det finns ingen officiell statistik över naturvin i Sverige. Systembolaget har ingen kategori för det, och webbutikerna redovisar ingen försäljning. Det vi kan mäta är de naturviner från vår lista som säljs på Systembolaget: {sb.natural.wines} viner som vi har kunnat para ihop med en artikel i försäljningsfilen. Siffran är därför en nedre gräns.
          </Lead>
          <Lead>
            {capital(liters(sb.natural.liters[1]))} såldes {y1}, {pctFine(sb.naturalShare)} av allt vin. Det är {delta(naturalChange)} mot {y0}, medan vinet i stort {sb.change < 0 ? "minskade" : "ökade"} {unsigned(sb.change)}.
          </Lead>
          <Table head={["Vin", `Liter ${y1}`, "Förändring"]}>
            {sb.natural.top.map((t) => (
              <tr key={t.slug} className="border-b border-[var(--rule-xs)] last:border-0 align-top">
                <td className="p-3 font-semibold"><Link href={`/viner/${t.slug}`} className={link}>{t.name}</Link><span className="block text-xs font-normal text-[var(--muted)]">{t.producer}</span></td>
                <td className="p-3 whitespace-nowrap">{f(t.liters[1])}</td>
                <td className="p-3 whitespace-nowrap">{t.liters[0] ? delta(rel(t.liters)) : "ny"}</td>
              </tr>
            ))}
          </Table>
        </Part>

        <section id="metod" className="scroll-mt-24 mt-20 pt-12 border-t-[3px] border-[var(--ink)]">
          <h2 className="text-3xl md:text-4xl">Så har vi räknat</h2>
          <div className="text-[var(--muted)] leading-relaxed mt-3 space-y-3">
            <p>
              Underlaget är Systembolagets fil med försäljning per artikel för {y0} och {y1}, som de publicerar på <a href={sb.source.url} className={link}>omsystembolaget.se</a>. Den innehåller varje artikel som sålts, med land, region, förpackning, pris, ekologisk märkning och sålda liter. Vi räknade ihop den {date(sb.source.generated)}.
            </p>
            <p>
              Vin är rött, vitt, rosé och mousserande. Starkvin, glögg, sake och liknande räknas inte, utom där glöggen nämns för sig. Regioner där Systembolaget bara anger landet räknas inte som regioner.
            </p>
            <p>
              Priset är artikelns pris när Systembolaget tog fram listan, inte årets genomsnittspris. Prisklasserna räknar om priset till 75 cl, så att en box på 3 liter och en flaska jämförs på samma sätt. Kronorna är uppskattade: sålda liter gånger artikelns literpris. De visar storleksordningen, inte Systembolagets omsättning. Den typiska flaskan är medianen bland flaskor på 75 cl, vägd efter sålda liter.
            </p>
            <p>
              Naturvinet är de viner på Naturvinstipsets lista som säljs på Systembolaget och som vi har kunnat para ihop med en artikel i filen den {date(sb.natural.checked)}. Ett vin räknas bara om namnet eller producenten stämmer med artikeln. Naturvin har ingen gemensam definition eller certifiering, och vår lista är ett urval: <Link href="/om-listan" className={link}>så väljer vi vinerna</Link>.
            </p>
          </div>
        </section>

        <div id="anvand" className="mt-14 scroll-mt-24 border-[3px] border-[var(--ink)] bg-[var(--paper)] p-6">
          <h2 className="text-2xl md:text-3xl">Använd siffrorna</h2>
          <p className="text-[var(--muted)] leading-relaxed mt-2">
            Siffrorna, diagrammen och tabellerna får användas fritt i artiklar, poddar, inlägg och föreläsningar. Nämn gärna Naturvinstipset som källa om ni gör det. Vill ni ha en siffra uppdelad på något annat sätt, eller en kommentar till en artikel? <Link href="/kontakt?amne=Siffror" className={link}>Skriv till oss</Link>.
          </p>
          <p className="mt-4 text-sm bg-[var(--bg)] border-2 border-[var(--ink)] p-4 break-words">
            Källa: Naturvinstipset, {TITLE.toLowerCase()}, ur Systembolagets försäljningsstatistik, {url}
          </p>
        </div>
      </div>
    </div>
  );
}
