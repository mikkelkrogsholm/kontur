# Kontur 0.5 sammenlignet med VTracer og ImageTracerJS

[Åbn Kontur](../Kontur.html) · [De fem motiver](README.md) · [Måledata](../eksempel/0.5/sammenligning.json) · [Sammenligning fra 0.4](sammenligning-0.4.md)

På **Bånd** gav Kontur den mindste fil og den laveste farvefejl på både sort og hvid blandt de fem indstillinger. Strukturscoren på sort blev 0,95463. ImageTracerJS med 192 farver nåede 0,93324. Den gennemsnitlige alfafejl var henholdsvis 1,2590 og 2,1033 på skalaen 0–255.

![Originalen, 0.4 og 0.5 i hel figur og samme udsnit af folden](../eksempel/0.5/gradienter.png)

## De fem motiver samlet

- **Struktur på hvid** er højest hos Kontur på fire billeder. ImageTracerJS med 192 farver har den højeste score på Cykel, hvor det til gengæld skriver 51,5 MB mod 82 kB hos Kontur.
- **Farvefejl på hvid** er lavest hos Kontur på Havn og Bånd. ImageTracerJS med 192 farver har den laveste fejl på Lunde, Cykel og Kaffe.
- **Filstørrelse** er mindst hos Kontur på Lunde, Cykel og Bånd. VTracer med standardindstillinger giver mindre filer på Havn og Kaffe med større farvefejl.

## Metode

Målt 27. december 2026 i Chromium 151.0.7922.34. Kontur valgte automatisk profil. VTracer 1.1.0 og ImageTracerJS 1.2.6 bruger hver deres standardindstilling og den opsætning fra [havnetesten](../eksempel/havn/README.md), der gav mindst farvefejl. Alle fem PNG-filer er ens på tværs af programmerne. De 20 tidligere eksporter fra de to andre programmer blev kontrolleret med SHA-256 og tegnet igen med den fælles [målekode](metrics.cjs).

Filerne måles ukomprimeret. Fejl er gennemsnitlig absolut kanalfejl på en skala fra 0 til 255. Struktur er SSIM for lysstyrke i felter på 8 × 8 pixels ved original opløsning. Spring er bratte ændringer i jævne områder målt med [samme metode som for Kontur](README.md). De fem billeder bruges også til udvikling. En bredere vurdering kræver nye billeder og sammenlignelige filstørrelser.

### [Lunde](../eksempel/0.5/lunde.svg)

| Program | Byte ↓ | Fejl på hvid ↓ | Struktur på hvid ↑ | Fejl på sort ↓ | Struktur på sort ↑ | Alfafejl ↓ | Spring ↓ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Kontur 0.5** | 8.028 | 0,819 | 0,99092 | 0,819 | 0,99092 | 0,0000 | 0 |
| VTracer standard | 34.010 | 1,870 | 0,98119 | 1,870 | 0,98119 | 0,0000 | 127 |
| VTracer · vt-max | 1.632.488 | 1,661 | 0,98389 | 1,661 | 0,98389 | 0,0000 | 44 |
| ImageTracerJS standard | 987.759 | 0,963 | 0,98584 | 1,161 | 0,97945 | 0,5123 | 2.382 |
| ImageTracerJS · it-192 | 19.784.771 | 0,711 | 0,98351 | 0,944 | 0,96888 | 0,6282 | 13.452 |

### [Havn](../eksempel/0.5/havn.svg)

| Program | Byte ↓ | Fejl på hvid ↓ | Struktur på hvid ↑ | Fejl på sort ↓ | Struktur på sort ↑ | Alfafejl ↓ | Spring ↓ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Kontur 0.5** | 5.474.106 | 5,973 | 0,96411 | 5,973 | 0,96411 | 0,0000 | 3.442 |
| VTracer standard | 5.380.133 | 13,057 | 0,83957 | 13,057 | 0,83957 | 0,0000 | 101 |
| VTracer · vt-max | 30.821.916 | 6,781 | 0,93893 | 6,781 | 0,93893 | 0,0000 | 1.385 |
| ImageTracerJS standard | 6.507.273 | 18,078 | 0,82247 | 17,279 | 0,85063 | 4,1645 | 10.811 |
| ImageTracerJS · it-192 | 50.526.161 | 7,401 | 0,92578 | 7,463 | 0,94114 | 1,9987 | 25.185 |

### [Cykel](../eksempel/0.5/cykel.svg)

| Program | Byte ↓ | Fejl på hvid ↓ | Struktur på hvid ↑ | Fejl på sort ↓ | Struktur på sort ↑ | Alfafejl ↓ | Spring ↓ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Kontur 0.5** | 82.040 | 4,592 | 0,95918 | 4,592 | 0,95918 | 0,0000 | 0 |
| VTracer standard | 864.978 | 8,780 | 0,91751 | 8,780 | 0,91751 | 0,0000 | 127 |
| VTracer · vt-max | 8.644.568 | 4,702 | 0,96079 | 4,702 | 0,96079 | 0,0000 | 35 |
| ImageTracerJS standard | 11.071.666 | 4,332 | 0,95985 | 9,480 | 0,70086 | 6,6891 | 0 |
| ImageTracerJS · it-192 | 51.501.124 | 1,722 | 0,97748 | 2,926 | 0,86521 | 2,0731 | 13.743 |

### [Bånd](../eksempel/0.5/baand.svg)

| Program | Byte ↓ | Fejl på hvid ↓ | Struktur på hvid ↑ | Fejl på sort ↓ | Struktur på sort ↑ | Alfafejl ↓ | Spring ↓ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Kontur 0.5** | 105.637 | 1,260 | 0,99079 | 1,637 | 0,95463 | 1,2590 | 0 |
| VTracer standard | 1.736.165 | 81,384 | 0,69362 | 88,842 | 0,45679 | 142,5822 | 53 |
| VTracer · vt-max | 8.811.760 | 69,431 | 0,69777 | 77,316 | 0,46267 | 142,5822 | 43.414 |
| ImageTracerJS standard | 517.787 | 8,005 | 0,94990 | 8,403 | 0,91968 | 2,4549 | 20.884 |
| ImageTracerJS · it-192 | 5.246.011 | 2,956 | 0,95454 | 3,126 | 0,93324 | 2,1033 | 49.660 |

### [Kaffe](../eksempel/0.5/kaffe.svg)

| Program | Byte ↓ | Fejl på hvid ↓ | Struktur på hvid ↑ | Fejl på sort ↓ | Struktur på sort ↑ | Alfafejl ↓ | Spring ↓ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Kontur 0.5** | 849.367 | 3,934 | 0,92835 | 3,934 | 0,92835 | 0,0000 | 1.720 |
| VTracer standard | 757.625 | 10,508 | 0,74912 | 10,508 | 0,74912 | 0,0000 | 116 |
| VTracer · vt-max | 5.943.379 | 4,519 | 0,89526 | 4,519 | 0,89526 | 0,0000 | 48 |
| ImageTracerJS standard | 1.121.842 | 10,081 | 0,74783 | 9,918 | 0,76227 | 3,9542 | 4.365 |
| ImageTracerJS · it-192 | 11.007.230 | 3,655 | 0,91783 | 3,725 | 0,93709 | 2,6241 | 5.437 |
