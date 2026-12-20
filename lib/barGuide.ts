// Vad guiderna säger om barerna, och hur man bokar (genomgång 2026-12-05). Allt är läst på källans
// egen sida: White Guide (whiteguide.com), Time Out och Michelinguiden. Sammanfattningarna är egna ord.
// Falstaff och Star Wine List är inte med än: deras sidor går inte att läsa automatiskt, och vi tar
// bara med betyg vi själva har sett. Bokning och kontakt kommer från ställenas egna webbplatser.

export type BarReview = {
  source: string;
  url: string;
  /** Betyget som källan anger, t.ex. "Masters Level" eller "5 av 5". */
  rating?: string;
  /** När texten publicerades, så som källan skriver det. */
  published: string;
  /** Kort sammanfattning med egna ord. */
  summary: string;
};

export type BarGuide = {
  /** Länk till bordsbokning. */
  booking?: string;
  /** Knapptext när bokningen gäller något särskilt, t.ex. ett chambre séparée. Annars "Boka bord". */
  bookingLabel?: string;
  /** Kort rad om bokning, t.ex. "Bara drop-in" eller "Bokning via mejl". */
  bookingNote?: string;
  email?: string;
  phone?: string;
  /** Öppettider som de skrivs på sidan, t.ex. "Onsdag–söndag 15–21". Bara när stället själv nyligen har angett dem. */
  hours?: string;
  /** Samma öppettider i schema.org-format, t.ex. ["We-Su 15:00-21:00"]. */
  hoursSchema?: string[];
  reviews?: BarReview[];
  /** Publika Instagraminlägg eller reels om stället, som fulla länkar. Visas med Instagrams egen inbäddning när besökaren klickar. */
  instagramPosts?: string[];
};

const WG = "White Guide";
const wg = (path: string) => `https://whiteguide.com/se/sv/${path}`;
const TIMEOUT = "Time Out";
const timeout = "https://www.timeout.com/sv/stockholm/barer-och-pubar/stockholms-basta-vinbarer";
const MICHELIN = "Michelinguiden";
const michelin = (slug: string) => `https://guide.michelin.com/en/stockholm-region/stockholm/restaurant/${slug}`;

