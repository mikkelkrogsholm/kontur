# Kontur 0.6 · Uafhængig slutprøve

[Filer og SHA-256](../../tests/slutproeve-0.6.json) · [0.5](slutproeve-0.5.json) · [0.6](slutproeve.json) · [Gentag prøven](../../tests/README.md#uafhængig-slutprøve)

Begge programmer valgte selv profil på fem ekstra billeder, som ikke indgik i udviklingen. Målingerne kommer fra SVG-filer, der blev hentet fra den færdige app og tegnet i Chromium 151.0.7922.34. De oprindelige billeder og afledte illustrationer er udeladt fra dette arkiv.

| Motiv | Version | Punkter | Byte | Fejl hvid ↓ | SSIM hvid ↑ | Fejl sort ↓ | SSIM sort ↑ | Alfafejl ↓ | Spring |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| SymPy | 0.5 | 6.866 | 64.727 | 0,886 | 0,99107 | 0,712 | 0,98406 | 0,9529 | 0 |
| SymPy | 0.6 | 6.866 | 64.727 | 0,886 | 0,99107 | 0,712 | 0,98406 | 0,9529 | 0 |
| Fuji | 0.5 | 98.609 | 990.792 | 2,244 | 0,94615 | 2,244 | 0,94615 | 0,0000 | 18.571 |
| Fuji | 0.6 | 93.374 | 944.426 | 2,247 | 0,94591 | 2,247 | 0,94591 | 0,0000 | 18.630 |
| Diagram | 0.5 | 8.808 | 251.920 | 10,745 | 0,94530 | 10,745 | 0,94530 | 0,0000 | 0 |
| Diagram | 0.6 | 8.808 | 251.920 | 10,745 | 0,94530 | 10,745 | 0,94530 | 0,0000 | 0 |
| Stjerne | 0.5 | 15.618 | 161.400 | 20,662 | 0,91306 | 21,359 | 0,53592 | 40,2255 | 700 |
| Stjerne | 0.6 | 15.618 | 161.400 | 20,662 | 0,91306 | 21,359 | 0,53592 | 40,2255 | 700 |
| Lyspære | 0.5 | 140.531 | 1.416.914 | 2,795 | 0,88770 | 2,795 | 0,88770 | 0,0000 | 143.302 |
| Lyspære | 0.6 | 124.781 | 1.289.339 | 2,802 | 0,88726 | 2,802 | 0,88726 | 0,0000 | 143.852 |

5 af fem billeder ligger inden for de aftalte kvalitetsgrænser. Grænserne gælder for hvert enkelt billede. Filstørrelserne angiver ukomprimerede byte, og tiderne findes i de tilknyttede måledata.

## Det kan ses på billederne

- **Fuji og Lyspære** blev begge behandlet med Illustration. Fuji har 5.235 færre punkter og fylder 46.366 byte mindre. Lyspære har 15.750 færre punkter og fylder 127.575 byte mindre. Konturerne ved toppen af bjerget og langs pærens lys er bevaret i de inspicerede udsnit. Fotografisk struktur og blødt lys har stadig tydelige farvefelter i begge versioner.
- **SymPy, Diagram og Stjerne** giver identiske SVG-filer i de to udgaver. Diagrammets tynde gitterlinjer bliver svage, og skæret omkring stjernen har en hård kant. Den store alfafejl på Stjerne er en væsentlig begrænsning i både 0.5 og 0.6.
- En ekstra måling med ti decimaler viste ingen forringelse af alfa og højst 0,00781 større farvefejl og 0,00045 lavere SSIM. Ingen SVG indeholder et indlejret billede.

Slutprøven undersøger ændringer i forhold til 0.5. Den viser også et hul i dækningen. Ingen af de fem nye filer udløste kombinationen af helt dækkende billede og profilen Flest detaljer. De to fotografier viser især virkningen af den nye lokale forenkling. En senere prøve bør også omfatte tætte, uigennemsigtige illustrationer og flere typer gennemsigtigt lys.
