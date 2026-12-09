"""
Gör om Systembolagets artikellistor (försäljning i liter per artikel och år) till
data/systembolaget-statistik.json, som /siffror läser. Bara summor sparas, inte hela listorna.

Filerna finns på https://www.omsystembolaget.se/foretagsfakta/systembolaget-i-siffror/forsaljningsstatistik/
("Försäljning per artikel under <år> (excel)", äldre år i "Artikellista 2009-2023 (zip)").
Ladda ner åren som ska med, äldst först, och kör:

    python3 -m venv /tmp/sb && /tmp/sb/bin/pip install openpyxl
    /tmp/sb/bin/python scripts/systembolaget-statistik.py Artikellistan_2021.xlsx … Artikellistan_2025.xlsx

Varje serie i filen har ett värde per år, i samma ordning som "years".

Försäljningsfilen anger inte sortiment. Tillfälligt sortiment och webblanseringar räknas därför
som artiklar i Systembolagets 9-serie (sjusiffriga artikelnummer som börjar på 9). Vi kontrollerade
det mot Systembolagets produktsidor i december 2026: av de 302 artiklar i 9-serien vi slog upp
(allt Bordeaux och en del av Bourgogne) var 266 tillfälligt sortiment, 10 webblanseringar,
25 beställningssortiment och 1 fast sortiment.

Skriptet hämtar också Naturvinstipsets publicerade viner från /api/wines och räknar hur mycket
av dem som såldes på Systembolaget. Ett vin räknas bara om artikelns namn eller producent
stämmer med vinet; annars hamnar det under "mismatched" så att länken kan rättas.
"""

import collections, datetime, json, os, re, sys, unicodedata, urllib.request
import openpyxl

SOURCE_URL = "https://www.omsystembolaget.se/foretagsfakta/systembolaget-i-siffror/forsaljningsstatistik/"
WINES_URL = "https://www.naturvinstipset.se/api/wines"
UA = "NaturvinstipsetBot/1.0 (+https://www.naturvinstipset.se; kellnerwines)"
WINE = ["Rött vin", "Vitt vin", "Rosévin", "Mousserande vin"]


def load(path):
    ws = openpyxl.load_workbook(path, read_only=True).worksheets[0]
    rows = list(ws.iter_rows(values_only=True))
    head = next(i for i, r in enumerate(rows) if r and r[0] == "Artnr")
    return [dict(zip(rows[head], r)) for r in rows[head + 1:] if r and r[0] is not None]


def liters(rows):
    return round(sum(r["Försäljning i liter"] or 0 for r in rows))


def norm(s):
    s = unicodedata.normalize("NFD", s or "").encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", " ", s)


def by(rows, key):
    out = collections.Counter()
    for r in rows:
        out[key(r)] += r["Försäljning i liter"] or 0
    return out


FOCUS = ["Bordeaux", "Bourgogne"]


