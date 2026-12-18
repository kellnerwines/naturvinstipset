import Link from "next/link";
import { publisherRef } from "@/lib/seo";
import { getWines, getRatings, combinedRating, getGlassPrices, type Wine } from "@/lib/blob";
import ServeWith from "@/components/ServeWith";
import { guideOrder, isRated } from "@/lib/guideOrder";
import GuideWineList from "@/components/GuideWineList";
import GuideSeo, { type GuideNouns } from "@/components/GuideSeo";

type GuideLink = { href: string; label: string };

type Props = {
  path: string;             // canonical path, e.g. "/rott"
  eyebrow?: string;         // small label above h1, defaults to "Guide"
  title: string;            // h1 + JSON-LD name
  description: string;      // intro paragraph + JSON-LD description
  wineTypes: string[];      // Wine.wineType values included in this category
  nounSingular: string;     // e.g. "rött vin"
  nounPlural: string;       // e.g. "röda viner"
  guideLinks: GuideLink[];  // "Fler guider" cross-links (excluding self)
  faqNouns: GuideNouns;     // ordformer för vanliga frågor, t.ex. "röda naturvinet"
  crumb: string;            // kort namn i brödsmulorna, t.ex. "Rött naturvin"
  /** Förklarande frågor och svar om stilen, visas under listan och i FAQ-datan. */
  faq?: { q: string; a: string }[];
  /** Stilar inom kategorin som folk söker på, t.ex. blanc de blancs. Visas som egna avsnitt med de viner på listan som heter så. */
  styles?: { id: string; title: string; text: string; match: RegExp }[];
};

/** Antal publicerade viner i kategorin, samma urval som listan på sidan. Används i titeln. */
export async function countWines(wineTypes: string[]) {
  const wines = await getWines().catch(() => []);
  return wines.filter((w) => w.published && wineTypes.includes(w.wineType)).length;
}

export default async function CategoryGuidePage({
  path,
  eyebrow = "Guide",
  title,
  description,
  wineTypes,
  nounSingular,
  nounPlural,
  guideLinks,
  faqNouns,
  crumb,
  faq = [],
  styles = [],
}: Props) {
  const [wines, ratings, glassPrices] = await Promise.all([getWines(), getRatings(), getGlassPrices().catch(() => null)]);

  const filtered = guideOrder(wines.filter((w) => w.published && wineTypes.includes(w.wineType)), ratings);

  const top3 = filtered.slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: title,
    description,
    url: `https://www.naturvinstipset.se${path}`,
    publisher: publisherRef,
  };

  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="border-b-[3px] border-[var(--ink)] pt-16 pb-14 px-6">
        <div className="max-w-2xl mx-auto">
          <p className="inline-block self-start bg-[var(--accent)] text-[var(--fg)] border-2 border-[var(--ink)] text-sm font-bold px-2 py-0.5 mb-4">
            {eyebrow}
          </p>
          <h1 className="text-5xl md:text-7xl mb-4">
            {title}
          </h1>
          <p className="text-base text-[var(--muted)] leading-relaxed max-w-lg">
            {description}
          </p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-6 py-12">
        {/* Plain-text top-3 list — the exact shape AI summaries/answer engines lift directly */}
        {top3.length > 0 && (
          <ol className="mb-10 space-y-1 text-sm font-medium text-[var(--fg)]">
            {top3.map((w, i) => {
              const score = combinedRating(w, ratings);
              return (
                <li key={w.id}>
                  {i + 1}. {w.name}
                  {w.year ? ` ${w.year}` : ""}{isRated(w, ratings) ? `, betyg ${score.toFixed(1).replace(".", ",")} av 5` : ""}
                </li>
              );
            })}
          </ol>
        )}

        <p className="text-sm text-[var(--muted)] mb-8">
          {filtered.length} {filtered.length === 1 ? nounSingular : nounPlural} på listan
        </p>
        <GuideWineList wines={filtered} ratings={ratings} />

        {styles.map((st) => {
          const hits = filtered.filter((w: Wine) => st.match.test(w.name));
          return (
            <section key={st.id} id={st.id} className="mt-14 scroll-mt-24">
              <h2 className="text-3xl mb-3">{st.title}</h2>
              <p className="text-[var(--muted)] leading-relaxed">{st.text}</p>
              {hits.length ? (
                <ul className="mt-4 space-y-1">
                  {hits.map((w) => (
                    <li key={w.id}>
                      <Link href={`/viner/${w.slug}`} className="font-semibold underline underline-offset-4 decoration-[var(--rule)] hover:decoration-[var(--fg)]">
                        {w.name}{w.year ? ` ${w.year}` : ""}
                      </Link>
                      <span className="text-[var(--muted)]">{w.producer ? `, ${w.producer}` : ""}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-[var(--muted)]">Just nu finns ingen på listan som heter så.</p>
              )}
            </section>
          );
        })}

        <div className="mt-14">
          <ServeWith wine={{ wineType: wineTypes[0] }} prices={glassPrices} />
        </div>

        <GuideSeo name={title} path={path} crumbs={[{ name: crumb, path }]} wines={filtered} nouns={faqNouns} ratings={ratings} extraFaq={faq} />

        {guideLinks.length > 0 && (
          <div className="mt-16 pt-12 border-t border-[var(--rule)]">
            <p className="text-sm font-semibold text-[var(--muted)] mb-4 uppercase tracking-wider">
              Fler guider
            </p>
            <div className="flex flex-wrap gap-2">
              {guideLinks.map((g) => (
                <Link
                  key={g.href}
                  href={g.href}
                  className="text-sm font-bold border-2 border-[var(--ink)] text-[var(--ink)] px-4 py-2 rounded-full hover:bg-[var(--ink)] hover:text-[var(--paper)] transition-colors"
                >
                  {g.label}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
