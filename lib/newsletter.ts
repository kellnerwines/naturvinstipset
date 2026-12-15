// Veckobrevet om naturvin i Systembolagets tillfälliga sortiment, via Resend (beslut 2026-12-10).
// Anmälan sker med dubbel bekräftelse: adressen sparas som väntande i Blob och läggs i Resends
// segment först när länken i bekräftelsemejlet har använts. Avregistrering sköter Resend via
// {{{RESEND_UNSUBSCRIBE_URL}}} i utskicket. Miljövariabler: RESEND_API_KEY, RESEND_SEGMENT_ID,
// NEWSLETTER_FROM (t.ex. "Naturvinstipset <nyhetsbrev@naturvinstipset.se>").

import type { Wine } from "./blob";
import { SITE } from "./seo";
import { releaseDay, type Release } from "./temporaryReleases";
import { USER_AGENT } from "./wineImages";

export const UNSUBSCRIBE = "{{{RESEND_UNSUBSCRIBE_URL}}}";

export function newsletterConfig() {
  const key = process.env.RESEND_API_KEY, segment = process.env.RESEND_SEGMENT_ID, from = process.env.NEWSLETTER_FROM;
  return key && segment && from ? { key, segment, from } : null;
}

async function resend<T = { id?: string }>(path: string, body: unknown, method = "POST"): Promise<T> {
  const cfg = newsletterConfig();
  if (!cfg) throw new Error("Resend är inte inställt (RESEND_API_KEY, RESEND_SEGMENT_ID, NEWSLETTER_FROM)");
  const res = await fetch(`https://api.resend.com${path}`, {
    method,
    headers: { Authorization: `Bearer ${cfg.key}`, "Content-Type": "application/json", "User-Agent": USER_AGENT },
    ...(method === "GET" ? { cache: "no-store" as const } : { body: JSON.stringify(body) }),
    signal: AbortSignal.timeout(20000),
  });
  const json = (await res.json().catch(() => ({}))) as T & { message?: string };
  if (!res.ok) throw new Error(`Resend svarade ${res.status}: ${json.message ?? "okänt fel"}`);
  return json;
}

/** "2026-12-10 21:20:05.123+00" → ISO; okänt format lämnas som det är. */
export function resendTime(s: string): string {
  const d = new Date(s.replace(" ", "T").replace(/\+00$/, "Z"));
  return Number.isNaN(d.getTime()) ? s : d.toISOString();
}

export type Subscriber ={ email: string; createdAt: string; unsubscribed: boolean };

