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

## Resultat efter 45 forsøg

Forsøg **43** er valgt. Hver af de 225 eksporter er målt med samme metode. Den sidste kørsel af `npm test` genskabte alle fem SVG-filer byte for byte.

[Målingerne for hvert forsøg](maalinger.md) · [Forstørrede detaljer](udsnit.png) · [Slutprøve på fem nye billeder](slutproeve.md) · [VTracer og ImageTracerJS](../../tests/sammenligning-0.6.md)

| Motiv | Punkter | Færre punkter | Byte | Færre byte | Fejl hvid | SSIM hvid | Fejl sort | SSIM sort | Alfafejl |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [Lunde](lunde.svg) | 216 | 0,0 % | 8.028 | 0,0 % | 0,819 | 0,99092 | 0,819 | 0,99092 | 0,0000 |
| [Havn](havn.svg) | 434.344 | 10,2 % | 4.980.614 | 9,0 % | 6,054 | 0,96331 | 6,054 | 0,96331 | 0,0000 |
| [Cykel](cykel.svg) | 3.106 | 0,0 % | 82.040 | 0,0 % | 4,592 | 0,95918 | 4,592 | 0,95918 | 0,0000 |
| [Bånd](baand.svg) | 1.442 | 34,5 % | 64.734 | 38,7 % | 1,352 | 0,98993 | 1,732 | 0,95377 | 1,2590 |
| [Kaffe](kaffe.svg) | 73.405 | 10,2 % | 776.791 | 8,5 % | 3,985 | 0,92677 | 3,985 | 0,92677 | 0,0000 |

**Bånd** når begge grundmål med 1.442 punkter og 64.734 byte. Antallet af gradienter faldt fra 175 til 124 og antallet af farvestop fra 1.427 til 805. I original størrelse er der ingen nye målte farvespring i nogen af versionerne. Ved 400 px registrerer [den separate prøve](skala.json) 42 spring mod 23 i [0.5](skala-0.5.json). Det er en ulempe ved den nye udgave.

**Havn og Kaffe** når ingen af deres grundmål. 19.712 af havnens 54.574 former og 4.947 af kaffebilledets 8.723 former er højst 3 × 3 pixels. Den lavere filstørrelse koster på begge billeder lidt farvenøjagtighed og struktur i forhold til 0.5. Ingen af de tre motiver når ambitionsmålene. **Lunde og Cykel** giver nøjagtig de samme SVG-filer som i 0.5.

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

34. **Fravalgt** — Bevar 0,1 px på kurver ved farveforskelle over 42 i en kanal, og prøv 0,2 px på resten. Prisen for de mange skift mellem koordinatnet var større end gevinsten. Alle fem filer er uændrede, og beregningen tager længere tid.

35. **Fravalgt** — Brug de eksisterende farvegrupper og tillad grovere placeringer ved fuld kontrast. Havn sparer 256.000 byte og Kaffe 34.791, men farvefejl og SSIM går over begge grænser på begge motiver.

### Strategi efter 35 forsøg

De mange små konturer indeholder ofte et skarpt punkt. Forsøg med blandet præcision skal vælge placering for hele grupper og holde den gamle præcision ved væsentlige kontraster. Hvis gevinsten stadig er lille, skal vi tilbage til at reducere antallet af nødvendige segmenter.

36. **Fravalgt** — Beskyt former ved kontrast over 58 og beregn den billigste kombination af koordinatnet for hver farvegruppe. Der er ingen nettogevinst på nogen af de fem filer. De tre forsøg gav ingen brugbar ændring, så koordinaterne bevarer deres hidtidige præcision.

## I · Vælg forenklinger samlet langs en kontur

I stedet for at prøve den første tilgængelige sammenlægning af korte segmenter kan flere forslag vurderes samtidig. Den særlige udfordring er at vælge forenelige forslag og bevare kontrollen på den tegnede version.

