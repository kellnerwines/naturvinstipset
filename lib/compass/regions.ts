// Vinregioner i Vinkompassen: känna igen dem i fritext och matcha mot vinernas
// region. Samma uttryck används för båda, så att "bourgogne" i fritexten hittar
// viner med regionen "Bourgogne" eller "Chablis, Bourgogne".

/** Små bokstäver utan accenter: "Rhône" → "rhone", "Österrike" → "osterrike". */
export const fold = (s: string): string => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

export type Region = {
  name: string;
  country: string;
  /** Matchar fritext och lagrad region, båda vikta med fold(). */
  rx: RegExp;
  /** Större region att leta i när inga viner finns från just den här. */
  parent?: string;
};

// Bara geografi som stämmer: underregioner pekar på sin region (Chablis ligger i
// Bourgogne, Saumur och Vouvray vid Loire, Etna på Sicilien).
export const REGIONS: Region[] = [
  { name: "Bordeaux", country: "Frankrike", rx: /bordeaux/ },
  { name: "Bourgogne", country: "Frankrike", rx: /bourgogn|\bburgund|chablis/ },
  { name: "Beaujolais", country: "Frankrike", rx: /beaujolais/ },
  { name: "Champagne", country: "Frankrike", rx: /champagne/ },
  { name: "Jura", country: "Frankrike", rx: /\bjura\b/ },
  { name: "Loire", country: "Frankrike", rx: /loire|anjou|saumur|vouvray|sancerre|touraine|cheverny/ },
  { name: "Rhône", country: "Frankrike", rx: /\brhone/ },
  { name: "Alsace", country: "Frankrike", rx: /alsace|elsass/ },
  { name: "Languedoc", country: "Frankrike", rx: /languedoc/ },
  { name: "Roussillon", country: "Frankrike", rx: /roussillon|cotes catalanes/ },
  { name: "Savoie", country: "Frankrike", rx: /savoie|savojen/ },
  { name: "Ardèche", country: "Frankrike", rx: /ardeche/ },
  { name: "Auvergne", country: "Frankrike", rx: /auvergne/ },
  { name: "Provence", country: "Frankrike", rx: /provence/ },
  { name: "Etna", country: "Italien", rx: /\betna\b/, parent: "Sicilien" },
  { name: "Sicilien", country: "Italien", rx: /sicil/ },
  { name: "Piemonte", country: "Italien", rx: /piemont|piedmont|barolo|barbaresco/ },
  { name: "Toscana", country: "Italien", rx: /toscan|tuscany|chianti/ },
  { name: "Veneto", country: "Italien", rx: /\bvenet/ },
  { name: "Friuli", country: "Italien", rx: /friul/ },
  { name: "Emilia-Romagna", country: "Italien", rx: /\bemilia|romagna/ },
  { name: "Trentino", country: "Italien", rx: /trentino/ },
  { name: "Umbrien", country: "Italien", rx: /\bumbri/ },
  { name: "Lazio", country: "Italien", rx: /\blazio\b/ },
  { name: "Mosel", country: "Tyskland", rx: /\bmosel/ },
  { name: "Pfalz", country: "Tyskland", rx: /\bpfalz/ },
  { name: "Rheingau", country: "Tyskland", rx: /rheingau/ },
  { name: "Rheinhessen", country: "Tyskland", rx: /rheinhessen/ },
  { name: "Wachau", country: "Österrike", rx: /wachau/ },
  { name: "Burgenland", country: "Österrike", rx: /burgenland/ },
  { name: "Steiermark", country: "Österrike", rx: /steiermark|styria|stajersk/ },
  { name: "Niederösterreich", country: "Österrike", rx: /niederosterreich/ },
  { name: "Douro", country: "Portugal", rx: /\bdouro\b/ },
  { name: "Dão", country: "Portugal", rx: /\bdao\b/ },
  { name: "Bairrada", country: "Portugal", rx: /bairrada/ },
  { name: "Alentejo", country: "Portugal", rx: /alentejo/ },
  { name: "Vinho Verde", country: "Portugal", rx: /vinho verde/ },
  { name: "Rioja", country: "Spanien", rx: /\brioja/ },
  { name: "Penedès", country: "Spanien", rx: /penedes/ },
  { name: "Katalonien", country: "Spanien", rx: /katalon|cataluny/ },
  { name: "Priorat", country: "Spanien", rx: /priorat/ },
  { name: "Swartland", country: "Sydafrika", rx: /swartland/ },
  { name: "Stellenbosch", country: "Sydafrika", rx: /stellenbosch/ },
  { name: "Tokaj", country: "Ungern", rx: /tokaj/ },
  { name: "Mähren", country: "Tjeckien", rx: /mahren|moravia|morava/ },
  { name: "Kakheti", country: "Georgien", rx: /kakheti|kachetien/ },
];

const BY_NAME = new Map(REGIONS.map((r) => [r.name, r]));
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Uttrycket för en region. Regioner som inte finns i listan matchas på hela namnet. */
export function regionRx(name: string): RegExp {
  return BY_NAME.get(name)?.rx ?? new RegExp(`(^|[^a-z])${escape(fold(name))}($|[^a-z])`);
}

/** Om ett vins lagrade region hör till regionen. */
export const inRegion = (wineRegion: string, name: string): boolean =>
  !!wineRegion && regionRx(name).test(fold(wineRegion));

export type RegionHit = { name: string; country: string; parent?: string };

/**
 * Regionen som nämns i fritexten, eller undefined. Först listan ovan, sedan
 * regionerna som finns bland vinerna (t.ex. "Swartland", "Lissabon").
 */
export function findRegion(text: string, wineRegions: { r: string; c: string }[]): RegionHit | undefined {
  const t = ` ${fold(text)} `;
  const known = REGIONS.find((r) => r.rx.test(t));
  if (known) return { name: known.name, country: known.country, parent: known.parent };
  const seen = new Set<string>();
  for (const { r, c } of wineRegions) {
    for (const part of r.split(",").map((s) => s.trim())) {
      // Regioner som heter som landet ("Slovenien") är inte en region att filtrera på.
      if (part.length < 4 || seen.has(part) || fold(part) === fold(c)) continue;
      seen.add(part);
      if (regionRx(part).test(t)) return { name: part, country: c };
    }
  }
  return undefined;
}

/** Regionens namn i kompassen för ett vins lagrade region: "Chablis, Bourgogne" → "Bourgogne". */
export function regionName(wineRegion: string): string {
  const f = fold(wineRegion);
  return REGIONS.find((r) => r.rx.test(f))?.name ?? wineRegion.split(",")[0].trim();
}
