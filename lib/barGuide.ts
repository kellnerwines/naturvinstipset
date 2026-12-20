// Vad guiderna säger om barerna, och hur man bokar (genomgång 2026-12-05). Allt är läst på källans
// egen sida: White Guide (whiteguide.com), Time Out och Michelinguiden. Sammanfattningarna är egna ord.
// Falstaff och Star Wine List är inte med än: deras sidor går inte att läsa automatiskt, och vi tar
// bara med betyg vi själva har sett. Bokning och kontakt kommer från ställenas egna webbplatser.
// Pressartiklar (SvD, GP, UNT, Mitt i, NA) och Thatsups guider är lästa på källans sida i december 2026.
// Betalda texter sammanfattas bara utifrån det vi själva har kunnat läsa.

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
  "bar-europa-stockholm": {
    // Öppettider från deras Instagram (december 2026), som Simon bedömer stämmer bättre än sajten
    // (sajten säger lördag 14–01). Kontakt från bareuropa.eu, läst 20 december 2026.
    hours: "Tisdag–torsdag 16–23, fredag–lördag 16–01.",
    hoursSchema: ["Tu-Th 16:00-23:00", "Fr-Sa 16:00-01:00"],
    booking: "https://app.bokabord.se/reservation/?hash=afccce1cade55d890fb783bf55c5de4b",
    email: "hej@bareuropa.eu",
    phone: "08-22 65 40",
    instagramPosts: ["https://www.instagram.com/bareuropa.eu/p/Dgd1OEAjd2f/", "https://www.instagram.com/bareuropa.eu/p/Dgc1pBqjZl8/"],
    reviews: [
      { source: "SvD", url: "https://www.svd.se/a/q6JEl1/sodermalms-soligaste-uteserveringar", published: "maj 2026", summary: "Pyttelilla Bar Europa har varit en snackis sedan öppningen. Den ägs av ett tjugotal kompisar som ville ha ett gemensamt vardagsrum, och det har lyckats: alla känner alla, och uteserveringen har solen och utsikt över torget." },
    ],
  },
  "bar-ingrid-stockholm": {
    // Öppettider från baringrid.se, lästa 20 december 2026.
    hours: "Tisdag–torsdag 16–22, fredag–lördag 16–23.",
    hoursSchema: ["Tu-Th 16:00-22:00", "Fr-Sa 16:00-23:00"],
    bookingNote: "Bara drop-in.",
    instagramPosts: ["https://www.instagram.com/openseawine/p/DYzZ8uljN3z/", "https://www.instagram.com/bar_ingrid_/p/DcME9tNopwr/"],
    reviews: [
      { source: "SvD", url: "https://www.svd.se/a/PpEG4z/krogrecension-bar-ingrid-slarvas-har-och-dar-men-inte-med-vinet", rating: "3 av 6", published: "december 2024", summary: "Trångt, trevligt och fullsatt från öppningen. Maten är ojämn och servicen ibland slarvig, men personalen kan sina viner och vill hitta rätt." },
    ],
  },
  "alba-vinbar-stockholm": { email: "info@albavinbar.se", phone: "08-36 96 50", instagramPosts: ["https://www.instagram.com/alba_nytorget/reel/DgNpHrFtSEq/"] },
  "hosoi-stockholm": { booking: "https://app.bokabord.se/reservation/?hash=f5a66a20bf61b43e83df23c212c8cae0", email: "info@hosoistockholm.com", instagramPosts: ["https://www.instagram.com/stockholmfood/reel/C--wZVRNC9E/"],
    reviews: [
      { source: "SvD", url: "https://www.svd.se/a/xJRx6n/lyssningsbarer-trenden-som-satter-musiken-i-fokus", published: "november 2026", summary: "Om lyssningsbarer: Victor Sanchez öppnade Hosoi 2017, när det bara fanns ett liknande ställe i Europa, för att skapa en lugn plats där man verkligen lyssnar på musiken." },
    ],
  },
  "matateljen-stockholm": {
    instagramPosts: ["https://www.instagram.com/thatsup_stockholm/p/DOD8A_wDNFT/"],
    reviews: [
      { source: WG, url: wg("restaurants/8875-"), rating: "Very Fine Level", published: "utan datum", summary: "Ett nynordiskt och hantverksmässigt kök i en stor industrilokal i Slakthusområdet, precis det lite hemliga ställe man hoppas hitta." },
      { source: "Mitt i", url: "https://www.mitti.se/stockholm/arsta-enskede-vantor/populara-matateljen-ateruppstar-i-slaktis/", published: "oktober 2024", summary: "Matateljén stängde restaurangen i Enskede och blev en liten saluhall, men öppnar nu igen i Slakthusområdet." },
      { source: "SvD", url: "https://www.svd.se/a/vgL9wj/matateljen-slakthusomradet-recension-allt-tillagat-med-precision", published: "augusti 2025", summary: "Krogguiden tycker att Matateljén gör Slakthusområdet värt en omväg. Allt är tillagat med precision, och listan har väl valda europeiska viner från hållbara producenter." },
    ],
  },
  "ring-katarina-stockholm": {
    instagramPosts: ["https://www.instagram.com/svenskadagbladet/p/CxTUAHcoc9r/"],
    booking: "https://ringkatarina.se/bokning/",
    email: "hej@ringkatarina.se",
    reviews: [
      { source: TIMEOUT, url: timeout, rating: "5 av 5", published: "oktober 2026", summary: "Samma gäng som Racamaca. Varm service, vardagsrumskänsla och en glaslista som byts varje dag." },
      { source: "SvD", url: "https://www.svd.se/a/q1d5B1/krogguiden-om-ring-katarina-inte-framst-maten-som-imponerar", published: "september 2023", summary: "Inte lika unik och helgjuten som systerkrogen Racamaca, men matkritikern blir på gott humör, mest tack vare vinet och personal som gärna låter en smaka från nyinkomna flaskor." },
      { source: "Mitt i", url: "https://www.mitti.se/stockholm/sodermalm/racamaca-ganget-oppnar-ny-restaurang/", published: "januari 2023", summary: "Gänget bakom tapasstället Racamaca vid Mariatorget bygger om lokalen på Katarina Bangata 66 till en ny restaurang i SoFo." },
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
      { source: "SvD", url: "https://www.svd.se/a/KMOVzX/5-basta-krogarna-i-slakthusomradet", published: "oktober 2025", summary: "Med i SvD:s guide till Slakthusområdet: kvar finns den ruffiga industrikänslan med betong och vitt kakel, menyn är liten och gjord för att dela, och till det dricker man naturvin." },
    ],
  },
  "woodstockholm-stockholm": {
    instagramPosts: ["https://www.instagram.com/annietaste/p/DgNueW1CGVI/"],
    booking: "https://app.bokabord.se/reservation/?hash=6f4e22917c2a3e8aefdd1332215dbb5c",
    phone: "08-36 93 99",
    reviews: [
      { source: WG, url: wg("restaurants/8359-"), rating: "Very Fine Level", published: "februari 2025", summary: "Säsongstemat genomförs fullt ut, den här gången strandbar, med lekfulla rätter som ostron med papaya och lime." },
      { source: MICHELIN, url: michelin("woodstockholm"), rating: "Med i guiden", published: "läst december 2026", summary: "Drivs av vänner som också gör möbler. Matens tema byts varannan månad, och småtallrikarna är rustika och smakrika." },
      { source: "SvD", url: "https://www.svd.se/a/BWOXy7/guide-atta-basta-krogarna-pa-sodermalm", rating: "5 av 5", published: "januari 2024", summary: "Med i Krogguidens lista över de bästa krogarna på Södermalm. Kreativa och vällagade rätter med spännande smaker, och en servis som får gästerna att känna sig omhändertagna." },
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
  "chewies-bar-stockholm": { bookingNote: "Bara drop-in.", email: "chewiesbar.stockholm@gmail.com", phone: "08-411 28 29", instagramPosts: ["https://www.instagram.com/hunderbarasverige/reel/CsjTKwahPEx/"],
    reviews: [
      { source: "Mitt i", url: "https://www.mitti.se/stockholm/kungsholmen/vandning-fran-folkbira-till-naturvin/", published: "juni 2022", summary: "Folk & Friends på Norr Mälarstrand startade som Sveriges första folkölsbar men byter nu till naturvin. Hundar är fortsatt välkomna, och stället har fått namn efter ägarnas hund Chewie." },
    ],
  },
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
      { source: "Mitt i", url: "https://www.mitti.se/stockholm/sodermalm/efter-pandemin-hela-21-nya-krogar-pa-soder/", published: "mars 2022", summary: "Med bland de nya krogarna på Söder efter pandemin. Kockarna Alessandro Costa och Niek Meul hämtar idéer till menyn från sina barndomar i Italien och Belgien." },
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
  "klover-stockholm": { bookingNote: "Tar inte bokningar.", instagramPosts: ["https://www.instagram.com/jennyfrennberg/reel/DV0_vcvCF4K/"],
    reviews: [
      { source: "Mitt i", url: "https://www.mitti.se/stockholm/kungsholmen/paret-svor-en-ed-och-oppnade-dromkrogen-i-fredhall/", published: "mars 2026", summary: "Suzanna El Khoury och Måns Magnusson sa upp sig från sina jobb för att öppna vinbar i Fredhäll, och tycker att det är kul att vara med när området byter generation." },
    ],
  },
  "bar-la-lune-goteborg": {
    instagramPosts: ["https://www.instagram.com/albazreviews/reel/Dd_Xc0eAzU2/", "https://www.instagram.com/vintarar/reel/C3-fbqUCdN6/"],
    email: "info@barlalune.se",
    reviews: [
      { source: WG, url: wg("restaurants/12144-"), rating: "Fine Level", published: "juni 2022", summary: "Har gått från liten vinbar till mer restaurang, med bättre mat och bordsbokning, och vinerna är fortfarande skälet att stanna." },
      { source: "GP", url: "https://www.gp.se/kultur/restaurang/recension-gp-testar-bar-la-lune-i-goteborg.edbda1fb-9d2d-4d9c-99bc-dc2a103b995f", published: "december 2022", summary: "Oscar Ahlvin har gjort om den populära vinbaren till restaurang. Lika trångt och stökigt som förut och samma goda naturviner, men nu också några riktigt fina rätter." },
    ],
  },
  "folk-goteborg": { booking: "https://module.lafourchette.com/sv_SE/module/620097-3c0bb", email: "hej@folkgbg.se", phone: "072-236 20 34", instagramPosts: ["https://www.instagram.com/isitfunky/reel/DgYRLyKCMuc/"],
    reviews: [
      { source: "GP", url: "https://www.gp.se/kultur/restaurang/guide-har-ar-goteborgs-basta-vinbarer.70735272-6f43-429b-9eb3-da4a979c38cf", published: "februari 2025", summary: "Med i GP:s guide till Göteborgs bästa vinbarer. Minst tolv viner på glas varje dag, roliga flaskor till vänliga priser och en vinsafari med tre små glas." },
    ],
  },
  "julie-malmo": {
    instagramPosts: ["https://www.instagram.com/julialoennegren/p/Ck4NcACNDrT/"],
    bookingNote: "Bara drop-in. Vinkällaren går att boka för provningar.",
    email: "vin@juliemalmo.se",
    phone: "073-503 75 60",
    reviews: [
      { source: WG, url: wg("bars/10639-"), rating: "Masters Level", published: "april 2020", summary: "Sprudlande naturvinsbar med ett fint ostutbud, som fylls snabbt efter jobbet och har en sommelier som alltid hittar en plats." },
      { source: "Thatsup", url: "https://thatsup.se/malmo/guide/guiden-till-malmos-basta-vinbarer", published: "läst december 2026", summary: "Med i Thatsups guide till Malmös bästa vinbarer som en naturvinsoas på Gamla Väster. Vinrum vid dörren, ost och chark, och sommelierer som gärna guidar bland naturvinerna." },
    ],
  },
  // Öppettider från avavinbar.se, lästa 12 december 2026.
  "ava-vinbar-malmo": { hours: "Måndag–torsdag 17–22, fredag–lördag 16–24.", hoursSchema: ["Mo-Th 17:00-22:00", "Fr-Sa 16:00-24:00"], bookingNote: "Mest drop-in. Bokning tidigast två veckor och senast en dag i förväg.", booking: "https://avavinbar.se/boka/", email: "hej@avavinbar.se", instagramPosts: ["https://www.instagram.com/avavinbar/reel/DfmET36Rrkd/"],
    reviews: [
      { source: "Thatsup", url: "https://thatsup.se/malmo/guide/guiden-till-malmos-basta-vinbarer", published: "läst december 2026", summary: "Med i Thatsups guide till Malmös bästa vinbarer. Listan byts hela tiden, men det finns alltid gott om naturvin och pet nat på glas och flaska, och mest vegetariska smårätter." },
    ],
  },
  "far-i-hatten-malmo": {
    instagramPosts: ["https://www.instagram.com/dryckesbutiken_sverige/p/De9Fa2bDa6t/"],
    booking: "https://www.farihatten.se/boka-bord",
    email: "bokning@farihatten.se",
    phone: "040-615 36 51",
    reviews: [
      { source: WG, url: wg("restaurants/8041-"), rating: "Very Fine Level", published: "maj 2021", summary: "Svår att sätta i ett fack: både mysigt krypin med fokus på hantverket och folkfest i Folkets park." },
      { source: "Thatsup", url: "https://thatsup.se/malmo/guide/guiden-till-malmos-basta-vinbarer", published: "läst december 2026", summary: "Med i Thatsups guide till Malmös bästa vinbarer: vedugnspizza och naturvin mitt i Folkets park, med en lång vinlista." },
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
  "vinkiosken-orebro": { bookingNote: "Tar inte bokningar.", email: "vinkiosken@gmail.com", phone: "019-554 25 21", instagramPosts: ["https://www.instagram.com/restaurangveto/p/DfZr77dMgg_/"],
    reviews: [
      { source: "NA", url: "https://www.na.se/naringsliv/snart-oppnar-en-ny-vinbar-i-orebro-bra-att-det-hander-lite-runt-jarntorget/", published: "mars 2019", summary: "Inför öppningen 1 april 2019 i Hachis lokaler vid Järntorget: Vinkiosken skulle bli först i Örebro med att bara servera naturvin." },
    ],
  },
  "lokal-uppsala": { bookingNote: "Bokning via mejl.", email: "lokalvinbar@gmail.com", instagramPosts: ["https://www.instagram.com/backyardwines.se/p/DfevkrbNf4B/"],
    reviews: [
      { source: "UNT", url: "https://www.unt.se/kultur/recension/artikel/krogpatrullen-gar-pa-lokal-och-hyllar-allt-utom-maten/jp281qqr", published: "september 2025", summary: "Krogpatrullen hyllar allt utom maten. Här är vinet huvudrätten, med gott om roliga flaskor, avslappnad stämning och en blandad publik." },
    ],
  },
  // Öppettider från laruelle.se/kontakt, lästa 12 december 2026. Inga stängningstider på vardagar, så inget hoursSchema.
  "la-ruelle-uppsala": { hours: "Tisdag–torsdag från 17, fredag från 16 (köket öppnar 17), lördag lunch 12.30–15.30 och från 17, söndag 17–21.", booking: "https://app.bokabord.se/reservation/?hash=1f313ac09891d2a413fd44eb23c8aa51&version=new", email: "info@laruelle.se", phone: "018-55 00 10", instagramPosts: ["https://www.instagram.com/isabellewalllin/p/CfEh1AsDkvp/"],
    reviews: [
      { source: "UNT", url: "https://www.unt.se/nyheter/recension/artikel/hog-matniva-pa-stimmiga-la-ruelle-nypremiar-for-krogpatrullen/l7o7mwwr", published: "maj 2022", summary: "En liten, rustik och stimmig bistro i Bredgränd. Krogpatrullen ger matnivån gott betyg och berömmer särskilt skyer och såser, även om alla rätter inte är lika spännande." },
    ],
  },
  "bar-minimal-goteborg": { instagramPosts: ["https://www.instagram.com/fasenvadgott/p/DOfkTXIjPQA/"],
    reviews: [
      { source: "GP", url: "https://www.gp.se/kultur/restaurang/trottnade-pa-att-ha-pizzaparty-hemma-oppnade-bar-minimal.ccbcb290-8bfe-4761-ba96-324b9e9df011", published: "april 2022", summary: "Om öppningen vid Skanstorget: grundarna tröttnade på att ha pizzaparty hemma och öppnade krog med pizza, smårätter och naturvin." },
    ],
  },
  "hornstulls-bodega-stockholm": { instagramPosts: ["https://www.instagram.com/signesvintips/p/DdjSkbzAmTI/", "https://www.instagram.com/stockholmfood/reel/DeoFxcgN5NY/"],
    reviews: [
      { source: "Mitt i", url: "https://www.mitti.se/kultur-krog-noje/ny-vinbodega-oppnar-pa-sodermalm/", published: "januari 2022", summary: "Tjoget-gruppen har köpt rapparen Petters lokal och öppnar vinbaren Hornstulls Bodega." },
    ],
  },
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
