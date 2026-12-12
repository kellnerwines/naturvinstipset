import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import { breadcrumbJsonLd } from "@/lib/seo";
import { bars, citySlug, getBarBySlug, getBarsByCity, imageSource, instagramUrl, mapsUrl } from "@/lib/bars";
import { getBarGuide } from "@/lib/barGuide";
import InstagramPost from "@/components/InstagramPost";

export async function generateStaticParams() {
  return bars.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const bar = getBarBySlug(slug);
  if (!bar) return { title: "Naturvinsbar" };
  // Den som söker på ställets namn vill oftast veta när det är öppet och hur man bokar, så titeln
  // säger det när vi har uppgiften. Annars den gamla titeln.
  const guide = getBarGuide(bar.slug);
  const place = bar.neighborhood && bar.neighborhood !== "Centrum" ? bar.neighborhood : bar.city;
  const facts = [guide.hours && "öppettider", guide.booking && "bokning"].filter(Boolean);
  const title = facts.length
    ? `${bar.name}, ${place}: ${facts.length === 2 ? facts.join(" och ") : `${facts[0]} och naturvin`}`
    : `${bar.name} – naturvinsbar i ${bar.city}`;
  const description = guide.hours ? `Öppettider: ${guide.hours} ${bar.description}` : bar.description;
  return {
    title,
    description,
    alternates: { canonical: `/naturvinsbarer/${slug}` },
    openGraph: { title, description, url: `https://www.naturvinstipset.se/naturvinsbarer/${slug}`, ...(bar.image ? { images: [{ url: bar.image, alt: bar.name }] } : {}) },
  };
}

