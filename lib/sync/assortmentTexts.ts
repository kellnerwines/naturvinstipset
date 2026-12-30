// Redaktionella texter till viner ur genomgången av hela sortimentet (lib/sync/assortment.ts), i
// bloggens ton. Skrivna 2026-12-17 ur Systembolagets produktuppgifter och det producenter och
// importörer själva skriver; inget är gissat. Där källorna är tunna är texten kort.

import type { Wine } from "../blob";

/** fields fyller i det Systembolaget saknar eller har fel när synken skapar vinet. */
export type WineText = { description: string; longDescription: string; fields?: Partial<Pick<Wine, "producer" | "grape" | "region" | "wineType" | "adminRating">> };

export const ASSORTMENT_TEXTS: Record<string, WineText> = {
  // ── Fields Wine Company ──
  "7509301": {
    description: "Lätt och bärig pinot noir från biodynamiska Meinklang i Burgenland. Hallon, jordgubbar och lavendel.",
    longDescription: `Meinklang drivs av familjen Michlits i Burgenland, i östra Österrike, och hela egendomen är certifierad för biodynamisk odling.

Det här är deras pinot noir: blåröd, bärig och lite parfymerad, med skogshallon, jordgubbar, körsbär, lavendel och örter. Bara 12 procent alkohol.

Servera den svalt, 14–16 grader, till vegetariskt, fisk eller kallskuret.`,
  },
  "7036101": {
    description: "Spontanjäst och ofiltrerad grüner veltliner från Meinklang. Gula päron, vitpeppar och citrusskal, 11 procent.",
    longDescription: `Meinklang drivs av familjen Michlits i Burgenland och är certifierat biodynamiskt. Naken heter vinet för att det buteljeras ofiltrerat.

Musten spontanjäser och vinet vilar sedan en tid på jästfällningen. I glaset: gula äpplen och päron, vitpeppar, aprikos och citrusskal, med en liten strävhet.

Servera 8–10 grader till vegetariskt eller ljust kött.`,
  },
  // ── Arvid Nordquist ──
  "746301": {
    description: "Det röda Château Musar från Bekaadalen i Libanon. Cabernet, carignan och cinsault, kryddigt och utvecklat, utan tillsatt jäst.",
    longDescription: `Château Musar grundades 1930 av Gaston Hochar och har i dag 130 hektar vingårdar i Bekaadalen, mellan Libanonbergen och Antilibanon.

Det röda Château Musar är cabernet sauvignon, carignan och cinsault, jäst utan tillsatt jäst. Det är ett nyanserat och utvecklat vin med fatkaraktär: torkade körsbär, korinter, tobak, ceder, kakao och pomerans.

Servera 16–18 grader till lamm eller nötkött, gärna grytor, stekar eller grillat.`,
  },
  // ── Omni Wines ──
  "2013101": {
    description: "Tempranillo helt utan tillsatt svavel från biodynamiska Finca Fabián i La Mancha. Skogshallon, lingon och rosmarin.",
    longDescription: `Dominio de Punctum är en del av Finca Fabián, som ägs av familjen Fernández Cifuentes. De började ställa om till ekologisk odling 2005 och är sedan 2010 certifierade både ekologiskt och biodynamiskt.

Druvorna kommer från en 20 hektar stor vingård på 675 meters höjd, med sand och kalksten i jorden. Musten spontanjäser i ståltank och vinet vilar sedan en tid på amerikanska ekfat. Inget svavel tillsätts, varken under vinifieringen eller vid buteljeringen.

Fruktigt, med skogshallon, lingon, körsbär, lavendel och rosmarin. Servera 16–18 grader till fläsk, lamm eller smakrika vegetariska rätter.`,
  },
  // ── Krut & Krut ──
  "7851401": {
    description: "Orangevin på catarratto från Sicilien. Tre dagar på skalen ger aprikos, torkade örter och apelsinskal.",
    longDescription: `Amber One kommer från Rallo på Sicilien och görs på den lokala gröna druvan catarratto.

Musten spontanjäser tillsammans med druvskalen i tre dagar, och det är skalkontakten som ger färgen: något oklar och orangegul. Doften är kryddig med aprikos, halm, torkade äpplen och pomerans, och smaken har en liten strävhet med vinteräpplen, torkade örter, havtorn och apelsinskal.

Servera 10–12 grader till smakrika vegetariska rätter eller ljust kött.`,
  },
  "5880201": {
    description: "Pärlande, kyld nero d'avola från Rallo på Sicilien. Blåbär, hallon och mandel.",
    longDescription: `Nero Frizzante är ett lätt pärlande rött vin på nero d'avola från Rallo på Sicilien.

Bärigt, med blåbär, hallon, kryddor och lite mandel. Servera det kylt, 8–10 grader, till vegetariskt, kallskuret eller småplock.`,
  },
  // Bergkloster: importören bekräftade 2026-12-30 att båda är spontanjästa och utan tillsatt svavel.
  "7231901": {
    description: "Friskt och livligt vitt från Bergkloster i Rheinhessen. Pinot blanc och riesling, spontanjäst och utan tillsatt svavel.",
    longDescription: `Bergkloster ligger i Westhofen i Rheinhessen, där Jason Groebe odlar sju hektar. Han har vuxit upp med vinodlingen och räknas till den nya generationens tyska vinmakare.

Lebendig Frisch är tre fjärdedelar pinot blanc och en fjärdedel riesling från kalkrika jordar, direktpressat. Rieslingen ger syra och citrus, pinot blanc det rundare. Vinet spontanjäser och enligt importören Krut & Krut tillsätts inget svavel.

I glaset: något oklart och gult, mycket friskt, med vinteräpplen, citrusskal, aprikos, honung och mimosablommor och en liten strävhet. 11,5 procent. Servera 8–10 grader till ljust kött eller smakrika vegetariska rätter, gärna tomatbaserad pasta.`,
    fields: { producer: "Weingut Bergkloster" },
  },
  "7326201": {
    description: "Saftig och lätt stökig röd blend från Bergkloster i Rheinhessen. Sju lokala druvor, skalkontakt och inget svavel.",
    longDescription: `Bergkloster ligger i Westhofen i Rheinhessen, där Jason Groebe odlar sju hektar. Han har vuxit upp med vinodlingen och räknas till den nya generationens tyska vinmakare, och han gör vinet utan tillsatt jäst.

Super Lecka är en blandning av regent och pinot noir (30 procent var), sankt laurent (20) och lite müller-thurgau, riesling, pinot gris och pinot blanc. Allt plockas för hand och jäser med skalen, och enligt importören Krut & Krut tillsätts varken svavel eller något annat.

Importören beskriver det som både saftigt och strukturerat. 10,5 procent. Servera svalt, 8–10 grader.`,
    fields: { producer: "Weingut Bergkloster", grape: "Regent, Pinot Noir, Sankt Laurent, Müller-Thurgau, Riesling, Pinot Gris, Pinot Blanc" },
  },
  // ── The Wine Team Global ──
  "7026801": {
    description: "Fruktig merlot från Maison Robert Olivier, lagrad på betongtank. Björnbär, svarta vinbär och viol.",
    longDescription: `Maison Robert Olivier är skapat av Alsaceproducenten Vins Biecher, som ett samarbete med odlare och små vinproducenter i andra delar av Frankrike. Vinet är ett Vin de France, så druvorna kan komma från hela landet.

Det här är merlot från lera och kalksten, lagrad på betongtank. Mycket fruktigt, med björnbär, svarta vinbär, viol, hallon och färska örter.

Servera 16–18 grader till vegetariskt, fläsk eller lamm. Producenten föreslår pizza.`,
  },
  // ── Domaine Wines ──
  "7110501": {
    description: "Orangevin från Weingut Leth i Österrike. Kryddigt och fruktigt, med melon, aprikos och apelsinskal.",
    longDescription: `Orangegutang är ett orangevin från Weingut Leth i Österrike.

Gult i glaset, kryddigt och fruktigt, med galiamelon, vitpeppar, aprikos, gula päron och apelsinskal, och en liten strävhet från skalkontakten.

Servera 10–12 grader till smakrika vegetariska rätter eller ljust kött.`,
  },
  // ── AvecSweden ──
  "219501": {
    description: "Rkatsiteli jäst i qvevri, lerkärl nedgrävda i marken, från Kakheti i Georgien. Aprikos, honung, nötter och apelsinskal.",
    longDescription: `Askaneli gör det här vinet på den gröna druvan rkatsiteli i Kakheti, i östra Georgien. Qvevri är de stora lerkärl som vinet jäser och vilar i, nedgrävda i marken.

Mörkgult och något utvecklat, med aprikos, gula päron, nötter och apelsinskal i doften, och en kryddig smak med liten strävhet, vinteräpplen, vitpeppar och honung.

Servera 10–12 grader till smakrik fisk eller ljust kött.`,
  },
  // ── Enjoy Wine & Spirits ──
  "9005001": {
    description: "Chianti Classico från Dievole, jäst utan tillsatt jäst i betongtank. Körsbär, salvia och bergamott.",
    longDescription: `Dievole nämns första gången i ett kontrakt från 1090. Betalningen sägs ha varit två kastrerade tuppar, tre limpor och sex silvermynt. I dag är egendomen stor, 600 hektar vingårdar, varav 150 hektar är ekologiskt certifierade.

Tocca Stelle görs på sangiovese, canaiolo och colorino från 40 år gamla stockar runt byn Vagliagli. Druvorna jäser i stora betongtankar utan tillsatt jäst, och vinet lagras sedan ett år på stora franska ekfat.

Körsbär, hallon, salvia, bergamott, svart te och lite vanilj. Servera runt 18 grader till grillat mörkt kött.`,
  },
  "588201": {
    description: "Spontanjäst riesling från A. Christmann i Pfalz. Gröna äpplen, persika och rökig mineral, 11,5 procent.",
    longDescription: `A. Christmann ligger i Pfalz, där Haardtbergen skyddar vingårdarna och ger ett varmt och soligt klimat för att vara Tyskland. Druvorna kommer från gårdens egna klassificerade lägen.

Druvorna får ligga på skalen ett par timmar innan musten spontanjäser långsamt och svalt. Sedan vilar vinet några veckor på jästfällningen.

Mycket friskt, med gröna äpplen, krusbär, persika, citron och rökig mineral. Servera 8–10 grader som aperitif eller till fisk, skaldjur och sallader.`,
  },
  // ── Panache ──
  "7152901": {
    description: "Spontanjäst cabernet franc från Chinon. Svarta vinbär, örter och viol, 12 procent.",
    longDescription: `Domaine Grosbois ligger på ett gods från 1500-talet mellan Chinon och Panzoult i Loiredalen. Familjen har ägt det sedan 1700-talet, och några stockar som planterades efter första världskriget står kvar. Sedan 2008 drivs gården av Nicolas Grosbois, som dessförinnan gjorde vin i Australien och USA.

Cuisine de ma Mère kommer från grus- och sandjordar nära floden Vienne. Musten spontanjäser och vinet vilar sedan en tid på ståltank.

Fruktigt och lätt, med svarta vinbär, hallon, blåbär, viol och färska örter. Servera 16–18 grader till vegetariskt eller ljust kött.`,
  },
  "9050901": {
    description: "Verdeca från Salento som legat ett halvår på skalen. Torkade aprikoser, mango och apelsinskal.",
    longDescription: `L'Archetipo drivs av familjen Dibenedetto i norra Salento, i Apulien. De började ställa om till ekologisk odling på 1980-talet och arbetar biodynamiskt sedan 2000.

Sette Lune görs på den lokala gröna druvan verdeca från en vingård på två hektar. Musten spontanjäser tillsammans med skalen, som får ligga kvar i ungefär ett halvår. Sedan vilar vinet på ståltank med sin jästfällning.

Mörkgult, med röda äpplen, torkade aprikoser, mango, mimosablommor och apelsinskal, och en liten strävhet. Servera 8–10 grader till ljust kött.`,
  },
  "9214601": {
    description: "Mousserande rosé på susumaniello från biodynamiska L'Archetipo i Apulien. Granatäpple, hallon och blodapelsin.",
    longDescription: `L'Archetipo drivs av familjen Dibenedetto i norra Salento och arbetar biodynamiskt sedan 2000. Susumaniello är en lokal blå druva från Apulien.

Druvorna ligger 36 timmar på skalen. Sedan spontanjäser musten långsamt i 40 dagar, och innan allt socker jäst ut flyttas den till trycktank, där jäsningen avslutas och vinet får sina bubblor.

Ljusrött och fruktigt, med granatäpple, hallon, jordgubbar, körsbär och blodapelsin. Servera 8–10 grader, som det är eller till fisk, kyckling och sallader.`,
  },
  // ── Swedish Brand ──
  "9465501": {
    description: "Spontanjäst grüner veltliner från familjegården Allram i Kamptal. Päron, persika och vitpeppar.",
    longDescription: `Weingut Allram ligger i Kamptal, fem mil nordväst om Wien. Walter Allram grundade gården på 1950-talet. Sedan tog Michaela Haas-Allram och Erich Haas över, och i dag drivs den av deras barn Lorenz och Magdalena. Gården har 12 hektar vingårdar.

Druvorna växer på skiffer, grus och löss, och musten spontanjäser. Nyanserat och fruktigt, med gula päron, persika, vita blommor, vitpeppar och citrus.

Servera 8–10 grader till fisk eller ljust kött.`,
  },
  // ── Bibendum ──
  "2012501": {
    description: "Spontanjäst chenin blanc från biodynamiska Reyneke i Stellenbosch. Päron, persika och örter.",
    longDescription: `Reyneke Farm grundades 1863 med utsikt över Stellenbosch och False Bay. Johan Reyneke tog över 1998 och ställde om till ekologisk och biodynamisk odling. I stället för gifter får ankor gå i vingården och äta småkryp.

Druvorna pressas som hela klasar och musten spontanjäser i ståltank. En liten del jäser i äggformade betongtankar. Sedan vilar vinet tre månader på tanken.

Fruktigt och nyanserat, med gula päron, galiamelon, persika, citrus och örter. Servera 10–12 grader till vegetariskt, fisk eller fågel.`,
  },
  "2014001": {
    description: "Rött från biodynamiska Reyneke i Stellenbosch: syrah, cabernet och merlot, spontanjäst. Plommon, svarta vinbär och rosmarin.",
    longDescription: `Reyneke Farm grundades 1863 med utsikt över Stellenbosch och False Bay. Sedan Johan Reyneke tog över 1998 odlas allt ekologiskt och biodynamiskt, med ankor i vingården i stället för bekämpningsmedel.

Druvorna kommer från svala, högt belägna vingårdar i Polkadraai Hills. Hela bär spontanjäser i betongtankar och öppna ståltankar. Syrahn lagras tio månader på begagnade franska ekfat, cabernet och merlot på ståltank.

Fruktigt och smakrikt, med svarta vinbär, plommon, mörka körsbär, rosmarin och lite vanilj. Servera 16–18 grader till lamm eller nöt, gärna grillat.`,
  },
  // ── Pompette ──
  "2011001": {
    description: "Biodynamisk pinot noir från Heinrich i Burgenland, lagrad i amfora och stora fat. Jordgubbar, hallon och lavendel.",
    longDescription: `Weingut Heinrich grundades 1990 av Gernot och Heike Heinrich i Gols, vid sjön Neusiedlersee i Burgenland. Vingårdarna brukas biodynamiskt sedan 2006.

Druvorna till pinot noiren kommer från svalare lägen nära Leithagebirge. Efter en veckas jäsning på skalen, utan tillsatt jäst, pressas vinet i korgpress och lagras sedan tio månader i amfora och stora ekliggare.

Bärigt och nyanserat, med jordgubbar, hallon, lingon, lagerblad och lavendel. Servera runt 16 grader till vegetariskt, kallskuret eller småplock.`,
  },
  "9512501": {
    description: "Chianti Classico från Riecine i Gaiole, spontanjäst som hela klasar. Körsbär, salvia och sandelträ.",
    longDescription: `Riecine grundades av engelsmannen John Dunkley och hans fru Palmina Abbagnano, som 1971 köpte 1,5 hektar vingård i Gaiole, på mark som tidigare tillhört ett kloster. I dag är gården runt 15 hektar och drivs sedan 2024 av Alessandro Campatelli.

Sangiovesen växer på 450–500 meters höjd i kalksten och lera. Hela klasar spontanjäser och macererar 15–20 dagar, och vinet lagras sedan elva månader på gamla franska ekfat.

Körsbär, salvia, hallon, sandelträ, bergamott och svart te. Servera 16–18 grader till lamm eller nöt, gärna grytor och stekar.`,
  },
  // ── Budbreak ──
  "9497901": {
    description: "Kraftfull, spontanjäst Côtes-du-Rhône Villages från biodynamiska Mas de Boislauzon. Plommon, björnbär och svartpeppar.",
    longDescription: `Mas de Boislauzon har 30 hektar vingårdar i södra Rhône och drivs i femte generationen av syskonen Daniel och Christine Chaussy. De odlar ekologiskt sedan 2012 och är certifierat biodynamiska sedan 2021.

Druvorna växer i lera och småsten. De krossas och musten spontanjäser, och vinet lagras sedan på både ekfat och ståltank.

Ett stort vin, 15 procent, med plommon, björnbär, skogshallon, choklad, lakrits och svartpeppar. Servera 16–18 grader till grillat mörkt kött.`,
  },
  // ── Bonvivo Wines ──
  "9287801": {
    description: "Vino Nobile di Montepulciano från biodynamiska Avignonesi. Spontanjäst sangiovese med körsbär, salvia och kanel.",
    longDescription: `Det har gjorts vin på Avignonesis egendomar sedan sent 1300-tal. Sedan 2009 äger Virginie Saverys gården och driver den med sina barn. De 177 hektaren odlas ekologiskt och biodynamiskt.

Sangiovesen kommer från flera av gårdens vingårdar på 270–375 meters höjd. Druvorna macererar 20–25 dagar och spontanjäser, och vinet lagras sedan ett och ett halvt år på franska ekfat och tonneaux.

Nyanserat och kryddigt, med körsbär, jordgubbar, salvia, kanel och pomerans. Servera 16–18 grader till lamm, nöt eller smakrika vegetariska rätter.`,
  },
  // ── Vinia Sweden ──
  "226201": {
    description: "Bandol på mourvèdre från La Bastide Blanche, ofiltrerat och utan tillsatt jäst. Björnbär, svartpeppar och svarta oliver.",
    longDescription: `La Bastide Blanche köptes 1972 av familjen Bronzo och ligger i Bandol, vid kusten mellan Marseille och Toulon. Tillsammans med Château des Baumelles har familjen 40 hektar vingårdar.

Vinet är mourvèdre med grenache, carignan och cinsault. Druvorna avstjälkas och jäser i ungefär tre veckor utan tillsatt jäst, med skalen nedtryckta för hand. Sedan lagras vinet nästan två år på ekfat och buteljeras utan klarning eller filtrering.

Smakrikt, med björnbär, plommon, svartpeppar, kakao, tobak och svarta oliver. Servera runt 18 grader till lamm, nöt eller vilt.`,
  },
  // ── The WineAgency ──
  "647001": {
    description: "Grenache och syrah från biodynamiska Duseigneur i södra Rhône, jäst utan tillsatt jäst. Skogshallon, viol och peppar.",
    longDescription: `Jean Duseigneur grundade gården 1967. De 30 hektaren i södra Rhône odlas biodynamiskt.

Mas Louise är grenache och syrah, jäst på ståltank utan tillsatt jäst. Kryddigt och fruktigt, med skogshallon, björnbär, viol, lakrits, svartpeppar och lagerblad.

Servera 16–18 grader till fläsk, lamm eller nöt.`,
  },
  // ── Arvid Nordquist, fler från Château Musar ──
  "8904906": {
    description: "Det röda Château Musar 2018 i magnum, från Bekaadalen i Libanon.",
    longDescription: `Château Musar grundades 1930 av Gaston Hochar och har 130 hektar vingårdar i Bekaadalen, mellan Libanonbergen och Antilibanon. Producenten uppger att vinet är ett naturvin.

Det här är 2018 års röda Château Musar i magnumflaska, 1,5 liter.`,
  },
  "8453401": {
    description: "Rött från familjen Hochar och Château Musar i Bekaadalen, Libanon. 14,5 procent.",
    longDescription: `Hochar Père et Fils kommer från familjen Hochar, som grundade Château Musar i Bekaadalen 1930. Producenten uppger att vinet är veganvänligt.

Ett rött vin från 2020 på 14,5 procent.`,
  },
  "7590501": {
    description: "Den unga röda Musar: cinsault, syrah och cabernet sauvignon från Bekaadalen.",
    longDescription: `Musar Jeune är den unga linjen från Château Musar, som grundades 1930 av Gaston Hochar och har 130 hektar vingårdar i Bekaadalen i Libanon.

Det röda vinet görs på cinsault, syrah och cabernet sauvignon. Producenten uppger att det är veganvänligt.`,
  },
  "7590601": {
    description: "Den unga vita Musar från Bekaadalen i Libanon.",
    longDescription: `Musar Jeune är den unga linjen från Château Musar, som grundades 1930 av Gaston Hochar och har 130 hektar vingårdar i Bekaadalen i Libanon.

Det här är det vita vinet. Producenten uppger att det är veganvänligt.`,
  },
  // ── ExpertWine Naturvin ──
  "7423208": {
    description: "Ekologisk tempranillo från kooperativet El Progreso i La Mancha, med en kortare tid på ekfat.",
    longDescription: `El Progreso är ett kooperativ i Villarrubia de los Ojos i Ciudad Real, med runt 2 300 odlare. Medianiles är deras ekologiska serie.

Vinet är gjort på tempranillo. Roble betyder att det har legat en kortare tid på ekfat. Producenten uppger att det är ett naturvin och veganvänligt.`,
  },
  "7339201": {
    description: "Nero d'avola från Valdibella, ett ekologiskt kooperativ i Camporeale på Sicilien som säger nej till maffian.",
    longDescription: `Valdibella började 1998 som ett projekt kring en salesiansk gemenskap för ungdomar i Camporeale på Sicilien och blev ett jordbrukskooperativ 2000. Kooperativet vägrar betala beskyddarpengar till maffian och odlar främst lokala druvor.

Respiro är nero d'avola, 14 procent. Producenten uppger att det är ett naturvin.`,
  },
  "7465301": {
    description: "Vitt grillo från Valdibella, kooperativet i Camporeale på Sicilien.",
    longDescription: `Valdibella började 1998 kring en salesiansk gemenskap för ungdomar i Camporeale på Sicilien och blev ett jordbrukskooperativ 2000. De odlar ekologiskt, främst lokala druvor, och vägrar betala beskyddarpengar till maffian.

Ariddu är ett vitt vin på grillo. Producenten uppger att det är ett naturvin.`,
  },
  "7661601": {
    description: "Syrah från 2011 från Domaine de Mayrac i övre Aude-dalen, ekologiskt odlat sedan 1987.",
    longDescription: `Domaine de Mayrac har 36 hektar vingårdar i Luc-sur-Aude och Couiza, högt upp i Aude-dalen i Languedoc. Jorden är djup lera och kalksten, och stockarna har odlats ekologiskt sedan 1987.

Enigma är ren syrah från 2011, alltså ett vin med några år på nacken. 14,5 procent. Producenten uppger att det är ett naturvin.`,
  },
  "5861201": {
    description: "Arinarnoa, en korsning av tannat och cabernet sauvignon, från Domaine de Mayrac i Aude.",
    longDescription: `Domaine de Mayrac har 36 hektar vingårdar i Luc-sur-Aude och Couiza i Aude-dalen, på lera och kalksten. Gården har odlats ekologiskt sedan 1987.

Le Fantasque görs på arinarnoa, en ovanlig blå druva som är en korsning av tannat och cabernet sauvignon. 13 procent. Producenten uppger att det är ett naturvin.`,
  },
  "7516501": {
    description: "Ren syrah från Wenny et Gabriel Tari i Languedoc.",
    longDescription: `Pure Syrah kommer från Wenny et Gabriel Tari i Languedoc och säljs som Pays d'Oc. Ett rött vin från 2019 på 13 procent, och producenten uppger att det är ett naturvin.`,
  },
  // Domaine du Chétif Quart (d'Heilly-Huberdeau): domänens egen sajt och Systembolagets uppgifter,
  // lästa 2026-12-20, samt importören Tomas Theorins mejl 2026-12-19–20.
  "5709501": {
    description: "Crémant på chardonnay från Domaine du Chétif Quart i Côte Chalonnaise, ekologiskt sedan 1978.",
    longDescription: `Domaine du Chétif Quart drivs av familjen d'Heilly-Huberdeau i Cercot, vid foten av Mont Avril i Côte Chalonnaise. De har 6 hektar i Moroges, Jambles och Givry och har odlat ekologiskt sedan 1978. I dag sköts vingårdarna mest av sonen Lucas.

Alla crémanter görs på gården med handplockade druvor och egen jästkultur. Andra jäsningen sker i flaskan, och flaskorna vänds för hand innan de degorgeras. Den här crémanten är enligt Systembolaget gjord på chardonnay, 13 procent, och producenten uppger att det är ett naturvin.`,
  },
  "7266001": {
    description: "Rosé crémant på pinot noir från Domaine du Chétif Quart, minst ett år på jästfällningen.",
    longDescription: `Domaine du Chétif Quart drivs av familjen d'Heilly-Huberdeau i Cercot, vid foten av Mont Avril i Côte Chalonnaise. De har 6 hektar i Moroges, Jambles och Givry och har odlat ekologiskt sedan 1978. I dag sköts vingårdarna mest av sonen Lucas.

Alla crémanter görs på gården med handplockade druvor och egen jästkultur. Andra jäsningen sker i flaskan, och flaskorna vänds för hand innan de degorgeras. Rosén är ren pinot noir och ligger minst tolv månader på jästfällningen. Domänen beskriver den som frisk med röda bär, och 2025 valdes den ut till Bourgognes vinråds Cave de Prestige. Årgång 2024, 13 procent.`,
  },
  "7637101": {
    description: "Domänens finaste crémant, Prestige, med minst två år på jästfällningen och extra brut-dosering.",
    longDescription: `Domaine du Chétif Quart drivs av familjen d'Heilly-Huberdeau i Cercot, vid foten av Mont Avril i Côte Chalonnaise. De har 6 hektar i Moroges, Jambles och Givry och har odlat ekologiskt sedan 1978. I dag sköts vingårdarna mest av sonen Lucas.

Alla crémanter görs på gården med handplockade druvor och egen jästkultur. Andra jäsningen sker i flaskan, och flaskorna vänds för hand innan de degorgeras. Prestige är chardonnay med pinot noir och aligoté och ligger minst 24 månader på jästfällningen innan den doseras som extra brut. Årgång 2022, 13 procent.`,
  },
  "7927001": {
    description: "Le Quart Chapeau: pinot noir från domänens bästa sluttningar på Mont Avril, mjuk och kraftfull.",
    longDescription: `Domaine du Chétif Quart drivs av familjen d'Heilly-Huberdeau i Cercot, vid foten av Mont Avril i Côte Chalonnaise. De har 6 hektar i Moroges, Jambles och Givry och har odlat ekologiskt sedan 1978. I dag sköts vingårdarna mest av sonen Lucas.

Le Quart Chapeau görs på pinot noir från ett urval av domänens bästa stockar, i sluttningen mot syd och sydost på Mont Avril. Druvorna skördas fullmogna och vinet får en lång lagring, vilket enligt domänen ger ett mjukt och kraftfullt vin som går att dricka ungt eller spara några år. Årgång 2023, 15 procent.`,
  },
  // ── Fields Wine Company ──
  "7401501": {
    description: "Rosé från biodynamiska Meinklang: pinot noir, zweigelt, blaufränkisch och sankt laurent. 10,5 procent.",
    longDescription: `Meinklang drivs av familjen Michlits i Burgenland, och hela egendomen är certifierad för biodynamisk odling.

Prosa är en rosé på hälften pinot noir och resten zweigelt, blaufränkisch och sankt laurent. Bara 10,5 procent alkohol. Producenten uppger att den är veganvänlig.`,
  },
  // ── En halvpall ──
  "5054101": {
    description: "Orangevin på procanico från Fattoria La Maliosa i Toscana, årgång 2019.",
    longDescription: `Uni kommer från Fattoria La Maliosa i Toscana, som odlar ekologiskt. Vinet görs på procanico och har fått ligga på skalen, så producenten kallar det ett orangevin.

Årgång 2019, 13 procent.`,
  },
  // ── Wine Waves ──
  "7900101": {
    description: "Rött från Markus Altenburger i Jois, som odlar biodynamiskt vid Leithaberg i Burgenland.",
    longDescription: `Markus Altenburger tog över familjens vingård i Jois i Burgenland 2006, då med en enda hektar. Familjen har odlat i och kring Jois sedan 1500-talet. I dag har han 17 hektar vid Leithaberg, ekologiskt certifierade och brukade biodynamiskt.

Hamster & Firs är ett rött vin från 2022 på 12 procent. Producenten uppger att det är ett naturvin.`,
  },
  "7773901": {
    description: "Olaszrizling från biodynamiska Bencze på Szent György-hegy vid Balaton.",
    longDescription: `Bencze ligger på södra sidan av vulkanberget Szent György-hegy, vid Balatonsjön i Ungern. István Bencze, som tidigare arbetade med IT, startade gården 2011. Den har 18 hektar och är Demeter-certifierad sedan 2018.

Olaszrizling heter welschriesling på svenska och har länge odlats på de här sluttningarna. 13 procent. Producenten uppger att vinet är ett naturvin.`,
  },
  "7935101": {
    description: "Skalmacererad baratuciat, en piemontesisk druva som nästan dog ut, från Summer Wolff i Monferrato. Torkad frukt, citrusskal och svart te.",
    longDescription: `Summer Wolff arbetade tidigare med att importera vin i USA. I dag gör hon egna viner i Montaldo di Cerrina i Monferrato, i Fabrizio Iulis källare. Namnet Ette kommer från hennes son Ettore.

Baratuciat är en grön druva från nedre Susadalen väster om Turin. Den odlades mest som bordsdruva och var nästan borta när den återupptäcktes kring år 2000, med de sista stockarna i Almese. Det var odlaren Giorgio Falca som räddade den, och 2008 skrevs den in i Italiens register över druvsorter.

2023 är baratuciat med lite viognier. Druvorna plockas för hand och jäser spontant i betongtank. Baratuciaten ligger nio dagar på skalen och viogniern tjugo. Vinet lagras i betong och buteljeras utan klarning och filtrering. Gyllene i glaset, med torkad frukt, citrusskal och svart te. 12,5 procent.

Servera kring 14 grader, gärna till getost och nötter.`,
    fields: { producer: "Summer Wolff", grape: "Baratuciat, Viognier", region: "Piemonte", wineType: "Orange", adminRating: 5 },
  },
  // ── Wine Affair ──
  "7835001": {
    description: "Ekologisk verdejo från gamla stockar i Rueda, från Bodegas Shaya.",
    longDescription: `Bodegas Shaya grundades 2008 av familjen Gil och ligger i sydöstra Rueda, i provinsen Segovia. Vingårdarna är gamla verdejostockar på sandjord, flera av dem oympade, på egen rot.

Ren verdejo på 13,5 procent. Producenten uppger att vinet är veganvänligt.`,
  },
  // ── Moestue & Cask ──
  "5745701": {
    description: "Ofiltrerad pét-nat-rosé från Colli Euganei i Veneto, jäst färdigt i flaskan.",
    longDescription: `Integrale gör ekologiskt certifierade viner i Veneto. Rosén kommer från vulkaniska jordar i Colli Euganei och görs på lokala druvor som raboso och marzemina.

Vinet jäser färdigt i flaskan och buteljeras ofiltrerat, så det är grumligt och lätt pärlande. 10,5 procent.`,
  },
  // ── RekoVin ──
  "5943501": {
    description: "Pinot noir från Lissner i Wolxheim, Alsace, odlad utan jordbearbetning.",
    longDescription: `Domaine Lissner i Wolxheim, två mil väster om Strasbourg, går tillbaka till 1848 och drivs i dag av far och son Bruno och Théo Schloegel. De odlar runt tio hektar, bland annat i Grand Cru Altenberg, utan att bearbeta jorden.

Ren pinot noir från 2021, 13 procent. Producenten uppger att det är ett naturvin.`,
  },
  "5949501": {
    description: "Gewürztraminer från Lissner i Alsace, gjord som orangevin.",
    longDescription: `Domaine Lissner i Wolxheim går tillbaka till 1848 och drivs av Bruno och Théo Schloegel, som odlar runt tio hektar utan att bearbeta jorden.

Dionysiuskapelle är ren gewürztraminer från 2020, gjord med skalkontakt, så producenten kallar det ett orangevin. 13,5 procent.`,
  },
  // ── The Wine and Spirits Collective ──
  "5075101": {
    description: "Ekologiskt och ofiltrerat vitt från Masi i Verona, jäst med druvornas egen jäst.",
    longDescription: `Fresco di Masi är Masis ekologiska serie, lanserad 2021. Druvorna plockas under dygnets svalaste timmar och jäser med sin egen jäst. Vinet lagras inte på fat och buteljeras ofiltrerat.

Det vita är garganega med chardonnay och pinot grigio, 11 procent. Producenten uppger att det är veganvänligt.`,
  },
  // ── Kellner & Kellner ──
  "7279401": {
    description: "Ungt vitt från Muller-Koeberlé i Alsace: riesling, chardonnay, auxerrois och pinot blanc, biodynamiskt odlat.",
    longDescription: `BäumRawa är en serie unga naturviner från Muller-Koeberlé i Alsace, odlade biodynamiskt och gjorda för att delas.

Blanc är riesling, chardonnay, auxerrois och pinot blanc, 13 procent.`,
  },
  // ── Solo io ──
  "7835701": {
    description: "Jakot från Blažič i Brda, Slovenien. Orangevin på sauvignonasse.",
    longDescription: `Borut och Simona Blažič driver familjegården i Brda, på gränsen mellan Slovenien och Italien. Efter andra världskriget drogs den nya gränsen rakt genom familjens ägor. Borut började macerera sina vita viner på skalen år 2000, inspirerad av Josko Gravner och Stanko Radikon.

Jakot görs på sauvignonasse, som tidigare kallades tocai friulano. Producenten kallar vinet ett orangevin. 13 procent.`,
  },
  // ── Blomdell C&M ──
  "7844601": {
    description: "Cava brut nature från kooperativet Covides i Penedès.",
    longDescription: `Covides grundades 1963 av över 650 odlare i Penedès och har i dag mer än 700 medlemmar.

Casteller är en cava utan tillsatt socker, brut nature, 12 procent. Producenten uppger att den är veganvänlig.`,
  },
  "5958601": {
    description: "Rosé på cabernet sauvignon från kooperativet Covides i Penedès.",
    longDescription: `Covides grundades 1963 av över 650 odlare i Penedès och har i dag mer än 700 medlemmar. Duc de Foix är ett av deras märken.

Rosén är ren cabernet sauvignon från 2021, 13,5 procent. Producenten uppger att den är veganvänlig.`,
  },
  "5069301": {
    description: "Fatlagrad merlot från 2014 från kooperativet Covides i Penedès.",
    longDescription: `Covides grundades 1963 av över 650 odlare i Penedès och har i dag mer än 700 medlemmar. Duc de Foix är ett av deras märken.

Ren merlot från 2014. Barrica betyder att vinet har lagrats på ekfat. 13 procent. Producenten uppger att det är ett naturvin.`,
  },
  // ── Wine Rebels ──
  "7558701": {
    description: "Stone från (l)Equinox, MC Standers naturvinsprojekt i Sydafrika.",
    longDescription: `(l)Equinox drivs av MC Stander, en vinmakare född i Namibia som gör naturviner i Sydafrika.

Stone är ett rött vin på 12 procent. Producenten uppger att det är ett naturvin.`,
  },
  "7137201": {
    description: "Keep It Loose från (l)Equinox, MC Standers naturvinsprojekt i Sydafrika.",
    longDescription: `(l)Equinox drivs av MC Stander, en vinmakare född i Namibia som gör naturviner i Sydafrika.

Keep It Loose är ett vitt vin på 13 procent. Producenten uppger att det är ett naturvin.`,
  },
  "7067301": {
    description: "SILT från (l)Equinox, MC Standers naturvinsprojekt i Sydafrika.",
    longDescription: `(l)Equinox drivs av MC Stander, en vinmakare född i Namibia som gör naturviner i Sydafrika.

SILT är ett vitt vin på 12,5 procent. Producenten uppger att det är ett naturvin.`,
  },
  // ── Grapeskin Wines ──
  "5835401": {
    description: "Rkatsiteli jäst i qvevri från Georgien, gjort som orangevin. Årgång 2018.",
    longDescription: `Vine Ponte kommer från The Spirit of Georgia och görs på den gröna druvan rkatsiteli i qvevri, stora lerkärl som grävs ned i marken.

Producenten kallar det ett orangevin. 13 procent.`,
  },
  "5835501": {
    description: "Shiraz jäst i qvevri från Georgien. Årgång 2019.",
    longDescription: `Sanavardo kommer från Saniores Megvineoba i Georgien. Det är shiraz, jäst och lagrad i qvevri, stora lerkärl som grävs ned i marken.

13 procent, och producenten uppger att det är ett naturvin.`,
  },
  "5003601": {
    description: "Saperavi jäst i qvevri från historiska Vazisubani i Kakheti.",
    longDescription: `Vazisubani i Kakheti byggdes upp av familjen Chavchavadze på 1800-talet. I dag görs vinerna på georgiska druvor, och qvevrivinerna jäser i stora lerkärl som grävs ned i marken.

Det här är saperavi med en femtedel saperavi budeshuri, 13,5 procent. Producenten uppger att det är ett naturvin.`,
  },
  "5238401": {
    description: "Vitt från Giorgi Natenadze, som letar upp vilda stockar i Meskhetis berg. Fyra nästan bortglömda druvor.",
    longDescription: `Giorgi Natenadze bor i Akhaltsikhe i Meskheti, i södra Georgien nära turkiska gränsen. Han kallas druvjägare: han letar upp vilda stockar i bergen, många av dem hundratals år gamla, och har hittat druvsorter som nästan försvunnit. Hans första årgång var 2009, och vinerna görs i qvevri.

Meskhuri White är fyra lokala gröna druvor i lika delar: akhaltsikhuri tetri, meskhuri mtsvane, chitiskvertskha tetri och chitistvala tetri. Bara 11 procent.`,
  },
  "5817601": {
    description: "Tamaris vazi från Giorgi Natenadze, druvjägaren i Meskheti.",
    longDescription: `Giorgi Natenadze bor i Akhaltsikhe i Meskheti, i södra Georgien. Han letar upp vilda och gamla stockar i bergen och har räddat druvsorter som nästan försvunnit. Vinerna görs i qvevri, och hans första årgång var 2009.

Det här är ren tamaris vazi, en av de lokala druvorna, 12 procent.`,
  },
  "5857601": {
    description: "Rött från Giorgi Natenadze i Meskheti, på tre lokala druvor från vilda och gamla stockar.",
    longDescription: `Giorgi Natenadze bor i Akhaltsikhe i Meskheti, i södra Georgien. Han letar upp vilda stockar i bergen, många hundratals år gamla, och gör vinerna i qvevri. Första årgången var 2009.

Meskhuri Red är meskhuri sapere, meskhuri kharistvala och tskhenis dzudzu tetri, en druva han hittat växande vilt bland träden. 12,5 procent.`,
  },
  // ── Gullfeldt & Co ──
  "7203201": {
    description: "Orangevin från Il Maiolo i Val Nure, Emilia-Romagna: ortrugo, malvasia, marsanne, moscato och sauvignon.",
    longDescription: `Il Maiolo drivs av Francesco Torre i Val Nure, i Piacenzas kullar i Emilia-Romagna. Gården har varit ekologiskt certifierad sedan 1996, som den första i provinsen.

Campo di Ponte är ett vitt vin med skalkontakt, som producenten kallar orangevin, på ortrugo, malvasia, marsanne, moscato och sauvignon blanc. 12 procent.`,
  },
  "7203301": {
    description: "Cabernet sauvignon och merlot från 2015, från Il Maiolo i Val Nure.",
    longDescription: `Il Maiolo drivs av Francesco Torre i Val Nure i Emilia-Romagna och har varit ekologiskt certifierad sedan 1996. De röda vinerna lagras minst fyra år på stora ekfat.

Red Label är 85 procent cabernet sauvignon och 15 procent merlot, årgång 2015. Producenten uppger att det är ett naturvin.`,
  },
  "7271201": {
    description: "Barbera och bonarda från 2011, från Il Maiolo i Val Nure. Lagrat länge på stora fat.",
    longDescription: `Il Maiolo drivs av Francesco Torre i Val Nure i Emilia-Romagna och har varit ekologiskt certifierad sedan 1996. De röda vinerna lagras minst fyra år på stora ekfat.

Black Label är barbera och bonarda med lite merlot och cabernet sauvignon, årgång 2011, 14 procent. Producenten uppger att det är ett naturvin.`,
  },
  // ── L'Agorà ──
  "5601201": {
    description: "Vitt från Fabio Ferracane, en liten familjegård i Marsala på Sicilien.",
    longDescription: `Fabio Ferracane driver en liten familjegård i Marsala på västra Sicilien, med runt fem hektar vingårdar.

Magico Bianco är ett vitt vin från 2021, 13 procent. Producenten uppger att det är ett naturvin.`,
  },
  "5616001": {
    description: "Rött från Fabio Ferracane i Marsala på Sicilien.",
    longDescription: `Fabio Ferracane driver en liten familjegård i Marsala på västra Sicilien, med runt fem hektar vingårdar.

Guancianera är ett rött vin från 2021, 14 procent. Producenten uppger att det är ett naturvin.`,
  },
  "5326701": {
    description: "Mousserande från Mirco Mariotti i Podeltat: malvasia och trebbiano från sandjord nära Adriatiska havet.",
    longDescription: `Mirco Mariotti odlar på sandjordar i Podeltat nära Comacchio, i Ferrara. Giorgio Mariotti startade familjens vinlaboratorium i Argenta 1976, och sedan 2009 sköter Mirco och systern Barbara odlingen.

Smarazen är ett mousserande vin på malvasia di candia aromatica och trebbiano från vingårdar några hundra meter från Adriatiska havet. Namnet kommer från ett kortspel. 12 procent.`,
  },
  "5394301": {
    description: "Mousserande från Mirco Mariotti i Podeltat.",
    longDescription: `Mirco Mariotti odlar på sandjordar i Podeltat nära Comacchio. Familjens vinlaboratorium i Argenta startades 1976, och sedan 2009 sköter Mirco och systern Barbara odlingen.

Centro Yellow är ett mousserande vin på 12 procent. Producenten uppger att det är ett naturvin.`,
  },
  "5708301": {
    description: "Mousserande rosé på fortana från Mirco Mariotti i Podeltat.",
    longDescription: `Mirco Mariotti odlar på sandjordar i Podeltat nära Comacchio. Familjens vinlaboratorium i Argenta startades 1976, och sedan 2009 sköter Mirco och systern Barbara odlingen.

Set e Mez är en mousserande rosé på den lokala druvan fortana, 12,5 procent.`,
  },
  "5565701": {
    description: "Mousserande från Mirco Mariotti i Podeltat.",
    longDescription: `Mirco Mariotti odlar på sandjordar i Podeltat nära Comacchio. Familjens vinlaboratorium i Argenta startades 1976, och sedan 2009 sköter Mirco och systern Barbara odlingen.

Surlie är ett mousserande vin på 12,5 procent. Producenten uppger att det är ett naturvin.`,
  },
  // ── O.Wines and Spirits ──
  "5007301": {
    description: "Orangevin från Mega Spileo på Peloponnesos: malvasia och roditis, fyra veckor på skalen och inget tillsatt.",
    longDescription: `Mega Spileo ligger i bergen i Aigialeia på norra Peloponnesos, på en vingård som tidigare tillhörde ett kloster från 1500-talet. Gården ägs av Cavino.

2016 var första årgången av deras naturliga orangevin. Malvasia och roditis jäser var för sig i fyra veckor tillsammans med skalen, och inget tillsätts. 12 procent.`,
  },
};
