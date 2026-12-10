import type { Metadata } from "next";
import Link from "next/link";
import { getWines, getRatings, combinedRating, type Wine, type Rating } from "@/lib/blob";
import { releaseDay, swedishToday, temporaryReleases, type Release } from "@/lib/temporaryReleases";
import WineCard from "@/components/WineCard";
import NewsletterSignup from "@/components/NewsletterSignup";
import { ogImages } from "@/lib/seo";

export const dynamic = "force-dynamic";

const TITLE = "Naturvin i Systembolagets tillfälliga sortiment";
const DESCRIPTION =
  "Kommande naturvin i Systembolagets tillfälliga sortiment, vecka för vecka. Vi går igenom varje släpp och plockar ut vinerna som är ekologiska eller biodynamiska och spontanjästa.";

export const metadata: Metadata = {
  alternates: { canonical: "/tillfalliga-slapp" },
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    images: ogImages("Tillfälliga släpp", "Naturvin på Systembolaget, vecka för vecka"),
    title: TITLE,
    description: DESCRIPTION,
    url: "https://www.naturvinstipset.se/tillfalliga-slapp",
  },
};

function ReleaseGrid({ release, ratings }: { release: Release; ratings: Rating[] }) {
  const own = (w: Wine) => ratings.filter((r) => r.wineId === w.id);
  return (
    <section className="mb-16">
      <h2 className="text-3xl md:text-4xl mb-2 first-letter:uppercase">{releaseDay(release.date)}</h2>
      <p className="text-sm text-[var(--muted)] mb-8">
        {release.wines.length} naturvin{release.wines.length !== 1 ? "er" : ""} · säljstart kl 10 i butik och på systembolaget.se
      </p>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-12">
        {release.wines.map((w) => (
          <WineCard key={w.id} wine={w} rating={combinedRating(w, ratings)} ratingCount={own(w).length} likeCount={own(w).filter((r) => r.liked).length} />
        ))}
      </div>
    </section>
  );
}

export default async function TillfalligaSlappPage() {
  const [wines, ratings] = await Promise.all([getWines(), getRatings()]);
  const { upcoming, recent } = temporaryReleases(wines, swedishToday());

  return (
    <div>
      <div className="border-b-[3px] border-[var(--ink)] pt-16 pb-14 px-6">
        <div className="max-w-2xl mx-auto">
          <p className="inline-block self-start bg-[var(--accent)] text-[var(--fg)] border-2 border-[var(--ink)] text-sm font-bold px-2 py-0.5 mb-4">
            Tillfälliga släpp
          </p>
          <h1 className="text-5xl md:text-7xl mb-4">Naturvin i tillfälliga sortimentet</h1>
          <p className="text-base text-[var(--muted)] leading-relaxed max-w-lg">
            Systembolaget släpper nya viner i det tillfälliga sortimentet nästan varje fredag, ofta i små mängder
            som tar slut fort. Vi går igenom varje släpp och plockar ut naturvinerna: ekologiskt eller biodynamiskt
            odlade och jästa med druvornas egen jäst.
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="max-w-2xl mx-auto mb-16">
          <NewsletterSignup />
        </div>
        {upcoming.length ? (
          upcoming.map((r) => <ReleaseGrid key={r.date} release={r} ratings={ratings} />)
        ) : (
          <p className="text-[var(--muted)] mb-16">
            Inga kommande naturvin i det tillfälliga sortimentet just nu. Systembolaget publicerar släppen några veckor i förväg.
          </p>
        )}

        {recent.length ? (
          <div className="pt-12 border-t border-[var(--rule)]">
            <p className="text-sm font-semibold text-[var(--muted)] mb-8 uppercase tracking-wider">Nyss släppta</p>
            {recent.map((r) => <ReleaseGrid key={r.date} release={r} ratings={ratings} />)}
          </div>
        ) : null}

        <p className="text-sm text-[var(--muted)] max-w-2xl">
          Tillfälliga släpp tar ofta slut snabbt. Vill du hitta naturvin som alltid finns kvar, se{" "}
          <Link href="/topp-100" className="underline">topp 100</Link> eller{" "}
          <Link href="/basta-naturvin-under-200-kr" className="underline">naturvin under 200 kr</Link>.
        </p>
      </div>
    </div>
  );
}