def main(*paths):
    paths = sorted(paths, key=lambda p: re.search(r"(20\d\d)", os.path.basename(p)).group(1))
    years = [int(re.search(r"(20\d\d)", os.path.basename(p)).group(1)) for p in paths]
    data = [load(p) for p in paths]
    wine = [[r for r in rs if r["Varugrupp"] == "Vin" and r["Varugrupp detalj"] in WINE] for rs in data]
    n, last = len(years), len(years) - 1

    def pair(f):
        return [round(f(i)) for i in range(n)]

    # Grupper sorterade och avgränsade efter det senaste året, med ett värde per år.
    def grouped(key, minimum=0, limit=None):
        per = [by(w, key) for w in wine]
        keys = [k for k in per[last] if k and per[last][k] >= minimum]
        keys.sort(key=lambda k: -per[last][k])
        return [(k, [round(p.get(k, 0)) for p in per]) for k in keys[:limit]]

    # Pris för en vanlig flaska (750 ml) vägt efter hur mycket som såldes: hälften av litrarna
    # kostar mindre än medianen. Priset är artikelns pris när listan togs fram, inte årets snitt.
    def bottle(i):
        rs = sorted((r for r in wine[i] if r["Buteljtyp"] == "Helbutelj" and r["Volym i ml"] == 750 and (r["Försäljning i liter"] or 0) > 0),
                    key=lambda r: r["Aktuellt pris"])
        total, acc, median = liters(rs), 0, None
        for r in rs:
            acc += r["Försäljning i liter"]
            if median is None and acc >= total / 2:
                median = r["Aktuellt pris"]
        share = lambda limit: round(liters([r for r in rs if r["Aktuellt pris"] >= limit]) / total, 4)
        return {"median": median, "over200": share(200), "over300": share(300)}

    # Kuben som utforskaren på /siffror räknar ur: liter, antal artiklar och uppskattade kronor per
    # land, färg, förpackning, ekologiskt och prisklass. Prisklassen är priset omräknat till 75 cl,
    # så att en box på 3 liter jämförs med en flaska. Kronorna är artikelns pris gånger sålda enheter.
    bands = [0, 80, 100, 150, 200, 300, 500]
    band = lambda r: max(i for i, b in enumerate(bands) if (r["Aktuellt pris"] or 0) / (r["Volym i ml"] or 750) * 750 >= b)
    dims = {k: sorted({r[k] for rs in wine for r in rs if r[k]}) for k in ("Land", "Varugrupp detalj", "Buteljtyp")}
    cube = collections.defaultdict(lambda: [0.0] * 3 * n)
    for i in range(n):
        for r in wine[i]:
            sold = r["Försäljning i liter"] or 0
            if not r["Land"] or not r["Buteljtyp"]:
                continue
            key = (dims["Land"].index(r["Land"]), dims["Varugrupp detalj"].index(r["Varugrupp detalj"]), dims["Buteljtyp"].index(r["Buteljtyp"]), int(bool(r["Ekologisk"])), band(r))
            c = cube[key]
            c[i] += sold
            c[n + i] += 1 if sold > 0 else 0
            c[2 * n + i] += sold * 1000 / (r["Volym i ml"] or 750) * (r["Aktuellt pris"] or 0)

    alcohol_free = lambda rs: [r for r in rs if (r["Rubrik"] or "").startswith("ALKOHOLFRITT, ") and not re.search(r"glögg|cider", r["Rubrik"], re.I)]
    rubrik = lambda rs, prefix: [r for r in rs if (r["Rubrik"] or "").upper().startswith(prefix)]

    out = {
        "source": {"name": "Systembolaget, försäljning per artikel", "url": SOURCE_URL, "generated": datetime.date.today().isoformat()},
        "years": years,
        "wine": {"liters": pair(lambda i: liters(wine[i])), "articles": pair(lambda i: sum(1 for r in wine[i] if (r["Försäljning i liter"] or 0) > 0))},
        "types": [{"name": k, "liters": v} for k, v in grouped(lambda r: r["Varugrupp detalj"])],
        "countries": [{"name": k, "liters": v} for k, v in grouped(lambda r: r["Land"], minimum=100_000)],
        # Regioner där artikeln bara anger landet ("Italien, Italien") räknas inte som region.
        "regions": [{"country": k[0], "name": k[1], "liters": v} for k, v in grouped(lambda r: (r["Land"], r["Region"]) if r["Region"] and r["Region"] != r["Land"] else None, minimum=100_000)],
        "packaging": [{"name": k, "liters": v} for k, v in grouped(lambda r: r["Buteljtyp"], minimum=100_000)],
        "organic": pair(lambda i: liters([r for r in wine[i] if r["Ekologisk"]])),
        "bottle": [bottle(i) for i in range(n)],
        "top": [{"name": r["Namn"], "producer": r["Producentnamn"], "country": r["Land"], "package": r["Buteljtyp"], "liters": round(r["Försäljning i liter"])}
                for r in sorted(wine[last], key=lambda r: -(r["Försäljning i liter"] or 0))[:10]],
        "champagne": pair(lambda i: liters(rubrik(data[i], "CHAMPAGNE"))),
        # Stilar som syns i vindebatten, sökta på namn, region eller rubrik.
        "styles": [{"name": name, "liters": pair(lambda i, test=test: liters([r for r in data[i] if test(r)]))} for name, test in [
            ("Champagne", lambda r: (r["Rubrik"] or "").upper().startswith("CHAMPAGNE")),
            ("Prosecco", lambda r: "prosecco" in f"{r['Namn']} {r['Kvittonamn']} {r['Region']}".lower()),
            ("Cava", lambda r: r["Region"] == "Cava" or "cava" in (r["Namn"] or "").lower()),
            ("Amarone", lambda r: "amarone" in f"{r['Namn']} {r['Kvittonamn']}".lower()),
            ("Portvin", lambda r: r["Land"] == "Portugal" and re.search(r"port", r["Rubrik"] or "", re.I)),
        ]],
        "glogg": pair(lambda i: liters(rubrik(data[i], "GLÖGG"))),
        "alcoholFreeWine": pair(lambda i: liters(alcohol_free(data[i]))),
        "cube": {
            "countries": dims["Land"], "types": dims["Varugrupp detalj"], "packages": dims["Buteljtyp"], "bands": bands,
            # [land, färg, förpackning, eko, prisklass, liter per år …, artiklar per år …, kronor per år …]
            "rows": [list(k) + [round(v) for v in c] for k, c in sorted(cube.items()) if any(c[:n])],
        },
    }

    # Fördjupning per region: vilka produkter som står för förändringen. En produkt är samma namn,
    # producent, volym och förpackning, eftersom artikelnummer återanvänds mellan åren.
    # Tillfälligt sortiment och webblanseringar: Systembolagets 9-serie (se överst i filen).
    temporary = lambda r: len(str(r["Artnr"])) == 7 and str(r["Artnr"]).startswith("9")
    sold = lambda r: (r["Försäljning i liter"] or 0) > 0
    ts_all = [sum(1 for r in wine[i] if temporary(r) and sold(r)) for i in range(n)]

    def focus(region, limit=12):
        prods = {}
        for i in range(n):
            for r in wine[i]:
                if r["Region"] != region:
                    continue
                k = (r["Namn"], r["Producentnamn"], r["Volym i ml"], r["Buteljtyp"])
                p = prods.setdefault(k, {"name": r["Namn"], "producer": r["Producentnamn"], "type": r["Varugrupp detalj"], "package": r["Buteljtyp"],
                                         "volume": r["Volym i ml"], "origin": r["Ursprung"], "liters": [0.0] * n})
                p["liters"][i] += r["Försäljning i liter"] or 0
                p["price"] = r["Aktuellt pris"]  # senaste årets pris
        for p in prods.values():
            p["liters"] = [round(v) for v in p["liters"]]
            p["bottle"] = round(p["price"] / (p["volume"] or 750) * 750) if p.get("price") else None
        rows = list(prods.values())
        grown = sorted(rows, key=lambda p: -(p["liters"][last] - p["liters"][last - 1]))
        return {
            "region": region,
            "liters": [sum(p["liters"][i] for p in rows) for i in range(n)],
            "types": [{"name": t, "liters": [sum(p["liters"][i] for p in rows if p["type"] == t) for i in range(n)]} for t in WINE],
            "bands": [[sum(p["liters"][i] for p in rows if p["bottle"] is not None and band({"Aktuellt pris": p["bottle"], "Volym i ml": 750}) == b) for i in range(n)] for b in range(len(bands))],
            "newArticles": {"count": sum(1 for p in rows if p["liters"][last] > 0 and not p["liters"][last - 1]), "liters": sum(p["liters"][last] for p in rows if not p["liters"][last - 1])},
            "products": len([p for p in rows if p["liters"][last] > 0]),
            "top": [{k: p[k] for k in ("name", "producer", "type", "package", "volume", "origin", "bottle", "liters")} for p in grown[:limit]],
            "temporary": temporary_of(region),
        }

    def temporary_of(region):
        per_year = [[r for r in wine[i] if r["Region"] == region and temporary(r) and sold(r)] for i in range(n)]
        bottle = lambda r: r["Aktuellt pris"] / (r["Volym i ml"] or 750) * 750
        median = lambda xs: round(sorted(xs)[len(xs) // 2]) if xs else None
        return {
            "articles": [len(rs) for rs in per_year],
            "liters": [liters(rs) for rs in per_year],
            "share": [round(len(rs) / ts_all[i], 4) if ts_all[i] else 0 for i, rs in enumerate(per_year)],
            "medianPrice": [median([bottle(r) for r in rs]) for rs in per_year],
            "bands": [[sum(1 for r in rs if band(r) == b) for rs in per_year] for b in range(len(bands))],
            "top": [{"name": r["Namn"], "producer": r["Producentnamn"], "type": r["Varugrupp detalj"], "origin": r["Ursprung"], "price": r["Aktuellt pris"], "volume": r["Volym i ml"], "liters": round(r["Försäljning i liter"])}
                    for r in sorted(per_year[last], key=lambda r: -r["Försäljning i liter"])[:10]],
        }

    out["focus"] = [focus(r) for r in FOCUS]
    out["temporaryArticles"] = ts_all

    # Naturvinstipsets viner på Systembolaget: artikelnumret står sist i produktadressen.
    req = urllib.request.Request(WINES_URL, headers={"User-Agent": UA})
    wines = [w for w in json.load(urllib.request.urlopen(req)) if w.get("published")]
    # Systembolaget återanvänder artikelnummer, så varje år räknas bara om artikeln det året är samma vin.
    articles = [{str(r["Artnr"]): r for r in rs} for rs in data]
    matched, mismatched = [], []
    for w in wines:
        urls = [o["url"] for o in w.get("offers") or [] if o.get("shop") == "Systembolaget"] + [w.get("systembolagetUrl") or ""]
        nr = next((m.group(1) for u in urls if (m := re.search(r"-(\d{5,})/?$", u))), None)
        if not nr:
            continue
        ours = {t for t in norm(f"{w['name']} {w['producer']}").split() if len(t) >= 4}
        same = lambda sb: bool(ours & set(norm(f"{sb['Namn']} {sb['Producentnamn']}").split()))
        found = [a.get(nr) for a in articles]
        if not any(found):
            continue
        sold = [round(sb["Försäljning i liter"] or 0) if sb and same(sb) else 0 for sb in found]
        if not any(sb and same(sb) for sb in found):
            sb = next(sb for sb in reversed(found) if sb)
            mismatched.append({"slug": w["slug"], "sb": f"{sb['Producentnamn']}, {sb['Namn']}", "artnr": nr})
            continue
        matched.append({"slug": w["slug"], "name": w["name"], "producer": w["producer"], "liters": sold})
    matched.sort(key=lambda m: -m["liters"][last])
    out["natural"] = {
        "checked": datetime.date.today().isoformat(),
        "wines": len(matched),
        "liters": [sum(m["liters"][i] for m in matched) for i in range(n)],
        "top": matched[:10],
        "mismatched": mismatched,
    }

    with open("data/systembolaget-statistik.json", "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
        f.write("\n")
    print(f"Skrev data/systembolaget-statistik.json: {len(matched)} naturviner matchade, {len(mismatched)} stämde inte")
    for m in mismatched:
        print(f"  {m['slug']}: Systembolagets artikel {m['artnr']} är {m['sb']}")


if __name__ == "__main__":
    main(*sys.argv[1:])
