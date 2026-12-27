# Sådan bruger du Kontur 0.7

[**Hent Kontur 0.7**](https://github.com/mikkelkrogsholm/kontur/releases/download/v0.7.0/Kontur.zip) · [Test på fem billeder](tests/README.md) · [Fast arbejdsmetode](AGENTS.md) · [Sammenligning med andre programmer](tests/sammenligning-0.6.md) · [Havnen i 0.2](eksempel/havn/README.md) · [Lunden](eksempel/README.md) · [Tilbage til forsiden](README.md)

Kontur laver PNG, JPG og WebP om til SVG med lukkede, redigerbare kurver. Pak ZIP-filen ud, og åbn `Kontur.html` i en nyere browser. Lunden starter automatisk. Vælg **Havnen** i menuen **Eksempel**, eller tilføj `#havn` efter filnavnet i adresselinjen. Du kan kopiere filen til en anden computer. Begge eksempler og hele programmet ligger i filen, og dine billeder behandles lokalt.

![Havnen med originalen til venstre for skyderen og SVG til højre](eksempel/0.7/udgivelse/Kontur.png)

## Fælles farvefelter i 0.7

På et billede med helt dækkende pixels kan **Flest detaljer** og **Forenkl lokalt** nu samle tilstødende farvefelter, inden konturerne tegnes. Når billedet indeholder mange små skift i lysstyrke, følger kurverne konturerne tættere. Derefter prøver Kontur at fjerne små former uden at ændre de kurver, der allerede er godkendt. Tynde streger, højlys og overlap kontrolleres i den tegnede version. Det tager lidt længere tid på billeder med mange små felter.

Funktionen er aktiv, når billedet bruger mere end 12 farvegrupper, farvegrænsen er over 128, **Lokale nuancer** er slået til og baggrunden bevares. Logoer, delvist gennemsigtige billeder og særskilt behandlede glatte farveflader går uden om dette trin. Slå **Forenkl lokalt** fra, hvis du vil sammenligne med alle lokale forenklinger deaktiveret. [Se de fem resultater](eksempel/0.7/udgivelse/oversigt.png) og [sammenlign med 0.5](eksempel/0.7/udgivelse/README.md).

**Ekstra forenkling** vises under **Forenkl lokalt**, når den aktuelle tegning kan bruge det. Tilvalget er slået fra ved start. Det samler flere små farvefelter og kan koste fine detaljer. På Havn går antallet af punkter fra 429.394 til 411.843. Kontrollér højlys og kanter med **Sammenlign**. Et nyt profilvalg eller et nyt billede slår tilvalget fra igen.

## Færre punkter i 0.6

Når du vælger **Flest detaljer** og **Forenkl lokalt**, kan Kontur nu samle små blandingsfarver langs kanterne og forenkle skjulte konturer. Det er især nyttigt på farverige illustrationer. Ved bløde overgange bliver farverne i hvert forløb tilpasset samlet. [Se forstørrelser](eksempel/0.6/udsnit.png) og [hele sammenligningen](eksempel/0.6/forloeb.md).

Til grafik med gennemsigtige kanter er det en god idé at kontrollere baggrunden på både sort og hvid og ved den størrelse, grafikken skal bruges i. Nogle små farvespring viser sig først ved nedskalering. Tegneprogrammet skal kunne læse SVG-masker.

## Bløde farveovergange i 0.5

På [Bånd](eksempel/0.5/baand.svg) er de brede farvetrin væk fra den blå bue og det orange højlys. SVG-filen er gået fra 338.663 til **105.637 byte** og fra 30.220 til **2.201 punkter**. [Sammenlign originalen med 0.4 og 0.5](eksempel/0.5/gradienter.png), eller hent [en mindre version med Kompakt](eksempel/0.5/baand-kompakt.svg). Standardeksporterne af Lunde, Havn, Cykel og Kaffe er identiske med 0.4.

Når farven ændrer sig blødt i to retninger, kombinerer Kontur vandrette farveovergange med en lodret udtoning. En fælles maske styrer silhuet og huller. På en enkel flade kan fire hjørnefarver være nok. Ved skarpe folder deles fladen op. Tynde streger kan få Kontur til at vælge almindelige konturer for hele billedet.

På Bånd kræver metoden i 0.5 175 gradienter med 1.427 farvestop. I 0.4 var tallene 272 og 550. De mange stop og brugen af masker er værd at kende, hvis du vil arbejde videre med filen i et tegneprogram. Importen skal understøtte SVG-masker. Brug **Kompakt** for færre stop, eller slå **Forenkl lokalt** fra for at bruge den traditionelle opdeling i farvefelter.

[Se alle fem billeder](eksempel/0.5/oversigt.png) · [Læs beslutningerne i de 20 forsøg](eksempel/0.5/forloeb.md) · [Se hvert billedes målinger](eksempel/0.5/maalinger.md)

## Farver og gennemsigtighed

Åbn [Bånd som PNG](tests/billeder/baand.png) med **Åbn billede**. Vælg **Sammenlign**, og brug de tre cirkler ved zoomknapperne til at se det samme billede på ternet, hvid eller sort baggrund. De påvirker kun visningen. Slå **Delvis gennemsigtighed** fra og til for at se forskellen omkring båndet og inde i åbningerne.

- Kontur prøver en lineær eller radial farveovergang med 2, 5 eller 9 stop på en sammenhængende farveflade. Passer den til hele motivet, kan en enkelt SVG-form rumme både farver og gennemsigtighed. Se [fem farver](eksempel/0.4/kontrol/spectrum.svg) og [en radial udtoning](eksempel/0.4/kontrol/radial.svg).
- Ensartet gennemsigtighed kan ligge på en gruppe. Adskilte opacitetsniveauer kan ligge i en vektormaske. En diffus glød kan blive til en selvstændig elliptisk farveovergang.
- **Forenkl lokalt** giver bløde farveskift færre punkter. Kontur undersøger farverne på begge sider af kurven og bevarer den normale præcision ved skarpe kanter. Funktionen er som udgangspunkt aktiv sammen med **Lokale nuancer** i de tre mest detaljerede profiler.

## Prøv det

1. Vælg **Havnen** i menuen øverst. Vælg **Sammenlign**, og træk skyderen hen over masten eller spejlingerne.
2. Zoom med musehjulet eller **+** og **−**. Træk i billedet for at flytte det. Tryk på **0** med fokus i billedfeltet for at vise hele billedet.
3. Klik på knappen ved siden af **SVG** for at se knudepunkter. Når mange punkter ligger tæt, viser programmet et udvalg. Zoom ind for at se flere. Markeringerne kommer aldrig med i eksporten.
4. Vælg **Åbn billede**, træk en fil ind, eller indsæt et billede med **Ctrl + V**. Kontur foreslår en profil ud fra farverne og antallet af pixels.
5. Angiv eventuelt bredden i mm. Højden følger billedets proportioner. Vælg **Gem SVG**.

## Vælg en profil

| Profil | Grupper, højst | Udglatning | Mindste areal | Brug |
| --- | ---: | ---: | ---: | --- |
| Logo | 4 | 40 % | 10 px² | Få rene flader og få punkter |
| Kompakt | 32 | 24 % | 5 px² | Mindre filer og færre små former |
| Illustration | 128 | 12 % | 2 px² | Farverig grafik og fine konturer |
| Flest detaljer | 192 | 0 % | 1 px² | Fine streger og små farveforskelle |

**Lokale nuancer** giver hver enkelt form i en farvegruppe mulighed for at få sin egen nuance eller en farveovergang. Antallet af synlige farver kan derfor være højere end antallet af grupper. Slå funktionen fra for at få én flad farve pr. gruppe. Den er tilgængelig fra 13 grupper og kræver en browser med `OffscreenCanvas` og `Path2D`.

På et motiv med bløde overgange i to retninger ændrer en farveprøve også de nærmeste nuancer, så overgangen bevares. På Bånd kan du ændre gløden særskilt. På almindelige konturer giver en farveprøve hele gruppen én farve. Rul i paletten for at se de øvrige grupper. Skift af profil eller antal farver rydder manuelle farvevalg. Pileknappen ved **Vektorisering** gendanner startindstillingerne for det aktuelle billede.

| Hvis du ser | Prøv |
| --- | --- |
| Små hak langs en bue | Øg **Udglatning** lidt, og sammenlign ved høj zoom. |
| Forsvundne detaljer | Prøv at slå **Forenkl lokalt** fra. Sænk **Fjern små pletter** og **Udglatning**. |
| Afrundede spidser | Slå **Bevar skarpe hjørner** til. |
| Uønsket ensfarvet bund | **Fjern baggrund** fjerner den mest almindelige farve langs kanten, også inde i motivet. |
| En for tung SVG | Vælg **Kompakt**, og øg eventuelt **Fjern små pletter**. |

Til stregtegninger kan du vælge **Sort/hvid** og justere tærsklen. Logoer, ikoner og illustrationer fungerer bedst. Fotos kan få synlige farvetrin. **Delvis gennemsigtighed** vises i farvetilstand, når originalen indeholder delvist gennemsigtige pixels. Ved komplekse skygger kan Kontur forenkle gennemsigtigheden. Med funktionen slået fra bruger Kontur en alfagrænse på 128. Store billeder analyseres med højst 2.048 pixels på den længste led. Eksporten bevarer originalens størrelse, når breddefeltet står tomt. Ved meget komplekse billeder kan Kontur vælge en lettere profil eller bede dig reducere detaljemængden.

Farvelag kan overlappe for at undgå lyse sprækker. Kontrollér derfor skærelinjerne separat, hvis en SVG skal bruges til laserskæring.

## Hvor bruges Blood?

| Del | Ansvar |
| --- | --- |
| [lib.blood](lib.blood) | Foreslår profil, vælger paletten og skelner blandingsfarver fra små detaljer. |
| [paint_merge.blood](paint_merge.blood) | Sammenligner et par nabofelter med én fælles farve eller én lineær gradient. |
| [rings.blood](rings.blood) | Vurderer små farvefelter ud fra den lokale kontrast, følger konturer og registrerer, hvilken form der er synlig i hver pixel. |
| [curves.blood](curves.blood) | Finder hjørner, tilpasser kubiske Bézierkurver og foreslår kortere linjer eller kvadratiske kurver. |
| [simplify.blood](simplify.blood) | Sammenligner prøvetegninger med originalen og afgør, hvilke ændringer af de færdige konturer der kan beholdes. |
| [shades.blood](shades.blood) | Bruger forskellen mellem original og prøve til at forfine kanter og farver. |
| [ramps.blood](ramps.blood) | Sammenligner lineære og radiale overgange ud fra farver og lysstyrke i de enkelte former. |
| [surface.blood](surface.blood) | Finder en fælles farveovergang for hele motivet og kontrollerer den mod originalens pixels. |
| [opacity.blood](opacity.blood) | Finder gruppers opacitet, maskens gråtoner og svage glødende områder. |
| [bands.blood](bands.blood) | Genkender glatte flader, beskytter tynde streger og deler flader ved folder. |
| [profiles.blood](profiles.blood) | Beregner farveprøver og tilpasser placering og farve af gradientstop. |
| [bilinear.blood](bilinear.blood) | Tester om fire hjørnefarver kan gengive hele den synlige flade. |
| [worker.js](web/worker.js) | Kører Blood som WebAssembly, organiserer huller, samler farveprofiler, koder kurvekommandoer og bruger browserens tegnemotor til prøverne. |
| [svg.js](web/svg.js) og [client.js](web/client.js) | Skriver SVG-filen og forbinder filåbning, brugerflade og eksport. [HTML](web/index.html) og [CSS](web/style.css) styrer opbygning og udseende. |

## Byg og test

Kør i projektmappen med Blood 0.0.25, Node.js og en WebAssembly-linker. Hvis `wasm-ld` mangler på søgestien, leder byggescriptet også efter linkeren i en lokal Rust-installation. En sti kan angives med `BLOOD_WASM_LD`.

På en ny udviklingsmaskine installerer du først testværktøjerne. Har du Chromium i forvejen, kan `CHROME_BIN` pege på programfilen i stedet for at hente en browser.

```sh
npm ci
npx playwright-core install --only-shell chromium
```

Hver gang du ændrer traceren, bygger `./build.sh` både WebAssembly og den selvstændige HTML-fil og kører derefter [alle fem billeder](tests/README.md) offline. Se forskellene pr. billede i `build/maalinger/standard/README.md` efter kørsel. Den færdige app kræver fortsat kun én HTML-fil. Cykel, Bånd og Kaffe følger med kildekoden.

```sh
./build.sh
```

Kør `npm test` for også at kontrollere Blood-koden, enhedstestene, otte [kontrolbilleder med kendte farver og gennemsigtighed](tests/fields.cjs), ti [prøver af glatte flader og små detaljer](tests/sheets.cjs), figuren med ringe og streger og den interaktive brugerflade. Kommandoen indeholder den samme bygning og alle fem målinger.

Kør `node tests/suite.cjs kompakt` for at måle alle fem med profilen Kompakt. Kør `node tests/suite.cjs uden` for at måle alle fem med både lokal forenkling og delvis gennemsigtighed slået fra. Se også [den separate sammenligning med VTracer og ImageTracerJS](tests/sammenligning-0.6.md).
