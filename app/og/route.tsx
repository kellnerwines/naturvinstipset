// Delningsbild (Open Graph) för listsidor som saknar en egen bild: sidans rubrik på papper
// med blått bläck. Bara texten i ?t= och ?u= används, inget hämtas utifrån.

import { ImageResponse } from "next/og";

export const runtime = "edge";

const clean = (s: string | null, max: number) => (s ?? "").replace(/\s+/g, " ").trim().slice(0, max);

export function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const title = clean(q.get("t"), 90) || "Naturvinstipset";
  const under = clean(q.get("u"), 120);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#F7F3EC", border: "24px solid #23409A", padding: "64px 72px", color: "#23409A" }}>
        <div style={{ display: "flex", fontSize: 30, letterSpacing: 2, textTransform: "uppercase", color: "#E9573F" }}>Naturvinstipset</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: title.length > 40 ? 68 : 88, lineHeight: 1.05, fontWeight: 700 }}>{title}</div>
          {under ? <div style={{ display: "flex", fontSize: 32, marginTop: 24, color: "#1c2a55" }}>{under}</div> : null}
        </div>
        <div style={{ display: "flex", fontSize: 26 }}>naturvinstipset.se</div>
      </div>
    ),
    { width: 1200, height: 630, headers: { "Cache-Control": "public, max-age=86400, s-maxage=604800" } },
  );
}
