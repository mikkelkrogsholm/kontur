# Kontur 0.4 sammenlignet med VTracer og ImageTracerJS

[Åbn Kontur](../Kontur.html) · [Punkter og filstørrelser i 0.3 og 0.4](README.md) · [Alle måledata](../eksempel/0.4/sammenligning.json) · [Sammenligning fra 0.3](sammenligning.md)

På **Bånd** fik Kontur 0.4 den laveste farvefejl, den laveste alfafejl, den højeste strukturscore og den mindste fil blandt de fem afprøvede indstillinger. På sort baggrund er strukturscoren 0,93724. Den nærmeste er ImageTracerJS med 192 farver med en score på 0,93324. Konturs SVG fylder 338.663 byte mod 5.246.011 byte. Der er stadig synlige trin mellem nogle af farverne i båndet.

![Original og to versioner af Bånd på sort, inklusive en forstærket visning af alfakanalen](../eksempel/0.4/baand-sammenligning.png)

## De fem motiver samlet

- **Struktur på hvid** er bedst hos Kontur på fire billeder. ImageTracerJS med 192 farver vinder på Cykel, hvor det til gengæld skriver 51,5 MB mod 82 kB hos Kontur.
- **Farvefejl på hvid** er lavest hos Kontur på Havn og Bånd. ImageTracerJS med 192 farver har den laveste fejl på Lunde, Cykel og Kaffe.
- **Filstørrelse** er mindst hos Kontur på Lunde, Cykel og Bånd. VTracer med standardindstillinger giver mindre filer på Havn og Kaffe med større farvefejl.

## Metode

Målt 27. december 2026 i Chromium 151.0.7922.34. Kontur valgte automatisk profil. VTracer 1.1.0 og ImageTracerJS 1.2.6 bruger hver deres standardindstilling og den opsætning fra [havnetesten](../eksempel/havn/README.md), der gav mindst farvefejl. Alle fem PNG-filer er ens på tværs af programmerne. De 20 tidligere eksporter fra de to andre programmer blev kontrolleret med SHA-256 og tegnet igen med den fælles [målekode](metrics.cjs).

Filerne måles ukomprimeret. Fejl er gennemsnitlig absolut kanalfejl på en skala fra 0 til 255. Struktur er SSIM for lysstyrke i felter på 8 × 8 pixels ved original opløsning. De fem billeder bruges til udvikling. En bredere vurdering kræver også nye billeder og sammenlignelige filstørrelser.

### [Lunde](../eksempel/0.4/lunde.svg)

| Program | Byte ↓ | Fejl på hvid ↓ | Struktur på hvid ↑ | Fejl på sort ↓ | Struktur på sort ↑ | Alfafejl ↓ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Kontur 0.4** | 8.028 | 0,819 | 0,99092 | 0,819 | 0,99092 | 0,0000 |
| VTracer standard | 34.010 | 1,870 | 0,98119 | 1,870 | 0,98119 | 0,0000 |
| VTracer · vt-max | 1.632.488 | 1,661 | 0,98389 | 1,661 | 0,98389 | 0,0000 |
| ImageTracerJS standard | 987.759 | 0,963 | 0,98584 | 1,161 | 0,97945 | 0,5123 |
| ImageTracerJS · it-192 | 19.784.771 | 0,711 | 0,98351 | 0,944 | 0,96888 | 0,6282 |

### [Havn](../eksempel/0.4/havn.svg)

| Program | Byte ↓ | Fejl på hvid ↓ | Struktur på hvid ↑ | Fejl på sort ↓ | Struktur på sort ↑ | Alfafejl ↓ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Kontur 0.4** | 5.474.106 | 5,973 | 0,96411 | 5,973 | 0,96411 | 0,0000 |
| VTracer standard | 5.380.133 | 13,057 | 0,83957 | 13,057 | 0,83957 | 0,0000 |
| VTracer · vt-max | 30.821.916 | 6,781 | 0,93893 | 6,781 | 0,93893 | 0,0000 |
| ImageTracerJS standard | 6.507.273 | 18,078 | 0,82247 | 17,279 | 0,85063 | 4,1645 |
| ImageTracerJS · it-192 | 50.526.161 | 7,401 | 0,92578 | 7,463 | 0,94114 | 1,9987 |

