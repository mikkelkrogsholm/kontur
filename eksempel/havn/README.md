# Havnen i Kontur 0.2

[Havnen i 0.3](../0.3/havn.svg) · [Kompakt i 0.3](../0.3/havn-kompakt.svg) · [Senere sammenligning på alle fem billeder](../../tests/sammenligning.md)

[Åbn Kontur](../../Kontur.html) · [Original PNG](havn.png) · [SVG med flest detaljer](havn.svg) · [Kompakt SVG](havn-kompakt.svg) · [SVG fra Kontur 0.1](kontur-01.svg)

Havnen er en ny illustration fra den indbyggede ImageGen. Den uændrede PNG er på 1.254 × 1.254 pixels og fylder 2.767.051 byte. Motivet er valgt for at afprøve tynd rigning, små vinduer, overlappende grene, stjerner og farvede spejlinger. Begge nye filer er hentet med **Gem SVG** og indeholder vektorer uden indlejrede billeder.

![Samme tre udsnit af originalen, Kontur 0.1 og Kontur 0.2 ved 150 procent](sammenligning.png)

**Flest detaljer** giver det tætteste resultat i denne prøve. Kontur 0.2 finder 67.976 former i 192 farvegrupper med 541.567 knudepunkter, 117 lineære og 5 radiale farveovergange. Rigningen er blevet mere sammenhængende. Nogle af de tyndeste streger ser stadig ujævne ud ved høj zoom, og der er synlige farvetrin omkring månen. **Kompakt** reducerer antallet til 15.663 former og 166.321 knudepunkter.

## Sammenligning på samme PNG

Alle filer blev tegnet i Chromium ved originalens størrelse uden netforbindelse. Farvefejl og andelen af store fejl skal helst være lave. Strukturmålet skal helst ligge tæt på 1. Størrelserne er ukomprimeret SVG i decimal MB.

| Program og indstilling | Farvefejl | Struktur | Store fejl | MB |
| --- | ---: | ---: | ---: | ---: |
| Kontur 0.1 med 4 farver | 26,983 | 0,72097 | 11,750 % | 0,65 |
| Kontur 0.1 med 12 farver | 19,411 | 0,75311 | 7,035 % | 1,90 |
| Kontur 0.2 Kompakt | 9,482 | 0,90657 | 1,821 % | 2,00 |
| Kontur 0.2 Illustration | 6,433 | 0,95727 | 0,657 % | 4,86 |
| **Kontur 0.2 Flest detaljer** | **6,044** | **0,96322** | **0,580 %** | **6,21** |
| VTracer 1.1.0 standard | 13,057 | 0,83957 | 4,666 % | 5,38 |
| VTracer 1.1.0 bedste målte farvefejl (`vt-max`) | 6,781 | 0,93893 | 1,987 % | 30,82 |
| ImageTracerJS 1.2.6 standard | 18,078 | 0,82247 | 4,344 % | 6,51 |
| ImageTracerJS 1.2.6 bedste målte farvefejl (`it-192`) | 7,401 | 0,92578 | 0,738 % | 50,53 |

Farvefejlen faldt 68,9 % i forhold til den tidligere udgaves maksimum på 12 farver. Kontur blev justeret på netop denne havn. Det er en direkte sammenligning af filerne under de valgte forhold. Den afgør ikke, hvilket program der er bedst til alle motiver, ved samme filstørrelse eller efter manuel redigering. Kommercielle tjenester indgår ikke.

## Hvad måles?

- **Farvefejl** er gennemsnittet af de absolutte forskelle i rød, grøn og blå pr. kanal på skalaen 0–255.
- **Struktur** er gennemsnittet af en lokal SSIM-beregning på lysstyrke i felter på 8 × 8 pixels uden overlap. [Testkoden](../../tests/bench.cjs) angiver vægte, konstanter og kantbehandling.
- **Store fejl** er andelen af pixels med gennemsnitlig absolut kanalfejl over 50.
- Konturs profiler begrænser antallet af grupper. Med lokale nuancer kan flere former i samme gruppe have forskellige farver. En gruppe svarer derfor ikke nødvendigvis til én trykfarve.

## Kontrolprøver

