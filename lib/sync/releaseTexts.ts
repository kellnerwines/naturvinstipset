// Redaktionella texter till viner ur tillfälligt sortiment, i bloggens ton. Skrivna 2026-12-10 ur
// Systembolagets produktuppgifter och det importörer och producenter själva skriver; inget är gissat.
// Används när synken skapar vinet (lib/sync/systembolaget.ts). description visas i listor och i
// veckobrevet, longDescription på vinsidan.

import { ASSORTMENT_TEXTS } from "./assortmentTexts";

const TEMPORARY_TEXTS: Record<string, { description: string; longDescription: string }> = {
  "9648801": {
    description: "Saftig syrah och grenache från en biodynamisk gård i Vacqueyras. Björnbär, viol och vitpeppar, gjort utan tillsatser.",
    longDescription: `Domaine d'Ouréa är Adrien Roustans gård i södra Rhône. Han startade 2009 och odlar i dag 20 hektar i Vacqueyras och Gigondas, ekologiskt certifierat sedan 2012 och biodynamiskt sedan 2020.

Côtes du Rhône-vinet är syrah och grenache från kalkstensjord. Druvorna plockas för hand, krossas som hela klasar och får spontanjäsa efter en veckas maceration. Sedan vilar vinet tio månader på betongtank. Enligt producentens amerikanska importör görs det utan tillsatser och svavlas bara lätt vid buteljeringen.

I glaset: mörk frukt, björnbär och skogshallon, med viol, vitpeppar och lagerblad. Servera det svalt, 16–18 grader, till lammgryta, en köttbit eller något mustigt vegetariskt.`,
  },
  "9542901": {
    description: "Torrt chenin-bubbel från Loire, jäst med druvornas egen jäst och utan dosage. Gröna äpplen, citron och ljust bröd.",
    longDescription: `Vincent Carême växte upp på en blandad gård i Vouvray, där föräldrarna hade några hektar vinstockar, men det var Vincent som blev först i familjen att göra vin. Han lärde sig hantverket i Sydafrika och kom hem och startade egen domän 1999. I odlingarna finns bara chenin blanc, och vinerna lagras i källare uthuggna i kalkstensberget, några från 1500-talet. Gården är ekologiskt certifierad sedan 2010, och tillsammans med sin fru Tania gör han också vin i Swartland.

Brut Nature är chenin blanc från flinta och lera, plockad för hand. Musten jäser utan tillsatt jäst, vilar ett halvår på jästfällningen och jäser sedan en andra gång på flaska. Efter ett och ett halvt år på jästen degorgeras vinet, och som namnet säger får det ingen dosage.

I glaset: gröna äpplen, citron och vita vinbär, lite ljust bröd och en tydlig mineralisk friskhet. Kylt till 8–10 grader som aperitif med något salt, eller till fisk och skaldjur.`,
  },
  "9323501": {
    description: "Biodynamisk pinot noir från Tasmanien, delvis jäst med hela klasar. Skogshallon, jordgubbar och blodapelsin.",
    longDescription: `Familjen Lubiana har italienska rötter och generationer av vinmakare bakom sig. 1990 köpte Steve och Monique Lubiana mark vid Derwentflodens mynning utanför Hobart och började plantera. I dag är gården en av Tasmaniens mest respekterade och var den första i delstaten att bli certifierat biodynamisk. Inga syntetiska gödnings- eller bekämpningsmedel, låga skördar och så lite ingrepp i källaren som möjligt, i ett vineri där vinet flyttas med självfall i stället för pumpar.

Druvorna plockas för hand. Ungefär 40 procent jäser som hela klasar och resten avstjälkas, och allt spontanjäser i öppna kar. Sedan ligger vinet ett år på franska barriquer, varav 15 procent är nya. Av veckans viner är det här det mest klassiskt byggda, med mer fat än de andra.

I glaset: skogshallon, jordgubbar och blodapelsin, med lagerblad, kanel och lite fat. Servera runt 16 grader till fågel, fläsk eller en vegetarisk middag.`,
  },
  "9490701": {
    description: "Saftigt rött från Almansa av fyra vänner från vinskolan i Alicante. Körsbär, skogshallon och viol, ofiltrerat och med lite svavel.",
    longDescription: `Envínate är fyra vinmakare som träffades när de pluggade till oenologer i Alicante: Roberto Santana från Teneriffa, Alfonso Torrente från Ribeira Sacra och Laura Ramos och José Martínez från Almansa och Extremadura. De gör vin på Kanarieöarna, i Ribeira Sacra och i Almansa, med lokala druvor och så lite ingrepp som möjligt.

Albahra är deras röda från Almansa och Manchuela och det största vinet i sortimentet. Druvorna avstjälkas delvis och spontanjäser, och vinet lagras på cementtank och ekfat. Det buteljeras utan klarning och filtrering, och svavel tillsätts bara vid buteljeringen om det behövs.

I glaset: körsbär, skogshallon och björnbär med viol, lakrits och färska örter. Servera 16–18 grader till lamm, nöt eller pizza.`,
  },
  "9335201": {
    description: "Vitt från Jura på chardonnay och savagnin, från en biodynamisk familjegård i Château-Chalon. Gröna äpplen, nötter och rökig mineral.",
    longDescription: `Domaine Courbet ligger i Château-Chalon i Jura och har funnits sedan 1869. I dag driver Damien Courbet de 7,5 hektaren, biodynamiskt sedan 2005. Han plockar för hand, jäser bara med druvornas egen jäst och håller svavlet lågt, 20–30 ppm enligt den svenska importören Vintedge.

Tradition blandar chardonnay som jäser på gamla ekfat med savagnin som jäser på ståltank. Jorden är kalk, lera och märgel.

I glaset: gröna äpplen, citron och nötter, med bivax, örter och rökig mineral och en riktigt frisk syra. Servera 8–10 grader till fisk, kyckling eller något vegetariskt.`,
  },
  "9575801": {
    description: "Spätburgunder från Pfalz, odlad ekologiskt och biodynamiskt och spontanjäst. Jordgubbar, skogshallon och blodapelsin.",
    longDescription: `Weingut Andres ligger i Deidesheim i Pfalz. 2015 tog den nya generationen över efter föräldrarna, med målet att gå sin egen väg utan att uppfinna hjulet på nytt. Odlingarna ligger utspridda längs Mittelhaardt, i Haardt, Deidesheim, Forst, Ruppertsberg och Königsbach, och sköts ekologiskt certifierat med biodynamiska principer som komplement. Själva säger de att de vill ingripa så lite som möjligt och låta lägena tala. I Sverige tas vinerna in av Löddrig Häst.

Vom Kalkmergel kommer, som namnet säger, från kalkmärgel, en blandning av kalksten och lera som håller värme och vatten och ger viner med struktur och djup. Här ligger ett tunt lager sandsten ovanpå. Druvorna får macerera innan musten spontanjäser, och vinet lagras en tid på använda barriquer.

I glaset: jordgubbar, skogshallon och blodapelsin med lagerblad, kanel och lite fat. Servera runt 16 grader till stekt fisk, ljust kött eller vegetariskt.`,
  },
  "9500301": {
    description: "Grenache och syrah från en av södra Rhônes högst belägna vingårdar. Jäst utan tillsatt jäst, varken klarad eller filtrerad. Björnbär, lavendel och peppar.",
    longDescription: `Clos Bellane ligger på kalkstensplatån ovanför Valréas, runt 400 meter över havet, högre än de flesta vingårdar i södra Rhône. Valréas har en påvlig historia: påven Johannes XXII köpte egendom här redan 1317. Stéphane Vedeau, vinmakare i tredje generationen, köpte gården 2010 och ställde om allt till ekologisk odling inom tre år. Av 60 hektar är 48 planterade, mest grenache men också syrah, roussanne, marsanne och viognier, i sluttningar mot öst och sydost som slipper den värsta eftermiddagshettan.

Vedeau håller extraktionen låg och jäser bara med druvornas egen jäst. Det här vinet är grenache och syrah från kalksten, och det buteljeras utan klarning och filtrering.

I glaset: björnbär, plommon och hallon med lavendel, lakrits, peppar och lagerblad. Fyllig och varm med sina 14,5 procent. Servera 16–18 grader till grytor och stekar av mörkt kött.`,
  },
  "9220201": {
    description: "Nerello mascalese från Etnas norrsluttning, ekologiskt och spontanjäst. Körsbär, rosor och rökig mineral från vulkanjorden.",
    longDescription: `Marc de Grazia är en italiensk-amerikansk vinimportör som redan på 1980-talet skakade om Barolo innan han vände blicken mot Etna. Tenuta delle Terre Nere släppte sitt första vin 2002, och de Grazia var med och gjorde Etna känt som "Medelhavets Bourgogne". Han var bland de första att vinifiera varje contrada, varje läge på vulkanen, för sig.

Gården ligger på Etnas norra sluttning mellan Solicchiata och Randazzo, med runt 30 hektar på 600–1 000 meters höjd utspridda över nio contrade. Odlingarna är ekologiska sedan starten och certifierade sedan 2010. Etna Rosso är nerello mascalese från vulkanisk jord, skördad i början av oktober. Musten spontanjäser och vinet lagras drygt ett år i stora franska ekfat på 5 000 liter.

I glaset: körsbär, jordgubbar och skogshallon med rosor, blodapelsin, peppar och rökig mineral. Servera 16–18 grader till lamm eller nöt.`,
  },
  "9202901": {
    description: "Riesling från gamla stockar i Rheingau, biodynamiskt och spontanjäst. Gröna äpplen, citron och päron med hög syra.",
    longDescription: `Familjen Kühn har gjort vin i Oestrich i Rheingau sedan 1786. Angela och Peter Jakob Kühn var pionjärer för biodynamisk odling i Rheingau, och gården är Demeter-certifierad sedan 2004. I dag drivs gården av sonen Peter Bernhard och Viktoria Kühn, den tolfte generationen. Vingårdarna ligger spridda över flera lägen, bland annat Hallgarten Hendelberg och Oestrich Lenchen, och allt vin jäser utan tillsatt jäst.

Alte Reben betyder gamla stockar. Druvorna pressas varsamt i några timmar och musten spontanjäser. Sedan ligger vinet tio månader på sin jästfällning i stora träfat och ståltank. Jorden är fyllit och kvartsit.

I glaset: gröna äpplen, citron, päron och vita vinbär med örter och mineral, och en påtagligt frisk syra. Servera 8–10 grader till fisk och skaldjur.`,
  },
};

/** Tillfälliga släpp och genomgången av hela sortimentet, nyckel = Systembolagets artikelnummer. */
export const RELEASE_TEXTS = { ...TEMPORARY_TEXTS, ...ASSORTMENT_TEXTS };