### [Cykel](../eksempel/0.4/cykel.svg)

| Program | Byte ↓ | Fejl på hvid ↓ | Struktur på hvid ↑ | Fejl på sort ↓ | Struktur på sort ↑ | Alfafejl ↓ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Kontur 0.4** | 82.040 | 4,592 | 0,95918 | 4,592 | 0,95918 | 0,0000 |
| VTracer standard | 864.978 | 8,780 | 0,91751 | 8,780 | 0,91751 | 0,0000 |
| VTracer · vt-max | 8.644.568 | 4,702 | 0,96079 | 4,702 | 0,96079 | 0,0000 |
| ImageTracerJS standard | 11.071.666 | 4,332 | 0,95985 | 9,480 | 0,70086 | 6,6891 |
| ImageTracerJS · it-192 | 51.501.124 | 1,722 | 0,97748 | 2,926 | 0,86521 | 2,0731 |

### [Bånd](../eksempel/0.4/baand.svg)

| Program | Byte ↓ | Fejl på hvid ↓ | Struktur på hvid ↑ | Fejl på sort ↓ | Struktur på sort ↑ | Alfafejl ↓ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Kontur 0.4** | 338.663 | 1,895 | 0,97283 | 2,287 | 0,93724 | 1,4780 |
| VTracer standard | 1.736.165 | 81,384 | 0,69362 | 88,842 | 0,45679 | 142,5822 |
| VTracer · vt-max | 8.811.760 | 69,431 | 0,69777 | 77,316 | 0,46267 | 142,5822 |
| ImageTracerJS standard | 517.787 | 8,005 | 0,94990 | 8,403 | 0,91968 | 2,4549 |
| ImageTracerJS · it-192 | 5.246.011 | 2,956 | 0,95454 | 3,126 | 0,93324 | 2,1033 |

### [Kaffe](../eksempel/0.4/kaffe.svg)

| Program | Byte ↓ | Fejl på hvid ↓ | Struktur på hvid ↑ | Fejl på sort ↓ | Struktur på sort ↑ | Alfafejl ↓ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Kontur 0.4** | 849.367 | 3,934 | 0,92835 | 3,934 | 0,92835 | 0,0000 |
| VTracer standard | 757.625 | 10,508 | 0,74912 | 10,508 | 0,74912 | 0,0000 |
| VTracer · vt-max | 5.943.379 | 4,519 | 0,89526 | 4,519 | 0,89526 | 0,0000 |
| ImageTracerJS standard | 1.121.842 | 10,081 | 0,74783 | 9,918 | 0,76227 | 3,9542 |
| ImageTracerJS · it-192 | 11.007.230 | 3,655 | 0,91783 | 3,725 | 0,93709 | 2,6241 |

## Gentag sammenligningen

Efter den almindelige [installation af testværktøjer](../README.md#byg-og-test) køres følgende i projektmappen. De to ekstra programmer bruges kun i denne sammenligning.

```sh
uv pip install --target build/bench/py vtracer==1.1.0
npm install --prefix build/bench --ignore-scripts --no-audit --no-fund imagetracerjs@1.2.6
./build.sh
node tests/compare.cjs
```

[Scriptet](compare.cjs) læser de fem eksporter fra den seneste standardmåling og kører [VTracer](reference.py) og [ImageTracerJS](bench.cjs) lokalt. Det gemmer resultaterne og alle 20 sammenligningsfiler under `build/maalinger/sammenligning/`. [Målekoden](metrics.cjs) er fælles for alle tre programmer.

Efter næste kørsel af `./build.sh` kan `node tests/compare.cjs --reuse` tegne de 20 gemte SVG’er igen og sammenligne dem med de fem nye eksporter. Originaler og gemte SVG-filer kontrolleres mod de registrerede kontrolsummer. Kør uden `--reuse` for at generere alle sammenligningsfilerne på ny.