37. **Fravalgt** — Vælg en optimal kombination af korte korder mellem allerede godkendte ændringer. Kræv identiske pixels i en ekstra prøvetegning. Kaffe sparer ét punkt og tre byte. Det er for lidt til en ekstra gennemtegning af hele billedet.

38. **Fravalgt** — Tillad en forskel på højst fire niveauer pr. kanal med identisk alfa. Det sparer 453 punkter og 2.259 byte på Kaffe, men giver ingen gevinst på Havn. De ekstra gennemtegninger og over 200 linjer kode for en gevinst under 1 % taler imod at beholde forsøget.

39. **Fravalgt** — Afprøv op til seks gennemtegninger og en maksimal forskel på syv pr. farvekanal. Havn sparer 1.998 punkter. Kaffe mister 0,00223 i SSIM mod 0.5. Det overskrider grænsen. Valg mellem flere mulige kurver gav heller ikke et væsentligt fremskridt.

## J · Sammenhæng i paletten før konturerne dannes

Undersøg, om pixels, der passer næsten lige godt til to farver, kan tildeles efter naboerne. En tildeling, der reducerer antallet af skift mellem farverne, kan fjerne små konturer, før der skal tilpasses kurver.

40. **Fravalgt** — Lad otte naboer påvirke et tvetydigt farvevalg efter afstanden til deres originale pixelværdier. Med vægt 420 og et budget på 0,05 pr. kanal falder antallet af nye spring på Havn fra 3.397 til 2.915. På Kaffe mister vi 0,00228 SSIM mod 0.5.

### Strategi og arkitektur efter 40 forsøg

- Bevar adskillelsen mellem farvetildeling, kurvetilpasning, prøvetegning og eksport. En ekstra gennemgang af kurverne efter prøvetegning krævede op til seks nye gengivelser og gav for lidt. Færre farveskift inden kurverne dannes kan stadig være en fordel. Test en forsigtig variant og vægt originalens lysforskel.
- På Havn står koordinaterne for 3.446.340 af 5.011.873 byte. Farveangivelserne fylder omkring 826.000 byte. Grov afrunding af alle koordinaterne gav for stor synlig forskel. De mange særskilte farveflader er fortsat flaskehalsen. På Kaffe er mere end halvdelen af formerne højst 3 × 3 pixels.
- Bånd har 805 farvestop. De optager 32.165 byte i SVG-filen. At nærme sig 35.000 byte for hele filen vil kræve en anden beskrivelse af de glatte felter, med færre uafhængige farverækker. Den ekstra kontrol ved 400 px skal stadig indgå.

41. **Fravalgt** — Med vægt 300 og et budget på 0,03 overholder alle fem billeder grænserne, og der er færre spring. På Havn stiger farvefejlen til 6,066. Filen får 1.156 punkter og 24.737 byte mere. På Kaffe er besparelsen kun 303 byte.

42. **Beholdt** — Begræns stigningen i lysfejl ved valg af nabofarve til to niveauer. På Kaffe går tabet i SSIM fra 0,00183 til 0,00026. På Havn går det fra 0,00094 til 0,00062. Farvefejlen falder på begge, og Havn får 338 færre spring. Prisen er 9.528 og 8.808 byte. Ved 400 px går Kaffe tilbage med 52 ekstra spring. Den genvundne margin i original størrelse åbner for at genprøve forenkling på de svage kontraster.

43. **Beholdt** — Genprøv tolerancerne fra forsøg 25 på den lysbeskyttede farvetildeling. Nu består alle fem. Begge store filer kommer for første gang under 90 % af det oprindelige antal punkter i samme godkendte udgave. Havn passerer desuden 5 MB og får 2.984 spring mod 3.442 i 0.5.

