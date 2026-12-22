// Glas och vinsaker: produkter som säljs hos butiker där vi har ett affiliateprogram
// (Nordic Nest, KitchenTime, Vinkylen, Bagaren och Kocken och Designtorget på Adtraction), utvalda av oss som det vi
// rekommenderar. Butiker utan program tas inte med. Namn, storlek och
// pris är butikens egna, lästa på produktsidan. Bilderna är butikens och
// visas med butiken som källa. Omdömen (note) skriver vi själva; tomt fält
// visas inte.

export type GlassShop = "Nordic Nest" | "KitchenTime" | "Vinkylen" | "Bagaren och Kocken" | "Designtorget";

/** Spårningslänkar från Adtraction (kanal Naturvinstipset); produktsidan läggs på som url=. */
const ADTRACTION: Record<GlassShop, string> = {
  "Nordic Nest": "https://to.nordicnest.se/t/t?a=1719022793&as=2143030638&t=2&tk=1",
  KitchenTime: "https://in.kitchentime.se/t/t?a=1871508225&as=2143030638&t=2&tk=1",
  Vinkylen: "https://at.vinkylen.se/t/t?a=1954032952&as=2143030638&t=2&tk=1",
  "Bagaren och Kocken": "https://at.bagarenochkocken.se/t/t?a=1048502774&as=2143030638&t=2&tk=1",
  Designtorget: "https://dot.designtorget.se/t/t?a=1105652948&as=2143030638&t=2&tk=1",
};

/** Länken ut till butiken, via Adtraction. Guiden tar bara med butiker där vi har ett program. */
export function affiliateUrl(shop: GlassShop, url: string): string {
  return `${ADTRACTION[shop]}&url=${encodeURIComponent(url)}`;
}

export type GlassProduct = {
  name: string;
  brand: string;
  /** Storlek eller antal som butiken anger, t.ex. "2-pack, 76,8 cl". */
  size?: string;
  priceSek: number;
  /** Butikens överstrukna pris när varan är på rea; sätts av priskollen (lib/glasPrices.ts). */
  listPriceSek?: number;
  shop: GlassShop;
  url: string;
  image: string;
  /** Vårt eget omdöme. Lämnas tomt tills vi har skrivit det. */
  note?: string;
};

export type GlassSection = { id: string; title: string; intro: string; products: GlassProduct[] };

/** Datum då priserna i den här filen lästes; den dagliga priskollen ersätter dem. */
export const PRICES_CHECKED = "2026-12-22";

const NN = "https://www.nordicnest.se";
const nnImg = (path: string) => `${NN}/assets/blobs/${path}?preset=medium`;
// KitchenTime hör till samma koncern och har samma adresser och bilder som Nordic Nest.
// Vi länkar till den butik som har lägst pris; vid lika pris KitchenTime, som har lägre frakt.
const KT = "https://www.kitchentime.se";
const ktImg = (path: string) => `${KT}/assets/blobs/${path}?preset=medium`;
const VK = "https://www.vinkylen.se";
const BK = "https://www.bagarenochkocken.se";
const bkImg = (file: string) => `https://media.enad.io/20dccf88-6cf1-4912-a8a3-40dbcf6e8e0f/${file}`;
const DT = "https://designtorget.se";

