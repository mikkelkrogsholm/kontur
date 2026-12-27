# Fem faste billeder til Kontur

[Programmet](../Kontur.html) · [VTracer og ImageTracerJS på alle fem](sammenligning-0.6.md) · [Alle fem SVG-filer i 0.7](../eksempel/0.7/udgivelse/oversigt.png) · [Reference fra version 0.2](reference-0.2.json) · [Sådan bygger du](../README.md#byg-og-test)

Ved hver iteration kører `./build.sh` hele prøven. Se altid på resultaterne for hvert billede. En gennemsnitsværdi kan skjule tab af små bogstaver, tynde streger eller gennemsigtighed.

## Udgivelsen 0.7

[De fem billeder](../eksempel/0.7/udgivelse/oversigt.png) · [Forstørrede udsnit](../eksempel/0.7/udgivelse/udsnit.png) · [Resultater og valg](../eksempel/0.7/udgivelse/README.md) · [Tidligere udviklingsforsøg](../eksempel/0.7/forloeb.md)

`npm test` tester først Blood-koden og bygger programmet med `./build.sh`. Derefter sammenligner [kvalitetskontrollen](quality.cjs) hvert motiv med [den offentlige 0.5 med ti decimaler](reference-0.5.json). Den tillader højst 0,1 mere gennemsnitlig farvefejl, højst 0,002 lavere SSIM og ingen forøgelse af alfafejlen. Grænserne gælder både på sort og hvid. Den færdige SVG må ikke indeholde indlejrede billeder. Andre prøver dækker blandt andet huller, tynde streger, bratte farveskift, gradienter, offlinebrug og eksport.

### Gentag sammenligningen

Efter `npm test` kan du genskabe 0.5 fra den faste Git-version og kontrollere alle fem målinger. Scriptet tjekker HTML-filens SHA-256. Kør fra projektets rod.

```sh
mkdir -p build/release07/05
git show 5b70692:Kontur.html > build/release07/05/Kontur.html
node tests/suite.cjs reference 0.5
node tests/quality.cjs build/maalinger/reference-0.5/resultat.json build/maalinger/standard/resultat.json
node tests/inspect.cjs
node tests/suite.cjs ekstra
node tests/suite.cjs kompakt
```

De to sidste kommandoer måler alle fem med henholdsvis **Ekstra forenkling**, hvor tilvalget er tilgængeligt, og **Kompakt**. Udgivelsesgrænserne gælder den automatiske profil.

### Fem ekstra kontrolbilleder

[De ekstra PNG-filer](slutproeve-0.7.json) blev holdt ude af de første 17 forsøg og indgik i [den oprindelige slutprøve](../eksempel/0.7/slutproeve.md). I udgivelsesrunden var motiverne kendt. Filerne følger ikke med projektet. Ret om nødvendigt stierne til lokale kopier med samme SHA-256.

```sh
node tests/suite.cjs slutproeve 0.5
node tests/suite.cjs slutproeve
node tests/quality.cjs build/maalinger/slutproeve-0.5/resultat.json build/maalinger/slutproeve/resultat.json
```

I [skalaprøven](scale.cjs) sættes den længste side til 400 pixels. Tallet for spring kan sammenlignes på tværs af versionerne ved denne størrelse. Det er en anden prøve end målingen ved fuld opløsning.

## Målinger i 0.6

[Afgørelser](../eksempel/0.6/forloeb.md) · [Målinger](../eksempel/0.6/maalinger.md) · [Slutprøve](../eksempel/0.6/slutproeve.md) · [Sammenligning med andre programmer](sammenligning-0.6.md)

## Resultat fra 0.5 med glatte farveflader

[Måledata fra 0.5](../eksempel/0.5/resultat.json) · [Alle 100 målinger](../eksempel/0.5/maalinger.md) · [Beslutninger i de 20 forsøg](../eksempel/0.5/forloeb.md) · [0.4 som reference](reference-0.4.json) · [Programmet med Bånd åbent](../eksempel/0.5/Kontur.png)

På **Bånd** falder filstørrelsen 68,8 %, antallet af knudepunkter 92,7 % og antallet af gradienter 35,7 %. Den gennemsnitlige farvefejl på hvid falder 33,5 %. I de bløde farveskift falder fejlen 55,0 %. Lunde, Havn, Cykel og Kaffe har identiske SVG-filer i 0.4 og 0.5. Den nye metode blev valgt automatisk på ét af de fem motiver.

| Motiv og eksport | Punkter | Former | Byte | Gradienter | Farvestop | Nye spring | Farvefejl på hvid ↓ | Struktur på hvid ↑ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [Lunde](../eksempel/0.5/lunde.svg) | 216 | 14 | 8.028 | 0 | 0 | 0 | 0,819 | 0,99092 |
| [Havn](../eksempel/0.5/havn.svg) | 483.587 | 59.312 | 5.474.106 | 115 | 230 | 3.442 | 5,973 | 0,96411 |
| [Cykel](../eksempel/0.5/cykel.svg) | 3.106 | 35 | 82.040 | 0 | 0 | 0 | 4,592 | 0,95918 |
| [Bånd i 0.4](../eksempel/0.4/baand.svg) | 30.220 | 868 | 338.663 | 272 | 550 | 25.461 | 1,895 | 0,97283 |
| [Bånd i 0.5](../eksempel/0.5/baand.svg) | 2.201 | 176 | 105.637 | 175 | 1.427 | 0 | 1,260 | 0,99079 |
| [Bånd i 0.5 med Kompakt](../eksempel/0.5/baand-kompakt.svg) | 1.150 | 115 | 56.758 | 114 | 692 | 0 | 1,393 | 0,98988 |
| [Kaffe](../eksempel/0.5/kaffe.svg) | 81.746 | 9.268 | 849.367 | 18 | 36 | 1.720 | 3,934 | 0,92835 |

Båndets farvefejl på **sort** falder fra 2,287 til 1,637, strukturscoren stiger fra 0,93724 til 0,95463, og alfafejlen falder fra 1,4780 til 1,2590. Gennemsigtigheden i den diffuse glød er fortsat en tilnærmelse. De øvrige fire har alfafejl nul. [Kompakt på alle fem](../eksempel/0.5/kompakt.json) viser også, hvorfor de enkle logoer normalt bør beholde Logo. De fylder mere med Kompakt.

![Samme bånd i PNG, Kontur 0.4 og Kontur 0.5 med udsnit på sort](../eksempel/0.5/gradienter.png)

**Farvetrin** måles som nye store spring mellem nabopixels. Et felt på 5 × 5 i PNG-filen skal have alfa mindst 240. Den største afvigelse fra midterpixel i en RGB-kanal skal være 2–10 på hvid. Målingen tæller et spring mod højre eller ned, hvis den største kanalforskel går fra højst 3 i PNG til mindst 10 i SVG. Der er 1.245.478 undersøgte par på Bånd. **Lokal farvefejl** er gennemsnittet af de absolutte kanalfejl i felternes midterpixels. Et ensfarvet felt kan have nul spring og stadig være forkert. Derfor vurderes de to mål sammen med helheden.

**Nedskalering** er en særskilt prøve for synlige samlinger mellem lag. [Målingen ved 400 px](scale.cjs) undersøger tre pixels i lodret retning, når de alle har alfa mindst 240 i originalen. Den største absolutte anden differens i en farvekanal må være højst 5 i originalen. Testen tæller værdier over 10 i SVG. Ud af 63.856 målesteder på Bånd går antallet fra [4.980 i 0.4](../eksempel/0.5/skala-0.4.json) til [23 i 0.5](../eksempel/0.5/skala.json) og [28 med Kompakt](../eksempel/0.5/skala-kompakt.json). Denne kontrol og målingen i fuld størrelse har forskellige kriterier.

**Redigering** kræver færre konturer, men flere stop pr. gradient. Den normale eksport på Bånd har 1.427 stop inklusive glød og maske. Maskerne skal være understøttet af det program, der læser SVG-filen. Farvevælgeren i Kontur ændrer beslægtede farver og bevarer stop og gennemsigtighed. Browserprøven genskaber den oprindelige fil byte for byte efter en farveændring og tilbagestilling.

**Supplerende prøver** dækker ti [konstruerede flader](sheets.cjs). En [enkel flade](../eksempel/0.5/kontrol/plane.svg) kræver 16 punkter og tre gradienter, inklusive masken. [To adskilte felter](../eksempel/0.5/kontrol/islands.svg) deler gradienter uden at farve mellemrummet. Ved [en tynd blå streg](../eksempel/0.5/kontrol/blue.svg) vælges almindelige konturer. Det koster flere punkter og bevarer stregen. Se [alle ti resultater](../eksempel/0.5/kontrol/metrics.json).

![Alle fem originaler og de tilsvarende SVG-filer fra 0.5](../eksempel/0.5/oversigt.png)

## Resultat fra 0.4 med farveovergange og gennemsigtighed

[Måledata fra 0.4](../eksempel/0.4/resultat.json) · [Punkter og byte i alle 21 kørsler](../eksempel/0.4/forloeb.md) · [Sammenligning med andre programmer](sammenligning-0.4.md) · [Programmet med Bånd åbent](../eksempel/0.4/Kontur.png)

Hver pil går fra 0.3 til 0.4. Filstørrelsen gælder den gemte, ukomprimerede SVG. Knudepunkterne omfatter også konturer i masker og eventuelle former bag motivet.

| Motiv og eksport | Knudepunkter | Byte | Former i 0.4 | Farvefejl på hvid ↓ | Struktur på hvid ↑ |
| --- | ---: | ---: | ---: | ---: | ---: |
| [Lunde](../eksempel/0.4/lunde.svg) | 216 → 216 | 8.028 → 8.028 | 14 | 0,819 → 0,819 | 0,99092 → 0,99092 |
| [Havn](../eksempel/0.4/havn.svg) | 484.460 → 483.587 | 5.580.802 → 5.474.106 | 59.312 | 5,973 → 5,973 | 0,96411 → 0,96411 |
| [Cykel](../eksempel/0.4/cykel.svg) | 3.106 → 3.106 | 82.040 → 82.040 | 35 | 4,592 → 4,592 | 0,95918 → 0,95918 |
| [Bånd](../eksempel/0.4/baand.svg) | 33.229 → 30.220 | 369.609 → 338.663 | 868 | 3,005 → 1,895 | 0,97240 → 0,97283 |
| [Kaffe](../eksempel/0.4/kaffe.svg) | 81.860 → 81.746 | 864.091 → 849.367 | 9.268 | 3,935 → 3,934 | 0,92830 → 0,92835 |

Lunde og Cykel er identiske byte for byte. Havn er stadig tung at redigere. [Havn med profilen Kompakt](../eksempel/0.4/havn-kompakt.svg) fylder 1,88 MB og viser færre detaljer. Hver af de fem standardeksporter har uændrede eller bedre mål for billedkvalitet, punkter, former og byte ved rapportens præcision. Køretiden varierer. Bånd tog 1,43 sekunder mod 1,32 sekunder i den gemte måling fra 0.3.

### Hvor meget af gennemsigtigheden er bevaret?

Bånd er det eneste af de fem motiver med delvis gennemsigtighed i originalen. På **sort baggrund** faldt farvefejlen fra 4,781 til 2,287. Strukturscoren steg fra 0,63946 til 0,93724. Den gennemsnitlige alfafejl faldt fra 6,2056 til 1,4780 på skalaen 0–255. For de øvrige fire motiver er alfafejlen nul, og tallene på sort og hvid er ens.

![Bånd som original, i 0.3 og i 0.4. Nederst er den svage glød fremhævet ved at gange alfakanalen med otte.](../eksempel/0.4/baand-sammenligning.png)

Den svage glød i PNG-filen bliver til en elliptisk farveovergang med otte stop. Den gengiver ikke alle de små ujævnheder i gløden. I selve båndet er der stadig synlige trin mellem farveområderne, især omkring den øverste bue og det orange højlys. Figuren kan gendannes med `node tests/opacity-preview.cjs`. Den forstærkede visning indgår kun i figuren.

### Kontrol med kendte farver og gennemsigtighed

[Otte supplerende tests](fields.cjs) tegner hver en figur på 256 × 192 pixels, vektoriserer den og tegner SVG’en igen. De fem første eksporteres som ét rektangel med en SVG-gradient. Hverken farveprøver eller stop tæller som knudepunkter. I disse otte prøver forblev alle helt gennemsigtige pixels gennemsigtige.

| Kontrol og SVG | Stop | Punkter | Byte | Alfafejl |
| --- | ---: | ---: | ---: | ---: |
| [To farver](../eksempel/0.4/kontrol/linear.svg) | 2 | 4 | 421 | 0 |
| [Fem farver](../eksempel/0.4/kontrol/spectrum.svg) | 5 | 4 | 546 | 0 |
| [Farve og alfa på skrå](../eksempel/0.4/kontrol/alphaColor.svg) | 2 | 4 | 462 | 0,120 |
| [Lineær udtoning](../eksempel/0.4/kontrol/fade.svg) | 2 | 4 | 446 | 0 |
| [Radial udtoning](../eksempel/0.4/kontrol/radial.svg) | 2 | 4 | 463 | 0,013 |
| [Halvgennemsigtig ramme med hul](../eksempel/0.4/kontrol/ring.svg) | 0 | 8 | 247 | 0 |
| [To adskilte opaciteter](../eksempel/0.4/kontrol/multiple.svg) | 0 | 16 | 523 | 0 |
| [Dækkende og gennemsigtig flade](../eksempel/0.4/kontrol/mixed.svg) | 0 | 16 | 512 | 0 |

[Alle kontrolmål](../eksempel/0.4/kontrol/metrics.json) · [Tilpasning af farver](../ramps.blood) · [Hele farveflader](../surface.blood) · [Gennemsigtighed](../opacity.blood) · [Kurvetilpasning](../curves.blood)

## De fem originaler og referencen fra 0.2

[Oversigt fra 0.2](billeder/oversigt-0.2.png)

| Original | Hvad skal vi holde øje med? | Punkter i 0.2 | Former | Heraf højst 3 × 3 px |
| --- | --- | ---: | ---: | ---: |
| [Lunde](../eksempel/lunde.png) | Store ensfarvede flader, glatte buer, næb og øje | 216 | 14 | 0 |
| [Havn](../eksempel/havn/havn.png) | Rigning, sprosser, refleksioner og overlappende farvelag | 541.567 | 67.976 | 32.615 |
| [Cykel](billeder/cykel.png) | Eger, bogstaver, huller og flettet kurv | 3.106 | 35 | 0 |
| [Bånd](billeder/baand.png) | Flydende farveovergange, åbninger og halvtransparente kanter | 43.038 | 887 | 389 |
| [Kaffe](billeder/kaffe.png) | Rigtigt fotografi med porcelæn, blankt metal og årer i træet | 92.594 | 10.146 | 6.426 |

## Resultat fra 0.3 med lokal forenkling

[Måledata fra 0.3](../eksempel/0.3/resultat.json) · [Se billederne](../eksempel/0.3/oversigt.png) · Kontrol med de nye funktioner slået fra (`node tests/suite.cjs uden`)

| Motiv og eksport | Punkter i 0.3 | Former i 0.3 | Byte i 0.2 → 0.3 | Besparelse | Farvefejl på hvid i 0.2 → 0.3 | Struktur på hvid i 0.2 → 0.3 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [Lunde](../eksempel/0.3/lunde.svg) | 216 | 14 | 8.028 → 8.028 | 0 % | 0,819 → 0,819 | 0,99092 → 0,99092 |
| [Havn](../eksempel/0.3/havn.svg) | 484.460 | 59.312 | 6.213.823 → 5.580.802 | 10,2 % | 6,044 → 5,973 | 0,96322 → 0,96411 |
| [Cykel](../eksempel/0.3/cykel.svg) | 3.106 | 35 | 82.040 → 82.040 | 0 % | 4,592 → 4,592 | 0,95918 → 0,95918 |
| [Bånd](../eksempel/0.3/baand.svg) | 33.229 | 879 | 461.501 → 369.609 | 19,9 % | 3,008 → 3,005 | 0,97211 → 0,97240 |
| [Kaffe](../eksempel/0.3/kaffe.svg) | 81.860 | 9.268 | 967.492 → 864.091 | 10,7 % | 3,955 → 3,935 | 0,92789 → 0,92830 |

Havnen har 8.664 færre former og 57.107 færre punkter. De helt små former på højst 3 × 3 pixels faldt fra 32.615 til 24.141. Filen er stadig tung at redigere. [Kompakt](../eksempel/0.3/havn-kompakt.svg) fylder 1,92 MB med mindre detaljering. På båndet stammer besparelsen især fra kortere kurver. Den store forskel mellem hvid og sort baggrund består. Strukturscoren på sort gik fra 0,63920 til 0,63946.

Ingen af de registrerede billedmål blev dårligere på de fem billeder i forhold til 0.2. Prøvetegningerne tager tid. Havnen tog omtrent 4,3 sekunder mod 2,9 med funktionen slået fra i to lokale kørsler. Når funktionen er slået fra, matchede alle fem eksporter de gemte 0.2-filer byte for byte i testbrowseren.

### Hvad Kontur måler undervejs

1. [Farvefelter](../rings.blood) på op til ni pixels kan skifte til en tilstødende farve, hvis den forklarer de oprindelige pixels godt nok. Kontrasten i et område på 5 × 5 pixels indgår i vurderingen. Hver pixel skal ligge inden for grænsen. Dette er et skøn før kurvetilpasning.
2. [Kurvetilpasningen](../curves.blood) foreslår en kortere linje eller en kvadratisk Bézierkurve mellem to faste punkter. En ekstra [farvejustering](../shades.blood) kompenserer for, at smalle former kun dækker en del af en pixel.
3. [Tegnemotoren](../web/worker.js) tegner de aktuelle lag med farver og gradienter og laver prøver med små former udeladt og kurvestykker udskiftet. [Blood](../simplify.blood) vurderer ændringerne lokalt mod originalen og kontrollerer også nabopixels og alfa. Forslagene prøves i grupper, og de resterende forslag kontrolleres igen. Målingerne er ved analyseopløsningen og kan overse forskelle ved høj zoom.
4. Metoden er aktiv ved flere end 12 faktiske farvegrupper med **Lokale nuancer** og **Forenkl lokalt** slået til. Lunden og cyklen bruger **Logo** og følger den hidtidige kode.

## Tidlige forsøg med udgangspunkt i 0.2

Alle tre varianter bruger samme ændring på alle fem billeder med lokal forenkling slået fra.

- 15 procentpoint mere udglatning (`node tests/suite.cjs smooth 15`) reducerede antallet af punkter på cyklen med 26 %, men farvefejlen steg fra 4,592 til 6,223. På båndet steg fejlen kun fra 3,008 til 3,010.
- 3 px² højere grænse for små pletter (`node tests/suite.cjs noise 3`) gav 30.823 færre former i havnen. Den lokale strukturscore faldt fra 0,96322 til 0,93042.
- Sammenlægning med en nærliggende farve (`node tests/naerfarve.cjs`) prøver at bevare små detaljer med stor kontrast. [Blood-forsøget](naerfarve.patch) undersøger sammenhængende områder på op til ni pixels. Det vælger en tilstødende, dækkende farve og begrænser den arealvægtede farveforskel.

| Motiv | Punkter før → efter sammenlægning | Filstørrelse | Farvefejl på hvid før → efter |
| --- | ---: | ---: | ---: |
| Lunde | 216 → 216 | Uændret | 0,819 → 0,819 |
| Havn | 541.567 → 445.041 | −17,5 % | 6,044 → 6,225 |
| Cykel | 3.106 → 3.106 | Uændret | 4,592 → 4,592 |
| Bånd | 43.038 → 40.726 | −4,5 % | 3,008 → 3,008 |
| Kaffe | 92.594 → 69.586 | −25,4 % | 3,955 → 4,387 |

Sammenlægning alene gav en stor besparelse, men farvefejlen på kaffen steg 10,9 %. I 0.3 er der valgt en mere forsigtig fremgangsmåde med lokal kontrol. Version 0.3 brugte stadig en alfagrænse på 128.

## Sådan foregår en måling

1. [Testen](suite.cjs) kontrollerer de fem originalers filindhold mod [listen](billeder.json) og den låste reference. Den starter det byggede program offline i Chromium, indlæser hver fil gennem filvælgeren og bruger Konturs eget profilvalg.
2. Testen henter **Gem SVG**, kontrollerer størrelse og vektorgeometri og tegner filen i originalens opløsning. [Målekoden](metrics.cjs) sammenligner billedet med originalen på hvid og sort baggrund. Skærmbilledet bruges kun til visuel kontrol.
3. [Rapporten](report.cjs) viser ændringer siden version 0.2, 0.3, 0.4 og den seneste kørsel med samme indstilling. Hver variant har sin egen mappe med SVG-filer, oversigt, måledata og historik. Referencen bliver aldrig overskrevet af en kørsel.
4. Hvis én konvertering fejler, prøves de resterende billeder stadig, og kommandoen melder fejl. En kvalitetsændring står i rapporten til vurdering. En afvejning betyder, at mindst ét mål blev bedre og et andet dårligere.

**Farvefejl** er gennemsnittet af absolutte kanalfejl fra 0 til 255. **Struktur** er lokal SSIM på lysstyrke i felter på 8 × 8 pixels. Højere er bedre. **Store fejl** er andelen af pixels med gennemsnitlig kanalfejl over 50. **Alfafejl** er den gennemsnitlige absolutte forskel i gennemsigtighed. Vurderingen inddrager også den kvadratiske middelfejls kvadratrod, antal former, punkter og byte. Små former tælles på den eksporterede kurves afgrænsning i originalens pixelmål. Tiden til aktiv gemmeknap varierer med maskinens belastning.

De fem billeder er et udviklingssæt. Placeringer i forhold til andre værktøjer kræver også en uafhængig prøve med hidtil usete billeder.

## Gentag forsøgene

Fra projektmappen kører `npm test` alle fem billeder sammen med de øvrige tests, herunder [kontrolfiguren](controls.cjs) med 64 ringe og 32 streger. Følgende kommandoer kører standardmålingen, profilen Kompakt, en måling uden lokal forenkling og delvis gennemsigtighed samt tre separate forsøg. Det sidste kræver `patch` og bygger i en midlertidig kopi.

```sh
./build.sh
node tests/suite.cjs kompakt
node tests/scale.cjs build/maalinger/standard build/maalinger/kompakt
node tests/suite.cjs uden
node tests/suite.cjs smooth 15
node tests/suite.cjs noise 3
node tests/naerfarve.cjs
```

Genskab figuren med original og to versioner af Bånd med `node tests/gradients-preview.cjs`. De frosne eksempler er grundlaget for figuren. Se også [den separate sammenligning med andre programmer](sammenligning-0.5.md).

## Billedkilder

[Lunden](../eksempel/README.md) og [havnen](../eksempel/havn/README.md) er programmets to indbyggede eksempler. Cyklen og båndet er nye, uændrede PNG-filer genereret med indbygget ImageGen uden referencebilleder. Kaffefotografiet er taget af Rachel Michetti og frigivet som CC0 ifølge [scikit-image](https://scikit-image.org/docs/stable/api/skimage.data.html#skimage.data.coffee). [Originalfilen fra version 0.24.0](https://raw.githubusercontent.com/scikit-image/scikit-image/v0.24.0/skimage/data/coffee.png) ligger lokalt, så testene kan køre offline.

### Prompt til cyklen

> Use case: illustration-story. Create a brand new, exceptionally well drawn monochrome ink logo for an imaginary Danish bicycle repair shop, horizontal 3:2 PNG. Straight side elevation of a classic Danish black city bicycle, step-through steel frame, fine true circular wheels with many delicate individually drawn straight spokes, hubs, a chainring with holes, chain guard, mudguards, pedals, small saddle with a spring, rear parcel carrier. A woven handlebar basket and a handful of little daisy flowers add a delicate organic touch. Top-centred, in large strong, slightly arched vintage lettering set exactly "CYKELVÆRK". Beneath the bicycle, straight smaller widely tracked clean lettering exactly "KØBENHAVN". Two small four-point stars flanking the lower word. These are the only words. An original, professional, beautifully composed black ink typographic mark on pure opaque white, perfectly flat orthographic graphic, printed with only black. High contrast, hard, clean edges, a few very fine tapered lines. Leave a plain white margin around ALL ink, bicycle and all letters fully contained. No simulated print distress, no paper texture, no gray washes, no shadows, no photographic context, no extra brand or signature.

### Prompt til båndet med gennemsigtig baggrund

> Use case: logo-brand. Design a single exquisite abstract three-dimensional folded ribbon knot in the shape of an elegant asymmetrical trefoil, a modern digital brand symbol. Standalone cutout on an entirely transparent PNG canvas. One broad satin band weaves under and over itself in a continuous loop, with three clear generous openings that are completely transparent through the symbol. Sculptural flowing, perfectly smooth curves and knife-edge folds. Dramatic smooth color gradients from cyan to rich cobalt to deep violet, then electric magenta, coral pink to glowing apricot at one small highlight. Soft, long, continuous transitions within each band. Crisp outer edge. Use soft internal shading where the ribbon overlaps itself to show depth. Entire symbol fully in frame, centered, substantial clear margin all around. Square format. It should look like high-end polished gradient vector icon artwork, with precise silhouettes and no microtexture. No text, no lettering, no background, no drop shadow, no ground, no pedestal, no border, no container, no pattern.
