<p align="center">
  <img src="docs/kontur.png" alt="Kontur · Fra pixels til kurver. PNG, JPG og WebP til SVG." width="100%">
</p>

<p align="center">
  <strong>Lav et billede om til en redigerbar SVG direkte i browseren.</strong><br>
  Hele programmet ligger i én HTML-fil. Dine billeder bliver på din computer.
</p>

<p align="center">
  <a href="https://github.com/mikkelkrogsholm/kontur/releases/download/v0.7.0/Kontur.zip"><img src="docs/hent.svg" alt="Hent Kontur 0.7 som zip-fil" width="230" height="50"></a>
</p>

<p align="center">
  <a href="#prøv-kontur">Kom i gang</a>　·　<a href="#fra-png-til-svg">Før og efter</a>　·　<a href="VEJLEDNING.md">Vejledning</a>　·　<a href="#byg-og-test">Byg selv</a>
</p>

## Prøv Kontur

Pak [Kontur 0.7](https://github.com/mikkelkrogsholm/kontur/releases/download/v0.7.0/Kontur.zip) ud, og dobbeltklik på **Kontur.html**. Du kan lukke for nettet med det samme. Lunden åbner først, og du kan vælge Havnen i menuen **Eksempel**.

1. **Træk et billede ind.** Kontur vælger en profil ud fra farverne og detaljerne.
2. **Vælg Sammenlign.** Træk skyderen hen over en fin streg. Zoom ind, og prøv en anden profil, hvis stregen er forsvundet.
3. **Gem SVG.** Tilpas farverne, og angiv eventuelt en bredde i millimeter. Du kan redigere kurverne videre i et tegneprogram.

![Kontur 0.7 med havnens original til venstre for skyderen og de nye kurver til højre.](eksempel/0.7/udgivelse/Kontur.png)

## Fra PNG til SVG

Følg rælingen forbi redningskransen. Se så på det lille højlys i skeen og den lilla fold i båndet. I 0.7 prøver Kontur at samle nabofelter, før den tegner kanten mellem dem. Bagefter prøver den at fjerne små former og lægger dem tilbage, når prøvetegningen mister for meget af originalen.

![Tre udsnit i samme forstørrelse. Original, Kontur 0.5 og den udgivne 0.7. Båndet vises på mørk baggrund.](eksempel/0.7/udgivelse/udsnit.png)

| Automatisk profil | Punkter i 0.5 → 0.7 | Færre punkter | SVG i 0.5 → 0.7 | Færre byte |
| --- | ---: | ---: | ---: | ---: |
| [Havn](eksempel/0.7/udgivelse/havn.svg) | 483.587 → **429.394** | 11,2 % | 5,47 → **4,93 MB** | 10,0 % |
| [Kaffe](eksempel/0.7/udgivelse/kaffe.svg) | 81.746 → **72.332** | 11,5 % | 849 → **764 kB** | 10,0 % |
| [Bånd](eksempel/0.7/udgivelse/baand.svg) | 2.201 → **1.442** | 34,5 % | 105,6 → **64,7 kB** | 38,7 % |

[Lunde](eksempel/0.7/udgivelse/lunde.svg) og [Cykel](eksempel/0.7/udgivelse/cykel.svg) giver præcis samme filer som i 0.5. De tre andre motiver har en lille stigning i farvefejl. Alle fem er målt på hvid og sort i Chromium, Firefox og WebKit. Tallene i tabellen er fra Chromium og viser ukomprimeret SVG.

[Se resultater, tidsforbrug og grænser](eksempel/0.7/udgivelse/README.md) · [Åbn alle fem før og efter](eksempel/0.7/udgivelse/oversigt.png) · [Find originalerne](tests/billeder.json)

## Hvilken profil passer til billedet?

| [Lunde](eksempel/0.7/udgivelse/lunde.svg) | [Havn](eksempel/0.7/udgivelse/havn.svg) | [Cykel](eksempel/0.7/udgivelse/cykel.svg) |
| :---: | :---: | :---: |
| <img src="eksempel/lunde.png" width="252" alt="Lunde med rene turkise og mørkeblå flader"> | <img src="eksempel/havn/havn.png" width="252" alt="Fiskekutter og farverige huse i en havn om natten"> | <img src="tests/billeder/cykel.png" width="252" alt="Cykel med håndtegnet skrift og tynde eger"> |
| Logo · 216 punkter | Flest detaljer · 429.394 punkter | Logo · 3.106 punkter |

- **Logo** passer til enkle farveflader, skrift og stregtegninger.
- **Kompakt** er god til små filer med mange farver. På Havnen går filen fra 4,93 til [1,80 MB](eksempel/0.7/udgivelse/havn-kompakt.svg). Nogle af de fineste detaljer forsvinder.
- **Illustration** er til farverig grafik med mange små konturer.
- **Flest detaljer** bevarer fine farveforskelle. Prøv den til komplekse tegninger og bløde overgange.

På detaljerede, dækkende billeder kan du slå **Ekstra forenkling** til. Det giver [Havnen på 4,72 MB](eksempel/0.7/havn.svg). Kig efter tynde linjer og små reflekser, inden du gemmer. Til gennemsigtig grafik skal dit tegneprogram kunne læse SVG-masker. Tjek resultatet i den størrelse, du vil bruge. Der kan komme flere små farvespring ved nedskalering.

Fotos og malerier får tydelige farvefelter, og filerne kan blive store. [Læs mere om farver, konturer og gennemsigtighed](VEJLEDNING.md).

## Inde i Kontur

[Blood](https://blood-lang.org/) finder farveområderne, følger konturerne og tilpasser Bézierkurver og gradienter. Koden kører som WebAssembly i en separat browsertråd. JavaScript håndterer brugerfladen, prøvetegninger og [SVG-eksporten](web/svg.js). SVG-filen indeholder vektorformer, farver og eventuelle masker. Den oprindelige PNG bliver ikke lagt ind i filen.

<details>
<summary><strong>Hvordan finder Kontur en god kurve?</strong></summary>

1. [Farveanalysen](lib.blood) vælger en palet og skelner kantudglatning fra selvstændige farvefelter.
2. [Nabofelterne](paint_merge.blood) vurderes samlet, før [konturerne](rings.blood) følger grænserne omkring hver flade og dens huller.
3. [Kurvetilpasningen](curves.blood) finder hjørner og tilpasser kurver. Når mange små skift i lysstyrke ligger tæt, får kurverne mindre plads til at afvige fra kanten.
4. [Farveprofilerne](profiles.blood) og [gennemsigtigheden](opacity.blood) beskriver bløde skift i farve og lys.
5. [Den lokale kontrol](simplify.blood) måler forskellen mellem prøvetegningen og originalen, før en forenkling accepteres.

</details>

## Byg og test

For at bruge Kontur skal du blot [hente programmet](https://github.com/mikkelkrogsholm/kontur/releases/download/v0.7.0/Kontur.zip). For at bygge fra kildekoden skal du have Blood 0.0.25, Node.js og en WebAssembly-linker. [Byggevejledningen](VEJLEDNING.md#byg-og-test) beskriver alternativer til standardstierne. Kør fra projektmappen.

```sh
npm ci
npx playwright-core install --only-shell chromium
npm test
```

Hver bygning af traceren kører alle fem faste billeder gennem den færdige app. Testen tegner de gemte SVG-filer på lys og mørk baggrund og sammenligner dem med originalerne. Rapporten ligger i `build/maalinger/standard/README.md`.

[Udgivelsestest mod 0.5](eksempel/0.7/udgivelse/README.md) · [Testmetode](tests/README.md) · [Forsøg i 0.7](eksempel/0.7/forloeb.md) · [Tidligere slutprøve](eksempel/0.7/slutproeve.md) · [VTracer og ImageTracerJS](tests/sammenligning-0.6.md) · [Billedkilder](tests/README.md#billedkilder)
