# AI-sök-granskningen, kontrollerad

Genomgång 2026-12-01 av granskningen från Claude (chatt). Briefen `naturvinstipset-ai-sok-brief.md` fanns inte i ~/Downloads, så punkterna kommer från uppdraget. Varje punkt är kontrollerad mot koden på main och mot www.naturvinstipset.se samma dag.

## Punkterna

| # | Punkt | Bedömning | Vad som gäller |
|---|---|---|---|
| 1 | Slutsålda viner visar "5.0 (0)" | **Bekräftad**, men gäller alla viner | Vinsidan visade antalet besökarröster i parentes även när det var 0, så vårt eget betyg såg ut som "5.0 av 0 röster". Inte specifikt för slutsålda. **Fixad.** |
| 2 | 62 av 88 viner på Topp 100 saknar aggregateRating fast sidan visar betyg | **Avfärdad** | Live: 88 Product, 26 med `review`. De 62 utan betyg visar "Inget betyg än" på sidan, så schemat stämmer med sidan. Ingen har `aggregateRating` eftersom inga besökarröster finns på dem. |
| 2b | Fel i betygsräkningen (hittat under kontrollen) | **Ny, fixad** | När vi inte satt eget betyg (0) räknades nollan in i snittet: en besökares 4 blev 2,0 på sidan men 4 i schemat. |
| 3 | Recensionerna har organisationen som författare | **Bekräftad, inte ändrad** | `author` är Organization "Naturvinstipset". Google godtar det. Person kräver att vi vet vem som satt varje betyg (Simon eller Stefan); det finns inte i datan. |
| 4 | Topp 100 har bara 88 viner | **Avfärdad** | Listan och ItemList har 100 viner. 88 är antalet Product-block: 12 viner saknar både bild och betyg och får därför inget Product (medvetet, Search Console-krav). |
| 5 | Dubbla svarssidor konkurrerar | **Bekräftad, fixad** | Under 200 kr, nybörjare och bubbel fanns både som guidesida och som /svar-sida, likaså orangevin. De fyra /svar-sidorna leder nu permanent till guidesidan. /pet-nat ligger kvar (smalare fråga än /bubbel). |
| 6 | Tunna druvsidor | **Bekräftad, fixad** | 101 druvsidor indexerades från två viner. Gränsen är nu tre viner, eller två om druvan har en egen text. Druvsidor i sitemap: 101 live, cirka 60 med den lokala datan. Sidorna finns kvar med noindex. |
| 7 | Svavel, tillsatser, alkoholhalt | **Delvis** | Inget av det fanns i datan. Systembolaget har alkoholhalt; den läses nu in vid den vanliga kontrollen och visas på vinsidan och i schemat. Svavel och tillsatser finns inte hos Systembolaget (`additives` är tomt) eller i webbutikernas data, så de visas inte. |
| 8 | Sida med kriterier för naturvin | **Bekräftad, inte byggd** | Vad är naturvin förklarar begreppet, men det finns ingen sida om vilka krav vi ställer för att ta med ett vin. Den måste skrivas av er. |
| 9 | Fler svarssidor, julbord och nyår | **Delvis byggd** | Julbord lagd till (vitt och orange till fisk och fläsk). Nyår skulle bli en fjärde bubbelsida, så den hoppas över. |
| 10 | Maskinläsbart datum för "pris kontrollerat" | **Bekräftad, fixad** | Datumet står nu i `<time dateTime>`. |
| 11 | Alt-text på flaskbilder | **Avfärdad** | Alla flaskbilder har alt-text med namn, årgång, typ och land. |
| 12 | OG-bilder för listsidor | **Bekräftad, fixad** | Rött, vitt, orange, bubbel, pét-nat, guiderna, druvor, länder och producenter hade ingen og:image alls. Nu får de en bild med sidans rubrik (`/og`). |
| 13 | Engelska har bara fem sidor | **Bekräftad, inte byggd** | Stämmer. Kräver översättning av listor och vinsidor; ett eget projekt. |
| 14 | IndexNow | **Bekräftad, inte byggd** | Finns inte. Skickar adresser till Bing och andra vid varje synk; det är ett utskick till en extern tjänst, så det väntar på ert ja. |
| 15 | Mätning av AI-trafik | **Bekräftad, inte byggd** | Ingen sidvisningsmätning finns. Klicken till butikerna sparar referrer-värd, så klick som kommer från t.ex. chatgpt.com syns redan där. För sidvisningar behövs Vercel Analytics eller liknande; ert val. |

## Gjort på grenen `ai-sok/korrekthet`

1. Betyg: snittet räknar inte in vårt betyg när det är 0; vinsidan skriver "Vårt betyg", "Vårt betyg och 3 besökarröster" eller "3 besökarröster" i stället för "(0)".
2. Schema: besökarnas snitt räknas rätt även utan vårt betyg; alkoholhalt som `additionalProperty` när den finns.
3. Alkoholhalt från Systembolaget (`Wine.alcohol`), låsbar som andra fält. Fylls på efter hand när synken kontrollerar vinerna (varje vin ungefär en gång i månaden). **Skriver ett nytt fält i wines.json vid nästa synk efter sammanslagning.**
4. Fyra /svar-sidor leder till guidesidorna; julbordssidan tillagd.
5. Druvsidor: indexeringsgräns tre viner.
6. `<time dateTime>` för pris kontrollerat.
7. OG-bilder för listsidor; llms.txt nämner bubbel, alkoholhalt och kontrolldatum.

## Rekommenderad ordning för resten

1. Kriteriesidan (punkt 8): ni skriver kraven, jag bygger sidan och länkar den från llms.txt och vinsidorna.
2. Mätning (15): enklast är Vercel Analytics, som visar referrer per sida.
3. IndexNow (14): liten ändring i synken när ni sagt ja.
4. Författare som Person (3): bara om ni vill ange vem som satt betygen.
5. Engelska (13): störst jobb, minst säker effekt.