export default async function BarPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const bar = getBarBySlug(slug);
  if (!bar) notFound();

  const nearby = getBarsByCity(bar.city).filter((b) => b.slug !== bar.slug);
  const guide = getBarGuide(bar.slug);
  const rated = guide.reviews?.filter((r) => r.rating) ?? [];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": bar.type === "Restaurang" ? "Restaurant" : "BarOrPub",
    name: bar.name,
    description: bar.description,
    address: { "@type": "PostalAddress", streetAddress: bar.address, addressLocality: bar.city, addressCountry: "SE" },
    geo: { "@type": "GeoCoordinates", latitude: bar.lat, longitude: bar.lng },
    ...(bar.website ? { url: bar.website } : {}),
    ...(bar.image ? { image: `https://www.naturvinstipset.se${bar.image}` } : {}),
    ...(bar.instagram ? { sameAs: [instagramUrl(bar.instagram)] } : {}),
    ...(guide.phone ? { telephone: guide.phone } : {}),
    ...(guide.email ? { email: guide.email } : {}),
    ...(guide.hoursSchema ? { openingHours: guide.hoursSchema } : {}),
    ...(guide.booking && !guide.bookingLabel ? { acceptsReservations: guide.booking } : {}),
  };
  const link = "inline-flex items-center text-sm font-bold border-2 border-[var(--ink)] text-[var(--ink)] rounded-full px-4 py-2 hover:bg-[var(--ink)] hover:text-[var(--paper)] transition-colors";

  return (
    <div className="max-w-2xl mx-auto px-5 py-12">
      <JsonLd data={[jsonLd, breadcrumbJsonLd([{ name: "Naturvinsbarer", path: "/naturvinsbarer" }, { name: bar.name, path: `/naturvinsbarer/${bar.slug}` }])]} />

      <Link href={`/naturvinsbarer#${citySlug(bar.city)}`} className="font-bold text-[var(--ink)] border-b-2 border-[var(--ink)] hover:text-[var(--accent)] hover:border-[var(--accent)] mb-8 block w-fit">
        ← Naturvinsbarer i {bar.city}
      </Link>

      <p className="inline-block bg-[var(--accent)] text-[var(--fg)] border-2 border-[var(--ink)] text-sm font-bold px-2 py-0.5 mb-4">
        {bar.type} · {bar.neighborhood}, {bar.city}
      </p>
      {bar.opening ? <p className="inline-block ml-2 bg-[var(--paper)] text-[var(--fg)] border-2 border-[var(--ink)] text-sm font-bold px-2 py-0.5 mb-4">{bar.opening}</p> : null}
      <h1 className="text-6xl md:text-8xl mb-5">{bar.name}</h1>
      {rated.length ? (
        <ul className="flex flex-wrap gap-2 mb-6">
          {rated.map((r) => (
            <li key={r.source}>
              <a href={r.url} target="_blank" rel="noopener" className="inline-flex items-baseline gap-1.5 border-2 border-[var(--ink)] bg-[var(--paper)] text-sm px-2.5 py-1 hover:bg-[var(--ink)] hover:text-[var(--paper)] transition-colors">
                <span className="font-bold">{r.source}</span>
                <span>{r.rating}</span>
              </a>
            </li>
          ))}
        </ul>
      ) : null}
      {bar.image ? (
        <figure className="mb-8">
          <div className="relative aspect-[3/2] border-[3px] border-[var(--ink)] overflow-hidden bg-[var(--surface)]">
            <Image src={bar.image} alt={`${bar.name}, ${bar.neighborhood}`} fill sizes="(max-width: 768px) 100vw, 672px" className="object-cover" priority />
          </div>
          <figcaption className="text-xs text-[var(--muted)] mt-1.5">Foto: {imageSource(bar)}</figcaption>
        </figure>
      ) : null}
      <p className="leading-relaxed mb-8 text-lg">{bar.description}</p>
      {bar.producers?.length ? (
        <p className="mb-8 -mt-4">
          På vinlistan, och här på sajten:{" "}
          {bar.producers.map(([slug, name], i) => (
            <span key={slug}>
              {i ? ", " : ""}
              <Link href={`/producenter/${slug}`} className="font-bold text-[var(--ink)] underline hover:text-[var(--accent)]">{name}</Link>
            </span>
          ))}
        </p>
      ) : null}
      {bar.wines?.length ? (
        <p className="mb-8 -mt-4">
          Samma vin finns här:{" "}
          {bar.wines.map(([slug, name], i) => (
            <span key={slug}>
              {i ? ", " : ""}
              <Link href={`/viner/${slug}`} className="font-bold text-[var(--ink)] underline hover:text-[var(--accent)]">{name}</Link>
            </span>
          ))}
        </p>
      ) : null}

      {guide.booking || guide.bookingNote ? (
        <div className="mb-6">
          {guide.booking ? (
            <a href={guide.booking} target="_blank" rel="noopener" className="inline-flex items-center text-base font-bold border-2 border-[var(--ink)] bg-[var(--accent)] text-[var(--fg)] rounded-full px-5 py-2.5 hover:bg-[var(--ink)] hover:text-[var(--paper)] transition-colors">
              {guide.bookingLabel ?? "Boka bord"}
            </a>
          ) : null}
          {guide.bookingNote ? <p className="text-sm text-[var(--muted)] mt-2">{guide.bookingNote}</p> : null}
        </div>
      ) : null}

      <div className="flex flex-wrap gap-3 mb-10">
        {bar.wineList ? <a href={bar.wineList} target="_blank" rel="noopener" className={link}>Vinlista</a> : null}
        {bar.website ? <a href={bar.website} target="_blank" rel="noopener" className={link}>Webbplats</a> : null}
        {bar.instagram ? <a href={instagramUrl(bar.instagram)} target="_blank" rel="noopener" className={link}>Instagram @{bar.instagram}</a> : null}
        <a href={mapsUrl(bar)} target="_blank" rel="noopener" className={link}>Vägbeskrivning</a>
      </div>

      <div className="border-[3px] border-[var(--ink)] bg-[var(--paper)] mb-12">
        <table className="w-full text-[15px]">
          <tbody>
            {[
              ...(guide.hours ? [["Öppettider", guide.hours]] : []),
              ["Adress", `${bar.address}, ${bar.city}`],
              ["Stadsdel", bar.neighborhood],
              ["Typ", bar.type],
              ["Vinet", bar.wine_focus],
              ["Mat", bar.food ? "Ja" : "Snacks eller ingen mat"],
              ...(bar.opening ? [["Status", bar.opening]] : []),
              ...(guide.phone ? [["Telefon", <a key="tel" href={`tel:${guide.phone.replace(/[^\d+]/g, "")}`} className="underline hover:text-[var(--accent)]">{guide.phone}</a>]] : []),
              ...(guide.email ? [["Mejl", <a key="mail" href={`mailto:${guide.email}`} className="underline hover:text-[var(--accent)] break-all">{guide.email}</a>]] : []),
            ].map(([label, value]) => (
              <tr key={label as string} className="border-b-2 border-[var(--rule)] last:border-0">
                <td className="px-4 py-2.5 font-bold whitespace-nowrap w-32">{label}</td>
                <td className="px-4 py-2.5">{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {guide.reviews?.length ? (
        <section className="mb-12">
          <h2 className="text-4xl mb-5">Vad guiderna säger</h2>
          <ul className="grid gap-4">
            {guide.reviews.map((r) => (
              <li key={r.source} className="border-[3px] border-[var(--ink)] bg-[var(--paper)] p-4">
                <p className="text-sm mb-1.5">
                  <span className="font-bold">{r.source}</span>
                  {r.rating ? <span> · {r.rating}</span> : null}
                  <span className="text-[var(--muted)]"> · {r.published}</span>
                </p>
                <p className="leading-relaxed mb-2">{r.summary}</p>
                <a href={r.url} target="_blank" rel="noopener" className="text-sm font-bold text-[var(--ink)] underline hover:text-[var(--accent)]">Läs hela hos {r.source.replace(/ \(.*\)$/, "")} →</a>
              </li>
            ))}
          </ul>
          <p className="text-xs text-[var(--muted)] mt-3">Sammanfattningarna är våra egna. Betyget gäller när vi läste källan, och datumet visar när texten publicerades.</p>
        </section>
      ) : null}

      {guide.instagramPosts?.length ? (
        <section className="mb-12">
          <h2 className="text-4xl mb-5">På Instagram</h2>
          <div className="grid gap-4 sm:grid-cols-2 items-start">
            {guide.instagramPosts.map((post) => (
              <InstagramPost key={post} url={post} />
            ))}
          </div>
        </section>
      ) : null}

      <p className="text-sm text-[var(--muted)] mb-12">
        Öppettider och vinlista ändras ofta. Kolla {bar.instagram ? "Instagram" : "webbplatsen"} innan du går dit.
      </p>

      {nearby.length ? (
        <div className="border-t-[3px] border-[var(--ink)] pt-10">
          <h2 className="text-4xl mb-5">Fler naturvinsbarer i {bar.city}</h2>
          <ul className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
            {nearby.map((b) => (
              <li key={b.slug}>
                <Link href={`/naturvinsbarer/${b.slug}`} className="font-[family-name:var(--font-display)] font-black uppercase text-2xl text-[var(--ink)] hover:text-[var(--accent)]">{b.name}</Link>
                <span className="text-sm text-[var(--muted)]"> · {b.neighborhood}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
