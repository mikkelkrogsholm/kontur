# Kontur 0.7 · Saml farvefelter inden konturerne tegnes

[De fem kilder](../../tests/billeder.json) · [Låst 0.6](../0.6/resultat.json) · [Alle målinger](maalinger.md) · [Slutprøve](slutproeve.md)

## Hvad skal forsøget vise?

Kan en fælles farve eller gradient erstatte adskilte flader, mens skarpe kanter bevares? Inspirationen er [Studi0Trace og Vexel](https://github.com/timothynice/Studi0Trace/blob/d62b1dac81477940ecee9e052bfaca7b009fbb62/backend/vexel-rs/src/merge.rs#L198-L270). Arbejdet tager udgangspunkt i Konturs egen Blood-kode.

En genbygning af 0.6 (`aa8d471`) gav fem SVG-filer, som var byte for byte identiske med de gemte. Målet for hver af de to komplekse tegninger er at spare mindst 5 % på både punkter og ukomprimerede byte. Ambitionen er 10 %.

| Motiv | Punkter i 0.6 | Højst ved 5 % | Højst ved 10 % | Byte i 0.6 | Højst ved 5 % | Højst ved 10 % |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Havn | 434.344 | 412.626 | 390.909 | 4.980.614 | 4.731.583 | 4.482.552 |
| Kaffe | 73.405 | 69.734 | 66.064 | 776.791 | 737.951 | 699.111 |

Hvert forsøg kører `blood check`, `blood test`, `blood lint` og `./build.sh` på alle fem i automatisk profil. For hvert billede gælder højst 0,1 større gennemsnitlig farvefejl og 0,002 lavere SSIM på både sort og hvid end i 0.6. Ingen øget alfafejl, indlejret rastergrafik eller synligt tab af vigtige detaljer. Hver version vurderes også op mod den hidtil bedste. Der er afsat op til 20 forsøg. Strategien revurderes hver femte gang og skiftes efter tre forsøg uden fremgang. Udviklingsdelen stopper ved opfyldt mål, ved loftet eller efter tre forskellige metoder i træk uden væsentlig fremgang. En væsentlig gevinst er 5 % på punkter eller byte på et af de to billeder inden for kvalitetsgrænserne.

Fem [andre PNG-filer](../../tests/slutproeve-0.7.json) blev udvalgt med kontrolsummer inden første forsøg. De holdes ude af udviklingen indtil slutprøven.

## Forsøg og valg

1. **Beholdt** — Prøv en fælles flad farve og dernæst en lineær gradient på par af naboområder på mindst ti pixels. Kræv mindst 16 fælles kanter, før en gradient kan få sin egen definition. Havn sparer 2.889 punkter og 33.497 byte. Der kommer 15 ekstra gradienter og 122 færre farvespring. Kaffe sparer 721 punkter og 8.842 byte med ni ekstra spring. Den største lokale ændring i de undersøgte 32 × 32 felter ses ved blomster og bordplade. Begge motiver bevarer de tydelige streger. Den første enhedsprøve brugte et for lille billede til at rumme sin lokale ændring inden for fejlbudgettet. Kun prøvens bredde blev justeret før billedmålingen.

2. **Beholdt** — Medtag også mindre felter og prioritér par efter den skønnede fejl pr. fjernet kant. En lokal kontrol af lysstyrken beskytter små højlys. Det sparer yderligere 521 og 237 punkter. Kaffe vinder lidt struktur tilbage og får syv færre spring. På Havn stiger farvefejlen fra 6,097 til 6,100 og strukturen falder fra 0,96312 til 0,96300. Rebet forbliver genkendeligt i det værste udsnit.

3. **Fravalgt** — Øg styrken fra 8 til 16 for at undersøge, hvor langt vi kan gå med flere fælles flader. Begge tegninger bliver mindre. Besparelsen på Kaffe er 2,22 % i punkter og 2,29 % i byte, men tabet i SSIM er 0,00147 og der kommer 26 ekstra spring mod 0.6. Det bruger næsten tre fjerdedele af den tilladte strukturændring. Jeg gemmer kandidaten til sammenligning og beholder mere plads til næste metode i forsøg 2.

4. **Beholdt** — Bevar altid det største felts placering i lagene ved sammenlægning. Begge motiver får mindre farvefejl og færre spring end i forsøg 2. Den værste lokale forøgelse af farvefejl på Kaffe falder fra 1,097 til 0,285 i den ekstra kontrol. Kaffe koster 122 punkter mere, og Havn mister 0,00016 SSIM ekstra. Fordelen er mere plads til små forenklinger.

5. **Beholdt** — Kræv mindst 28 fælles pixelkanter, før et par får en gradient. Den syntetiske gradient i prøven har nu en 32 pixels lang kant. Begge motiver får lidt bedre struktur og færre gradienter. Forskellen i punkter og byte er lille. Antallet af spring på Havn er 13 højere end i forsøg 4 og 153 lavere end i 0.6.

### Strategi efter fem forsøg

A · Modelvalg før konturerne tegnes. I den valgte version falder antal punkter og byte ca. 1 % på begge krævende billeder. En mere aggressiv sammenlægning i forsøg 3 når ca. 2 % på Kaffe med mindre plads til yderligere forenkling. Mange sammenhængende farvefelter har tydelige grænser eller for lidt fælles kant til at betale for en gradient. Den første strategi alene opfylder derfor ikke tærsklen for væsentlig fremgang.

B · Vurder nu små former efter at Kontur har tegnet dem. På forsøg 1 blev 42.940 små former på Havn og 7.638 på Kaffe prøvet mod den synlige baggrund. En rangordning efter den faktiske ændring i farve og lysstyrke for hvert punkt, der kan spares, kan supplere det tidlige valg af farvefelter. Behold kontrollen af nabopixels og de tynde streger.

6. **Fravalgt** — Vælg små former efter faktisk ekstra farvefejl og kvadreret lysfejl pr. sparet punkt. Det giver overraskende 32.599 og 8.314 ekstra punkter. De normale forenklinger udebliver. Den nye sortering bruger midlertidig hukommelse i WebAssembly, så jeg undersøger, om browserens visning af de valgte redigeringer er blevet ugyldig.

7. **Beholdt** — Genopret visningen af ændringer efter en eventuel udvidelse af WebAssembly-hukommelsen. De manglende forenklinger vender tilbage. Havn får 583 færre former, men 364 ekstra punkter i forhold til forsøg 5. På Kaffe går både punkter og byte ned. Når flader og kurver kontrolleres samtidig, får ændringerne i samme område stor indflydelse på hinanden.

8. **Beholdt** — Skeln mellem allerede rangerede flader og kurver i de sidste to kontroller. Fladerne har nu større spillerum, mens den oprindelige kurvekontrol fortsat gælder. Kaffe sparer 5,45 % i byte og 4,92 % i punkter og er 58 punkter fra målet. SSIM falder 0,00187. Havn sparer 2,71 % i punkter og 2,91 % i byte, med 186 færre spring.

9. **Beholdt** — Vægt lysfejlen højere på ensfarvede områder ved hjælp af den lokale variation i et 5 × 5 felt. Kaffe vinder 0,00058 i SSIM og får syv færre spring. Prisen er 208 flere punkter. Lignende, mindre ændring på Havn med 18 ekstra spring. Begge har nu plads til en større prøve.

10. **Beholdt** — Sæt det indledende budget for positive afvigelser på formens egne pixels til 0,07 pr. kanal i hele billedet. Kaffe når begge delmål med 5,68 % færre punkter og 6,26 % færre byte. Havn sparer 3,09 % og 3,33 %. Største fejlændring i udsnittet på Kaffe ligger i årerne i træet.

### Strategi efter ti forsøg

B · Rangeringen når tærsklen for væsentlig fremgang på Kaffe. Der er kun 0,00015 SSIM tilbage til grænsen på Kaffe og 0,021 i farvefejl på Havn. For at nå de sidste 8.307 punkter og 83.000 byte på Havn skal vi undgå, at en ændring af en lille form får Kontur til at afvise en god forenkling af kurven ved siden af.

C · Lad først kurverne blive færdige. Sammenlign dernæst alternative udgaver, hvor nogle små former udelades. Brug forskellen mellem de faktiske gengivelser til at begrænse fejlen i den færdige tegning, også uden for de pixels der var mærket som formens egne.

11. **Fravalgt** — Gør først kurverne færdige. Beregn derefter, hvilke af de resterende små former der kan undværes. En ekstra gengivelse sammenlignes nu både lokalt og for hele tegningen med samme kurver. På Havn foreslog programmet at spare 10.322 punkter. Den samlede fejl steg kun 0,04994, men en lysforskel på 85,22 overskred den lokale grænse på 20. Begge forslag blev forkastet af programmet. På Kaffe godkendte det andet forslag 1.988 færre punkter sammenlignet med forsøg 5. Resultatet er tungere end i forsøg 10.

12. **Beholdt** — Begræns første udvalg til formens egne pixels. Gendan de få former, der bryder en grænse i naboområdet, og kontrollér den endelige gengivelse igen. Det giver både bedre struktur og mindre filer end i forsøg 10. Kaffe sparer 6,05 % i punkter og 6,34 % i byte. På Havn accepteres andet forsøg med 12.697 ekstra sparede punkter mod forsøg 5. Det første blev stadig afvist på en lokal lysforskel på 30,34, efter at nabofelterne blev gendannet. Tiden på Havn steg til 5.436 ms.

13. **Beholdt** — Genkontrollér nabopixels efter hver gendannelse, højst tre gange. Det hjælper Havn, hvor de overlappende former påvirker hinanden. Der spares yderligere 2.353 punkter og 28.316 byte. De andre fire tegninger er uændrede fra forsøg 12.

14. **Beholdt** — Prøv en større mængde af de billigste ændringer ad gangen, først med 0,07 og så eventuelt 0,05 i beregnet afvigelse på egne pixels. Det samlede loft på 0,055 for den efterfølgende faktiske ændring gælder stadig. På Havn mangler der nu 997 punkter og 8.996 byte. Kaffe har passeret 6,5 % på begge mål.

15. **Fravalgt** — Øg det anslåede budget for udvælgelsen til 0,08 og 0,06. Ingen af forslagene kommer igennem den ekstra kontrol. For de to mindre udvalg stiger farvefejlen med 0,05830 og 0,05979 i forhold til gengivelsen med færdige kurver, altså mere end det interne loft på 0,055. Kontur vender derfor tilbage til resultatet fra forsøg 5.

### Strategi efter femten forsøg

C · Det har givet både færre punkter og mindre fejl at holde kurverne i ro, mens de mindste flader vurderes. Fra forsøg 10 til 14 går farvefejlen på Kaffe fra 4,058 til 4,051, og der forsvinder 741 punkter. På Havn går antallet ned med 7.310, mens fejlen går fra 6,133 til 6,138. Flere forslag ender dog i en fuld afvisning. Næste forsøg afsætter 0,06 af den samlede tilladte fejlstigning på 0,1 til efterkontrollen. Grænserne mod den låste 0.6 er uændrede for samtlige billeder.

16. **Fravalgt** — Med 0,06 pr. kanal til de små former når Havn begge mål med 5,18 % færre punkter og 5,27 % færre byte. På Kaffe fejler det andet forslag stadig den interne strukturkontrol. Programmet vælger derfor de oprindelige kurver uden ekstra fjernelse af små former. Havn og Kaffe skal nå målet i samme version.

17. **Beholdt** — Tilføj et tredje, mindre udvalg på 0,04 efter de to på 0,08 og 0,06. Det gør det muligt at gemme en mere forsigtig forenkling, når de andre falder for den interne efterkontrol. Havn fastholder resultatet fra forsøg 16, og Kaffe når både punkt- og bytemålet med mindre farvefejl og bedre struktur end i forsøg 14. Den foreløbige udgave fastlåses her til slutprøven.

