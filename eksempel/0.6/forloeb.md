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

18. **Fravalgt** — Beregn arealet ved alfakanten ud fra 4 × 4 pixels, flyt kanten og prøv nye tolerancer. Ingen af forslagene forbedrede den samlede maske under de lokale krav. De fem eksporter er uændrede.

19. **Beholdt** — Med finere mellemtrin i kurvetilpasningen og et bredere lokalt spillerum kom Bånd ned på 1.442 punkter og 68.364 byte. Både første punkt- og størrelsesmål er nået. Den uafrundede samlede alfafejl faldt fra 1.979.852 til 1.979.809 mod 0.5. Ved 400 px er der 41 små spring mod 23 i 0.5.

20. **Beholdt** — Isolér effekten af kantplaceringen ved at lade den hidtidige kode vælge mellem de finere tolerancetrin. De fem SVG-filer blev byte for byte som i forsøg 19. Den nye arealberegning kunne dermed fjernes.

### Strategi og arkitektur efter tyve forsøg

- Den variable maskeafstand er fravalgt. Bånds fælles silhuet er blevet lettere at redigere med 34,5 % færre punkter og 35,3 % færre byte end i 0.5. Det næste store problem er antallet af små former i de komplekse billeder.
- Havn har stadig 59.139 former, heraf 24.006 på højst 3 × 3 pixels. Kaffe har 9.199 former, heraf 5.408 små. Fire punkter pr. lille form er allerede en stor omkostning. En mere effektiv kurvekode alene vil ikke fjerne den.
- Næste tilgang er at slå små naboområder sammen før konturerne dannes, efterfulgt af kontrol af den tegnede version. He, Kang og Morel beskriver samspillet mellem sammenlægning af områder og udglatning af grænser i [A Formalization of Image Vectorization by Region Merging](https://arxiv.org/abs/2409.15940). Her afprøves en afgrænset variant til farveblandinger ved kanterne.
- Vi fastholder den separate behandling af glatte farveflader, logoer og komplekse farvelag. Den lokale kontrol retter forenkling mod grafikkens faktiske pixels. Ved 400 px skal vi undersøge de resterende samlinger i Bånd igen.

21. **Fravalgt** — Små mellemfarver på solide kanter kan sommetider dækkes af nabofarverne. 706 former forsvandt fra Havn, men gevinsten var under 1 % af punkterne, og Kaffe kom tæt på strukturgrænsen.

22. **Beholdt** — Prioritér mellemfarver på kanter med stor kontrast og tillad lidt mere variation hos naboerne. Havn sparer 1.223 former og 68.748 byte, Kaffe sparer 138 former og 8.118 byte mod forsøg 20.

23. **Beholdt** — Giv også naboer med forskellige paletnumre lov til at støtte hinanden, hvis deres faktiske farver ligger tæt. Havn har nu 55.933 former, Kaffe 8.868. Farvefejlen er steget, og strukturen på Kaffe ligger 0,00028 over minimum.

24. **Beholdt** — Øg budgettet for ændringer i mellemfarver fra 0,16 til 0,24 pr. kanal og kræv højere kontrast. Hver ø må fortsat højst fylde seks pixels. Havn sparer 3.911 punkter mere. På Kaffe koster det 179 punkter og 63 byte. Nærbilleder, konturprøver og gradientprøver består. Fra forsøg 20 er gevinsten på Havn 3,9 % i punkter og 4,0 % i byte, under grænsen for et større fremskridt.

## F · Forskellig præcision langs samme kurve

25. **Fravalgt** — Slæk på tolerancen langs både skjulte og kontrastsvage dele af samme kurve. 11.315 punkter forsvandt fra Havn, men SSIM faldt 0,00304 på Kaffe.

### Strategi efter 25 forsøg

De små mellemfarver gav en målbar gevinst, men bruger det meste af kvalitetsmargenen på Kaffe. Isolér først den del af kurvetilpasningen, der kan dokumentere overlap. Prøv derefter kun en svag lempelse på næsten ens farver.

26. **Beholdt** — Brug kun større tolerance på punkter med to pixels dækning hele vejen rundt. Testen for synlig kontrast fangede en indledende fejl før billedkørslen. Efter rettelse sparer Havn 7.991 punkter og Kaffe 1.126. På Kaffe er der nu 0,00017 SSIM tilbage til grænsen.

27. **Fravalgt** — En lempelse på kontrastsvage punkter til 0,23 og 0,28 px gav 1.132 og 429 færre punkter. Kaffe overskred strukturgrænsen med 0,00012. Synlige kanter får derfor ingen lempelse.

28. **Beholdt** — Sæt tolerancen på de skjulte punkter til 1,65 px. Fjern den fravalgte behandling af synlige kanter helt. Havn sparer samlet 8.522 punkter i forhold til 24 og Kaffe sparer 1.189. Det svarer til 1,9 % og 1,6 %. Ingen af dem når 5 %. Nærbilleder og kontrolfigurer består.

## G · Farvestop i en sammenhængende gradient

To strategier i træk har givet mindre besparelser. Der er kun 0,00017 SSIM tilbage på Kaffe. På Bånd koster farvestoppene nu mere end halvdelen af filen. Afprøv en fælles tilpasning af farverne og færre stop. Kontroller også farvetrin ved 400 px.

29. **Beholdt** — Fjern et indre farvestop ad gangen og genberegn de øvrige farver. Fasthold enderne og sammenlign hver kandidat med den oprindelige række. Et lokalt budget på 0,06 gav 844 stop og en lille forbedring af farvefejlen på begge baggrunde. Alle andre filer er uændrede.

30. **Beholdt** — Løft loftet for enkeltprøver med 1,15 og budgettet for hele farverækken til 0,10. Bånd står nu på 822 stop og 66.746 byte med nul registrerede spring. Farvefejlen er 0,002 højere end i forsøg 29.

### Strategi efter 30 forsøg

De 36 slettede stop svarer til 2,4 % færre byte i forhold til 28. Større tilladt fejl på enkeltprøverne er mulig i lange, jævne passager. Behold grænsen for den samlede farvefejl på både sort og hvid og hold øje med små højlys.

31. **Beholdt** — Mere spillerum for høje enkeltfejl og 0,18 i gennemsnit gav 791 stop. Farvefejlen på sort ligger 0,09955 over 0.5 ved måling uden afrunding. På hvid er forskellen 0,09668. Ved 400 px er der 42 spring, to flere end i forsøg 30.

32. **Beholdt** — Fordel fejlbudgettet mere ligeligt mellem korte og lange gradienter. Et loft på 34 pr. farvekanal over hele rækken giver 805 stop, en ekstra margen på 0,00444 på sort og ét færre spring ved nedskalering. Filen er 626 byte større end i forsøg 31.

33. **Beholdt** — Vælg en kort decimal til hver placering, så flytningen holder sig under 0,25 originalpixel og 0,05 pr. farvekanal. Det sparer 1.248 byte. Der er fortsat ingen målte spring på Bånd i original størrelse. Ved 400 px er der 42. Samlet faldt filen 5,31 % fra forsøg 28, og antallet af stop faldt 6,18 %. En ny måling med ti decimaler bekræfter grænserne på begge baggrunde.

## H · Hvor præcise skal koordinaterne være i en stor tegning?

3.446.340 tegn i Havn beskriver de enkelte konturer. Et grovere koordinatnet kan spare omkring 298.000 tegn. For at undgå at afrundingsfejl ophobes, skal hvert punkt beregnes i absolutte koordinater inden det gemmes i forhold til det foregående. Test særligt skarpe kanter.