/** Alla kontakter i veckobrevets segment hos Resend, nyast först (högst 1 000). */
export async function listSubscribers(): Promise<Subscriber[]> {
  const { segment } = newsletterConfig()!;
  type Page = { has_more: boolean; data: { id: string; email: string; created_at: string; unsubscribed: boolean }[] };
  const out: Page["data"] = [];
  for (let i = 0; i < 10; i++) {
    const after = out.length ? `&after=${out[out.length - 1].id}` : "";
    const page = await resend<Page>(`/segments/${segment}/contacts?limit=100${after}`, null, "GET");
    out.push(...page.data);
    if (!page.has_more) break;
  }
  // Resend skriver tiden som "2026-12-10 21:20:05.123+00"; den görs om till ISO.
  return out
    .map((c) => ({ email: c.email, createdAt: resendTime(c.created_at), unsubscribed: c.unsubscribed }))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export const isEmail = (s: string) => s.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const abs = (url: string) => (url.startsWith("/") ? SITE + url : url);

/** Bekräftelsemejlet vid anmälan. Länken leder till en sida med en knapp, så att länkskannrar inte bekräftar åt någon. */
export async function sendConfirmation(email: string, token: string) {
  const url = `${SITE}/nyhetsbrev/bekrafta?t=${token}`;
  await resend("/emails", {
    from: newsletterConfig()!.from, to: email,
    subject: "Bekräfta veckobrevet från Naturvinstipset",
    html: `<p>Hej!</p><p>Någon, förhoppningsvis du, vill få Naturvinstipsets veckobrev om naturvin i Systembolagets tillfälliga sortiment.</p>
<p><a href="${url}">Bekräfta prenumerationen</a></p><p>Var det inte du kan du strunta i det här mejlet. Då händer ingenting.</p>`,
    text: `Bekräfta veckobrevet från Naturvinstipset: ${url}\n\nVar det inte du kan du strunta i det här mejlet.`,
  });
}

/** Lägger en bekräftad adress i Resends segment. Finns kontakten redan prenumererar den igen. */
export async function addSubscriber(email: string) {
  const { segment } = newsletterConfig()!;
  try {
    await resend("/contacts", { email, unsubscribed: false, segments: [{ id: segment }] });
  } catch (e) {
    // Resend dokumenterar inte vad som händer när kontakten redan finns; då uppdateras den i stället.
    try {
      await resend(`/contacts/${encodeURIComponent(email)}`, { unsubscribed: false }, "PATCH");
    } catch {
      throw e;
    }
    await resend(`/contacts/${encodeURIComponent(email)}/segments/${segment}`, {});
  }
}

function wineCell(w: Wine): string {
  const url = `${SITE}/viner/${w.slug}`;
  const img = w.primaryImageUrl ? `<img src="${esc(abs(w.primaryImageUrl))}" alt="" width="90" style="display:block;max-height:180px;width:auto;margin:0 auto 12px">` : "";
  const sb = w.systembolagetUrl ? `<p style="margin:0;font-size:14px"><a href="${esc(w.systembolagetUrl)}" style="color:#6b6b6b">Till Systembolaget</a></p>` : "";
  // Ramen sitter på själva cellen, så att rutorna i samma rad blir lika höga i alla mejlprogram.
  return `<td valign="top" width="50%" style="border:3px solid #1d2a6b;background:#ffffff;padding:16px;text-align:center">
    <a href="${url}">${img}</a>
    <p style="margin:0;font-size:12px;color:#6b6b6b;text-transform:uppercase;letter-spacing:.08em">${esc(w.wineType)}</p>
    <p style="margin:4px 0 0;font-size:18px;font-weight:900;text-transform:uppercase;color:#1d2a6b"><a href="${url}" style="color:#1d2a6b;text-decoration:none">${esc(w.name)}</a></p>
    <p style="margin:2px 0 8px;font-size:14px;color:#6b6b6b">${esc(w.producer)} · ${esc(w.country)}</p>
    <p style="margin:0 0 10px;font-size:16px;font-weight:bold">${esc(w.price ?? "")} kr</p>
    ${w.description ? `<p style="margin:0 0 12px;font-size:14px;line-height:1.45;color:#333;text-align:left">${esc(w.description)}</p>` : ""}
    <p style="margin:0 0 8px;font-size:14px"><a href="${url}" style="color:#1d2a6b;font-weight:bold">Läs mer om vinet och producenten →</a></p>
    ${sb}
  </td>`;
}

/** Veckobrevet: kommande släpp per säljdag, i samma stil som /tillfalliga-slapp. */
export function newsletterContent(upcoming: Release[]): { subject: string; html: string; text: string } {
  const days = upcoming.map((r) => releaseDay(r.date).replace(/^\S+ /, ""));
  const subject = `Naturvin i tillfälliga sortimentet: ${days.length > 1 ? `${days.slice(0, -1).join(", ")} och ${days.at(-1)}` : days[0]}`;
  const sections = upcoming.map((r) => {
    const rows: string[] = [];
    for (let i = 0; i < r.wines.length; i += 2) rows.push(`<tr>${r.wines.slice(i, i + 2).map(wineCell).join("")}${r.wines.length - i === 1 ? '<td width="50%"></td>' : ""}</tr>`);
    const day = releaseDay(r.date);
    return `<h2 style="font-size:26px;text-transform:uppercase;color:#1d2a6b;margin:32px 10px 4px">${day[0].toUpperCase() + day.slice(1)}</h2>
<p style="margin:0 10px 8px;color:#6b6b6b;font-size:14px">${r.wines.length} naturvin${r.wines.length !== 1 ? "er" : ""} · säljstart kl 10</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="12" style="border-collapse:separate;border-spacing:12px;table-layout:fixed">${rows.join("")}</table>`;
  }).join("");
  const html = `<!doctype html><html lang="sv"><body style="margin:0;background:#f3efe6;font-family:Helvetica,Arial,sans-serif;color:#1a1a1a">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%"><tr><td>
<p style="margin:0 10px;font-size:20px;font-weight:900;color:#1d2a6b;text-transform:uppercase">Naturvinstipset</p>
<a href="${SITE}/tillfalliga-slapp"><img src="${SITE}/nyhetsbrev-hero.jpg" alt="En rad vinflaskor i ett skyltfönster" width="580" style="display:block;width:100%;max-width:580px;height:auto;margin:20px auto 0;border:3px solid #1d2a6b"></a>
<h1 style="font-size:34px;line-height:1.05;text-transform:uppercase;color:#1d2a6b;margin:24px 10px 8px">Naturvin i tillfälliga sortimentet</h1>
<p style="margin:0 10px 10px;font-size:16px;line-height:1.5;color:#444">Varje fredag släpper Systembolaget nya viner i det tillfälliga sortimentet. De flesta är helt vanliga, men några är riktigt fina naturviner, och de brukar inte stå kvar länge på hyllan.</p>
<p style="margin:0 10px;font-size:16px;line-height:1.5;color:#444">Vi har gått igenom släppen och plockat ut de viner som är ekologiskt eller biodynamiskt odlade och jästa naturligt. Säljstart är kl 10, i butik och på systembolaget.se. Mer om varje vin och producenten hittar du hos oss.</p>
${sections}
<p style="margin:32px 10px 0;font-size:14px"><a href="${SITE}/tillfalliga-slapp" style="color:#1d2a6b;font-weight:bold">Se alla släpp på Naturvinstipset →</a></p>
<p style="margin:32px 10px 0;font-size:12px;color:#6b6b6b">Du får det här för att du anmält dig på naturvinstipset.se. <a href="${UNSUBSCRIBE}" style="color:#6b6b6b">Avsluta prenumerationen</a>.</p>
</td></tr></table></td></tr></table></body></html>`;
  const text = [
    "NATURVIN I TILLFÄLLIGA SORTIMENTET", "",
    ...upcoming.flatMap((r) => [releaseDay(r.date).toUpperCase(), ...r.wines.map((w) => `- ${w.name}, ${w.producer} (${w.wineType}, ${w.price} kr): ${SITE}/viner/${w.slug}`), ""]),
    `Alla släpp: ${SITE}/tillfalliga-slapp`, "", `Avsluta prenumerationen: ${UNSUBSCRIBE}`,
  ].join("\n");
  return { subject, html, text };
}

/** Vinerna i kommande släpp som inte fanns med i förra utskicket. */
export function newSinceLast(upcoming: Release[], lastWineIds: string[] = []): Wine[] {
  return upcoming.flatMap((r) => r.wines).filter((w) => !lastWineIds.includes(w.id));
}

/** Skickar veckobrevet till hela segmentet. */
export async function sendBroadcast(c: { subject: string; html: string; text: string }) {
  const { from, segment } = newsletterConfig()!;
  return resend("/broadcasts", { segment_id: segment, from, subject: c.subject, html: c.html, text: c.text, name: c.subject, send: true });
}

/** Provutskick till en adress; avregistreringslänken pekar då på sajten. */
export async function sendTest(to: string, c: { subject: string; html: string; text: string }) {
  const fix = (s: string) => s.split(UNSUBSCRIBE).join(`${SITE}/tillfalliga-slapp`);
  return resend("/emails", { from: newsletterConfig()!.from, to, subject: `[Prov] ${c.subject}`, html: fix(c.html), text: fix(c.text) });
}
