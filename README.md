<p align="center">
  <img src="docs/kontur.png" alt="Kontur · Fra pixels til kurver. PNG, JPG og WebP til SVG." width="100%">
</p>

<p align="center">
  <strong>Lav et billede om til en redigerbar SVG direkte i browseren.</strong><br>
  Hele programmet ligger i én HTML-fil. Dine billeder bliver på din computer.
</p>

<p align="center">
  <a href="https://github.com/mikkelkrogsholm/kontur/raw/refs/heads/main/Kontur.zip"><img src="docs/hent.svg" alt="Hent Kontur 0.5 som zip-fil" width="230" height="50"></a>
</p>

<p align="center">
  <a href="#prøv-kontur">Kom i gang</a>　·　<a href="#fra-png-til-svg">Før og efter</a>　·　<a href="VEJLEDNING.md">Vejledning</a>　·　<a href="#byg-og-test">Byg selv</a>
</p>

> [!NOTE]
> Denne gren indeholder **Kontur 0.7**. [Hent udviklingsudgaven](Kontur.zip) eller [se de 17 forsøg](eksempel/0.7/forloeb.md). Den stabile udgave ligger på [main](https://github.com/mikkelkrogsholm/kontur).

## Færre former at redigere i 0.7

Se på redningskransen, rælingen og genspejlingen i skeen. Kontur undersøger nu, om to nabofelter kan dele en farve eller gradient, før den tegner kanten mellem dem. Når kurverne er på plads, prøver den at undvære små former og sætter dem tilbage, hvis en vigtig detalje tager skade.

| Automatisk profil | Former sparet | Punkter i 0.6 → 0.7 | Færre punkter | SVG i 0.6 → 0.7 | Færre byte |
| --- | ---: | ---: | ---: | ---: | ---: |
| [Havn](eksempel/0.7/havn.svg) | 4.410 | 434.344 → **411.843** | 5,18 % | 4,98 → **4,72 MB** | 5,27 % |
| [Kaffe](eksempel/0.7/kaffe.svg) | 888 | 73.405 → **69.041** | 5,95 % | 777 → **728 kB** | 6,22 % |

![Originalen, 0.6 og 0.7 i samme forstørrelse. Rælingen på båden, skeens højlys og båndets kant.](eksempel/0.7/udsnit.png)

Havn og Kaffe tager længere tid at beregne og har lidt højere farvefejl. Der er færre bratte farvespring på begge billeder. Lunde, Cykel og Bånd giver byte for byte samme SVG som i 0.6. [Sammenlign alle fem](eksempel/0.7/oversigt.png) og [se målingerne](eksempel/0.7/maalinger.md).

## Hvad er blevet lettere i 0.6?

På havnen bruger Kontur færre punkter, hvor en anden farve dækker kurven, eller hvor to nuancer ligger tæt. På båndet beregnes farvestoppene sammen, så der kan fjernes stop uden at flytte enderne. Lunden og cyklen giver identiske SVG-filer i de to udgaver.

| Automatisk profil | Punkter i 0.5 | Punkter i 0.6 | Størrelse i 0.5 | Størrelse i 0.6 |
| --- | ---: | ---: | ---: | ---: |
| [Havn](eksempel/0.6/havn.svg) | 483.587 | **434.344** | 5,47 MB | **4,98 MB** |
| [Kaffe](eksempel/0.6/kaffe.svg) | 81.746 | **73.405** | 849 kB | **777 kB** |
| [Bånd](eksempel/0.6/baand.svg) | 2.201 | **1.442** | 106 kB | **65 kB** |

![Originalen, 0.5 og 0.6 i samme forstørrelse. Læg mærke til de tynde rælinger ved redningskransen og båndets kant på mørk baggrund.](eksempel/0.6/udsnit.png)

Filernes størrelse er målt uden komprimering. Havn og Kaffe har stadig mange små former. Alle tre motiver har en lidt større gennemsnitlig farvefejl end i 0.5. [Se de præcise målinger](eksempel/0.6/maalinger.md) og [sammenlign med VTracer og ImageTracerJS](tests/sammenligning-0.6.md).

## Prøv Kontur

Pak [Kontur.zip](https://github.com/mikkelkrogsholm/kontur/raw/refs/heads/main/Kontur.zip) ud, og dobbeltklik på **Kontur.html**. Når filen er hentet, kan du slå nettet fra. Havnen og lunden følger med.

1. **Træk et billede ind.** Kontur foreslår en profil ud fra motivets farver og detaljer.
2. **Træk skyderen hen over billedet.** Vælg *Sammenlign*, og zoom ind på en fin streg eller et farveskift. Skift mellem hvid, sort og tern for at kontrollere gennemsigtigheden.
3. **Gem din SVG.** Tilpas farverne og angiv eventuelt en bredde i millimeter. Du kan arbejde videre med kurverne i et tegneprogram.

<p align="center">
  <img src="eksempel/0.5/Kontur.png" alt="Kontur med originalen til venstre for skyderen og de vektoriserede kurver til højre. Farveprøverne styrer beslægtede nuancer." width="100%">
</p>

## Fra PNG til SVG

### Den stabile version 0.5

Følg den blå bue fra turkis til violet. I 0.4 blev overgangen delt i synlige farvetrin. I 0.5 arbejder flere gradienter sammen på tværs af en fælles silhuet. Nederst kan du sammenligne den samme fold på sort baggrund.

![Båndet som PNG, SVG fra 0.4 og SVG fra 0.5. Nederst ses et udsnit i original størrelse.](eksempel/0.5/gradienter.png)

| Bånd | [Kontur 0.4](eksempel/0.4/baand.svg) | [Kontur 0.5](eksempel/0.5/baand.svg) | [0.5 · Kompakt](eksempel/0.5/baand-kompakt.svg) |
| --- | ---: | ---: | ---: |
| Filstørrelse | 338,7 kB | **105,6 kB** | 56,8 kB |
| Knudepunkter | 30.220 | **2.201** | 1.150 |
| Gradienter | 272 | **175** | 114 |
| Farvestop | 550 | 1.427 | 692 |
| Farvefejl på hvid ↓ | 1,895 | **1,260** | 1,393 |

På dette motiv er standardfilen **69 % mindre** og har **93 % færre punkter**. Den bruger flere farvestop og kræver et tegneprogram med understøttelse af SVG-masker. Prøv selv med [den originale PNG](tests/billeder/baand.png).

## Hvilken profil passer til billedet?

| [Lunde](eksempel/0.5/lunde.svg) | [Havn](eksempel/0.5/havn.svg) | [Cykel](eksempel/0.5/cykel.svg) |
| :---: | :---: | :---: |
| <img src="eksempel/lunde.png" width="252" alt="Lunde med rene turkise og mørkeblå flader"> | <img src="eksempel/havn/havn.png" width="252" alt="Fiskekutter og farverige huse i en havn om natten"> | <img src="tests/billeder/cykel.png" width="252" alt="Cykel med håndtegnet skrift og tynde eger"> |
| Logo · 216 punkter | Flest detaljer · 483.587 punkter | Logo · 3.106 punkter |

- **Logo** passer til enkle farveflader, skrift og stregtegninger.
- **Kompakt** holder filen lille. På havnen sænker den filstørrelsen fra 5,47 til [1,88 MB](eksempel/0.5/havn-kompakt.svg) og fjerner nogle af de fineste detaljer.
- **Illustration** er til farverig grafik med mange små konturer.
- **Flest detaljer** bevarer fine farveforskelle. Prøv den til komplekse tegninger og bløde overgange.

[Se alle fem originaler og eksporter](eksempel/0.5/oversigt.png) · [Læs om farver, konturer og gennemsigtighed](VEJLEDNING.md)

## Inde i Kontur

[Blood](https://blood-lang.org/) finder farveområderne, følger konturerne og tilpasser Bézierkurver og gradienter. Koden kører som WebAssembly i en separat browsertråd. JavaScript håndterer brugerfladen, prøvetegninger og [SVG-eksporten](web/svg.js). SVG-filen indeholder vektorformer, farver og eventuelle masker. Den oprindelige PNG bliver ikke lagt ind i filen.

<details>
<summary><strong>Hvordan finder Kontur en god kurve?</strong></summary>

1. [Farveanalysen](lib.blood) vælger en palet og skelner kantudglatning fra selvstændige farvefelter.
2. [Nabofelterne](paint_merge.blood) vurderes samlet, før [konturerne](rings.blood) følger grænserne omkring hver flade og dens huller.
3. [Kurvetilpasningen](curves.blood) finder hjørner, tilpasser kurver og foreslår kortere måder at tegne dem på.
4. [Farveprofilerne](profiles.blood) og [gennemsigtigheden](opacity.blood) beskriver bløde skift i farve og lys.
5. [Den lokale kontrol](simplify.blood) måler forskellen mellem prøvetegningen og originalen, før en forenkling accepteres.

</details>

## Byg og test

For at bruge Kontur skal du blot [hente programmet](https://github.com/mikkelkrogsholm/kontur/raw/refs/heads/main/Kontur.zip). For at bygge fra kildekoden skal du have Blood 0.0.25, Node.js og en WebAssembly-linker. [Byggevejledningen](VEJLEDNING.md#byg-og-test) beskriver alternativer til standardstierne. Kør fra projektmappen på denne gren.

```sh
npm ci
npx playwright-core install --only-shell chromium
npm test
```

Hver bygning af traceren kører alle fem faste billeder gennem den færdige app. Testen tegner de gemte SVG-filer på lys og mørk baggrund og sammenligner dem med originalerne. Rapporten ligger i `build/maalinger/standard/README.md`.

[Metode og tal](tests/README.md) · [Forsøg i 0.7](eksempel/0.7/forloeb.md) · [Uafhængig slutprøve](eksempel/0.7/slutproeve.md) · [VTracer og ImageTracerJS](tests/sammenligning-0.6.md) · [Billedkilder](tests/README.md#billedkilder)