44. **Fravalgt** — Ved at rykke kontrastgrænserne fra 14 og 24 til 17 og 27 sparer vi yderligere 2.113 og 906 punkter. På Kaffe er SSIM-tabet 0,00199914 uden afrunding. Valget ligger så tæt på grænsen, at den lille besparelse ikke opvejer risikoen på andre billeder.

45. **Fravalgt** — Tillad en lidt blødere kurve for forskelle i farvetone, når lysstyrkerne ligger tæt. Havn sparer 296 punkter, mens Kaffe vokser med 30. De få ekstra besparelser opvejer ikke den ekstra logik og tabet af præcision.

### Strategi efter 45 forsøg og stopregel

Forsøg 43 vælges til slutprøven. De tre seneste metoder har ikke omsat deres forbedringer i en væsentligt lettere tegning.

| Metode | Bedste gevinst i den valgte udgave | Afgørelse |
| --- | --- | --- |
| H · Koordinatnet ved eksport | Ingen | Den store besparelse overskred kvalitetsgrænserne. |
| I · Dynamisk valg mellem overlappende kurver | Ingen | 0,61 % på Kaffe ville kræve en ekstra tegning af hele billedet. |
| J · Nabovægtet farvevalg og efterfølgende kurvetilpasning | 1,63 % færre punkter og 1,00 % færre byte på Kaffe | Beholdt. På Havn svarer gevinsten til 0,89 % og 0,62 %. |

Der kom et kvalitetsløft i forsøg 42. Det kunne omsættes i 2,65 % færre punkter på Kaffe fra 42 til 43. Selv tæt på strukturgrænsen i 44 var besparelsen fra 42 kun 3,85 %. Færre spring på Havn er nyttige, men den samlede gevinst i præcision og redigerbarhed frigjorde ikke en forenkling i størrelsesordenen 5 %. Derfor stopper udviklingsforsøgene her, før loftet på 100.

## Hvad kan give større forbedringer?

- Prøv en fælles kurve for skellet mellem to farver. I dag kan den samme kant optræde i flere overlappende konturer. Mål sømme ved flere zoomniveauer, før de enkelte lag afkortes.
- På grafiske illustrationer kan gentagne vinduer, planker og bogstavdele måske genbruges som redigerbare SVG-symboler. Optæl både unikke punkter og punkter efter udfoldning, så reelle gevinster kan adskilles fra en ændret optælling.
- På bløde flader kan en model tilpasset foldens retning erstatte nogle af de vandrette forløb. En ny prøve bør vægte samlinger ved flere opløsninger og beholde kontrollen på både sort og hvid.
- Sammenlign flere programmer ved ens filstørrelser på et større sæt nye billeder. De fem faste viser ændringer mellem versionerne, men er ikke nok til at fastslå en international placering.

## Slutkontrol

- `npm test` bestod. 32 Blood-prøver, ingen lintfund, 500 tilfældigt sammensatte farveforløb med fast startværdi samt et dobbelt farvestop. De særlige prøver af tynde streger, masker, kurver og den komplette offlinebrugerflade bestod også.
- [De fem faste billeder](resultat.json) og [de fem nye billeder](slutproeve.md) bestod grænserne på begge baggrunde, også ved kontrol med ti decimaler. SVG-filerne kunne desuden læses med `xmllint` og tegnes med `rsvg-convert`. Skæret på Stjerne viser, at en uændret alfafejl kan være høj.
- [Kompakt](kompakt.json) betyder en anden afvejning. Havn fylder 1.802.073 byte med 153.419 punkter og en farvefejl på 9,266. Det er for stor en fejl til målet for den automatiske profil. [Kontrollen uden lokal forenkling og delvis gennemsigtighed](uden.json) viser virkningen af at slå begge funktioner fra.
- I den [afgrænsede sammenligning](../../tests/sammenligning-0.6.md) gav Kontur den mindste fil på fire af de fem billeder. På Kaffe fyldte VTracer med standardindstillinger 757.625 byte og havde en farvefejl på 10,508 mod 3,985 i Kontur.
