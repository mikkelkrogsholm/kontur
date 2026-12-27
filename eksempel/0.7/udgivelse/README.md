# Kontur 0.7 · Udgivelsestest mod 0.5

[Hent 0.7](https://github.com/mikkelkrogsholm/kontur/releases/download/v0.7.0/Kontur.zip) · [Alle fem forsøg](maalinger.md) · [Måledata](resultat.json) · [Tre browsermotorer](browsere.json) · [Gentag testen](../../../tests/README.md#gentag-sammenligningen)

Den automatiske profil består på alle fem faste billeder i Chromium, Firefox og WebKit. De fem tidligere kontrolbilleder og fem nye motiver består også i Chromium. Havn og Kaffe fylder begge 10 % mindre end i den offentlige 0.5. På Bånd falder størrelsen 38,7 %. Lunde og Cykel er ens byte for byte.

![Alle fem originaler og de tilsvarende SVG-filer i udgivelsen](oversigt.png)

## Faste billeder

[Målingen af 0.5](../../../tests/reference-0.5.json) stammer fra den pakkede app ved Git-version `5b70692`. En ny eksport fra den tilsvarende HTML-fil gav samme resultater. Hvert motiv har sit eget krav om højst 0,1 højere farvefejl (MAE), højst 0,002 lavere strukturlighed (SSIM) og uændret eller bedre alfafejl. Målingerne bruger ti decimaler, originalstørrelse og både hvid og sort baggrund. SVG-filerne er kontrolleret for indlejrede billeder, gyldige stier, gradienthenvisninger og korrekt antal punkter.

| Chromium 151 | Punkter i 0.5 → 0.7 | Byte i 0.5 → 0.7 | Δ MAE, værste baggrund | Δ SSIM, værste baggrund | Tid i ms, 0.5 → 0.7 |
| --- | ---: | ---: | ---: | ---: | ---: |
| [Lunde](lunde.svg) | 216 → 216 | 8.028 → 8.028 | 0 | 0 | 240 → 255 |
| [Havn](havn.svg) | 483.587 → 429.394 | 5.474.106 → 4.925.258 | +0,09207 | −0,000932 | 4.413 → 5.187 |
| [Cykel](cykel.svg) | 3.106 → 3.106 | 82.040 → 82.040 | 0 | 0 | 323 → 305 |
| [Bånd](baand.svg) | 2.201 → 1.442 | 105.637 → 64.734 | +0,09506 | −0,000861 | 730 → 833 |
| [Kaffe](kaffe.svg) | 81.746 → 72.332 | 849.367 → 764.069 | +0,06012 | −0,001297 | 641 → 817 |

Havn har 5.618 færre former, og Kaffe har 899 færre. Havn indeholder stadig 53.694 former, som kan være tunge at redigere. [Kompakt](havn-kompakt.svg) giver 15.646 former og 1,80 MB. Detaljetabet er større. [Se alle fem i Kompakt](kompakt.json).

På Bånd falder antallet af gradienter fra 175 til 124 og antallet af farvestop fra 1.427 til 805. Alfafejlen falder 0,000027 på skalaen 0–255 i Chromium. De fire andre har nul alfafejl.

## Visuel kontrol

![Original, 0.5 og 0.7 ved samme forstørrelse. Ræling, genspejling og båndkant.](udsnit.png)

Den tynde ræling foran døren og højlyset i skeen er stadig synlige. Zoom ind på de [største lokale stigninger i farvefejl](lokal.png). Små lyse felter på fortøjningspælen og langs tallerkenens kant ændrer form. Skygger og bløde skift på fotografiet er synligt opdelt i flader i begge versioner.

Ved fuld størrelse falder antallet af nye spring i jævne områder fra 3.442 til 2.936 på Havn og fra 1.720 til 1.694 på Kaffe. Bånd har stadig nul. I den separate prøve med længste side på 400 px går Havn fra 2.995 til 2.924 spring, mens Bånd stiger fra 23 til 42 og Kaffe fra 4.961 til 5.116. Kontrollér derfor også slutstørrelsen i dit tegneprogram. [Skalaprøve i 0.5](skala-0.5.json) · [Skalaprøve i 0.7](skala.json).

## Opstart og browsere

Den udpakkede app blev åbnet lokalt på Linux uden netadgang eller med HTTP og HTTPS blokeret. Tiden går fra åbning af filen til aktiv **Gem SVG**. Tabellen sammenligner den første 0.7-kandidat med den færdige 0.7. Tallene er enkeltmålinger. Kvalitetstesten sammenligner den færdige 0.7 med 0.5 i hver browsermotor.

| Browsermotor | Før med Havn | Nu med Lunde | Faste billeder inden for grænserne |
| --- | ---: | ---: | ---: |
| Chromium 151.0.7922.34 | 5,25 s | 0,34 s | 5 af 5 |
| Firefox 153.0 | 35,89 s | 1,27 s | 5 af 5 |
| WebKit 26.5 | 5,14 s | 0,41 s | 5 af 5 |

0.5 og den færdige 0.7 gav tilsammen 30 gyldige eksporter. [Målinger på sort og hvid](browsere.json). Der er forskelle mellem motorerne, især ved masker og gennemsigtighed. WebKit på Linux er en anden prøve end Safari på en telefon. Havnen kan stadig vælges i menuen eller åbnes med `#havn`. I Firefox tog selve konverteringen af Havn fortsat omkring 36 sekunder.

## Fem forsøg efter udviklingsgrenen

Målet var at beskytte den samlede kvalitet siden 0.5 og bevare så stor en del af filbesparelsen som muligt. Den [første 0.7-kandidat](../forloeb.md) opfyldte målet mod 0.6. Målt direkte mod 0.5 overskred Havn, Kaffe og Fotoeffekter grænserne.

1. **R1, forkastet.** Et histogram over farvefejlen i anden farveberegning hjalp på Fotoeffekter. På Kaffe faldt SSIM med 0,00354 mod 0.5, og Havn brugte stadig for meget af farvetolerancen.
2. **R2, justeret.** Mindre spillerum for at samle eller fjerne former og den tidligere forenkling som tilvalg. Havn lå stadig 0,10428 over 0.5 i MAE.
3. **R3, beholdt som udgangspunkt.** Færre sammenlægninger af små farvefelter langs kanter. Alle fem og de fem ekstra kontrolbilleder bestod. Ved tæt tekstur var der stadig risiko for tab af struktur.
4. **R4, forkastet.** Færre ændringer i farvefordelingen, når mange pixels er en anelse lysere eller mørkere end begge naboer. Det gav ikke en pålidelig forbedring af den fine struktur.
5. **R5, udgivet.** Behold farvefordelingen fra R3. Lad i stedet tætheden af små lysforskelle begrænse kurvernes afvigelser fra konturen. På Kaffe genvandt det 0,00059 SSIM for 754 ekstra punkter og 7.235 byte i forhold til R3. De fire andre faste SVG-filer er uændrede fra R3. Ved femte forsøg var kvalitetskravene opfyldt, og de ekstra prøver bekræftede valget.

**Ekstra forenkling** er et frivilligt tilvalg, som genskaber de fem tidligere SVG-filer præcist. Det når [udviklingsmålet mod 0.6](../maalinger.md) om mindst 5 % færre punkter og byte på Havn og Kaffe. Standardprofilen sparer nu omkring 1–2 % på de to billeder mod 0.6. Den kraftigere forenkling overskrider grænserne mod 0.5. [Tal for tilvalget](ekstra.json).

Hvert forsøg omfattede `blood check`, `blood test`, `blood lint`, `./build.sh` og en gentagelse på fem ekstra kontrolbilleder. Det gav 25 faste og 25 ekstra eksporter med i alt 57,827 sekunders målt konverteringstid. Bygning, visuel kontrol og gentagne slutprøver ligger ud over den tid. Der er intet særskilt tokenregnskab for udgivelsesrunden. [Alle forsøg og tider](maalinger.json).

En ren installation med Blood 0.0.25, Node.js og Playwright bestod `npm test` med 39 Blood-tests og nul lintfund. Den genskabte den pakkede HTML-fil og de fem SVG-filer byte for byte.

## Ekstra prøver

De [fem kendte motiver fra 0.7](../../../tests/slutproeve-0.7.json) blev målt ved hvert af de fem forsøg. Stigningen i MAE på Fotoeffekter endte på 0,06780. De øvrige motiver var også inden for grænserne. [0.5](slutproeve-0.5.json) · [Udgivelsen](slutproeve.json).

Følgende fem motiver indgik kun i den nye slutprøve. Billederne blev hentet fra testmaskinens baggrunde, tegnet med den længste side på 1.080 px i Chromium med høj udglatningskvalitet og gemt som PNG før eksport i begge versioner. De har fuld dækning og nul alfafejl i begge udgaver. [Kilders filnavne, SHA-256 og resultater](nye-motiver.json).

| Motiv | Punkter i 0.5 → 0.7 | Byte i 0.5 → 0.7 | Δ MAE | Δ SSIM |
| --- | ---: | ---: | ---: | ---: |
| Sydfrankrig | 14.526 → 11.709 | 134.856 → 110.408 | +0,00829 | −0,000870 |
| Monument Valley | 13.880 → 10.780 | 136.416 → 109.654 | +0,00894 | −0,000328 |
| Skyer | 20.922 → 15.871 | 223.506 → 174.339 | +0,02287 | −0,000188 |
| Nordlys | 39.995 → 29.633 | 414.754 → 322.830 | +0,02034 | −0,000264 |
| Fuwafuwa | 3.755 → 3.755 | 95.538 → 95.538 | 0,00000 | 0,000000 |