export const barGuides: Record<string, BarGuide> = {
  "ambar-stockholm": {
    instagramPosts: ["https://www.instagram.com/stockholm/p/CCG9kApjCFt/"],
    bookingNote: "Bord kan bokas för sällskap från fyra personer, annars drop-in.",
    booking: "https://ambarvinbar.se/hitta-till-ambar-vinbar/",
    bookingLabel: "Boka för fyra eller fler",
    email: "damon@ambarvinbar.se",
    reviews: [
      { source: WG, url: wg("bars/10611-"), rating: "Very Fine Level", published: "april 2020", summary: "Ett varmt och stabilt ställe en halvtrappa ner, med små provningar av orangevin och japanska tilltugg som funkar förvånansvärt bra till vinet." },
      { source: TIMEOUT, url: timeout, rating: "4 av 5", published: "oktober 2026", summary: "Ungefär en tredjedel av listan är orangevin, och det finns sherry och dumplings. Känns mer som ett vardagsrum än en bar." },
    ],
  },
  "alba-vinbar-stockholm": { email: "info@albavinbar.se", phone: "08-36 96 50", instagramPosts: ["https://www.instagram.com/alba_nytorget/reel/DgNpHrFtSEq/"] },
  "hosoi-stockholm": { booking: "https://app.bokabord.se/reservation/?hash=f5a66a20bf61b43e83df23c212c8cae0", email: "info@hosoistockholm.com", instagramPosts: ["https://www.instagram.com/stockholmfood/reel/C--wZVRNC9E/"] },
  "matateljen-stockholm": {
    instagramPosts: ["https://www.instagram.com/thatsup_stockholm/p/DOD8A_wDNFT/"],
    reviews: [
      { source: WG, url: wg("restaurants/8875-"), rating: "Very Fine Level", published: "utan datum", summary: "Ett nynordiskt och hantverksmässigt kök i en stor industrilokal i Slakthusområdet, precis det lite hemliga ställe man hoppas hitta." },
    ],
  },
  "ring-katarina-stockholm": {
    instagramPosts: ["https://www.instagram.com/svenskadagbladet/p/CxTUAHcoc9r/"],
    booking: "https://ringkatarina.se/bokning/",
    email: "hej@ringkatarina.se",
    reviews: [
      { source: TIMEOUT, url: timeout, rating: "5 av 5", published: "oktober 2026", summary: "Samma gäng som Racamaca. Varm service, vardagsrumskänsla och en glaslista som byts varje dag." },
      { source: "SvD", url: "https://www.instagram.com/svenskadagbladet/p/CxTUAHcoc9r/", published: "september 2023", summary: "Inte lika unik och helgjuten som systerkrogen Racamaca, men matkritikern blir på gott humör, mest tack vare vinet och personal som gärna låter en smaka från nyinkomna flaskor." },
    ],
  },
  "folii-stockholm": {
    // Öppettider från folii.se, lästa 18 december 2026.
    hours: "Måndag–torsdag och söndag 16–23, fredag–lördag 16–24.",
    hoursSchema: ["Mo-Th 16:00-23:00", "Su 16:00-23:00", "Fr-Sa 16:00-24:00"],
    instagramPosts: ["https://www.instagram.com/matthew.hearle/reel/DbWFzhkMpe2/", "https://www.instagram.com/bosiechampagne/p/BhNM1xqB70U/"],
    bookingNote: "Mest drop-in. Bord för afterwork måndag till torsdag går att boka.",
    booking: "https://app.waiteraid.com/reservation/?hash=e259849e4f38295ab180f2cd2d531ebb&version=new",
    bookingLabel: "Boka afterworkbord",
    email: "drick@folii.se",
    reviews: [
      { source: WG, url: wg("bars/10634-"), rating: "Global Masters Level", published: "november 2018", summary: "Ett riktmärke bland svenska vinbarer sedan starten. Ett av landets bästa glasutbud, från smakprov till magnum, och personal som hittar rätt vin till varje gäst." },
    ],
  },
  "frammat-stockholm": {
    instagramPosts: ["https://www.instagram.com/andershusa/reel/CkxyYu-q1Pi/", "https://www.instagram.com/carnivorr/reel/C9SY6TdtT2o/"],
    booking: "https://frammat.com/boka",
    email: "frammat.sthlm@gmail.com",
    phone: "076-835 35 52",
    reviews: [
      { source: WG, url: wg("restaurants/11779-"), rating: "Very Fine Level", published: "november 2020", summary: "Folkligt, festligt och fullsatt kvarterskrog i Vasastan, med en självsäker publik och mat som håller." },
    ],
  },
  "bar-montan-stockholm": {
    // Öppettider och kontakt från barmontan.com, lästa 12 december 2026.
    hours: "Tisdag–torsdag 16–23, fredag–lördag 16–24.",
    hoursSchema: ["Tu-Th 16:00-23:00", "Fr-Sa 16:00-24:00"],
    email: "info@barmontan.com",
    phone: "08-84 80 00",
    instagramPosts: ["https://www.instagram.com/whiteguidessverige/p/DK7dTMJIsSE/", "https://www.instagram.com/kebabspotting/reel/Cu1_MWxIb9S/"],
    reviews: [
      { source: WG, url: wg("restaurants/12692-"), rating: "Very Fine Level", published: "juni 2025", summary: "Ruffig betongcharm i Slakthusområdet och smaker man inte visste att man gillade, granne med mer kända Solen." },
    ],
  },
  "woodstockholm-stockholm": {
    instagramPosts: ["https://www.instagram.com/annietaste/p/DgNueW1CGVI/"],
    booking: "https://app.bokabord.se/reservation/?hash=6f4e22917c2a3e8aefdd1332215dbb5c",
    phone: "08-36 93 99",
    reviews: [
      { source: WG, url: wg("restaurants/8359-"), rating: "Very Fine Level", published: "februari 2025", summary: "Säsongstemat genomförs fullt ut, den här gången strandbar, med lekfulla rätter som ostron med papaya och lime." },
      { source: MICHELIN, url: michelin("woodstockholm"), rating: "Med i guiden", published: "läst december 2026", summary: "Drivs av vänner som också gör möbler. Matens tema byts varannan månad, och småtallrikarna är rustika och smakrika." },
    ],
  },
  "gaia-matbar-stockholm": {
    // Öppettider från gaiamatbar.se, lästa 18 december 2026.
    hours: "Onsdag–torsdag 17–22, fredag–lördag 17–23.",
    hoursSchema: ["We-Th 17:00-22:00", "Fr-Sa 17:00-23:00"],
    instagramPosts: ["https://www.instagram.com/stockholmfood/reel/DI5sbIXiq5u/", "https://www.instagram.com/svenskadagbladet/p/CxlUTWroPC8/"],
    booking: "https://app.bokabord.se/reservation/?hash=5828f5bb00cabca6502653e7e8ac5623",
    email: "info@gaiamatbar.se",
    phone: "076-021 45 11",
    reviews: [
      { source: WG, url: wg("restaurants/12590-"), rating: "Very Fine Level", published: "januari 2025", summary: "En personlig krog med höga ambitioner i en enkel lokal i Midsommarkransen, och ett bevis på att det händer saker utanför tullarna." },
      { source: "SvD", url: "https://www.instagram.com/svenskadagbladet/p/CxlUTWroPC8/", published: "september 2023", summary: "En stimmig kvarterskrog med några av Stockholms bästa smårätter, värd resan ut till Midsommarkransen." },
    ],
  },
  "chewies-bar-stockholm": { bookingNote: "Bara drop-in.", email: "chewiesbar.stockholm@gmail.com", phone: "08-411 28 29", instagramPosts: ["https://www.instagram.com/hunderbarasverige/reel/CsjTKwahPEx/"] },
  "cafe-nizza-stockholm": {
    instagramPosts: ["https://www.instagram.com/bobech/p/BgQsGA9ge3Y/", "https://www.instagram.com/vilmamuhr/reel/DfJ1iaYNIU7/"],
    // Öppettider från cafenizza.se, lästa 12 december 2026.
    hours: "Måndag–fredag 17–24, lördag–söndag 12–24. Vinbaren Cave Nizza onsdag–lördag 17–24.",
    hoursSchema: ["Mo-Fr 17:00-24:00", "Sa-Su 12:00-24:00"],
    booking: "https://app.vendion.com/book/cafe-nizza-ab",
    email: "info@cafenizza.se",
    phone: "08-640 99 50",
    reviews: [
      { source: WG, url: wg("restaurants/8680-"), rating: "Very Fine Level", published: "juni 2021", summary: "Charmig och ambitiös bistro där franska och italienska influenser från Rivieran möts." },
      { source: `${WG} (Cave Nizza)`, url: wg("bars/11973-"), rating: "Very Fine Level", published: "oktober 2020", summary: "Vinbaren intill är liten och enkel som en bybistro, med kunnig service, ostron och bra koll på vad som finns på glas." },
    ],
  },
  "dryck-wine-bar-stockholm": {
    // Öppettider från dryckvinbar.se, lästa 18 december 2026.
    hours: "Tisdag–torsdag 16–22, fredag–lördag 16–23. Stängt söndag och måndag.",
    hoursSchema: ["Tu-Th 16:00-22:00", "Fr-Sa 16:00-23:00"],
    instagramPosts: ["https://www.instagram.com/wineloosers/p/CZo4j4nNA1z/"],
    booking: "https://www.dryckvinbar.se/boka-bord",
    email: "tut@dryckvinbar.se",
    phone: "076-128 91 87",
    reviews: [
      { source: WG, url: wg("bars/10629-"), rating: "Very Fine Level", published: "maj 2020", summary: "Livlig och glad stämning, roliga viner och tilltugg som oliver och flammkuchen." },
    ],
  },
  "racamaca-stockholm": {
    instagramPosts: ["https://www.instagram.com/sofiablixt/reel/C8UirxOiBbJ/", "https://www.instagram.com/foodetc/p/B4foH_LgNP7/"],
    bookingNote: "Bara drop-in. Chambre séparée för 8–12 personer går att boka.",
    booking: "https://app.bokabord.se/reservation/?hash=1d2ced08bbe8a41a89faf909db5f7294",
    bookingLabel: "Boka chambre séparée",
    email: "restaurangen@racamaca.se",
  },
  "grus-grus-stockholm": {
    instagramPosts: ["https://www.instagram.com/supperbymatt/reel/DVXxKVRDRHY/", "https://www.instagram.com/stockholmfood/reel/DWvdY70jUKL/"],
    booking: "http://grusgrusvinbaren.se/boka-bord/",
    email: "info@grusgrusvinbaren.se",
    phone: "08-610 66 00",
    reviews: [
      { source: WG, url: wg("bars/10635-"), rating: "Masters Level", published: "februari 2020", summary: "Mycket kunnigt vinlag och rustika smårätter i en trång och stökig vinbar intill klassiska Tranan." },
    ],
  },
  "nektar-mat-vin-stockholm": { booking: "https://app.bokabord.se/reservation/?hash=1a5bdeb2642e4483a67625d611f050aa", email: "info@nektarstockholm.com", phone: "08-771 14 70", instagramPosts: ["https://www.instagram.com/stockholmfood/reel/DJLxOApiCuO/"] },
  "agnes-stockholm": {
    instagramPosts: ["https://www.instagram.com/vidglaset/reel/De6ZUCJt0R3/"],
    booking: "https://app.waiteraid.com/reservation/?hash=1e49551d0d8b677c1dc6ad956301cec7&version=new",
    email: "info@restaurangagnes.com",
    phone: "08-410 470 19",
    reviews: [
      { source: WG, url: wg("restaurants/8521-"), rating: "Very Fine Level", published: "augusti 2024", summary: "Svår att inte gilla. Ordentligt med smak i rätterna, som oftast är av mellanstorlek." },
    ],
  },
  "savant-bar-stockholm": {
    instagramPosts: ["https://www.instagram.com/stockholmfood/p/Bv7BaOgHxFA/", "https://www.instagram.com/matthew.hearle/reel/DbWFzhkMpe2/"],
    bookingNote: "Bara drop-in i baren. Chef's table går att boka.",
    booking: "https://boka.savantbar.se/",
    bookingLabel: "Boka chef's table",
    email: "hello@savantbar.se",
    reviews: [
      { source: TIMEOUT, url: timeout, rating: "5 av 5", published: "oktober 2026", summary: "Stadens mest omtalade naturvinsbar, där både stamgäster och vinmakare hänger, med ett glasutbud som väljs varje dag." },
      { source: WG, url: wg("bars/10658-"), rating: "Very Fine Level", published: "april 2020", summary: "Svarta tavlan är full av spännande naturviner, och personalen guidar gärna och uppmuntrande." },
    ],
  },
  "tyge-sessil-stockholm": {
    instagramPosts: ["https://www.instagram.com/matthew.hearle/reel/DbWFzhkMpe2/", "https://www.instagram.com/madeleinetrysefjord/reel/DfFBXx4M7Pd/"],
    bookingNote: "Tar oftast inte bokningar.",
    email: "info@tygesessil.se",
    reviews: [
      { source: TIMEOUT, url: timeout, rating: "4 av 5", published: "oktober 2026", summary: "Niklas Ekstedts naturvinsbar på Östermalm, med många små bord och en bred lista med gott om orangevin." },
      { source: WG, url: wg("bars/10666-"), rating: "Masters Level", published: "april 2020", summary: "Tajt och svängig vinbar med ovanliga flaskor och personal som verkligen har koll på dryckerna." },
    ],
  },
  "vina-stockholm": {
    instagramPosts: ["https://www.instagram.com/stockholmfood/p/Bz2XVx7I_Bc/"],
    bookingNote: "Bokning via mejl.",
    email: "vinabokning@gmail.com",
    reviews: [
      { source: TIMEOUT, url: timeout, rating: "4 av 5", published: "oktober 2026", summary: "Mysig vinbar på två våningar med europeiska hantverksviner och en livlig publik." },
      { source: WG, url: wg("bars/10667-"), rating: "Fine Level", published: "november 2018", summary: "Ett vinvardagsrum som systrarna Lundström driver, där både vinnördar och afterworkgäster känner sig hemma." },
    ],
  },
  "bar-ninja-stockholm": {
    instagramPosts: ["https://www.instagram.com/br_lifeandwine/p/DNgHflWIy-I/", "https://www.instagram.com/matthew.hearle/reel/DbWFzhkMpe2/"],
    reviews: [
      { source: TIMEOUT, url: timeout, rating: "5 av 5", published: "oktober 2026", summary: "Naturvinsbaren som drivs av importören Wine Trade, känd för sin Beaujolais." },
    ],
  },
  "babette-stockholm": {
    instagramPosts: ["https://www.instagram.com/stockholmfood/p/Cb11ecPNjlz/", "https://www.instagram.com/stephanierung/reel/DfbudOTo2eT/"],
    email: "info@babette.se",
    phone: "08-50 90 22 24",
    reviews: [
      { source: WG, url: wg("restaurants/11617-"), rating: "Very Fine Level", published: "november 2021", summary: "Krogen som vardagsrum, på riktigt. Barplatserna går inte att boka, och de flesta som varit här vill tillbaka." },
      { source: MICHELIN, url: michelin("babette"), rating: "Med i guiden", published: "läst december 2026", summary: "Livligt och fullsatt kvarterskrog med ett litet kök, en dagens pizza och småplock som byts." },
    ],
  },
  "triton-stockholm": {
    // Öppettider från triton.restaurant, lästa 18 december 2026.
    hours: "Tisdag–lördag 17–23.",
    hoursSchema: ["Tu-Sa 17:00-23:00"],
    instagramPosts: ["https://www.instagram.com/stockholmfood/reel/Dd9NGZIt13x/", "https://www.instagram.com/rebeccaspostcards/reel/CzqEmHSM5aW/"],
    bookingNote: "Drop-in går om det finns plats.",
    email: "kontakt@triton.restaurant",
    reviews: [
      { source: WG, url: wg("restaurants/12523-"), rating: "Very Fine Level", published: "november 2024", summary: "Retromiljö som en fritidsgård från 70-talet och ett kök där såserna är i högform." },
      { source: MICHELIN, url: michelin("triton"), rating: "Med i guiden", published: "läst december 2026", summary: "Bohemiskt kvarterskrog med skicklig matlagning på svenska råvaror och en prisvärd fast meny." },
      { source: "The Infatuation", url: "https://www.theinfatuation.com/stockholm/reviews/restaurant-triton", published: "läst december 2026", summary: "Liten Söderkrog med en avspänd säkerhet i både mat och service, och utan att bli pretentiös." },
    ],
  },
  "schmaltz-stockholm": {
    instagramPosts: ["https://www.instagram.com/kebabspotting/reel/Ct_8GkUs1l9/", "https://www.instagram.com/timmvladimir/reel/DgImfsPIJ6w/"],
    booking: "https://schmaltz.se/boka",
    reviews: [
      { source: WG, url: wg("restaurants/11482-"), rating: "Very Fine Level", published: "april 2025", summary: "New York-deli på Östermalm med en avslappnad elegans, där det märks att man vet vad man håller på med." },
    ],
  },
  "matbaren-mathias-dahlgren-stockholm": {
    instagramPosts: ["https://www.instagram.com/agnesfallman/reel/DgSqxqpxkrF/", "https://www.instagram.com/bjornskaldemansmat/p/DfyplQZgG96/"],
    email: "reservations@mdghs.com",
    phone: "08-679 35 84",
    reviews: [
      { source: WG, url: wg("restaurants/6174-"), rating: "Very Fine Level", published: "juli 2021", summary: "Gastrobaren som satte trenden när den öppnade 2007 håller fortfarande hög nivå." },
      { source: MICHELIN, url: michelin("mathias-dahlgren-matbaren"), rating: "Med i guiden", published: "läst december 2026", summary: "Modern bistro i Grand Hôtel med skandinaviska rätter till bra pris, serverade vid en bar mot det öppna köket." },
    ],
  },
  "fabelbar-stockholm": { bookingNote: "Bokning via mejl eller Instagram, annars drop-in.", email: "fabelbar@fabelbar.se", instagramPosts: ["https://www.instagram.com/crumbleandwine/p/CWlcWUTsg2D/", "https://www.instagram.com/michelle_hsng/reel/DafUe28s9Va/"] },
  "klover-stockholm": { bookingNote: "Tar inte bokningar.", instagramPosts: ["https://www.instagram.com/jennyfrennberg/reel/DV0_vcvCF4K/"] },
  "bar-la-lune-goteborg": {
    instagramPosts: ["https://www.instagram.com/albazreviews/reel/Dd_Xc0eAzU2/", "https://www.instagram.com/vintarar/reel/C3-fbqUCdN6/"],
    email: "info@barlalune.se",
    reviews: [
      { source: WG, url: wg("restaurants/12144-"), rating: "Fine Level", published: "juni 2022", summary: "Har gått från liten vinbar till mer restaurang, med bättre mat och bordsbokning, och vinerna är fortfarande skälet att stanna." },
    ],
  },
  "folk-goteborg": { booking: "https://module.lafourchette.com/sv_SE/module/620097-3c0bb", email: "hej@folkgbg.se", phone: "072-236 20 34", instagramPosts: ["https://www.instagram.com/isitfunky/reel/DgYRLyKCMuc/"] },
  "julie-malmo": {
    instagramPosts: ["https://www.instagram.com/julialoennegren/p/Ck4NcACNDrT/"],
    bookingNote: "Bara drop-in. Vinkällaren går att boka för provningar.",
    email: "vin@juliemalmo.se",
    phone: "073-503 75 60",
    reviews: [
      { source: WG, url: wg("bars/10639-"), rating: "Masters Level", published: "april 2020", summary: "Sprudlande naturvinsbar med ett fint ostutbud, som fylls snabbt efter jobbet och har en sommelier som alltid hittar en plats." },
    ],
  },
  // Öppettider från avavinbar.se, lästa 12 december 2026.
  "ava-vinbar-malmo": { hours: "Måndag–torsdag 17–22, fredag–lördag 16–24.", hoursSchema: ["Mo-Th 17:00-22:00", "Fr-Sa 16:00-24:00"], bookingNote: "Mest drop-in. Bokning tidigast två veckor och senast en dag i förväg.", booking: "https://avavinbar.se/boka/", email: "hej@avavinbar.se", instagramPosts: ["https://www.instagram.com/avavinbar/reel/DfmET36Rrkd/"] },
  "far-i-hatten-malmo": {
    instagramPosts: ["https://www.instagram.com/dryckesbutiken_sverige/p/De9Fa2bDa6t/"],
    booking: "https://www.farihatten.se/boka-bord",
    email: "bokning@farihatten.se",
    phone: "040-615 36 51",
    reviews: [
      { source: WG, url: wg("restaurants/8041-"), rating: "Very Fine Level", published: "maj 2021", summary: "Svår att sätta i ett fack: både mysigt krypin med fokus på hantverket och folkfest i Folkets park." },
    ],
  },
  "riket-malmo": {
    // Öppettider från riket.net, lästa 18 december 2026.
    hours: "Måndag–tisdag 16–22.30, onsdag–torsdag 16–23, fredag–lördag 15–23.",
    hoursSchema: ["Mo-Tu 16:00-22:30", "We-Th 16:00-23:00", "Fr-Sa 15:00-23:00"],
    instagramPosts: ["https://www.instagram.com/dryckesbutiken_sverige/p/DfFPfRADZ-r/"],
    booking: "https://book.easytable.com/book/?id=6ce26&lang=auto",
    email: "bokning@riket.net",
    phone: "076-635 36 11",
    reviews: [
      { source: WG, url: wg("restaurants/8876-"), rating: "Very Fine Level", published: "september 2020", summary: "Naturvin och en lite punkig stämning vid Davidshallstorg, där både mys och fest står på max." },
    ],
  },
  "vinkiosken-orebro": { bookingNote: "Tar inte bokningar.", email: "vinkiosken@gmail.com", phone: "019-554 25 21", instagramPosts: ["https://www.instagram.com/restaurangveto/p/DfZr77dMgg_/"] },
  "lokal-uppsala": { bookingNote: "Bokning via mejl.", email: "lokalvinbar@gmail.com", instagramPosts: ["https://www.instagram.com/backyardwines.se/p/DfevkrbNf4B/"] },
  // Öppettider från laruelle.se/kontakt, lästa 12 december 2026. Inga stängningstider på vardagar, så inget hoursSchema.
  "la-ruelle-uppsala": { hours: "Tisdag–torsdag från 17, fredag från 16 (köket öppnar 17), lördag lunch 12.30–15.30 och från 17, söndag 17–21.", booking: "https://app.bokabord.se/reservation/?hash=1f313ac09891d2a413fd44eb23c8aa51&version=new", email: "info@laruelle.se", phone: "018-55 00 10", instagramPosts: ["https://www.instagram.com/isabellewalllin/p/CfEh1AsDkvp/"] },
  "bar-minimal-goteborg": { instagramPosts: ["https://www.instagram.com/fasenvadgott/p/DOfkTXIjPQA/"] },
  "hornstulls-bodega-stockholm": { instagramPosts: ["https://www.instagram.com/signesvintips/p/DdjSkbzAmTI/", "https://www.instagram.com/stockholmfood/reel/DeoFxcgN5NY/"] },
  "vaxthuset-stockholm": { instagramPosts: ["https://www.instagram.com/happycow/p/DJcFFeOquKF/"] },
  "bar-oas-stockholm": { instagramPosts: ["https://www.instagram.com/signesvintips/p/Ddmg8N4kbDG/"] },
  "kakes-kompis-stockholm": {
    // Öppnade 5 december 2026. Öppettider enligt deras Instagram 6 december; webbplatsen säger ännu "öppnar snart".
    hours: "Onsdag–söndag 15–21. Stängt måndag och tisdag.",
    hoursSchema: ["We-Su 15:00-21:00"],
    booking: "https://booking.caspeco.net/se_kakekkb01/13",
    email: "hej@kakeskompis.se",
    instagramPosts: ["https://www.instagram.com/kakeskompis/p/DgidcK2CMWu/", "https://www.instagram.com/kakeskompis/p/DekECNOIfZl/"],
    reviews: [
      // Artikeln ligger bakom betalvägg; sammanfattningen bygger bara på rubrik, ingress och första stycket.
      { source: "Mitt i", url: "https://www.mitti.se/stockholm/hagersten-alvsjo/charlie-och-rasmus-oppnar-bistro-i-grondal/", published: "4 december 2026", summary: "Charlie Holmstedt och Rasmus Olsson öppnar en bistro uppkallad efter sin egen surdeg, med bar, nya träbord och vinylskivor i drickabackar som gästerna själva får välja bland. Den ska bli Gröndalsbornas nya mötesplats." },
    ],
  },
};

export const getBarGuide = (slug: string): BarGuide => barGuides[slug] ?? {};