export const GLASS_SECTIONS: GlassSection[] = [
  {
    id: "vinglas",
    title: "Vinglas",
    intro: "Riedel är ett säkert kort: en jätteaktör som fortfarande håller riktigt bra kvalitet. Välj Veritas-serien, den är ett stort steg upp från Vinum. Vill du hålla nere kostnaden finns Spiegelau Authentis i fyrpack. Och vill du unna dig något extra finns Zieher Vision, i set med en liten karaff.",
    products: [
      { brand: "Riedel", name: "Veloce Pinot Noir-Nebbiolo", size: "2-pack, 76,8 cl", priceSek: 595, shop: "Nordic Nest", url: `${NN}/varumarken/riedel/riedel-veloce-pinot-noirnebbiolo-vinglas-2pack/?variantId=571582-01`, image: nnImg("riedel-riedel-veloce-pinot-noir-nebbiolo-vinglas-2-pack-768-cl/571582-01_1_ProductImageMain-cc9202a4a7.jpeg") },
      { brand: "Riedel", name: "Veritas Old World Pinot Noir", size: "2-pack, 73,8 cl", priceSek: 579, shop: "Nordic Nest", url: `${NN}/varumarken/riedel/riedel-veritas-old-world-pinot-noir-vinglas-2pack/?variantId=571592-01`, image: nnImg("riedel-riedel-veritas-old-world-pinot-noir-vinglas-2-pack-738-cl/571592-01_1_ProductImageMain-37d86e83eb.jpeg") },
      { brand: "Riedel", name: "Veritas Riesling-Zinfandel", size: "2-pack, 39,5 cl", priceSek: 579, shop: "Nordic Nest", url: `${NN}/varumarken/riedel/riedel-veritas-rieslingzinfandel-vinglas-2pack/?variantId=571595-01`, image: nnImg("riedel-riedel-veritas-riesling-zinfandel-vinglas-2-pack-395-cl/571595-01_1_ProductImageMain-cb3878a4e9.jpeg") },
      { brand: "Riedel", name: "Veritas Cabernet-Merlot", size: "2-pack, 62,5 cl", priceSek: 579, shop: "Nordic Nest", url: `${NN}/varumarken/riedel/riedel-veritas-cabernetmerlot-vinglas-2pack/?variantId=571590-01`, image: nnImg("riedel-riedel-veritas-cabernet-merlot-vinglas-2-pack-625-cl/571590-01_1_ProductImageMain-674935f5d0.jpeg") },
      { brand: "Spiegelau", name: "Definition Burgundy", size: "4-pack, 96 cl", priceSek: 899, shop: "KitchenTime", url: `${KT}/varumarken/spiegelau/definition-burgundy-rodvinsglas-96-cl-4pack/?variantId=642621-01`, image: ktImg("spiegelau-definition-burgundy-rodvinsglas-96-cl-4-pack-klar/642621-01_1_ProductImageMain-752cfed046.png") },
      { brand: "Spiegelau", name: "Authentis Borgogne", size: "4-pack, 75 cl", priceSek: 349, shop: "KitchenTime", url: `${KT}/varumarken/spiegelau/authentis-borgongneglas-75cl-4-pack/?variantId=33748-01`, image: ktImg("spiegelau-authentis-borgongneglas-75cl-4-pack-klar/33748-01-012-db86f6d219.jpg") },
      { brand: "Spiegelau", name: "Authentis vitvinsglas", size: "4-pack, 42 cl", priceSek: 349, shop: "KitchenTime", url: `${KT}/varumarken/spiegelau/authentis-vitvinsglas-42cl-4-pack/?variantId=33751-01`, image: ktImg("spiegelau-authentis-vitvinsglas-42cl-4-pack-klar/33751-01-01-43b578d7ed.jpg") },
      { brand: "Riedel", name: "O Wine Tumbler Pinot/Nebbiolo, utan fot", size: "6 st, 69 cl", priceSek: 449, shop: "KitchenTime", url: `${KT}/varumarken/riedel/o-wine-tumbler-20arsjubileum-pinotnebbiolo-6-st/?variantId=614563-01`, image: ktImg("riedel-o-wine-tumbler-20-arsjubileum-pinotnebbiolo-6-st-69-cl/614563-01_1_ProductImageMain-c392b52f36.png") },
      { brand: "Zieher", name: "Vision Straight vinglas och Eddy mini karaff", size: "set, 2 glas och karaff", priceSek: 3895, shop: "KitchenTime", url: `${KT}/varumarken/zieher/eddy-mini-dekanteraresetvision-straight-vinglas-2pack/?variantId=611767-01`, image: ktImg("zieher-eddy-mini-dekanterareset-vision-straight-vinglas-2-pack-klar/611767-01_1_KTProductImageMain-0d669e236a.jpeg") },
      { brand: "Portolino Living", name: "Vinglas Pinot Noir", size: "2-pack, 67 cl", priceSek: 399, shop: "Designtorget", url: `${DT}/vinglas-pinot-noir-67-cl-2-pack/`, image: `${DT}/image/18961/pinotnoir1.jpg` },
      { brand: "Ferm Living", name: "Ripple vinglas", size: "2-pack, 27 cl", priceSek: 465, shop: "Designtorget", url: `${DT}/vinglas-ripple-2-p-p6704/`, image: `${DT}/image/14290/fermliving_2002966_dt_1.jpg` },
      { brand: "&Klevering", name: "Vinglas Cantine", size: "2-pack, 0,2 l", priceSek: 595, shop: "Designtorget", url: `${DT}/vinglas-cantine-2-pck/`, image: `${DT}/image/22000/cantineglas3.jpg` },
      { brand: "Pulltex", name: "Vinglasborste med ergonomiskt handtag", priceSek: 109, shop: "Bagaren och Kocken", url: `${BK}/p/pulltex-vinglasborste-med-ergonomiskt-handtag_31985/`, image: bkImg("qNOfkUkTVhpN-pulltex-vinglasboerste-med-ergonomisk-haandtag-p-107-737-00-31985-1.jpg") },
    ],
  },
  {
    id: "bubbel",
    title: "Glas till bubbel",
    intro: "Till pet-nat, crémant och annat som bubblar.",
    products: [
      { brand: "Riedel", name: "Veritas champagneglas", size: "2-pack, 44,5 cl", priceSek: 579, shop: "Nordic Nest", url: `${NN}/varumarken/riedel/riedel-veritas-champagneglas-2pack/?variantId=571596-01`, image: nnImg("riedel-riedel-veritas-champagneglas-2-pack-445-cl/571596-01_1_ProductImageMain-217c9cf741.jpeg") },
      { brand: "Riedel", name: "Veloce champagneglas", size: "2-pack, 32,7 cl", priceSek: 595, shop: "Nordic Nest", url: `${NN}/varumarken/riedel/riedel-veloce-champagneglas-2pack/?variantId=571585-01`, image: nnImg("riedel-riedel-veloce-champagneglas-2-pack-327-cl/571585-01_1_ProductImageMain-283cf8dc01.jpeg") },
      { brand: "Spiegelau", name: "Definition champagneglas", size: "4-pack, 25 cl", priceSek: 899, shop: "Nordic Nest", url: `${NN}/varumarken/spiegelau/definition-champagneglas-25-cl-4pack/?variantId=642624-01`, image: nnImg("spiegelau-definition-champagneglas-25-cl-4-pack-klar/642624-01_1_ProductImageMain-d56f52b5f3.png") },
      { brand: "Spiegelau", name: "Authentis champagneglas", size: "4-pack, 27 cl", priceSek: 349, shop: "KitchenTime", url: `${KT}/varumarken/spiegelau/authentis-champangeglas-27cl-4-pack/?variantId=33754-01`, image: ktImg("spiegelau-authentis-champagneglas-27-cl-4-pack-klar/33754-01-01-579a3f3e7d.jpg") },
    ],
  },
  {
    id: "karaffer",
    title: "Karaffer",
    intro: "Att hälla upp vinet i, från en halvliter till två liter.",
    products: [
      { brand: "Riedel", name: "Karaff Cabernet", size: "1,05 l", priceSek: 426, shop: "KitchenTime", url: `${KT}/varumarken/riedel/karaff-cabernet/?variantId=609355-01`, image: ktImg("riedel-karaff-cabernet-105-l/609355-01_01_ProductImageMain-a727cf43b9.jpeg") },
      { brand: "Riedel", name: "Veloce karaff", size: "1,3 l", priceSek: 419, shop: "KitchenTime", url: `${KT}/varumarken/riedel/riedel-veloce-karaff/?variantId=630484-01`, image: ktImg("riedel-riedel-veloce-karaff-13-l/630484-01_1_ProductImageMain-87c538303a.png") },
      { brand: "Orrefors", name: "Enjoy vinkaraff", size: "1 l", priceSek: 469, shop: "Nordic Nest", url: `${NN}/varumarken/orrefors/enjoy-vinkaraff/?variantId=20858-01`, image: nnImg("orrefors-enjoy-vinkaraff-100-cl/20858-01-01-899eb63890.jpg") },
      { brand: "Eva Solo", name: "Dekanteringskaraff", size: "0,75 l", priceSek: 787, shop: "KitchenTime", url: `${KT}/varumarken/eva-solo/eva-solo-dekanteringskaraff/?variantId=21392-01`, image: ktImg("eva-solo-eva-solo-dekanteringskaraff-075-l/21392-01-01-d0fe16c420.jpg") },
      { brand: "Spiegelau", name: "Definition vinkaraff med propp", size: "1 l", priceSek: 1894, shop: "Nordic Nest", url: `${NN}/varumarken/spiegelau/definition-vinkaraff-med-propp-1-liter/?variantId=514351-01`, image: nnImg("spiegelau-definition-vinkaraff-med-propp-1-liter-klar/514351-01_1_ProductImageMain-18cb7c9090.jpeg") },
      { brand: "Dorre", name: "Vinny vinkaraff", size: "0,5 l", priceSek: 159, shop: "KitchenTime", url: `${KT}/varumarken/dorre/vinny-vinkaraff/?variantId=711144-01`, image: ktImg("dorre-vinny-vinkaraff-glas-05-l-175x142-cm/711144-01_01_ProductImageMain-82465eb14d.png") },
      { brand: "Zieher", name: "Eddy mini karaff", size: "80 cl", priceSek: 1470, shop: "KitchenTime", url: `${KT}/varumarken/zieher/eddy-mini-dekanterare-80-cl/?variantId=611766-01`, image: ktImg("zieher-eddy-mini-dekanterare-80-cl-klar/611766-01_1_KTProductImageMain-bfc55fc14d.jpeg") },
      { brand: "Riedel", name: "Rengöringskulor för karaff", priceSek: 107, shop: "KitchenTime", url: `${KT}/varumarken/riedel/flaskrengoring-kulor/?variantId=609352-01`, image: ktImg("riedel-flaskrengoring-kulor-svart/609352-01_1_KTProductImageMain-0e82621e63.jpeg") },
      { brand: "Created by Designtorget", name: "Karaff Krås", size: "1 l", priceSek: 149, shop: "Designtorget", url: `${DT}/karaff-kras-1-liter/`, image: `${DT}/image/16634/karaffkras1liter1.jpg` },
      { brand: "Mareld", name: "Vinkaraff", size: "2 l", priceSek: 549, shop: "Bagaren och Kocken", url: `${BK}/p/mareld-vinkaraff-2-liter_64373/`, image: bkImg("rBoqvHjqzunI-mareld-vinkaraffel-2-liter-d10684-64373-1.jpg") },
      { brand: "Pulltex", name: "Karaffborste med ergonomiskt handtag", priceSek: 129, shop: "Bagaren och Kocken", url: `${BK}/p/pulltex-karaffborste-med-ergonomiskt-handtag_31955/`, image: bkImg("byGPNrcwKyUi-pulltex-karaffelboerste-p-107-724-00-31955-1.jpg") },
    ],
  },
  {
    id: "korkskruvar",
    title: "Korkskruvar",
    intro: "Från enkla kyparkorkskruvar till modeller med dubbel hävarm.",
    products: [
      { brand: "Le Creuset", name: "Classic Waiter's Friend", priceSek: 250, shop: "KitchenTime", url: `${KT}/varumarken/le-creuset/classic-waiters-friend-korkskruv/?variantId=631619-01`, image: ktImg("le-creuset-classic-waiters-friend-korkskruv-svart/631619-01_1_ProductImageMain-a837241309.png") },
      { brand: "Le Creuset", name: "Premium Waiter's Friend, valnöt", priceSek: 377, shop: "KitchenTime", url: `${KT}/varumarken/le-creuset/premium-waiters-friend-korkskruv/?variantId=631620-01`, image: ktImg("le-creuset-premium-waiters-friend-korkskruv-black-walnut/631620-01_1_ProductImageMain-73c51aac3b.png") },
      { brand: "Pulltex", name: "Pulltaps Classic med hölster", priceSek: 329, shop: "KitchenTime", url: `${KT}/varumarken/pulltex/vinoppnare-pulltaps-classic-m-holster/?variantId=609312-01`, image: ktImg("pulltex-pulltaps-classic-vinoppnare-m-holster-rostfritt-stal/609312-01_01_ProductImageMain-7cc8c937d5.jpeg") },
      { brand: "Zwilling", name: "Sommelier double-lever", size: "20 cm", priceSek: 719, shop: "Nordic Nest", url: `${NN}/varumarken/zwilling/zwilling-sommelier-doublelever-korkskruv-20-cm/?variantId=643093-01`, image: nnImg("zwilling-zwilling-sommelier-double-lever-korkskruv-20-cm-rostfritt-stal/643093-01_1_ProductImageMain-8c9af3a33e.png") },
      { brand: "Vacuvin", name: "Twister vridkorkskruv", priceSek: 238, shop: "KitchenTime", url: `${KT}/varumarken/vacuvin/vacuvin-twister-vridkorkskruv/?variantId=666840-01`, image: ktImg("vacuvin-vacuvin-twister-vridkorkskruv-svart/666840-01_01_ProductImageMain-eef56ce8e4.png") },
      { brand: "Dorre", name: "Kypare korkskruvöppnare", priceSek: 96, shop: "KitchenTime", url: `${KT}/varumarken/dorre/kypare-korkskruvoppnare/?variantId=506024-01`, image: ktImg("dorre-kypare-korkskruvoppnare-rostfritt-stal/506024-01_1_ProductImageMain-28552d1a5e.jpg") },
      { brand: "Pulltex", name: "Pulltaps Basic vinöppnare, guld", priceSek: 199, shop: "Bagaren och Kocken", url: `${BK}/p/pulltex-pulltaps-basic-vinoppnare_59380/`, image: bkImg("sRuQdLYmTtZD-pulltex-pulltaps-basic-proptraekker-p-109-112-00-59380-1.jpg") },
    ],
  },
  {
    id: "kyla-vinet",
    title: "Kyla vinet",
    intro: "Till vitt, orange och bubbel som ska hålla sig svalt vid bordet.",
    products: [
      { brand: "Vacuvin", name: "Active vinkylare", size: "21 cm", priceSek: 165, shop: "KitchenTime", url: `${KT}/varumarken/vacuvin/vacuvin-active-vinkylare-21-cm/?variantId=628374-01`, image: ktImg("vacuvin-vacuvin-active-vinkylare-21-cm-silver/628374-01_1_ProductImageMain-d0fd7f29d9.png") },
      { brand: "HAY", name: "Essential Steel vinkylare", size: "19,5 x Ø12 cm", priceSek: 439, shop: "KitchenTime", url: `${KT}/varumarken/hay/essential-steel-vinkylare/?variantId=664260-01`, image: ktImg("hay-essential-steel-vinkylare-rostfritt-stal-195x12-cm/664260-01_01_ProductImageMain-7e56ded99c.png") },
      { brand: "Georg Jensen", name: "Bernadotte vinkylare", size: "Ø11,6 x 21,8 cm", priceSek: 1099, shop: "KitchenTime", url: `${KT}/varumarken/georg-jensen/bernadotte-vinkylare-o116x218-cm/?variantId=648798-01`, image: ktImg("georg-jensen-bernadotte-vinkylare-116x218-cm-rostfritt-stal/648798-01_1_ProductImageMain-6ec23b6d9a.png") },
      { brand: "Pulltex", name: "Vinkylare med kardborrefäste", priceSek: 146, shop: "Bagaren och Kocken", url: `${BK}/p/pulltex-vinkylare-med-kardborrefaste_31986/`, image: bkImg("KkfyVSBZCINl-pulltex-vinkoeler-med-velcro-p-107-723-00-31986-1.jpg") },
      { brand: "Pulltex", name: "Ishink, transparent", priceSek: 330, shop: "Bagaren och Kocken", url: `${BK}/p/pulltex-ishink-transparent_31952/`, image: bkImg("fZIeLfrnnsDw-pulltex-isspand-transparent-p-107-601-00-31952-1.jpg") },
    ],
  },
  {
    id: "vinkylskap",
    title: "Vinkylskåp",
    intro: "För dig som har fler flaskor hemma än kylskåpet rymmer. Med två zoner kan vitt och bubbel ligga kallare än rött.",
    products: [
      { brand: "Cavin", name: "Tundra Collection 18", size: "18 flaskor", priceSek: 2575, shop: "Vinkylen", url: `${VK}/p/fristaende-vinkyl-tundra-collection-18-black?v=13679`, image: "https://media.crystallize.com/lsbolagen-prod/26/4/27/0343fb84/13679-1.png" },
      { brand: "Cavin", name: "Northern Collection 15", size: "15 flaskor, 12–18 °C", priceSek: 3215, shop: "Vinkylen", url: `${VK}/p/fristaende-termoelektrisk-vinkyl-northern-collection-15-black?v=8998`, image: "https://media.crystallize.com/lsbolagen-prod/26/7/19/f54e5262/nc-2-side-closed-ne-kopiera-2.png" },
      { brand: "Cavin", name: "Northern Collection 28", size: "28 flaskor, två zoner", priceSek: 5435, shop: "Vinkylen", url: `${VK}/p/fristaende-vinkyl-northern-collection-28-black?v=13443`, image: "https://media.crystallize.com/lsbolagen-prod/26/4/22/e8664218/13443-1.png" },
      { brand: "Cavin", name: "Polar Collection 49", size: "upp till 45 flaskor", priceSek: 6995, shop: "Vinkylen", url: `${VK}/p/fristaende-vinkyl-polar-collection-49?v=13433`, image: "https://media.crystallize.com/lsbolagen-prod/26/4/27/4756492e/13433-1.png" },
    ],
  },
  {
    id: "spara-oppnat-vin",
    title: "Spara öppnat vin",
    intro: "Proppar och vakuumpumpar för flaskan som inte tog slut, och Coravin, som häller genom korken.",
    products: [
      { brand: "Vacuvin", name: "Vinstoppare och vakuumpump", priceSek: 170, shop: "Nordic Nest", url: `${NN}/varumarken/vacuvin/vinstoppare-vakuumpump/?variantId=611218-01`, image: nnImg("vacuvin-vinstoppare-vakuumpump-svart/611218-01_1_ProductImageMain-d7e04db1e3.png") },
      { brand: "Vacuvin", name: "Champagneförslutare och serverare", priceSek: 199, shop: "KitchenTime", url: `${KT}/varumarken/vacuvin/vacuvin-champagneforslutare-och-serverare/?variantId=666838-01`, image: ktImg("vacuvin-vacuvin-champagneforslutare-och-serverare-svart/666838-01_01_ProductImageMain-2e901ce1ea.png") },
      { brand: "Zwilling", name: "Sommelier champagneförslutare", priceSek: 254, shop: "KitchenTime", url: `${KT}/varumarken/zwilling/zwilling-sommelier-champagneforslutare/?variantId=34266-01`, image: ktImg("zwilling-zwilling-sommelier-champagneforslutare-fornicklad/34266-01_1_ProductImageMain-c8a98a158e.jpeg") },
      { brand: "Coravin", name: "Sparkling Stoppers", size: "2-pack", priceSek: 749, shop: "KitchenTime", url: `${KT}/varumarken/coravin/coravin-sparkling-stoppers-2pack/?variantId=600415-01`, image: ktImg("coravin-coravin-sparkling-stoppers-2-pack-7x7-cm/600415-01_1_KTProductImageMain-737b025b99.jpeg") },
      { brand: "Pulltex", name: "Silikonproppar", size: "2-pack", priceSek: 139, shop: "KitchenTime", url: `${KT}/varumarken/pulltex/silicone-wine-stoppers/?variantId=609316-01`, image: ktImg("pulltex-pulltex-silicone-wine-stoppers-2-pack/609316-01_1_ProductImageMain-0214a1c45f.png") },
      { brand: "Coravin", name: "Timeless Six+ vinsystem", priceSek: 3856, shop: "Nordic Nest", url: `${NN}/varumarken/coravin/coravin-timeless-six-vinsystem_930836/?variantId=600410-01`, image: nnImg("coravin-coravin-timeless-six-vinsystem-silver/600410-01_1_KTProductImageMain-0c22466f3f.png") },
      { brand: "Pulltex", name: "AntiOx stopper, silver", priceSek: 279, shop: "Bagaren och Kocken", url: `${BK}/p/pulltex-antiox-stopper-silver_57622/`, image: bkImg("YraSfdHDzCVP-pulltex-antiox-prop-soelv-p-109-507-00-57622-1.jpg") },
      { brand: "Printworks", name: "The Essentials Champagne Tools", size: "champagneöppnare och champagnestoppare", priceSek: 595, shop: "Designtorget", url: `${DT}/tool-kit-the-essentials-champagne-tools/`, image: `${DT}/image/18455/champagnetools2.jpg` },
    ],
  },
];

export const glassProducts = () => GLASS_SECTIONS.flatMap((s) => s.products);
