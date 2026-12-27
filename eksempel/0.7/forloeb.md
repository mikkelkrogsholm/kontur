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

