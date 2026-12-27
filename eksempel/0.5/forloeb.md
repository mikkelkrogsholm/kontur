# Kontur 0.5 · Færre farvetrin

[Fast arbejdsmetode](../../AGENTS.md) · [Reference fra 0.4](../0.4/resultat.json)

Den 27. december 2026 blev alle 20 forsøg gennemført med GPT-6.2 Sol Medium som primær udvikler. Hovedagenten styrede forsøgsrækken, gennemgik koden, integrerede ændringer, kørte billedmålingerne og traf beslutningerne. Alle 100 standardeksporter blev kontrolleret. Gentagne kontroller og ekstra prøver af profiler tæller særskilt.

**Forsøg 20 blev valgt.** Bånd fik 2.201 punkter, 175 gradienter og en fil på 105.637 byte. De andre fire standardfiler er uændrede gennem hele forløbet. Den nye metode bruger flere farvestop og forudsætter støtte til masker. På en kontrol ved 400 px er enkelte små spring stadig målbare.

[Se før og efter](gradienter.png) · [Målinger for alle forsøg](maalinger.md) · [Rå tal og kontrolsummer](forloeb.json) · [Testmetode og begrænsninger](../../tests/README.md) · [Sammenligning med andre programmer](../../tests/sammenligning-0.5.md)

## Kontrol af den valgte version

- `npm test` bestod med 28 Blood-tests, de fem faste billeder, kontroltegningen med 64 ringe og 32 streger, otte farve- og alfaprøver, ti ekstra flader og offlineprøven af brugerfladen.
- Alle fem billeder blev også målt med Kompakt. Med lokal forenkling og delvis gennemsigtighed slået fra blev de fem SVG-filer identiske med 0.2.
- XML-kontrollen bestod for de fem standardfiler, de to gemte Kompakt-filer og de ti ekstra flader. De syv eksporter fra de faste billeder blev desuden åbnet og tegnet med librsvg. Den numeriske sammenligning bruger Chromium.
- [Resultatet](resultat.json) indeholder kontrolsummen for den selvstændige HTML-fil. Der er en kildekopi og måledata for hver iteration i `build/05/` på udviklingsmaskinen.

## Beslutninger

1. **Fravalgt** — Sammenlæg to nabofelter, hvis de følger samme lineære gradient og har en glat fælles kant. Den stramme prøve ændrede ingen af de fem eksporter.

2. **Fravalgt** — Mere spillerum ved farvegrænser gav Bånd 217 gradienter og 22.504 spring. Den lokale farvefejl steg fra 2,4660 til 2,5545. De øvrige fire var uændrede.

3. **Fravalgt** — Med en strammere kontrol gav Bånd 251 gradienter, men farvefejl og alfafejl steg stadig. Efter tre forsøg uden en samlet gevinst skifter vi til farveovergange, der varierer i to retninger.

4. **Fravalgt** — Ny strategi med krydsblænding af gradienter i to retninger. Antallet af stop ramte sikkerhedsgrænsen under beregningen. Kontur vendte tilbage til den gamle metode.

5. **Beholdt** — Udglatning af farveprøver før placering af stop fjernede de store spring på Bånd ved original størrelse. 183 gradienter, 2.538 punkter og 162.041 byte. De andre fire eksporter har samme mål som 0.4. Ved nedskalering ses svage vandrette linjer.

6. **Beholdt** — Lad basisfladen række lidt længere ved hver overgang. Ved 400 px falder den lokale alfafejl fra 0,3113 til 0,1618, og de vandrette linjer forsvinder. Ved fuld størrelse steg alfafejlen en smule i forhold til forsøg 5.

7. **Beholdt** — En fælles maske for hele silhuetten fjerner gentagen kantudglatning. Strukturscoren på hvid når 0,99038, og alfafejlen falder til 1,2590.

8. **Fravalgt** — Øget afstand mellem gradienterne fra 20 til 26 px sparede 43 gradienter og 28.570 byte på Bånd. Den lokale farvefejl steg fra 1,1307 til 1,2403. Derfor gemmes idéen til en lettere profil.

9. **Beholdt** — Robuste farveprøver fra indersiden af hver fold sparede 772 stop og 34.660 byte. Farvefejlen på hele billedet faldt, men der kom seks nye store spring, og den lokale fejl steg 0,0187.

10. **Beholdt** — Tættere stop gav lavere farvefejl både lokalt og på hele Bånd. Til gengæld fylder filen 20.529 byte mere end i forsøg 9. Seks registrerede spring er tilbage.

11. **Beholdt** — På to ekstra motiver forsvandt en streg og et lille mærke mellem prøverne. En kontrol for korte, tydelige kontrastskift beskytter dem. En sidste række på én pixel håndteres nu korrekt. Samme mål på alle fem som i forsøg 10.

12. **Beholdt** — Tilpasning af stopfarver med mindste kvadraters metode gav 1.579 stop og 120.715 byte på Bånd. Den lokale fejl er lidt højere end i forsøg 11. De seks spring kan lokaliseres til en enkelt fold.

13. **Beholdt** — Flyt målelinjen ind i feltet, når en fold kun findes i udkanten af striben. Det fjernede de sidste seks registrerede spring og 172 stop. Farvefejlen på hvid steg 0,001 fra forsøg 12.

14. **Beholdt** — En flade der kan gengives ud fra fire hjørnefarver får to farvegradienter og en maske. Kontrolfladen faldt fra 14 til 3 gradienter og fra 60 til 16 punkter. Bånd er uændret visuelt og syv byte større.

15. **Beholdt** — Kortere gradientdefinitioner sparer 5.289 byte uden at ændre farver, former eller stop. Stopoptællingen blev kontrolleret igen på alle fem, så et stop med standardfarven sort også tælles.

16. **Beholdt** — Adskilte dele af samme vandrette farveprofil deler gradient, når de kan samles uden at overlappe. Bånd sparer otte gradienter og 85 punkter. De 20 ekstra farvestop opvejes af færre former og en lidt lavere farvefejl.

17. **Beholdt** — Kompakt og Illustration bruger nu større afstand mellem profilerne og færre stop. På alle fem er standardresultatet uændret. En ekstra kørsel i Kompakt gav Bånd 114 gradienter, 1.333 punkter og 57.827 byte med farvefejl 1,393 på hvid. Farvevalg, tilbagestilling og eksport er testet offline.

18. **Fravalgt** — En ekstra kontrol efter tilpasningen prøvede at fjerne stop under et fast loft for kanalfejl og middelkvadratfejl. Den sparede ingen stop på de fem standardeksporter. Den ekstra kode blev derfor taget ud igen.

19. **Beholdt** — Fjern overflødige punkter på lige linjer og lad SVG-lukningen tegne en længere side, når det sparer plads. Bånd sparer 252 punkter og 1.413 byte. Farvefejl, spring og gennemsigtighed er uændrede i begge målestørrelser.

20. **Valgt som 0.5** — På et ekstra kontrolbillede manglede alle 180 pixels i en tynd blå streg. Nu genkendes også mindre farveskift, når de hænger sammen langs en streg. Alle 180 pixels er igen synlige. De fem ordinære SVG-filer er identiske med forsøg 19. Hele den udvidede test bestod.