Den [separate kontrolfigur](../../tests/controls.cjs) er sammensat af 64 farvede ringe og 32 skrå streger med bredder fra 1,25 til 3 pixels. Kontur modtager kun de rasteriserede pixels. Testen fandt baggrundsfarven i alle 64 huller og den forventede farve i alle 64 ringe inden for tolerancen. For hver af de 32 streger fandtes lyse pixels i alle undersøgte rækker tæt ved stregens forventede placering.

[Lunden](../README.md) giver fortsat en SVG på 8.028 byte i profilen Logo, med en farvefejl på 0,819. Ved at sænke udglatningen fra 40 % til 22 % faldt fejlen til 0,681, mens filen voksede til 12.016 byte. Det er et eksempel på afvejningen mellem størrelsen og de sidste små detaljer.

## Gentag forsøget

Følg [byggevejledningen](../../README.md). De færdige filer kan måles direkte fra projektmappen.

```sh
node tests/bench.cjs kontur-01 havn-kompakt havn
node tests/bench.cjs k-32-24-5 k-128-12-2 k-192-0-1
node tests/controls.cjs
```

Kommandoen med `k` bruger den installerede version. Slå **Forenkl lokalt** fra i Kontur for at genskabe fremgangsmåden fra 0.2. Tallene efter `k` er farvegrupper, udglatning i procent og mindste areal. [VTracer](https://github.com/visioncortex/vtracer) og [ImageTracerJS](https://github.com/jankovicsandras/imagetracerjs/blob/master/options.md) blev kørt lokalt. De er kun nødvendige, hvis du vil gentage sammenligningen. [Referencekoden](../../tests/reference.py) angiver alle ni VTracer-opsætninger. På ImageTracerJS blev standarden og tre forskellige paletstørrelser afprøvet. Navnene `vt-max` og `it-192` er lokale betegnelser for testindstillingerne.

```sh
uv pip install --target build/bench/py vtracer==1.1.0
npm install --prefix build/bench --ignore-scripts --no-audit --no-fund imagetracerjs@1.2.6
PYTHONPATH=build/bench/py python3 tests/reference.py
export NODE_PATH="$PWD/build/bench/node_modules${NODE_PATH:+:$NODE_PATH}"
node tests/bench.cjs vt vt-poster vt-photo vt-detail vt-fine vt-tight vt-max vt-ultra vt-48
node tests/bench.cjs it-default it-48 it-96 it-192
```

## Billedets oprindelse

Genereret med det indbyggede ImageGen-værktøj uden referencebilleder. Prompten var følgende.

> Use case: illustration-story. Create one stunning original, richly detailed graphic illustration for a demanding PNG-to-SVG vectorization test, square full-bleed high-resolution PNG. A Danish fishing harbour at blue hour, seen from across the water. A striking coral-red and cream fishing cutter, large and unmistakable in the foreground facing left with beautiful curved hull, black tyre fenders with tiny round holes, deck lights, fine taut crisscross rigging, mast, pennants, lifering and cabin windows. Behind it a row of charming colourful Nordic gabled houses with differently painted facades, little window panes, potted flowers and stepped roofs. A slender striped lighthouse on the right, a radiant large golden moon in a deep indigo sky crowded with small stars and a few swooping gulls. Small boats and a richly patterned mosaic of many tapered multicolour reflections on the dark blue water. A foreground corner of wildflowers, leaves and a mooring post with rope. Strong big masses and calm negative space as well as many hundreds of tiny, precise, individually drawn details at different scales. Sophisticated, joyful contemporary Danish travel-poster art, polished vector illustration with beautiful clean silhouettes, varying fine line widths, nested cutouts, sharp corners and flowing curves. Use a complex harmonious palette of about 25 distinct bold flat colours: saturated navy, petrol, cobalt, periwinkle, sky blue, turquoise, emerald, seafoam, dark green, chartreuse, ochre, tangerine, saffron yellow, peach, scarlet, hot pink, blush, lilac, plum, lavender, cream and white, plus distinct shadow shades. Crisp edges, solid color fills, intentionally fine lines only a few pixels thick. No text, numbers, lettering, branding, watermark, signature or border. No artificial noise, grain, paper texture, mockup or photographic effects. Entire image is just the artwork.
