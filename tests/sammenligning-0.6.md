# Kontur 0.6 sammenlignet med VTracer og ImageTracerJS

[Målinger](../eksempel/0.6/sammenligning.json) · [Testmetode](README.md) · [Sammenligningen fra 0.5](sammenligning-0.5.md)

På Havn giver Kontur den mindste fil og den laveste farvefejl i denne prøve. Forskellen på Kaffe er mere sammensat. VTracer med standardindstillinger giver en mindre fil. ImageTracerJS med 192 farver har den laveste farvefejl og en langt større fil.

![Nærbilleder af Havn, Kaffe og Bånd ved siden af 0.5 og originalerne](../eksempel/0.6/udsnit.png)

## Metode

Målt i Chromium 151.0.7922.34 med de fem faste originaler. Kontur valgte automatisk profil. VTracer 1.1.0 og ImageTracerJS 1.2.6 bruger hver deres standardindstilling og den opsætning fra [havnetesten](../eksempel/havn/README.md), der gav mindst farvefejl. Alle 20 tidligere eksporter blev kontrolleret med SHA-256 og tegnet igen med [samme målekode](metrics.cjs).

[VTracer](reference.py) bruger i `vt-max` værdierne `filter_speckle=0`, `color_precision=8`, `layer_difference=2`, `length_threshold=2`, `corner_threshold=40` og `optimize=2`. [ImageTracerJS](bench.cjs) bruger i `it-192` værdierne `numberofcolors=192`, `pathomit=3`, `ltres=0.4`, `qtres=0.4`, `colorquantcycles=6` og `roundcoords=2`.

Filerne måles ukomprimeret. Fejl er gennemsnitlig absolut kanalfejl på en skala fra 0 til 255. Struktur er SSIM for lysstyrke i felter på 8 × 8 pixels ved original opløsning. Spring er bratte ændringer i jævne områder. De fem billeder indgår i udviklingen. Antallet af testede programmer, indstillinger og billeder er for lille til at udpege en samlet vinder.

### [Lunde](../eksempel/0.6/lunde.svg)

| Program | Byte ↓ | Fejl på hvid ↓ | Struktur på hvid ↑ | Fejl på sort ↓ | Struktur på sort ↑ | Alfafejl ↓ | Spring ↓ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Kontur 0.6** | 8.028 | 0,819 | 0,99092 | 0,819 | 0,99092 | 0,0000 | 0 |
| VTracer standard | 34.010 | 1,870 | 0,98119 | 1,870 | 0,98119 | 0,0000 | 127 |
| VTracer · vt-max | 1.632.488 | 1,661 | 0,98389 | 1,661 | 0,98389 | 0,0000 | 44 |
| ImageTracerJS standard | 987.759 | 0,963 | 0,98584 | 1,161 | 0,97945 | 0,5123 | 2.382 |
| ImageTracerJS · it-192 | 19.784.771 | 0,711 | 0,98351 | 0,944 | 0,96888 | 0,6282 | 13.452 |

### [Havn](../eksempel/0.6/havn.svg)

| Program | Byte ↓ | Fejl på hvid ↓ | Struktur på hvid ↑ | Fejl på sort ↓ | Struktur på sort ↑ | Alfafejl ↓ | Spring ↓ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Kontur 0.6** | 4.980.614 | 6,054 | 0,96331 | 6,054 | 0,96331 | 0,0000 | 2.984 |
| VTracer standard | 5.380.133 | 13,057 | 0,83957 | 13,057 | 0,83957 | 0,0000 | 101 |
| VTracer · vt-max | 30.821.916 | 6,781 | 0,93893 | 6,781 | 0,93893 | 0,0000 | 1.385 |
| ImageTracerJS standard | 6.507.273 | 18,078 | 0,82247 | 17,279 | 0,85063 | 4,1645 | 10.811 |
| ImageTracerJS · it-192 | 50.526.161 | 7,401 | 0,92578 | 7,463 | 0,94114 | 1,9987 | 25.185 |

### [Cykel](../eksempel/0.6/cykel.svg)

| Program | Byte ↓ | Fejl på hvid ↓ | Struktur på hvid ↑ | Fejl på sort ↓ | Struktur på sort ↑ | Alfafejl ↓ | Spring ↓ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Kontur 0.6** | 82.040 | 4,592 | 0,95918 | 4,592 | 0,95918 | 0,0000 | 0 |
| VTracer standard | 864.978 | 8,780 | 0,91751 | 8,780 | 0,91751 | 0,0000 | 127 |
| VTracer · vt-max | 8.644.568 | 4,702 | 0,96079 | 4,702 | 0,96079 | 0,0000 | 35 |
| ImageTracerJS standard | 11.071.666 | 4,332 | 0,95985 | 9,480 | 0,70086 | 6,6891 | 0 |
| ImageTracerJS · it-192 | 51.501.124 | 1,722 | 0,97748 | 2,926 | 0,86521 | 2,0731 | 13.743 |

### [Bånd](../eksempel/0.6/baand.svg)

| Program | Byte ↓ | Fejl på hvid ↓ | Struktur på hvid ↑ | Fejl på sort ↓ | Struktur på sort ↑ | Alfafejl ↓ | Spring ↓ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Kontur 0.6** | 64.734 | 1,352 | 0,98993 | 1,732 | 0,95377 | 1,2590 | 0 |
| VTracer standard | 1.736.165 | 81,384 | 0,69362 | 88,842 | 0,45679 | 142,5822 | 53 |
| VTracer · vt-max | 8.811.760 | 69,431 | 0,69777 | 77,316 | 0,46267 | 142,5822 | 43.414 |
| ImageTracerJS standard | 517.787 | 8,005 | 0,94990 | 8,403 | 0,91968 | 2,4549 | 20.884 |
| ImageTracerJS · it-192 | 5.246.011 | 2,956 | 0,95454 | 3,126 | 0,93324 | 2,1033 | 49.660 |

### [Kaffe](../eksempel/0.6/kaffe.svg)

| Program | Byte ↓ | Fejl på hvid ↓ | Struktur på hvid ↑ | Fejl på sort ↓ | Struktur på sort ↑ | Alfafejl ↓ | Spring ↓ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Kontur 0.6** | 776.791 | 3,985 | 0,92677 | 3,985 | 0,92677 | 0,0000 | 1.678 |
| VTracer standard | 757.625 | 10,508 | 0,74912 | 10,508 | 0,74912 | 0,0000 | 116 |
| VTracer · vt-max | 5.943.379 | 4,519 | 0,89526 | 4,519 | 0,89526 | 0,0000 | 48 |
| ImageTracerJS standard | 1.121.842 | 10,081 | 0,74783 | 9,918 | 0,76227 | 3,9542 | 4.365 |
| ImageTracerJS · it-192 | 11.007.230 | 3,655 | 0,91783 | 3,725 | 0,93709 | 2,6241 | 5.437 |
