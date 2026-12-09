import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import JsonLd from "@/components/JsonLd";
import { ALL, BarList, CompareBars, DivergingBars, NATURAL, TrendCard } from "@/components/siffror/Charts";
import CsvButton from "@/components/siffror/CsvButton";
import Explorer from "@/components/siffror/Explorer";
import Insights, { type Insight } from "@/components/siffror/Insights";
import { breadcrumbJsonLd, ogImages, publisherRef, SITE } from "@/lib/seo";
import { change, MIN_MOVER_LITERS, sbStats, trend, worldStats } from "@/lib/sbStats";

/*
  Vin i siffror: vad som säljs i Sverige, för den som skriver om vin. Underlaget är Systembolagets
  försäljning per artikel för hela vinsortimentet (data/systembolaget-statistik.json, framtagen med
  scripts/systembolaget-statistik.py), inte Naturvinstipsets eget urval, som är handplockat och inte
  säger något om marknaden. Naturvinet redovisas bara där det går att mäta: viner från vår lista som
  säljs på Systembolaget, som en nedre gräns. Världen kommer från OIV och IWSR (data/internationellt.json,
  avskrivet ur källorna med länk). Inga siffror är handskrivna i koden.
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
const liters = (x: number) => (x >= 1_000_000 ? `${(x / 1_000_000).toLocaleString("sv-SE", { maximumFractionDigits: x < 10_000_000 ? 2 : 1 })} miljoner liter` : `${f(x)} liter`);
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

function SbTable({ rows, label, year, first }: { rows: { name: string; country?: string; liters: [number, number]; share: number; change: number; trend?: number; series?: number[] }[]; label: string; year: number; first?: number }) {
  return (
    <Table head={[label, `Liter ${year}`, "Andel", `Mot ${year - 1}`, ...(first ? [`Sedan ${first}`] : [])]}>
      {rows.map((r) => (
        <tr key={`${r.name}|${r.country ?? ""}`} className="border-b border-[var(--rule-xs)] last:border-0 align-top">
          <td className="p-3 font-semibold">
            {r.name}
            {r.country && <span className="block text-xs font-normal text-[var(--muted)]">{r.country}</span>}
          </td>
          <td className="p-3 whitespace-nowrap">{f(r.liters[1])}</td>
          <td className="p-3 whitespace-nowrap">{pctFine(r.share)}</td>
          <td className="p-3 whitespace-nowrap">{r.liters[0] ? delta(r.change) : "ny"}</td>
          {first ? <td className="p-3 whitespace-nowrap">{r.series?.[0] ? delta(r.trend ?? 0) : "ny"}</td> : null}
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

const TOPICS = ["Trend", "Volym", "Pris", "Länder och regioner", "Stil och förpackning", "Naturvin", "Världen"];

export default function NumbersPage() {
  const sb = sbStats();
  const w = worldStats();
  const mhl = (x: number) => `${x.toLocaleString("sv-SE", { maximumFractionDigits: 1 })} miljoner hektoliter`;
  const worldUp = [...w.oiv.countries].sort((a, b) => b.change - a.change)[0];
  const worldDown = [...w.oiv.countries].sort((a, b) => a.change - b.change)[0];
  const [y0, y1] = sb.pair;
  const [yFirst, yLast] = sb.span;
  const bottle = sb.bottle[sb.bottle.length - 1];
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
  const span = `${yFirst} och ${yLast}`;
  const styleTrends = [...sb.styles].sort((a, b) => a.trend - b.trend);
  const bigCountryTrends = sb.countries.slice(0, 10).sort((a, b) => b.trend - a.trend);
  add({ topic: "Trend", source: "Systembolaget", href: "#trend", big: delta(sb.trend), text: `för vinförsäljningen på Systembolaget mellan ${span}, från ${liters(sb.series[0])} till ${liters(sb.total[1])}.${sb.series.every((v, i) => !i || v < sb.series[i - 1]) ? " Den har minskat varje år." : ""}` });
  add(sb.types.length > 0 && { topic: "Trend", source: "Systembolaget", href: "#trend", big: delta([...sb.types].sort((a, b) => a.trend - b.trend)[0].trend), text: `för ${lower([...sb.types].sort((a, b) => a.trend - b.trend)[0].name)} mellan ${span}, mest av färgerna. Mousserande ${(sb.types.find((t) => t.name === "Mousserande vin")?.trend ?? 0) < 0 ? "minskade bara" : "ökade"} ${unsigned(sb.types.find((t) => t.name === "Mousserande vin")?.trend ?? 0)}.` });
  add(styleTrends[0] && { topic: "Trend", source: "Systembolaget", href: "#trend", big: delta(styleTrends[0].trend), text: `för ${lower(styleTrends[0].name)} mellan ${span}. ${styleTrends.slice(1, 3).map((x) => `${x.name} ${delta(x.trend)}`).join(", ")}.` });
  add(bigCountryTrends[0] && bigCountryTrends[0].trend > 0 && { topic: "Trend", source: "Systembolaget", href: "#lander", big: delta(bigCountryTrends[0].trend), text: `för ${bigCountryTrends[0].name} mellan ${span}, mest av de tio största vinländerna, medan Italien ${(sb.countries.find((c) => c.name === "Italien")?.trend ?? 0) < 0 ? "minskade" : "ökade"} ${unsigned(sb.countries.find((c) => c.name === "Italien")?.trend ?? 0)}.` });
  add({ topic: "Trend", source: "Systembolaget", href: "#trend", big: delta(trend(sb.alcoholFreeSeries)), text: `för alkoholfritt vin mellan ${span}, medan vinet med alkohol minskade ${unsigned(sb.trend)}.` });
  add({ topic: "Trend", source: "Systembolaget", href: "#trend", big: `${pct(sb.organicShareSeries[0])} → ${pct(sb.organicShareSeries[sb.organicShareSeries.length - 1])}`, text: `Så har den ekologiska andelen av vinet förändrats mellan ${span}. Ekovinet har minskat ${unsigned(trend(sb.organicSeries))} i liter.` });
  add({ topic: "Volym", source: "Systembolaget", href: "#farg", big: delta(sb.change), text: `Så mycket ${sb.change < 0 ? "minskade" : "ökade"} vinförsäljningen på Systembolaget från ${y0} till ${y1}, till ${liters(sb.total[1])}.` });
  add(typesByChange.length > 1 && { topic: "Volym", source: "Systembolaget", href: "#farg", big: delta(typesByChange[0].change), text: `för ${lower(typesByChange[0].name)}, som ${typesByChange[0].change < 0 ? "tappade" : "ökade"} mest av färgerna. ${typesByChange[typesByChange.length - 1].name} klarade sig bäst med ${delta(typesByChange[typesByChange.length - 1].change)}.` });
  add(bottle?.median && { topic: "Pris", source: "Systembolaget", href: "#pris", big: kr(bottle.median), text: `kostar den typiska vinflaskan på Systembolaget. Hälften av alla liter i 75 cl-flaska säljs billigare, och bara ${pctFine(bottle.over200)} kostar 200 kr eller mer.` });
  add({ topic: "Pris", source: "Systembolaget", href: "#pris", big: pct(under100), text: `av allt vin säljs för under 100 kr räknat per 75 cl, boxar och flaskor tillsammans. Snittet är ${kr(sb.avgBottle[1])} per 75 cl.` });
  add({ topic: "Pris", source: "Systembolaget", href: "#pris", big: billions(sb.kronor[1]), text: `lade svenskarna ungefär på vin på Systembolaget ${y1}, uppskattat ur sålda liter och artiklarnas pris.` });
  add(down && { topic: "Länder och regioner", source: "Systembolaget", href: "#lander", big: delta(down.change), text: `för vin från ${down.name}, det största tappet bland länderna. Från ${liters(down.liters[0])} till ${liters(down.liters[1])}.` });
  add(bigUp[0] && { topic: "Länder och regioner", source: "Systembolaget", href: "#lander", big: delta(bigUp[0].change), text: `för ${bigUp[0].name}, som ökade mest av de åtta största vinländerna medan vinet i stort ${sb.change < 0 ? "minskade" : "ökade"}.${bigUp.length === 1 ? " Det är det enda av dem som ökade." : ""}` });
  add(valueGap && { topic: "Länder och regioner", source: "Systembolaget", href: "#varde", big: pct(valueGap.kronorShare), text: `av pengarna som läggs på vin går till ${valueGap.name}, men bara ${pct(valueGap.literShare)} av litrarna. Snittpriset är ${kr(valueGap.bottle)} per 75 cl.` });
  add(regionUp && regionUp.change > 0 && { topic: "Länder och regioner", source: "Systembolaget", href: "#regioner", big: delta(regionUp.change), text: `för ${regionUp.name} i ${regionUp.country}, den region som ökade mest av dem som säljer över ${f(MIN_MOVER_LITERS / 1_000_000)} miljon liter.` });
  for (const fc of sb.focus) add(fc.drivers.length > 0 && { topic: "Länder och regioner", source: "Systembolaget", href: `#${fc.region.toLowerCase()}`, big: delta(fc.change), text: `för ${fc.region} ${y1}. ${fc.drivers.length} produkter står för ${pct(fc.driversShare)} av ökningen, ${fc.drivers.every((t) => (t.bottle ?? 999) < 150) ? "alla för under 150 kr per 75 cl" : `bland dem ${fc.drivers[0].name}`}.` });
  add(sb.bib && { topic: "Stil och förpackning", source: "Systembolaget", href: "#forpackning", big: pct(sb.bib.share[1]), text: `av vinet säljs i bag-in-box, mot ${pct(sb.bib.share[0])} året innan. Boxvinet minskade ${unsigned(sb.bib.change)}.` });
  add({ topic: "Stil och förpackning", source: "Systembolaget", href: "#farg", big: pct(sb.organicShare[1]), text: `av vinet är ekologiskt märkt, mot ${pct(sb.organicShare[0])} året innan.` });
  add(sb.alcoholFreeWine[0] > 0 && { topic: "Stil och förpackning", source: "Systembolaget", href: "#farg", big: delta(rel(sb.alcoholFreeWine)), text: `för alkoholfritt vin, till ${liters(sb.alcoholFreeWine[1])}, medan vinet med alkohol ${sb.change < 0 ? "minskade" : "ökade"}.` });
  const style = (n: string) => sb.styles.find((x) => x.name === n);
  const [champ, prosecco] = [style("Champagne"), style("Prosecco")];
  add(champ && prosecco && { topic: "Stil och förpackning", source: "Systembolaget", href: "#farg", big: delta(prosecco.change), text: `för prosecco, medan champagnen ${champ.change >= 0 ? "ökade" : "minskade"} ${unsigned(champ.change)}. Glöggen ${sb.glogg[1] < sb.glogg[0] ? "minskade" : "ökade"} ${unsigned(rel(sb.glogg))}.` });
  add(sb.natural.liters[0] > 0 && { topic: "Naturvin", source: "Systembolaget", href: "#naturvin", big: delta(naturalChange), text: `för de naturviner på Systembolaget som vi har kunnat räkna, medan allt vin ${sb.change < 0 ? "minskade" : "ökade"} ${unsigned(sb.change)}.` });
  add({ topic: "Naturvin", source: "Systembolaget", href: "#naturvin", big: pctFine(sb.naturalShare), text: `av vinförsäljningen på Systembolaget är naturvin som vi kan mäta, ${liters(sb.natural.liters[1])}. Det verkliga talet är högre, eftersom Systembolaget inte märker naturvin.` });

  add({ topic: "Världen", source: "OIV", href: "#varlden", big: delta(w.oiv.consumptionChange), text: `för vinkonsumtionen i världen ${w.oiv.years[1]}, till ${mhl(w.oiv.consumption[1])}. Sedan 2018 har den minskat ${unsigned(w.oiv.consumptionSince2018)}. På Systembolaget var minskningen ${unsigned(sb.change)}.` });
  add(worldDown && { topic: "Världen", source: "OIV", href: "#varlden", big: delta(worldDown.change), text: `för vinkonsumtionen i ${worldDown.name}, mest av de stora marknaderna. Mest ökade ${worldUp.name}, ${delta(worldUp.change)}.` });
  add({ topic: "Världen", source: "OIV", href: "#varlden", big: pct(w.oiv.sparklingExports.valueShare), text: `av världens vinexport i kronor räknat är mousserande, men bara ${pct(w.oiv.sparklingExports.volumeShare)} av volymen.` });
  add({ topic: "Naturvin", source: "IWSR", href: "#naturvin", big: pct(w.iwsr.youngAlternativeConnection), text: `av de unga vindrickarna i ${w.iwsr.markets.length} stora marknader känner starkt för alternativa viner, enligt IWSR. Naturvin rankas som den största möjligheten bland dem.` });

  const url = `${SITE}/siffror`;
  const nav = [["#insikter", "Snabba insikter"], ["#vinet", "Vinet i Sverige"], ["#utforska", "Utforska datan"], ["#naturvin", "Naturvinet"], ["#varlden", "Vinet i världen"], ["#anvand", "Använd siffrorna"]];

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
          temporalCoverage: `${yFirst}/${yLast}`,
          keywords: ["vintrender", "vinförsäljning", "Systembolaget", "naturvin", "vinpriser", "bag-in-box", "ekologiskt vin"],
          variableMeasured: ["Försäljning i liter", "Uppskattad försäljning i kronor", "Antal artiklar", "Land", "Region", "Färg", "Förpackning", "Prisklass", "Ekologiskt"],
          isBasedOn: [
            { "@type": "Dataset", name: sb.source.name, url: sb.source.url, creator: { "@type": "Organization", name: "Systembolaget" } },
            { "@type": "Report", name: w.oiv.name, url: w.oiv.url, datePublished: w.oiv.published, creator: { "@type": "Organization", name: "OIV" } },
            { "@type": "Article", name: w.iwsr.name, url: w.iwsr.url, datePublished: w.iwsr.published, creator: { "@type": "Organization", name: "IWSR" } },
          ],
        },
        breadcrumbJsonLd([{ name: TITLE, path: "/siffror" }]),
      ]} />

      <div className="border-b-[3px] border-[var(--ink)] pt-16 pb-14 px-6">
        <div className="max-w-3xl mx-auto">
          <p className="inline-block self-start bg-[var(--accent)] text-[var(--fg)] border-2 border-[var(--ink)] text-sm font-bold px-2 py-0.5 mb-4">Data</p>
          <h1 className="text-5xl md:text-7xl mb-4">{TITLE}</h1>
          <p className="text-base text-[var(--muted)] leading-relaxed max-w-xl">
            Vad svenskarna köper för vin, ur Systembolagets försäljning av alla {f(sb.wine.articles[sb.wine.articles.length - 1])} vinartiklar som såldes {y1}: {liters(sb.total[1])}, jämfört med åren tillbaka till {yFirst}. Och var naturvinet står. För den som skriver om vin, fritt att använda.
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

        <Part id="vinet" eyebrow={`Systembolagets försäljning ${yFirst}–${yLast}`} title="Vinet i Sverige">
          <Lead>Sålda liter per artikel, sammanräknat. Vin är här rött, vitt, rosé och mousserande. Restauranger, webbutiker och resandeinförsel finns inte med.</Lead>

          <H3 id="trend">Fem år i siffror</H3>
          <Lead>Utvecklingen från {yFirst} till {yLast}. Andelarna visas som förändring i procentenheter. Hovra över en punkt för året. {yFirst} präglades av pandemins restriktioner för restauranger, så det året kan ligga högre än normalt.</Lead>
          <div className="mt-5 grid gap-3 grid-cols-2 sm:grid-cols-3">
            <TrendCard label="Allt vin" years={sb.years} values={sb.series} href="#farg" />
            {sb.types.map((t) => <TrendCard key={t.name} label={t.name} years={sb.years} values={t.series} href="#farg" />)}
            {sb.styles.map((t) => <TrendCard key={t.name} label={t.name} years={sb.years} values={t.series} href="#farg" />)}
            <TrendCard label="Alkoholfritt vin" years={sb.years} values={sb.alcoholFreeSeries} href="#farg" />
            <TrendCard label="Ekologiskt, andel" years={sb.years} values={sb.organicShareSeries} unit="andel" href="#farg" />
            {sb.bib && <TrendCard label="Bag-in-box, andel" years={sb.years} values={sb.bib.shareSeries} unit="andel" href="#forpackning" />}
          </div>
          <AsTable>
            <Table head={["", ...sb.years.map(String), `${yFirst}–${yLast}`]}>
              {[["Allt vin", sb.series], ...sb.types.map((t) => [t.name, t.series] as const), ...sb.styles.map((t) => [t.name, t.series] as const), ["Alkoholfritt vin", sb.alcoholFreeSeries], ["Ekologiskt", sb.organicSeries]].map(([name, v]) => (
                <tr key={name as string} className="border-b border-[var(--rule-xs)] last:border-0">
                  <td className="p-3 font-semibold">{name as string}</td>
                  {(v as number[]).map((x, i) => <td key={i} className="p-3 whitespace-nowrap">{f(Math.round(x / 1000))}</td>)}
                  <td className="p-3 whitespace-nowrap">{delta(trend(v as number[]))}</td>
                </tr>
              ))}
            </Table>
            <p className="text-xs text-[var(--muted)] mt-2">Tusental liter.</p>
            <CsvButton filename={`systembolaget-vin-${yFirst}-${yLast}.csv`} rows={[["", ...sb.years.map(String)], ["Allt vin", ...sb.series], ...sb.types.map((t) => [t.name, ...t.series]), ...sb.styles.map((t) => [t.name, ...t.series]), ["Alkoholfritt vin", ...sb.alcoholFreeSeries], ["Ekologiskt", ...sb.organicSeries], ...(sb.bib ? [["Bag-in-box", ...sb.packaging.find((p) => p.name === "Bag-in-box")!.series]] : [])]} />
          </AsTable>

          <H3 id="farg">Färger och stilar</H3>
          <Lead>Förändringen i sålda liter från {y0} till {y1}. Allt vin tillsammans: {delta(sb.change)}. Stilarna som prosecco och amarone är sökta på artikelns namn eller region.</Lead>
          <DivergingBars rows={[
            ...sb.types.map((t) => ({ label: t.name, value: t.change, tip: `${t.name}: ${liters(t.liters[1])} ${y1}, ${pctFine(t.share)} av allt vin, ${delta(t.change)}` })),
            ...sb.styles.map((x) => ({ label: x.name, value: x.change, tip: `${x.name}: ${liters(x.liters[1])} ${y1}, ${delta(x.change)}` })),
            { label: "Ekologiskt", value: rel(sb.organic), tip: `Ekologiskt märkt vin: ${liters(sb.organic[1])} ${y1}, ${pct(sb.organicShare[1])} av allt vin` },
            { label: "Alkoholfritt vin", value: rel(sb.alcoholFreeWine), tip: `Alkoholfritt vin: ${liters(sb.alcoholFreeWine[1])} ${y1}` },
            { label: "Glögg", value: rel(sb.glogg), tip: `Glögg och glühwein: ${liters(sb.glogg[1])} ${y1}` },
          ]} />
          <AsTable>
            <SbTable rows={sb.types} label="Färg" year={y1} first={yFirst} />
          </AsTable>

          <H3 id="pris">Vad vinet kostar</H3>
          <Lead>
            Andel av sålda liter per prisklass, med priset omräknat till 75 cl så att boxar och flaskor går att jämföra. Snittet är {kr(sb.avgBottle[1])} per 75 cl. Bland flaskorna på 75 cl kostar den typiska {bottle?.median ? kr(bottle.median) : "–"}.
          </Lead>
          <BarList color={ALL} unit="andel" rows={sb.bands.map((b) => ({ label: b.name, value: b.share, tip: `${b.name} per 75 cl: ${liters(b.liters[1])}, ${pctFine(b.share)} av allt vin, ${delta(b.change)} mot ${y0}` }))} />
          <AsTable>
            <SbTable rows={sb.bands} label="Pris per 75 cl" year={y1} first={yFirst} />
          </AsTable>

          <H3 id="lander">Länderna</H3>
          <Lead>Förändringen för de 15 största vinländerna.</Lead>
          <DivergingBars rows={sb.countries.slice(0, 15).map((c) => ({ label: c.name, value: c.change, tip: `${c.name}: ${liters(c.liters[1])} ${y1}, ${pctFine(c.share)} av allt vin, ${delta(c.change)}` }))} />
          <AsTable>
            <SbTable rows={sb.countries} label="Land" year={y1} first={yFirst} />
            <CsvButton filename={`systembolaget-vin-per-land-${y1}.csv`} rows={[["Land", ...sb.years.map((y) => `Liter ${y}`)], ...sb.countries.map((c) => [c.name, ...c.series])]} />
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
            <SbTable rows={sb.regions} label="Region" year={y1} first={yFirst} />
            <CsvButton filename={`systembolaget-vin-per-region-${y1}.csv`} rows={[["Region", "Land", ...sb.years.map((y) => `Liter ${y}`)], ...sb.regions.map((r) => [r.name, r.country, ...r.series])]} />
          </AsTable>

          {sb.focus.map((fc) => (
            <div key={fc.region}>
              <H3 id={fc.region.toLowerCase()}>{fc.region} {yFirst}–{yLast}</H3>
              <Lead>
                {fc.region} {fc.change >= 0 ? "ökade" : "minskade"} {unsigned(fc.change)} på Systembolaget {y1}, till {liters(fc.liters[1])}, och {fc.trend >= 0 ? "har ökat" : "har minskat"} {unsigned(fc.trend)} sedan {yFirst}.
                {fc.drivers.length > 0 && fc.growth > 0 && ` ${fc.drivers.length} produkter står för ${pct(fc.driversShare)} av ökningen ${y1}. ${fc.newArticles.count} produkter som inte sålde något ${y0} sålde ${liters(fc.newArticles.liters)} ${y1}.`}
              </Lead>
              <div className="mt-5 grid gap-3 grid-cols-2 sm:grid-cols-3">
                <TrendCard label={`${fc.region}, allt`} years={sb.years} values={fc.series} />
                {fc.types.filter((t) => t.series[0] >= 10_000 && t.series[t.series.length - 1] >= 10_000).map((t) => <TrendCard key={t.name} label={t.name} years={sb.years} values={t.series} />)}
              </div>

              <p className="text-sm font-bold text-[var(--ink)] mt-8">Andel av {fc.region}-vinet per prisklass, räknat per 75 cl</p>
              <CompareBars
                a={{ label: String(y0), color: ALL }}
                b={{ label: String(y1), color: NATURAL }}
                rows={fc.bands.filter((b) => b.share[0] + b.share[1] > 0.005).map((b) => ({ label: b.name, a: b.share[0], b: b.share[1] }))}
              />

              <p className="text-sm font-bold text-[var(--ink)] mt-8">Produkterna som {fc.growth >= 0 ? "ökade" : "förändrades"} mest {y1}</p>
              <Table head={["Vin", "Förpackning", "Pris per 75 cl", `Liter ${y0}`, `Liter ${y1}`, "Ökning"]}>
                {fc.top.filter((t) => t.added > 0).slice(0, 10).map((t) => (
                  <tr key={`${t.name}|${t.producer}|${t.volume}|${t.package}`} className="border-b border-[var(--rule-xs)] last:border-0 align-top">
                    <td className="p-3 font-semibold">{t.name}<span className="block text-xs font-normal text-[var(--muted)]">{t.producer}, {t.origin}, {lower(t.type)}</span></td>
                    <td className="p-3 whitespace-nowrap">{t.package}{t.volume !== 750 ? `, ${f(t.volume / 1000)} l` : ""}</td>
                    <td className="p-3 whitespace-nowrap">{t.bottle ? kr(t.bottle) : "–"}</td>
                    <td className="p-3 whitespace-nowrap">{t.liters[0] ? f(t.liters[0]) : "–"}</td>
                    <td className="p-3 whitespace-nowrap">{f(t.liters[1])}</td>
                    <td className="p-3 whitespace-nowrap">+{f(t.added)}</td>
                  </tr>
                ))}
              </Table>
              <p className="text-xs text-[var(--muted)] mt-2">Namn och producent som i Systembolagets fil. En produkt är samma namn, producent, volym och förpackning, eftersom artikelnummer återanvänds. Priset är det senaste, omräknat till 75 cl.</p>
              <p id={`${fc.region.toLowerCase()}-tillfalligt`} className="scroll-mt-24 text-sm font-bold text-[var(--ink)] mt-10">{fc.region} i tillfälligt sortiment</p>
              <Lead>
                {fc.temporary.articles[fc.temporary.articles.length - 1]} {fc.region}-viner i tillfälligt sortiment och webblanseringar sålde något {y1}, mot {fc.temporary.articles[0]} {yFirst}
                {" "}och {Math.min(...fc.temporary.articles)} som lägst. De står för {pctFine(fc.temporary.share[fc.temporary.share.length - 1])} av alla sådana viner, mot {pctFine(fc.temporary.share[0])} {yFirst}.
                {" "}Mittenpriset var {kr(fc.temporary.medianPrice[fc.temporary.medianPrice.length - 1] ?? 0)} per 75 cl, mot {kr(fc.temporary.medianPrice[0] ?? 0)} {yFirst}.
              </Lead>
              <div className="mt-5 grid gap-3 grid-cols-2 sm:grid-cols-3">
                <TrendCard label="Antal viner" years={sb.years} values={fc.temporary.articles} unit="antal" />
                <TrendCard label="Andel av alla tillfälliga" years={sb.years} values={fc.temporary.share} unit="andel" />
                <TrendCard label="Sålda liter" years={sb.years} values={fc.temporary.liters} />
              </div>
              <AsTable label="Visa per år och prisklass">
                <Table head={["", ...sb.years.map(String)]}>
                  <tr className="border-b border-[var(--rule-xs)]"><td className="p-3 font-semibold">Viner</td>{fc.temporary.articles.map((a, i) => <td key={i} className="p-3">{a}</td>)}</tr>
                  <tr className="border-b border-[var(--rule-xs)]"><td className="p-3 font-semibold">Andel av alla tillfälliga</td>{fc.temporary.share.map((a, i) => <td key={i} className="p-3 whitespace-nowrap">{pctFine(a)}</td>)}</tr>
                  <tr className="border-b border-[var(--rule-xs)]"><td className="p-3 font-semibold">Liter</td>{fc.temporary.liters.map((a, i) => <td key={i} className="p-3 whitespace-nowrap">{f(a)}</td>)}</tr>
                  <tr className="border-b border-[var(--rule-xs)]"><td className="p-3 font-semibold">Mittenpris per 75 cl</td>{fc.temporary.medianPrice.map((a, i) => <td key={i} className="p-3 whitespace-nowrap">{a ? kr(a) : "–"}</td>)}</tr>
                  {fc.temporary.bands.filter((b) => b.articles.some(Boolean)).map((b) => (
                    <tr key={b.name} className="border-b border-[var(--rule-xs)] last:border-0"><td className="p-3 text-[var(--muted)]">{b.name}</td>{b.articles.map((a, i) => <td key={i} className="p-3">{a}</td>)}</tr>
                  ))}
                </Table>
                <p className="text-xs text-[var(--muted)] mt-2">Prisklasserna räknar antal viner, med priset omräknat till 75 cl.</p>
              </AsTable>
              {fc.temporary.top.length > 0 && (
                <>
                  <p className="text-sm font-bold text-[var(--ink)] mt-8">Mest sålda {fc.region} i tillfälligt sortiment {y1}</p>
                  <Table head={["Vin", "Pris", `Liter ${y1}`]}>
                    {fc.temporary.top.map((t) => (
                      <tr key={`${t.name}|${t.producer}|${t.volume}`} className="border-b border-[var(--rule-xs)] last:border-0 align-top">
                        <td className="p-3 font-semibold">{t.name}<span className="block text-xs font-normal text-[var(--muted)]">{t.producer}, {t.origin}, {lower(t.type)}</span></td>
                        <td className="p-3 whitespace-nowrap">{kr(t.price)}{t.volume !== 750 ? <span className="block text-xs text-[var(--muted)]">{f(t.volume / 10)} cl</span> : null}</td>
                        <td className="p-3 whitespace-nowrap">{f(t.liters)}</td>
                      </tr>
                    ))}
                  </Table>
                </>
              )}
              <CsvButton filename={`systembolaget-${fc.region.toLowerCase()}-${yFirst}-${yLast}.csv`} rows={[["Vin", "Producent", "Ursprung", "Färg", "Förpackning", "Volym ml", "Pris per 75 cl", ...sb.years.map((y) => `Liter ${y}`)], ...fc.top.map((t) => [t.name, t.producer, t.origin, t.type, t.package, t.volume, t.bottle ?? "", ...t.series])]} />
            </div>
          ))}

          <H3 id="forpackning">Förpackningarna</H3>
          <Lead>Andel av sålda liter {y1}.</Lead>
          <BarList color={ALL} unit="andel" rows={sb.packaging.slice(0, 8).map((p) => ({ label: p.name, value: p.share, tip: `${p.name}: ${liters(p.liters[1])} ${y1}, ${delta(p.change)}` }))} />
          <AsTable>
            <SbTable rows={sb.packaging} label="Förpackning" year={y1} first={yFirst} />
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
          <Explorer cube={sb.explorerCube} first={yFirst} year={y1} />
        </Part>

        <Part id="naturvin" eyebrow="Det som går att mäta" title="Naturvinet">
          <Lead>
            Det finns ingen officiell statistik över naturvin i Sverige. Systembolaget har ingen kategori för det, och webbutikerna redovisar ingen försäljning. Det vi kan mäta är de naturviner från vår lista som säljs på Systembolaget: {sb.natural.wines} viner som vi har kunnat para ihop med en artikel i försäljningsfilen. Siffran är därför en nedre gräns.
          </Lead>
          <Lead>
            {capital(liters(sb.natural.liters[1]))} såldes {y1}, {pctFine(sb.naturalShare)} av allt vin. Det är {delta(naturalChange)} mot {y0}, medan vinet i stort {sb.change < 0 ? "minskade" : "ökade"} {unsigned(sb.change)}. Bakåt i tiden säger siffran mindre, eftersom många av vinerna inte fanns på Systembolaget då: {liters(sb.natural.series[0])} {yFirst}.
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

          <H3 id="naturvin-varlden">Utanför Sverige</H3>
          <Lead>
            Inte heller internationellt finns någon heltäckande statistik för naturvin. Marknadsanalysföretaget IWSR mäter i stället hur stora möjligheterna är för hållbara, ekologiska och alternativa viner i {w.iwsr.markets.join(", ").replace(/, ([^,]*)$/, " och $1")}. Där rankas naturvin som den största möjligheten, och minst {pct(w.iwsr.youngAlternativeConnection)} av de regelbundna vindrickarna i generation Z och millenniegenerationen säger att de känner starkt för alternativa viner.
            {" "}Ekologiskt vin har ökat i volym, med {w.iwsr.organicVolumeCagr2019to2024.map((o) => `${delta(o.cagr)} om året i ${o.name}`).join(", ")} mellan 2019 och 2024. <a href={w.iwsr.url} className={link}>Källa: IWSR, {date(w.iwsr.published)}</a>.
          </Lead>
        </Part>

        <Part id="varlden" eyebrow={`OIV:s årsrapport för ${w.oiv.years[1]}`} title="Vinet i världen">
          <Lead>
            Världen drack {mhl(w.oiv.consumption[1])} vin {w.oiv.years[1]}, {delta(w.oiv.consumptionChange)} mot året innan och {unsigned(w.oiv.consumptionSince2018)} mindre än 2018. Produktionen var {mhl(w.oiv.production[1])} ({delta(w.oiv.productionChange)}), och exporten föll {unsigned(w.oiv.exportsVolumeChange)} i volym och {unsigned(w.oiv.exportsValueChange)} i värde, till {w.oiv.exportsValueBnEur[1].toLocaleString("sv-SE")} miljarder euro. Vinodlingarna i världen krympte för sjätte året i rad, till {w.oiv.vineyardMha.toLocaleString("sv-SE")} miljoner hektar.
          </Lead>

          <H3 id="varlden-lander">Konsumtionen i de stora marknaderna</H3>
          <Lead>Förändringen från {w.oiv.years[0]} till {w.oiv.years[1]} enligt OIV, och försäljningen på Systembolaget i liter som jämförelse. OIV räknar konsumtion som produktion plus import minus export, så siffrorna är inte mätta på samma sätt.</Lead>
          <DivergingBars rows={[
            { label: "Världen", value: w.oiv.consumptionChange, tip: `Världen: ${mhl(w.oiv.consumption[1])} ${w.oiv.years[1]}` },
            { label: "Sverige", sub: "Systembolaget", value: sb.change, tip: `Sverige, sålda liter på Systembolaget: ${liters(sb.total[1])} ${y1}` },
            ...w.oiv.countries.map((c) => ({ label: c.name, value: c.change, tip: `${c.name}: ${mhl(c.mhl[1])} ${w.oiv.years[1]}, ${delta(c.change)}` })),
          ]} />
          <AsTable>
            <Table head={["Land", `${w.oiv.years[0]}, mhl`, `${w.oiv.years[1]}, mhl`, "Förändring"]}>
              {w.oiv.countries.map((c) => (
                <tr key={c.name} className="border-b border-[var(--rule-xs)] last:border-0">
                  <td className="p-3 font-semibold">{c.name}</td>
                  <td className="p-3">{c.mhl[0].toLocaleString("sv-SE")}</td>
                  <td className="p-3">{c.mhl[1].toLocaleString("sv-SE")}</td>
                  <td className="p-3 whitespace-nowrap">{delta(c.change)}</td>
                </tr>
              ))}
            </Table>
          </AsTable>
          <p className="text-sm text-[var(--muted)] mt-4">
            Källa: <a href={w.oiv.url} className={link}>{w.oiv.name}</a>, {date(w.oiv.published)}. Sverige finns inte med i OIV:s tabell, som tar med länder som dricker minst 2 miljoner hektoliter.
          </p>
        </Part>

        <section id="metod" className="scroll-mt-24 mt-20 pt-12 border-t-[3px] border-[var(--ink)]">
          <h2 className="text-3xl md:text-4xl">Så har vi räknat</h2>
          <div className="text-[var(--muted)] leading-relaxed mt-3 space-y-3">
            <p>
              Underlaget är Systembolagets filer med försäljning per artikel för {yFirst}–{yLast}, som de publicerar på <a href={sb.source.url} className={link}>omsystembolaget.se</a>. Den innehåller varje artikel som sålts, med land, region, förpackning, pris, ekologisk märkning och sålda liter. Vi räknade ihop den {date(sb.source.generated)}.
            </p>
            <p>
              Vin är rött, vitt, rosé och mousserande. Starkvin, glögg, sake och liknande räknas inte, utom där glöggen nämns för sig. Regioner där Systembolaget bara anger landet räknas inte som regioner.
            </p>
            <p>
              Priset är artikelns pris när Systembolaget tog fram listan, inte årets genomsnittspris. Prisklasserna räknar om priset till 75 cl, så att en box på 3 liter och en flaska jämförs på samma sätt. Kronorna är uppskattade: sålda liter gånger artikelns literpris. De visar storleksordningen, inte Systembolagets omsättning. Den typiska flaskan är medianen bland flaskor på 75 cl, vägd efter sålda liter.
            </p>
            <p>
              Världssiffrorna är OIV:s, ur rapporten om vinsektorn {w.oiv.years[1]} som publicerades {date(w.oiv.published)}, och IWSR:s, ur deras analys av alternativa viner från {date(w.iwsr.published)}. Vi har skrivit av dem med länk och inte räknat om dem.
            </p>
            <p>
              Försäljningsfilen anger inte om en artikel ingår i fast, tillfälligt eller beställningssortiment. Tillfälligt sortiment räknar vi därför som artiklar i Systembolagets 9-serie, alltså sjusiffriga artikelnummer som börjar på 9. Vi kontrollerade det mot Systembolagets produktsidor i december 2026: av 302 sådana artiklar var 266 tillfälligt sortiment, 10 webblanseringar, 25 beställningssortiment och 1 fast sortiment. Siffran räknar viner som sålde något under året, inte bara de som lanserades då.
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
          <p className="mt-3 text-sm text-[var(--muted)]">
            För världssiffrorna, nämn gärna OIV eller IWSR som källa.
          </p>
        </div>
      </div>
    </div>
  );
}
