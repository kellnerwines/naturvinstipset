import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { getWines } from "@/lib/blob";
import JsonLd from "@/components/JsonLd";
import { breadcrumbJsonLd, ogImages, publisherRef, SITE } from "@/lib/seo";
import { shopSlug } from "@/lib/shops";
import { MIN_ROW, numbers, type Row, type Summary, type Value } from "@/lib/siffror";
import { MIN_MOVER_LITERS, sbStats, type SbStats } from "@/lib/sbStats";

/*
  Vin i siffror: vad datan bakom Naturvinstipset visar om naturvinet som går att köpa i Sverige, och vad
  Systembolagets försäljningsstatistik visar om vinet i stort, för den som skriver om vin. Naturvinsdelen
  räknas ur de publicerade vinerna när sidan visas, Systembolagsdelen ur data/systembolaget-statistik.json.
  Inga siffror är handskrivna. Fritt att använda; vi ber bara att källan nämns.
*/

export const dynamic = "force-dynamic";

const TITLE = "Vin i siffror";
const DESCRIPTION = "Naturvinet i Sverige i siffror, och vad Systembolagets försäljning säger om vintrenderna: priser, länder, regioner, druvor och förpackningar. Fritt att använda.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/siffror" },
  openGraph: {
    images: ogImages(TITLE, "Naturvin och vintrender i Sverige"),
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
/** 196,8 miljoner liter, 95 790 liter */
const liters = (x: number) => (x >= 1_000_000 ? `${(x / 1_000_000).toLocaleString("sv-SE", { maximumFractionDigits: 1 })} miljoner liter` : `${f(x)} liter`);
const pctFine = (x: number) => `${(x * 100).toLocaleString("sv-SE", { maximumFractionDigits: x < 0.01 ? 2 : 1 })} %`;
const date = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("sv-SE", { day: "numeric", month: "long", year: "numeric" });
/** "Orange" → "orangevin", "Pét Nat" → "pét nat" */
const typeNoun = (t: string) => ({ Rött: "rött vin", Vitt: "vitt vin", Rosé: "rosévin", Orange: "orangevin", Mousserande: "mousserande vin", "Pét Nat": "pét nat" })[t] ?? t.toLowerCase();

const link = "underline underline-offset-2 decoration-2 hover:text-[var(--accent)]";

function WineLink({ x }: { x: Value }) {
  const year = x.w.year && x.w.year !== "NV" ? ` ${x.w.year}` : "";
  return <Link href={`/viner/${x.w.slug}`} className={link}>{x.w.producer}, {x.w.name}{year}</Link>;
}

function Price({ s }: { s: Summary | null }) {
  if (!s) return <>–</>;
  return (
    <>
      <span className="font-semibold whitespace-nowrap">{kr(s.median)}</span>
      {s.n > 1 && <span className="block text-xs text-[var(--muted)] whitespace-nowrap">{f(s.min)}–{f(s.max)}</span>}
    </>
  );
}

function Table({ head, children }: { head: string[]; children: ReactNode }) {
  return (
    <div className="mt-5 overflow-x-auto border-2 border-[var(--ink)] bg-[var(--paper)]">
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

function RowsTable({ rows, label, href }: { rows: Row[]; label: string; href?: (r: Row) => string | undefined }) {
  return (
    <Table head={[label, "Viner", "Andel", "Mittenpris"]}>
      {rows.map((r) => {
        const to = href?.(r);
        return (
          <tr key={`${r.name}|${r.sub ?? ""}`} className="border-b border-[var(--rule-xs)] last:border-0 align-top">
            <td className="p-3 font-semibold">
              {to ? <Link href={to} className={link}>{r.name}</Link> : r.name}
              {r.sub && <span className="block text-xs font-normal text-[var(--muted)]">{r.sub}</span>}
            </td>
            <td className="p-3">{r.count}</td>
            <td className="p-3 whitespace-nowrap">{pct(r.share)}</td>
            <td className="p-3"><Price s={r.price} /></td>
          </tr>
        );
      })}
    </Table>
  );
}

function Facts({ facts }: { facts: { big: string; text: ReactNode }[] }) {
  return (
    <div className="mt-6 grid gap-4 sm:grid-cols-2">
      {facts.map((x) => (
        <div key={x.big} className="border-2 border-[var(--ink)] bg-[var(--paper)] p-6">
          <p className="font-[family-name:var(--font-display)] font-black uppercase text-5xl leading-none text-[var(--ink)] break-words">{x.big}</p>
          <p className="text-[var(--muted)] leading-relaxed mt-3">{x.text}</p>
        </div>
      ))}
    </div>
  );
}

function H2({ children }: { children: ReactNode }) {
  return <h2 className="text-3xl md:text-4xl mt-16">{children}</h2>;
}

function Lead({ children }: { children: ReactNode }) {
  return <p className="text-[var(--muted)] leading-relaxed mt-2">{children}</p>;
}

export default async function NumbersPage() {
  const n = numbers(await getWines());
  const sb = sbStats();
  const [c1, c2, c3] = n.countries;
  const [g1, g2, g3] = n.grapes;
  const [r1, r2] = n.regions;
  const top = n.producers[0];

  const dearC = n.dearestCountry;

  const facts: { big: string; text: ReactNode }[] = [];
  if (n.count) {
    facts.push({
      big: pct(n.web.share),
      text: <>av naturvinerna går bara att köpa med hemleverans från en webbutik. På Systembolaget finns {n.sb.count} av {n.count}.{n.sb.price && n.web.price ? ` Mittenpriset är ${kr(n.sb.price.median)} på Systembolaget och ${kr(n.web.price.median)} hos webbutikerna.` : ""}</>,
    });
  }
  if (n.price) {
    facts.push({
      big: kr(n.price.median),
      text: <>är mittenpriset för en flaska naturvin i Sverige. {n.under(200)} av {n.priced} viner kostar under 200 kr och {n.under(300)} under 300 kr.</>,
    });
  }
  if (c1) {
    facts.push({
      big: pct(c1.share),
      text: <>av vinerna kommer från <Link href={`/land/${c1.slug}`} className={link}>{c1.name}</Link>{c2 ? <>. Därefter {c2.name} med {pct(c2.share)}{c3 ? <> och {c3.name} med {pct(c3.share)}</> : null}</> : null}. Totalt {n.countries.length} länder.</>,
    });
  }
  if (g1) {
    facts.push({
      big: g1.name,
      text: <>är den vanligaste druvan, i {g1.count} viner.{g2 && g3 ? <> Sedan kommer {g2.name} ({g2.count}) och {g3.name} ({g3.count}). Vi har hittat {n.grapes.length} olika druvor.</> : null}</>,
    });
  }
  if (n.dearestType && n.cheapestType && n.dearestType !== n.cheapestType) {
    facts.push({
      big: kr(n.dearestType.price!.median),
      text: <>är mittenpriset för {typeNoun(n.dearestType.name)}, den dyraste stilen. Billigast är {typeNoun(n.cheapestType.name)} med {kr(n.cheapestType.price!.median)}.</>,
    });
  }
  if (n.cheapestCountry && dearC && n.cheapestCountry !== dearC) {
    facts.push({
      big: kr(n.cheapestCountry.price!.median),
      text: <>är mittenpriset för naturvin från {n.cheapestCountry.name}, lägst bland länderna med minst {MIN_ROW} viner. Högst är {dearC.name} med {kr(dearC.price!.median)}.{dearC.top && dearC.top.count > dearC.count / 2 ? ` Där kommer ${dearC.top.count} av ${dearC.count} viner från samma producent, ${dearC.top.name}.` : ""}</>,
    });
  }
  if (n.blends.withGrapes) {
    facts.push({
      big: pct(n.blends.single / n.blends.withGrapes),
      text: <>av vinerna där vi vet druvorna är gjorda på en enda druva. {n.blends.blends} är blandningar.</>,
    });
  }
  if (n.commonYear) {
    facts.push({
      big: n.commonYear.year,
      text: <>är den vanligaste årgången, med {n.commonYear.count} viner. {n.nonVintage} viner har ingen årgång angiven.{n.oldest ? <> Äldst är <WineLink x={{ w: n.oldest, v: 0 }} />.</> : null}</>,
    });
  }
  if (top) {
    facts.push({
      big: f(n.producers.length),
      text: <>producenter står bakom vinerna. Flest har <Link href={`/producenter/${top.slug}`} className={link}>{top.name}</Link> med {top.count}.</>,
    });
  }

  const extremes: [string, ReactNode][] = [
    ...(n.cheapest ? [["Billigast", <><WineLink x={n.cheapest} />, {kr(n.cheapest.v)}</>] as [string, ReactNode]] : []),
    ...(n.dearest ? [["Dyrast", <><WineLink x={n.dearest} />, {kr(n.dearest.v)}</>] as [string, ReactNode]] : []),
    ...(n.oldest ? [["Äldst årgång", <WineLink key="o" x={{ w: n.oldest, v: 0 }} />] as [string, ReactNode]] : []),
    ...(top ? [["Flest viner från en producent", <><Link href={`/producenter/${top.slug}`} className={link}>{top.name}</Link>, {top.count} viner</>] as [string, ReactNode]] : []),
    ...(r1 ? [["Störst region", <>{r1.name}, {r1.sub}, {r1.count} viner{r2 ? `, före ${r2.name} med ${r2.count}` : ""}</>] as [string, ReactNode]] : []),
    ...(n.cheapestCountry ? [["Billigast land", <><Link href={`/land/${n.cheapestCountry.slug}`} className={link}>{n.cheapestCountry.name}</Link>, mittenpris {kr(n.cheapestCountry.price!.median)}</>] as [string, ReactNode]] : []),
  ];

  const url = `${SITE}/siffror`;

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
          ...(n.checked ? { dateModified: n.checked } : {}),
          creator: publisherRef,
          publisher: publisherRef,
          isAccessibleForFree: true,
          license: "https://creativecommons.org/licenses/by/4.0/",
          spatialCoverage: { "@type": "Place", name: "Sverige" },
          keywords: ["naturvin", "vinpriser", "Systembolaget", "druvor", "vinregioner"],
          variableMeasured: ["Pris i kronor", "Land", "Region", "Druva", "Färg", "Butik", "Importör", "Årgång", "Försäljning i liter", "Förpackning"],
          temporalCoverage: `${sb.years[0]}/${sb.years[1]}`,
          isBasedOn: { "@type": "Dataset", name: sb.source.name, url: sb.source.url, creator: { "@type": "Organization", name: "Systembolaget" } },
        },
        breadcrumbJsonLd([{ name: TITLE, path: "/siffror" }]),
      ]} />

      <div className="border-b-[3px] border-[var(--ink)] pt-16 pb-14 px-6">
        <div className="max-w-3xl mx-auto">
          <p className="inline-block self-start bg-[var(--accent)] text-[var(--fg)] border-2 border-[var(--ink)] text-sm font-bold px-2 py-0.5 mb-4">Data</p>
          <h1 className="text-5xl md:text-7xl mb-4">{TITLE}</h1>
          <p className="text-base text-[var(--muted)] leading-relaxed max-w-xl">
            Siffror för den som skriver om vin. Först naturvinet: de {n.count} naturviner från {n.producers.length} producenter som Naturvinstipset följer, på Systembolaget och hos {n.shops.filter((s) => s.web).length} webbutiker. Sedan allt vin på Systembolaget, ur deras försäljningsstatistik för {sb.years[0]} och {sb.years[1]}.
          </p>
          <nav className="flex flex-wrap gap-2 mt-6 text-sm font-bold">
            <a href="#naturvin" className="border-2 border-[var(--ink)] text-[var(--ink)] px-4 py-2 rounded-full hover:bg-[var(--ink)] hover:text-[var(--paper)] transition-colors">Naturvinet</a>
            <a href="#systembolaget" className="border-2 border-[var(--ink)] text-[var(--ink)] px-4 py-2 rounded-full hover:bg-[var(--ink)] hover:text-[var(--paper)] transition-colors">Allt vin på Systembolaget</a>
            <a href="#anvand" className="border-2 border-[var(--ink)] text-[var(--ink)] px-4 py-2 rounded-full hover:bg-[var(--ink)] hover:text-[var(--paper)] transition-colors">Använd siffrorna</a>
          </nav>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-6 py-12">
        <h2 id="naturvin" className="text-4xl md:text-5xl scroll-mt-24">Naturvinet i Sverige</h2>
        {n.checked && <Lead>Räknat ur Naturvinstipsets data. Priser och lager senast synkade {date(n.checked)}.</Lead>}
        <Facts facts={facts} />

        <H2>Per färg</H2>
        <Lead>Mittenpriset (medianen) och spannet från billigaste till dyraste flaskan.</Lead>
        <Table head={["Färg", "Viner", "Andel", "Mittenpris"]}>
          {n.types.map((t) => (
            <tr key={t.name} className="border-b border-[var(--rule-xs)] last:border-0 align-top">
              <td className="p-3 font-semibold">{t.name}</td>
              <td className="p-3">{t.count}</td>
              <td className="p-3 whitespace-nowrap">{pct(t.share)}</td>
              <td className="p-3"><Price s={t.price} /></td>
            </tr>
          ))}
        </Table>

        <H2>Per land</H2>
        <Lead>Alla länder vi har naturvin från, flest viner först.</Lead>
        <RowsTable rows={n.countries} label="Land" href={(r) => (r.count >= 5 ? `/land/${r.slug}` : undefined)} />

        <H2>Vanligaste druvorna</H2>
        <Lead>
          Ett vin av flera druvor räknas en gång för varje druva, så andelarna blir tillsammans mer än 100 procent. {n.count - n.blends.withGrapes} viner saknar druva i datan.
        </Lead>
        <RowsTable rows={n.grapes.slice(0, 20)} label="Druva" href={(r) => (r.count >= 2 ? `/druvor/${r.slug}` : undefined)} />

        <H2>Största regionerna</H2>
        <Lead>Region enligt butiken eller producenten. {n.count - n.withRegion} viner saknar region och är inte med.</Lead>
        <RowsTable rows={n.regions.filter((r) => r.count >= MIN_ROW).slice(0, 20)} label="Region" />

        <H2>Per butik</H2>
        <Lead>Var vinerna går att köpa i dag. Finns ett vin i flera butiker räknas det i var och en, med butikens eget pris.</Lead>
        <Table head={["Butik", "Viner", "Andel", "Mittenpris"]}>
          {n.shops.map((s) => (
            <tr key={s.name} className="border-b border-[var(--rule-xs)] last:border-0 align-top">
              <td className="p-3 font-semibold">
                <Link href={`/butiker/${shopSlug(s.name)}`} className={link}>{s.name}</Link>
                <span className="block text-xs font-normal text-[var(--muted)]">{s.web ? "Webbutik, hemleverans" : "Hämta i butik"}</span>
              </td>
              <td className="p-3">{s.count}</td>
              <td className="p-3 whitespace-nowrap">{pct(s.share)}</td>
              <td className="p-3"><Price s={s.price} /></td>
            </tr>
          ))}
        </Table>

        {n.importers.length > 0 && (
          <>
            <H2>Importörer</H2>
            <Lead>
              Importörerna med flest viner. Uppgiften kommer från webbutikerna och finns för {n.withImporter} av {n.count} viner, så listan visar inte hela marknaden.
            </Lead>
            <Table head={["Importör", "Viner"]}>
              {n.importers.slice(0, 15).map(([name, count]) => (
                <tr key={name} className="border-b border-[var(--rule-xs)] last:border-0">
                  <td className="p-3 font-semibold">{name}</td>
                  <td className="p-3">{count}</td>
                </tr>
              ))}
            </Table>
          </>
        )}

        {n.years.length > 0 && (
          <>
            <H2>Årgångar</H2>
            <Lead>Antal viner per årgång. {n.nonVintage} viner har ingen årgång, oftast för att de är blandade av flera år eller för att butiken inte anger den.</Lead>
            <ul className="mt-5 flex flex-wrap gap-2 text-sm">
              {n.years.map(([y, c]) => (
                <li key={y} className="border-2 border-[var(--ink)] bg-[var(--paper)] px-3 py-1.5">
                  <span className="font-bold text-[var(--ink)]">{y}</span> <span className="text-[var(--muted)]">{c}</span>
                </li>
              ))}
            </ul>
          </>
        )}

        <H2>Ytterligheterna</H2>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2">
          {extremes.map(([label, x]) => (
            <li key={label} className="border-2 border-[var(--ink)] p-4">
              <span className="text-sm text-[var(--muted)]">{label}</span>
              <span className="block mt-1">{x}</span>
            </li>
          ))}
        </ul>

        <SbSection s={sb} naturalMedian={n.price?.median} />

        <H2>Så har vi räknat</H2>
        <div className="text-[var(--muted)] leading-relaxed mt-2 space-y-3">
          <p>
            Underlaget är alla viner på Naturvinstipset som finns i lager hos minst en butik just nu: Systembolaget och webbutiker som säljer till svenska konsumenter med svensk alkoholskatt i priset. Viner som är slut överallt räknas inte. Vi synkar pris och lager med butikerna varje natt.
          </p>
          <p>
            Priset är det lägsta vi visar för en flaska av vinet, i den butik där det är billigast. Mittenpriset är medianen: hälften av vinerna kostar mer och hälften mindre. Den påverkas mindre av enstaka dyra flaskor än ett snitt. Länder och regioner med färre än {MIN_ROW} viner får inget eget mittenpris i jämförelserna.
          </p>
          <p>
            Land, region, druva, årgång och importör kommer från butikerna och producenterna. Samma druva under olika namn räknas som en, till exempel Garnacha och Grenache. Uppgifter som saknas räknas inte: {n.count - n.withRegion} viner saknar region, {n.count - n.blends.withGrapes} saknar druva och {n.count - n.withImporter} saknar importör.
          </p>
          <p>
            Systembolagsdelen bygger på Systembolagets fil med försäljning per artikel för {sb.years[0]} och {sb.years[1]}, som de publicerar på <a href={sb.source.url} className={link}>omsystembolaget.se</a>. Vin är rött, vitt, rosé och mousserande; starkvin, glögg, sake och liknande räknas inte, utom där glöggen nämns för sig. Volymen är sålda liter. Flaskpriset är artikelns pris när Systembolaget tog fram listan, vägt efter hur många liter som såldes, så det är inte årets genomsnittspris. Regioner där Systembolaget bara anger landet räknas inte som regioner.
          </p>
          <p>
            Naturvinet på Systembolaget är de viner på vår lista som säljs där och som vi har kunnat para ihop med en artikel i Systembolagets fil: {sb.natural.wines} viner den {date(sb.natural.checked)}. Ett vin räknas bara om namnet eller producenten stämmer med artikeln. Systembolaget har ingen kategori för naturvin, så andelen gäller vår lista, inte allt naturvin som säljs där.
          </p>
          <p>
            Siffrorna gäller vinerna vi har hittat, inte hela marknaden. Naturvin har ingen gemensam definition eller certifiering i Sverige, och urvalet är vårt: <Link href="/om-listan" className={link}>så väljer vi vinerna</Link>. Vi har inte tidsserier ännu, eftersom de flesta vinerna lades in vid samma tillfälle.
          </p>
        </div>

        <div id="anvand" className="mt-14 scroll-mt-24 border-[3px] border-[var(--ink)] bg-[var(--paper)] p-6">
          <h2 className="text-2xl md:text-3xl">Använd siffrorna</h2>
          <p className="text-[var(--muted)] leading-relaxed mt-2">
            Siffrorna och tabellerna får användas fritt i artiklar, poddar, inlägg och föreläsningar. Nämn gärna Naturvinstipset som källa om ni gör det. Vill ni ha en siffra uppdelad på något annat sätt, eller en kommentar till en artikel? <Link href="/kontakt?amne=Siffror" className={link}>Skriv till oss</Link>.
          </p>
          <p className="mt-4 text-sm bg-[var(--bg)] border-2 border-[var(--ink)] p-4 break-words">
            Källa: Naturvinstipset, {TITLE.toLowerCase()}, {url}
          </p>
          <p className="mt-3 text-sm text-[var(--muted)]">
            För siffrorna om all vinförsäljning: Naturvinstipset, ur Systembolagets försäljningsstatistik.
          </p>
        </div>
      </div>
    </div>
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

/** Allt vin på Systembolaget: trender ur försäljningsstatistiken, och hur naturvinet står sig i den. */
function SbSection({ s, naturalMedian }: { s: SbStats; naturalMedian?: number }) {
  const [y0, y1] = s.years;
  const b1 = s.bottle[1];
  const down = s.countryMovers.down[0];
  const up = s.countryMovers.up[0];
  const regionUp = s.regionMovers.up[0];
  const naturalTop = s.natural.top[0];
  const naturalChange = s.natural.liters[0] ? (s.natural.liters[1] - s.natural.liters[0]) / s.natural.liters[0] : 0;
  const vs = (x: number) => (x > s.change ? "mer än" : "mindre än");

  const facts: { big: string; text: ReactNode }[] = [
    {
      big: delta(s.change),
      text: <>Så mycket {s.change < 0 ? "minskade" : "ökade"} försäljningen av vin på Systembolaget från {y0} till {y1}, till {liters(s.wine.liters[1])}. Det är rött, vitt, rosé och mousserande.</>,
    },
    ...(down ? [{
      big: delta(down.change),
      text: <>för vin från {down.name}, det största tappet bland länderna. Från {liters(down.liters[0])} till {liters(down.liters[1])}.{up && up.change > 0 ? ` Mest ökade ${up.name}, ${delta(up.change)}.` : ""}</>,
    }] : []),
    ...(b1?.median ? [{
      big: kr(b1.median),
      text: <>kostar den typiska flaskan vin på Systembolaget: hälften av alla liter i 75 cl-flaska säljs billigare. Bara {pctFine(b1.over200)} kostar 200 kr eller mer.{naturalMedian ? ` Naturvinets mittenpris hos oss är ${kr(naturalMedian)}.` : ""}</>,
    }] : []),
    ...(s.bib ? [{
      big: pct(s.bib.share[1]),
      text: <>av vinet säljs i bag-in-box. Året innan var det {pct(s.bib.share[0])}, och boxvinet minskade {delta(s.bib.change).replace("−", "")} i liter.</>,
    }] : []),
    {
      big: pctFine(s.naturalShare),
      text: <>av vinet på Systembolaget är naturvin från vår lista, {liters(s.natural.liters[1])}. Det {naturalChange >= 0 ? "ökade" : "minskade"} {delta(naturalChange).replace(/^[+−]/, "")} från {y0}, {vs(naturalChange)} vinet i stort.{naturalTop ? ` Mest såldes ${naturalTop.producer}, ${naturalTop.name}.` : ""}</>,
    },
    {
      big: pct(s.organicShare[1]),
      text: <>av vinet är ekologiskt märkt, mot {pct(s.organicShare[0])} året innan.</>,
    },
    {
      big: delta((s.alcoholFreeWine[1] - s.alcoholFreeWine[0]) / s.alcoholFreeWine[0]),
      text: <>för alkoholfritt vin, till {liters(s.alcoholFreeWine[1])}, medan vinet med alkohol {s.change < 0 ? "minskade" : "ökade"}.</>,
    },
    ...(regionUp && regionUp.change > 0 ? [{
      big: delta(regionUp.change),
      text: <>för {regionUp.name} i {regionUp.country}, den region som ökade mest av dem som säljer över {f(MIN_MOVER_LITERS / 1_000_000)} miljon liter.</>,
    }] : []),
    {
      big: delta((s.champagne[1] - s.champagne[0]) / s.champagne[0]),
      text: <>för champagne, till {liters(s.champagne[1])}. Glöggen {s.glogg[1] < s.glogg[0] ? "minskade" : "ökade"} {delta((s.glogg[1] - s.glogg[0]) / s.glogg[0]).replace(/^[+−]/, "")}.</>,
    },
  ];

  return (
    <>
      <h2 id="systembolaget" className="text-4xl md:text-5xl mt-20 pt-12 border-t-[3px] border-[var(--ink)] scroll-mt-24">Allt vin på Systembolaget</h2>
      <Lead>Ur Systembolagets försäljningsstatistik för {y0} och {y1}: sålda liter per artikel, med land, region, förpackning och pris.</Lead>
      <Facts facts={facts} />

      <H2>Per färg</H2>
      <Lead>Sålda liter {y1} och förändringen mot {y0}.</Lead>
      <SbTable rows={s.types} label="Färg" year={y1} />

      <H2>Länderna</H2>
      <Lead>De största länderna. Andelen är av allt vin som såldes {y1}.</Lead>
      <SbTable rows={s.countries.slice(0, 15)} label="Land" year={y1} />

      <H2>Vinnare och förlorare</H2>
      <Lead>Regionerna som ökade och minskade mest, bland dem som sålde minst {f(MIN_MOVER_LITERS / 1_000_000)} miljon liter {y1}.</Lead>
      <SbTable rows={s.regionMovers.up} label="Ökade mest" year={y1} />
      <SbTable rows={s.regionMovers.down} label="Minskade mest" year={y1} />

      <H2>Förpackningarna</H2>
      <SbTable rows={s.packaging} label="Förpackning" year={y1} />

      <H2>Mest sålda vinerna {y1}</H2>
      <Table head={["Vin", "Förpackning", `Liter ${y1}`]}>
        {s.top.map((t) => (
          <tr key={`${t.producer}|${t.name}`} className="border-b border-[var(--rule-xs)] last:border-0 align-top">
            <td className="p-3 font-semibold">{t.name}<span className="block text-xs font-normal text-[var(--muted)]">{t.producer}, {t.country}</span></td>
            <td className="p-3">{t.package}</td>
            <td className="p-3 whitespace-nowrap">{f(t.liters)}</td>
          </tr>
        ))}
      </Table>

      <H2>Naturvinet som säljer mest på Systembolaget</H2>
      <Lead>Vinerna från vår lista som sålde flest liter {y1}.</Lead>
      <Table head={["Vin", `Liter ${y1}`, "Förändring"]}>
        {s.natural.top.map((t) => (
          <tr key={t.slug} className="border-b border-[var(--rule-xs)] last:border-0 align-top">
            <td className="p-3 font-semibold"><Link href={`/viner/${t.slug}`} className={link}>{t.name}</Link><span className="block text-xs font-normal text-[var(--muted)]">{t.producer}</span></td>
            <td className="p-3 whitespace-nowrap">{f(t.liters[1])}</td>
            <td className="p-3 whitespace-nowrap">{t.liters[0] ? delta((t.liters[1] - t.liters[0]) / t.liters[0]) : "ny"}</td>
          </tr>
        ))}
      </Table>
    </>
  );
}
