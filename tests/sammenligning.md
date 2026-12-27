# Kontur 0.3 sammenlignet med VTracer og ImageTracerJS

[Åbn Kontur](../Kontur.html) · [Fem faste billeder](README.md) · [Alle måledata](../eksempel/0.3/sammenligning.json) · [Den tidligere havnetest](../eksempel/havn/README.md)

På hvid baggrund opnåede **Kontur den højeste strukturscore på fire af fem billeder**. På cyklen fik ImageTracerJS med 192 farver både den højeste strukturscore og den laveste farvefejl. Konturs SVG fylder 82 kB mod 51,5 MB for den udgave af ImageTracerJS.

**Havnen** er det eneste af de fem motiver, hvor Kontur også fik den laveste gennemsnitlige farvefejl på hvid. ImageTracerJS med 192 farver vandt på det mål på de fire andre. Kontur gav den mindste fil på lunden, cyklen og båndet. På havnen og kaffen gav standardindstillingerne i VTracer mindre filer med større farvefejl.

**Båndet** viser en begrænsning ved Konturs alfagrænse. Mange næsten gennemsigtige pixels forsvinder. Det ses især på sort baggrund, hvor strukturscoren er 0,63946 for Kontur og 0,93324 for ImageTracerJS med 192 farver. De to valgte VTracer-indstillinger gav en stor alfafejl på dette motiv.

![Originaler og eksport fra Kontur](../eksempel/0.3/oversigt.png)

## Sådan læses resultaterne

Målt 27. december 2026 i Chromium 151.0.7922.34. De tre programmer fik de samme PNG-filer. Hver færdig SVG blev tegnet i original størrelse. Filstørrelsen er ukomprimeret. Fejl er gennemsnitlig absolut kanalfejl fra 0 til 255. Struktur er SSIM for lysstyrke i felter på 8 × 8 pixels. Gennemsigtigheden måles også separat.

Kontur valgte automatisk profil. VTracer 1.1.0 og ImageTracerJS 1.2.6 fik hver deres standardindstilling og den indstilling med lavest farvefejl i den tidligere havnetest. De samme to opsætninger pr. program blev brugt på alle fem billeder. Indstillingerne giver forskellig filstørrelse. Billederne bruges løbende i udviklingen af Kontur. En bred vurdering kræver også hidtil usete billeder og forsøg ved samme filstørrelse.

### [Lunde](../eksempel/0.3/lunde.svg)

| Program | Byte ↓ | Fejl på hvid ↓ | Struktur på hvid ↑ | Fejl på sort ↓ | Struktur på sort ↑ | Alfafejl ↓ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Kontur 0.3** | 8.028 | 0,819 | 0,99092 | 0,819 | 0,99092 | 0,0000 |
| VTracer standard | 34.010 | 1,870 | 0,98119 | 1,870 | 0,98119 | 0,0000 |
| VTracer · vt-max | 1.632.488 | 1,661 | 0,98389 | 1,661 | 0,98389 | 0,0000 |
| ImageTracerJS standard | 987.759 | 0,963 | 0,98584 | 1,161 | 0,97945 | 0,5123 |
| ImageTracerJS · it-192 | 19.784.771 | 0,711 | 0,98351 | 0,944 | 0,96888 | 0,6282 |

### [Havn](../eksempel/0.3/havn.svg)

| Program | Byte ↓ | Fejl på hvid ↓ | Struktur på hvid ↑ | Fejl på sort ↓ | Struktur på sort ↑ | Alfafejl ↓ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Kontur 0.3** | 5.580.802 | 5,973 | 0,96411 | 5,973 | 0,96411 | 0,0000 |
| VTracer standard | 5.380.133 | 13,057 | 0,83957 | 13,057 | 0,83957 | 0,0000 |
| VTracer · vt-max | 30.821.916 | 6,781 | 0,93893 | 6,781 | 0,93893 | 0,0000 |
| ImageTracerJS standard | 6.507.273 | 18,078 | 0,82247 | 17,279 | 0,85063 | 4,1645 |
| ImageTracerJS · it-192 | 50.526.161 | 7,401 | 0,92578 | 7,463 | 0,94114 | 1,9987 |

### [Cykel](../eksempel/0.3/cykel.svg)

| Program | Byte ↓ | Fejl på hvid ↓ | Struktur på hvid ↑ | Fejl på sort ↓ | Struktur på sort ↑ | Alfafejl ↓ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Kontur 0.3** | 82.040 | 4,592 | 0,95918 | 4,592 | 0,95918 | 0,0000 |
| VTracer standard | 864.978 | 8,780 | 0,91751 | 8,780 | 0,91751 | 0,0000 |
| VTracer · vt-max | 8.644.568 | 4,702 | 0,96079 | 4,702 | 0,96079 | 0,0000 |
| ImageTracerJS standard | 11.071.666 | 4,332 | 0,95985 | 9,480 | 0,70086 | 6,6891 |
| ImageTracerJS · it-192 | 51.501.124 | 1,722 | 0,97748 | 2,926 | 0,86521 | 2,0731 |

### [Bånd](../eksempel/0.3/baand.svg)

| Program | Byte ↓ | Fejl på hvid ↓ | Struktur på hvid ↑ | Fejl på sort ↓ | Struktur på sort ↑ | Alfafejl ↓ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Kontur 0.3** | 369.609 | 3,005 | 0,97240 | 4,781 | 0,63946 | 6,2056 |
| VTracer standard | 1.736.165 | 81,384 | 0,69362 | 88,842 | 0,45679 | 142,5822 |
| VTracer · vt-max | 8.811.760 | 69,431 | 0,69777 | 77,316 | 0,46267 | 142,5822 |
| ImageTracerJS standard | 517.787 | 8,005 | 0,94990 | 8,403 | 0,91968 | 2,4549 |
| ImageTracerJS · it-192 | 5.246.011 | 2,956 | 0,95454 | 3,126 | 0,93324 | 2,1033 |

### [Kaffe](../eksempel/0.3/kaffe.svg)

| Program | Byte ↓ | Fejl på hvid ↓ | Struktur på hvid ↑ | Fejl på sort ↓ | Struktur på sort ↑ | Alfafejl ↓ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Kontur 0.3** | 864.091 | 3,935 | 0,92830 | 3,935 | 0,92830 | 0,0000 |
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
