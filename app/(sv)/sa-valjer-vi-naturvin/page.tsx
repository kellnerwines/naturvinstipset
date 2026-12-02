import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { breadcrumbJsonLd, ogImages, publisherRef, SITE } from "@/lib/seo";

// Våra krav för att kalla ett vin naturvin. Kraven är Simons och Stefans (2026-12-01);
// jämförelserna med andra definitioner bygger på Systembolagets sida om naturvin och
// Vin Méthode Nature, och anger inga siffror som inte går att belägga.

const TITLE = "Vad vi räknar som naturvin";
const DESCRIPTION =
  "Kraven för att ett vin ska finnas på Naturvinstipset: spontanjäst, så lite tillsatser som möjligt och högst lite svavel vid buteljeringen. Så förhåller de sig till andra definitioner.";

export const metadata: Metadata = {
  title: `${TITLE} – kraven bakom listan`,
  description: DESCRIPTION,
  alternates: { canonical: "/sa-valjer-vi-naturvin" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE}/sa-valjer-vi-naturvin`, images: ogImages(TITLE, "Kraven bakom listan") },
};

const CRITERIA = [
  {
    name: "Spontanjäst",
    text: "Det viktigaste kravet. Vinet ska jäsa med den jäst som finns naturligt på druvorna och i källaren, inte med odlad jäst från en påse. Det är spontanjäsningen som gör att naturvin smakar av sin plats och sin årgång.",
  },
  {
    name: "Så lite tillsatser som möjligt",
    text: "Vinet ska vara gjort av druvor och så lite annat som går, till exempel utan tillsatt socker och utan syrajustering.",
  },
  {
    name: "Lite svavel, och bara vid buteljering",
    text: "Lite svavel när vinet buteljeras är okej, eftersom det hjälper vinet att klara transport och lagring. Svavel under jäsningen eller stora mängder är det inte.",
  },
];

const FAQ = [
  {
    q: "Finns det en officiell definition av naturvin?",
    a: "Nej. I Sverige och i EU finns ingen lagstadgad definition, och vem som helst får kalla sitt vin naturvin. I Frankrike finns den frivilliga märkningen Vin Méthode Nature med egna regler.",
  },
  {
    q: "Hur skiljer sig era krav från Vin Méthode Nature?",
    a: "Grunden är densamma: vildjäst, inga tillsatser och lite eller inget svavel. Vin Méthode Nature kräver dessutom certifierat ekologisk odling och handplockning, och har två nivåer: utan tillsatt svavel och med under 30 mg svavel per liter. Vi kräver inte certifiering.",
  },
  {
    q: "Hur mycket svavel är lite?",
    a: "Det finns ingen gemensam gräns. Enligt Systembolaget varierar gränsen mellan olika naturvinsorganisationer mellan 30 och 80 mg per liter för rött vin. För vanligt vin tillåter EU betydligt mer.",
  },
  {
    q: "Måste naturvin vara ofiltrerat?",
    a: "Nej, men de flesta filtreras lite eller inte alls. Därför kan vinet vara grumligt eller ha bottensats, vilket inte är ett fel.",
  },
];

const pageJsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: TITLE,
    description: DESCRIPTION,
    url: `${SITE}/sa-valjer-vi-naturvin`,
    inLanguage: "sv",
    publisher: publisherRef,
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  },
  breadcrumbJsonLd([{ name: TITLE, path: "/sa-valjer-vi-naturvin" }]),
];

export default function SaValjerViNaturvinPage() {
  return (
    <div>
      <JsonLd data={pageJsonLd} />

      <div className="border-b-[3px] border-[var(--ink)] pt-16 pb-14 px-6">
        <div className="max-w-2xl mx-auto">
          <p className="inline-block self-start bg-[var(--accent)] text-[var(--fg)] border-2 border-[var(--ink)] text-sm font-bold px-2 py-0.5 mb-4">
            Våra krav
          </p>
          <h1 className="text-5xl md:text-7xl mb-4">{TITLE}</h1>
          <p className="text-base text-[var(--muted)] leading-relaxed max-w-lg">
            Det finns ingen officiell definition av naturvin. Så här drar vi gränsen för vad som får finnas på listan.
          </p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-6 py-16 space-y-16">
        <section>
          <h2 className="text-xl md:text-2xl font-bold text-[var(--fg)] leading-tight mb-8">Kraven</h2>
          <ol className="space-y-8">
            {CRITERIA.map((c, i) => (
              <li key={c.name} className="flex gap-6">
                <span className="shrink-0 w-8 font-[family-name:var(--font-display)] font-black text-3xl leading-none text-[var(--ink)]">{i + 1}</span>
                <div>
                  <h3 className="text-sm font-semibold text-[var(--fg)] mb-1">{c.name}</h3>
                  <p className="text-[var(--muted)] leading-relaxed text-[15px]">{c.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section>
          <h2 className="text-xl md:text-2xl font-bold text-[var(--fg)] leading-tight mb-4">Varför spontanjäsningen väger tyngst</h2>
          <p className="text-[var(--muted)] leading-relaxed text-[15px]">
            Odlad jäst gör jäsningen förutsägbar och styr smaken åt ett bestämt håll. Med druvornas egen jäst får vinet mer av
            sin plats och sin årgång, med de risker och överraskningar det innebär. Det är där naturvin skiljer sig mest från
            vanligt vin, och det är därför vi ser det som det viktigaste kravet.
          </p>
        </section>

        <section>
          <h2 className="text-xl md:text-2xl font-bold text-[var(--fg)] leading-tight mb-6">Vanliga frågor</h2>
          <div className="space-y-8">
            {FAQ.map((f) => (
              <div key={f.q}>
                <h3 className="font-semibold text-[var(--fg)] mb-1">{f.q}</h3>
                <p className="text-[var(--muted)] leading-relaxed text-[15px]">{f.a}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="text-[15px] leading-relaxed">
          <p>
            Läs mer i <Link href="/vad-ar-naturvin" className="underline underline-offset-2">Vad är naturvin?</Link> och om hur vi
            rankar vinerna på <Link href="/om-oss#sa-rankar-vi" className="underline underline-offset-2">Om oss</Link>.
          </p>
          <p className="text-[var(--muted)] mt-4 text-[13px]">
            Källor för jämförelserna: Systembolagets sida om naturvin och reglerna för Vin Méthode Nature.
          </p>
        </section>
      </div>
    </div>
  );
}
