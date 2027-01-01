import type { Metadata } from "next";
import CategoryGuidePage, { countWines } from "@/components/CategoryGuidePage";
import { GUIDE_LINKS, currentYear, ogImages } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const n = await countWines(["Mousserande", "Pét Nat"]);
  // Antal och årtal i titeln; sidan rankar redan på sida 1–2 och behöver fler klick.
  const title = `Bubbel och pét nat ${currentYear()}: ${n ? `${n} ` : ""}naturviner på Systembolaget och online`;
  const description = "Mousserande naturvin och pét nat i Sverige just nu, först de på Systembolaget och sedan de med hemleverans. Skillnaden mellan pét nat, crémant, blanc de blancs, blanc de noirs och brut nature.";
  return {
    alternates: { canonical: "/bubbel" },
    title,
    description,
    openGraph: { title, description, url: "https://www.naturvinstipset.se/bubbel", images: ogImages("Naturvin med bubbel", `På Systembolaget ${currentYear()} och med hemleverans`) },
  };
}

// Allmänt kända fakta om stilen, inga påståenden om enskilda producenter.
const FAQ = [
  {
    q: "Vad är mousserande naturvin?",
    a: "Mousserande naturvin görs av druvor som odlas ekologiskt eller biodynamiskt och jäser med druvornas egen jäst, och vinet justeras inte med tillsatser. Bubblorna kan komma på två sätt: som pét nat, där vinet buteljeras innan jäsningen är klar, eller med traditionell metod, där vinet jäser en andra gång i flaskan.",
  },
  {
    q: "Vad är skillnaden mellan pét nat och annat mousserande naturvin?",
    a: "Pét nat jäser bara en gång och får sina bubblor från druvornas eget socker. Mousserande viner med traditionell metod jäser två gånger och ligger ofta länge på jästen innan de degorgeras. Pét nat är oftast mjukare och mer rustikt, traditionell metod finare i bubblan.",
  },
  {
    q: "Är naturvin med bubbel sött?",
    a: "Nej, de flesta är torra. Pét nat kan ibland ha lite restsötma om jäsningen inte gick hela vägen, men det står oftast på flaskan eller i beskrivningen.",
  },
];

// Begrepp som söks mycket. Allmänt kända definitioner; vinerna under varje rubrik är de på listan som har begreppet i namnet.
const STYLES = [
  {
    id: "blanc-de-blancs",
    title: "Blanc de blancs",
    text: "Blanc de blancs betyder vitt av vita: ett mousserande vin gjort enbart på gröna druvor. I Champagne är det nästan alltid chardonnay, men begreppet används även för crémant och andra mousserande viner.",
    match: /blanc de blanc/i,
  },
  {
    id: "blanc-de-noirs",
    title: "Blanc de noirs",
    text: "Blanc de noirs betyder vitt av svarta: ett vitt mousserande vin gjort på blå druvor, i Champagne pinot noir och pinot meunier. Druvorna pressas varsamt så att skalens färg inte följer med, och vinet blir ofta lite fylligare än ett blanc de blancs.",
    match: /blanc de noir/i,
  },
  {
    id: "cremant",
    title: "Crémant",
    text: "Crémant är franskt mousserande vin från andra regioner än Champagne, gjort med samma traditionella metod med en andra jäsning i flaskan. De vanligaste är Crémant d'Alsace, de Loire, de Bourgogne och du Jura.",
    match: /cr[ée]mant/i,
  },
  {
    id: "brut-nature",
    title: "Brut nature",
    text: "Brut nature, ibland pas dosé eller zero dosage, är den torraste beteckningen för mousserande vin: inget socker tillsätts efter den andra jäsningen, och vinet har högst 3 gram socker per liter. Det passar naturvin, där målet är att låta druvan och jäsningen tala utan tillsatser.",
    match: /brut nature|pas dos|zero dosage/i,
  },
];

export default function BubbelPage() {
  return (
    <CategoryGuidePage
      path="/bubbel"
      title="Naturvin med bubbel"
      description="Mousserande naturviner och pét nat som går att köpa i Sverige just nu, först de som finns på Systembolaget och sedan de du kan få hem från webbutiker."
      wineTypes={["Mousserande", "Pét Nat"]}
      nounSingular="mousserande naturvin"
      nounPlural="mousserande naturviner"
      faqNouns={{ best: "mousserande naturvinet", one: "mousserande naturvin", many: "mousserande naturviner" }}
      crumb="Naturvin med bubbel"
      faq={FAQ}
      styles={STYLES}
      guideLinks={GUIDE_LINKS.filter((g) => g.href !== "/bubbel")}
    />
  );
}
