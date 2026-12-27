This is a Blood package (`package.blood` + `.blood` files).
Run `blood guide` for syntax/laws, `blood guide std` for typed stdlib signatures, and `blood guide list` for all topics.
Run `blood check` and `blood test` after edits (both auto-sync disk).

## Kontur

Kør `./build.sh` ved hver iteration på traceren. Det bygger programmet og måler alle fem faste billeder i `tests/billeder.json`. Læs resultaterne for hvert motiv i `build/maalinger/standard/README.md`, også når du primært arbejder på ét billede. Sammenlign både billedkvalitet og omkostningen ved at redigere SVG'en. Rapportér eventuelle tilbagegange eller afvejninger. Brug de samme testbilleder og den faste reference ved efterfølgende målinger. Specialtests kan supplere den samlede måling.

## Fast arbejdsmetode for Kontur

Hovedagenten leder udviklingen og kvalitetssikrer hver ændring. Brug som udgangspunkt én udvikler ad gangen med GPT-6.2 Sol på Medium. Brug Sol på High til en vanskelig alternativ algoritme, når der er en konkret grund. Giv udvikleren en afgrænset opgave, et isoleret arbejdsområde og den seneste godkendte version. Hovedagenten ejer integration, test, vurdering og næste opgave.

1. Fastlæg formålet, den uændrede reference og loftet for forløbet. Gem en kopi af den bedste løsning, så den kan genskabes.
2. Afprøv én begrundet ændring ad gangen. En iteration er en ændret tracer målt på alle fem billeder. En gentaget kontrol af uændret kode tæller ikke som en ny iteration.
3. Kør Blood-kontrollerne og `./build.sh`. Læs og sammenlign alle fem resultater med både referencen og den hidtil bedste version. Undersøg original og eksporteret SVG visuelt, også ved forstørrelse og på mørk og lys baggrund, hvor det er relevant.
4. Registrér farvefejl, struktur, gennemsigtighed, synlige farvetrin, filstørrelse, knudepunkter, former, gradienter og tid pr. billede. Sammenhold målene med hvor let SVG-filen er at redigere. Beskyt konturer og detaljer. Brug ingen særregler for bestemte testbilleder.
5. Hovedagenten gennemgår koden, vælger at beholde eller forkaste ændringen og skriver en kort begrundelse i forsøgsloggen. Gem en ny bedste version ved forbedring. Efter tre forsøg uden fremgang skiftes strategi.
6. Start selv næste iteration inden for det aktive mål. Giv korte statusopdateringer uden at afvente svar. Stop ved opfyldt mål, aftalt loft, reel blokering eller brugerens afbrydelse. Kør den samlede test af den valgte version, og opsummér resultater, afvejninger og begrænsninger. Ved genoptagelse læses forsøgsloggen først.

Brug det aftalte loft for hvert forløb. [Forløbet frem til 0.5](eksempel/0.5/forloeb.md) er afsluttet efter 20 iterationer med [0.4](tests/reference-0.4.json) som reference. [Udviklingsforløbet i 0.6](eksempel/0.6/forloeb.md) bruger [den låste 0.5](eksempel/0.5/resultat.json) som reference. Se [alle målingerne](eksempel/0.6/maalinger.md) og [slutprøven](eksempel/0.6/slutproeve.md). De fem særskilte kontrolbilleder er nu kendte. Vælg nye billeder før næste uafhængige slutprøve.

[0.7](eksempel/0.7/forloeb.md) er afsluttet efter 17 forsøg med [0.6](eksempel/0.6/resultat.json) som låst reference. Se [alle fem billeder for hvert forsøg](eksempel/0.7/maalinger.md) og [den uafhængige slutprøve](eksempel/0.7/slutproeve.md). De ekstra billeder i `tests/slutproeve-0.7.json` er nu kendte. Brug fem andre billeder ved næste uafhængige slutprøve.

[Udgivelsen 0.7](eksempel/0.7/udgivelse/README.md) følger efter de 17 udviklingsforsøg. Brug [den låste 0.5](tests/reference-0.5.json) i kvalitetstesten, så ændringer på tværs af versioner måles samlet. [De fem faste standardeksporter](eksempel/0.7/udgivelse/resultat.json) er også gemt. Ekstra forenkling er et særskilt tilvalg.
