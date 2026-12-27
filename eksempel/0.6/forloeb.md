# Kontur 0.6 · Forsøg og beslutninger

[Arbejdsmetode](../../AGENTS.md) · [Fast reference](../0.5/resultat.json) · [Fem faste PNG-filer](../../tests/billeder.json) · [Fem særskilte kontrolfiler](../../tests/slutproeve-0.6.json)

Hvert forsøg omfatter `./build.sh` på alle fem faste billeder. Resultater fra den automatiske profil sammenlignes med 0.5 og den bedste godkendte udgave. Alle tal gælder redigerbare SVG-filer uden indlejret rastergrafik.

| Motiv | Punkter i 0.5 | Mål | Ambition | Byte i 0.5 | Mål | Ambition |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Havn | 483.587 | 250.000 | 100.000 | 5.474.106 | 3.000.000 | 1.500.000 |
| Kaffe | 81.746 | 40.000 | 20.000 | 849.367 | 450.000 | 250.000 |
| Bånd | 2.201 | 1.500 | 500 | 105.637 | 75.000 | 35.000 |

En valgt udgave må højst øge farvefejlen med 0,1 og sænke SSIM med 0,002 på hvert billede på både sort og hvid. Alfafejlen må ikke stige. Tynde streger, bogstaver og markante konturer indgår i den visuelle vurdering. Tal for filstørrelse og punkter vurderes sammen.

Strategien vurderes hver femte iteration og arkitekturen hver tyvende. Efter tre forsøg uden fremgang ændres tilgang. Et væsentligt fremskridt er som udgangspunkt mindst 5 % færre punkter eller byte på et af de tre hovedmotiver uden væsentlig modgående udgift, eller et tilsvarende kvalitetsløft, der frigør plads til mere forenkling. Det afgøres for en hel strategi under ét. Mindre forbedringer kan beholdes. Stop ved opfyldte ambitionsmål, 100 iterationer eller tre fundamentalt forskellige metoder i træk uden væsentlig fremgang. Efter fastfrysning af versionen måles fem uafhængige originaler med både 0.5 og den valgte version.

## Beslutninger

1. **Fravalgt** — Sammenlæg op til 12 delstreger ved projektion langs en korde, og afprøv også kubiske kurver. Havn fik 5.608 ekstra punkter. Begge store filer voksede.

2. **Fravalgt** — Kræv flere sammenhængende segmenter før en kubisk tilpasning og behold mindst fire sider pr. kontur. Begge filer voksede stadig.

3. **Beholdt** — Vurder forslag på den tegnede version med større tolerance for små lokale farveforskelle. Kaffe sparer 8,06 % af punkterne og 5,44 % af pladsen. Tabet på 0,00177 SSIM er tæt på grænsen. Havn sparer 1,90 % af punkterne.

4. **Beholdt** — Brug samme lokale fejlkontrol på den kortere kurvekode fra 0.5. Det gav mindre filer på både Havn og Kaffe. Kaffe har 710 flere punkter end i forsøg 3. Fordelen ved den nye kubiske tilpasning var for lille til at begrunde den ekstra kode.

5. **Beholdt** — Brug mere af fejlbudgettet på ujævne områder, hvor den første tegning allerede afviger. Det reducerer punkterne i Havn med 5,36 % og Kaffe med 5,56 % siden 0.5. Kaffe er lidt tungere end i forsøg 4 og ligger tættere på originalen.

### Strategi efter fem forsøg

Længere kurver var ofte dyre at skrive. Den målte fejl i området omkring en kurve gav en bedre vej til færre punkter. Begge store billeder opfylder grænsen for væsentlig fremgang. Næste forsøg skal forbedre farvegengivelsen ved kanter, så vi kan forenkle mere.

6. **Fravalgt** — Farvekodede prøveflader måler hver nabofarves bidrag i kantpixels. Det samlede krav til både kanalfejl og kvadratisk lysfejl afviste den nye farvelægning. Ingen af de fem standardfiler ændrede sig.

7. **Fravalgt** — Tillad en lille stigning i kvadratisk lysfejl. Den gennemsnitlige farvefejl faldt med 0,014 på Havn og 0,005 på Kaffe i forhold til forsøg 5. Strukturscoren faldt, og de ekstra prøvetegninger kostede tid.

8. **Fravalgt** — Læg større vægt på store farveafvigelser ved kanten. Den samlede fejlprøve valgte stadig den gamle farvelægning. Efter tre afprøvninger afsluttes arbejdet med farvekorrektion i denne omgang.

9. **Beholdt** — Prøv færre vandrette farveprofiler og lidt større tolerance for farvestop uden at ændre silhuetten. Bånd fylder 72.121 byte og har 1.907 punkter, nul store spring og samme alfafejl. Målet for filstørrelsen er nået.

10. **Beholdt** — Forenkl kun grænserne inde i folderne. Det giver 1.603 punkter og 69.950 byte med uændret alfafejl. Fejlen på sort ligger 0,091 over 0.5.

### Strategi efter ti forsøg

Farvekorrektion med kodede naboflader er fravalgt. På Bånd gav større afstand mellem de vandrette profiler en væsentlig besparelse, og den fælles silhuet beskytter alfa. Næste valg er at afprøve et mere præcist udvalg af profiler og en sidste reduktion af de indvendige konturer.

11. **Fravalgt** — Mere frihed til at udglatte folderne sparede 56 punkter på Bånd. Farvefejlen på sort steg 0,101 mod 0.5. Det overskred grænsen på 0,1.

12. **Fravalgt** — Vælg afstanden mellem farveprofiler efter den lodrette farveændring. Bånd gengives mere præcist, men de forskellige maskehøjder og flere rækker giver 2.188 punkter og 103.462 byte.

13. **Fravalgt** — Færre adaptive profiler reducerede Bånd til 66.249 byte. Farvefejlen på hvid steg 0,113 og nåede over grænsen. Den enklere metode fra forsøg 10 bliver udgangspunkt for næste strategi.

### Skift efter tre forsøg uden fremgang

Bånds ydre silhuet indeholder stadig mange næsten ens punkter. I næste forsøg flyttes arbejdet fra farveprofiler til selve silhuetten. En ændring må kun beholdes, hvis alfafejlen er uændret eller bedre.

14. **Beholdt** — Mål forslag til enklere silhuet ved at tegne alfakanalen separat. Lokale forslag der forringer kanten fjernes. Det sparede 17 punkter og sænkede alfafejlen til 1,2586.

15. **Beholdt** — Behold små lokale afvigelser, når hele kanten er mindst lige så præcis. Bånd sparer yderligere ti punkter, med samme målte alfafejl som forsøg 14.

### Strategi efter femten forsøg

Bånd opfylder nu det første mål for filstørrelsen og ligger 76 punkter fra det første punktmål. De lokale udskiftninger har begrænset udbytte. Prøv at placere selve kanten bedre ud fra alfaværdierne. På Havn og Kaffe vil en større gevinst kræve bedre udvælgelse af de mange små former.

16. **Beholdt** — En ekstra test efter forsøg 15 viste, at et enkelt punkt i en tynd blå linje var for svagt. En kontrol for modsatrettede farvespring beskytter nu alle 180 pixels. Det koster 15.906 ekstra punkter på Havn mod forsøg 15 og forbedrer farvefejlen fra 5,991 til 5,978.

17. **Beholdt** — Begræns særkontrollen til smalle streger, som forslaget faktisk gør dårligere. Det sparer 8.514 punkter på Havn og 492 på Kaffe. Alle ti ekstra billeder består med de oprindelige krav.
