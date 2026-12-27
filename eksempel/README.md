# Lunden

[Åbn i Kontur](../Kontur.html#lunde) · [Original PNG](lunde.png) · [SVG med baggrund](lunde.svg) · [SVG uden baggrund](lunde-fritlagt.svg) · [Vejledning](../README.md)

![Den færdige SVG med lunden](lunde.svg)

Motivet afprøver både solens runde form, vingens spidser, striberne i næbbet og det lille lyse punkt i øjet. Vælg **Lunden** i menuen **Eksempel**. Kontur bruger den samme PNG i programmet og i testen. Begge SVG-filer er gemt med programmets **Gem SVG**.

| Måling | Med standardindstillinger |
| --- | --- |
| PNG fra ImageGen | 1.254 × 1.254 pixels, 897.357 byte |
| Eksporteret SVG | 8.028 byte |
| Farvegrupper | 4 inklusive baggrunden |
| Former | 14 med i alt 17 lukkede konturer |
| Knudepunkter | 216 |
| Overlap mellem silhuetter | 99,26 % |

Prøven bruger **4 farver**, **40 % udglatning**, **10 px²** som grænse for små pletter og **Bevar skarpe hjørner**. Den fritlagte udgave bruger også **Fjern baggrund**. Her er de lyse felter i blandt andet fuglens bryst og øje gennemsigtige.

[Browsertesten](../tests/roundtrip.cjs) tegner SVG’en i originalens opløsning. Den regner en pixel med i motivet, når summen af dens røde, grønne og blå kanalværdier er under 600. Overlappet er antallet af pixels i begge silhuetter divideret med antallet i mindst én af dem. Det måler silhuetten i dette ene eksempel. Farveforskelle inden i motivet kræver en separat vurdering.

## Billedets oprindelse

Lunden blev lavet med den indbyggede ImageGen i tilstanden **generér et nyt billede**, uden referencebillede. PNG-filen er gemt uændret. Den leverede opløsning og de målte farver afviger lidt fra det, der blev bedt om.

### Anvendt prompt

> Create a single original, beautifully crafted Nordic print emblem as a square 1024 x 1024 PNG for testing a raster-to-vector program. A proud Atlantic puffin facing right above three bold, sweeping ocean waves, with a round vermilion sun, one tiny four-point star and two small flying seabirds. Make the puffin's profile unmistakable, with a dramatic tapered, striped orange beak, a clear eye with a tiny white highlight, and elegant confident curves. Design the bird and sea together as a compact, near circular graphic with a strong silhouette. A midcentury Scandinavian screen-print design made from solid interlocking paper-cut shapes. Generous negative spaces and a few fine intentional details, both rounded contours and razor-sharp tips. Use exactly three perfectly flat inks: deep midnight navy #102D40, vivid vermilion orange #F45027, and sea teal #12A59C, plus the pure solid white #FFFFFF background showing through the design. Absolutely uniform solid colors and smooth crisp clean edges. Center the complete graphic with about 10% plain white margin on all four sides. No text or lettering, no external border, no texture, distress, noise, halftone, gradients, shadows, paper, mockup or photographic elements.
