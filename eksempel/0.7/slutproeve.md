# Kontur 0.7 · Uafhængig slutprøve

> Disse tal gælder udviklingen frem til forsøg 17. I den [udgivne 0.7](udgivelse/README.md) svarer den forenkling til tilvalget **Ekstra forenkling**. Standardprofilen er efterfølgende målt mod 0.5.

[Filer og SHA-256](../../tests/slutproeve-0.7.json) · [0.6](slutproeve-0.6.json) · [0.7](slutproeve.json) · [Gentag prøven](../../tests/README.md#uafhængig-slutprøve)

Begge programmer valgte selv profil på fem ekstra billeder, som ikke indgik i udviklingen. Målingerne kommer fra SVG-filer, der blev hentet fra den færdige app og tegnet i Chromium 151.0.7922.34. De oprindelige billeder og afledte illustrationer er udeladt fra dette arkiv.

| Motiv | Version | Punkter | Byte | Fejl hvid ↓ | SSIM hvid ↑ | Fejl sort ↓ | SSIM sort ↑ | Alfafejl ↓ | Spring |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Numbat | 0.6 | 88.160 | 887.122 | 2,824 | 0,95658 | 2,824 | 0,95658 | 0,0000 | 60.589 |
| Numbat | 0.7 | 88.160 | 887.122 | 2,824 | 0,95658 | 2,824 | 0,95658 | 0,0000 | 60.589 |
| Fotoeffekter | 0.6 | 28.633 | 323.552 | 3,309 | 0,95192 | 3,309 | 0,95192 | 0,0000 | 333 |
| Fotoeffekter | 0.7 | 27.386 | 308.998 | 3,357 | 0,95116 | 3,357 | 0,95116 | 0,0000 | 328 |
| Printer | 0.6 | 9.248 | 107.148 | 4,325 | 0,96634 | 2,781 | 0,96751 | 3,0036 | 23 |
| Printer | 0.7 | 9.248 | 107.148 | 4,325 | 0,96634 | 2,781 | 0,96751 | 3,0036 | 23 |
| Kordediagram | 0.6 | 1.569 | 42.053 | 3,533 | 0,97398 | 3,533 | 0,97398 | 0,0000 | 0 |
| Kordediagram | 0.7 | 1.569 | 42.053 | 3,533 | 0,97398 | 3,533 | 0,97398 | 0,0000 | 0 |
| Skriftprøve | 0.6 | 95.972 | 1.167.432 | 3,474 | 0,98657 | 3,474 | 0,98657 | 0,0000 | 0 |
| Skriftprøve | 0.7 | 94.500 | 1.149.505 | 3,481 | 0,98659 | 3,481 | 0,98659 | 0,0000 | 0 |

Alle fem billeder ligger inden for de aftalte kvalitetsgrænser. Grænserne gælder for hvert enkelt billede. Filstørrelserne angiver ukomprimerede byte, og tiderne findes i de tilknyttede måledata.

På Fotoeffekter blev antallet af punkter reduceret med 4,36 % og filen med 4,50 %. På Skriftprøve var tallene 1,53 % og 1,54 %. De tre andre filer er identiske med 0.6. Den automatiske profil valgte Illustration til Numbat og Logo til Kordediagram. Printer har gennemsigtige pixels og uændret alfafejl på 3,0036. De to nye optimeringer var derfor kun relevante på to af disse fem billeder.

[Kontrol med ti decimaler](praecision.json) viser en maksimal stigning i farvefejl på 0,04853 og et maksimalt fald i SSIM på 0,00076. Begge findes på Fotoeffekter. Den visuelle kontrol viste fortsat tydelige farvekanter i de forstørrede tegn i begge versioner. De fem nye eksempler viser derfor både hvor metoden hjælper, og hvor beskedne besparelserne kan være.
