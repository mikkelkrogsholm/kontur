# Alle fem billeder i hvert forsøg

[Tilbage til udgivelsestesten](README.md) · [Data for alle ti billeder pr. forsøg](maalinger.json) · [Reference 0.5](../../../tests/reference-0.5.json)

Forskellene gælder den gennemsnitlige absolutte farvefejl og SSIM mod 0.5. Tabellen viser det største tab på hvid eller sort baggrund. En positiv farvefejl eller negativ ændring i SSIM er en forringelse. Ændringen i alfafejl er angivet på skalaen 0–255. Alle størrelser gælder ukomprimeret SVG. Tid er målt frem til aktiv gemmeknap og varierer med maskinens øvrige arbejde.

## R1

| Motiv | Δ MAE | Δ SSIM | Δ alfa | Punkter | Former | Byte | Gradienter | Stop | Spring | ms | Resultat |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Lunde | 0,000000 | 0,0000000 | 0,0000000 | 216 | 14 | 8.028 | 0 | 0 | 0 | 237 | OK |
| Havn | +0,163653 | -0,0018995 | 0,0000000 | 412.193 | 50.215 | 4.714.021 | 92 | 184 | 2.615 | 5.551 | Over grænsen |
| Cykel | 0,000000 | 0,0000000 | 0,0000000 | 3.106 | 35 | 82.040 | 0 | 0 | 0 | 306 | OK |
| Bånd | +0,095058 | -0,0008607 | -0,0000273 | 1.442 | 125 | 64.734 | 124 | 805 | 0 | 835 | OK |
| Kaffe | +0,115288 | -0,0035358 | 0,0000000 | 68.080 | 7.627 | 717.680 | 19 | 38 | 1.585 | 833 | Over grænsen |

## R2

| Motiv | Δ MAE | Δ SSIM | Δ alfa | Punkter | Former | Byte | Gradienter | Stop | Spring | ms | Resultat |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Lunde | 0,000000 | 0,0000000 | 0,0000000 | 216 | 14 | 8.028 | 0 | 0 | 0 | 254 | OK |
| Havn | +0,104280 | -0,0011167 | 0,0000000 | 427.391 | 53.220 | 4.900.067 | 126 | 252 | 2.930 | 5.145 | Over grænsen |
| Cykel | 0,000000 | 0,0000000 | 0,0000000 | 3.106 | 35 | 82.040 | 0 | 0 | 0 | 287 | OK |
| Bånd | +0,095058 | -0,0008607 | -0,0000273 | 1.442 | 125 | 64.734 | 124 | 805 | 0 | 809 | OK |
| Kaffe | +0,068168 | -0,0018869 | 0,0000000 | 71.578 | 8.360 | 756.834 | 20 | 40 | 1.684 | 790 | OK |

## R3

| Motiv | Δ MAE | Δ SSIM | Δ alfa | Punkter | Former | Byte | Gradienter | Stop | Spring | ms | Resultat |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Lunde | 0,000000 | 0,0000000 | 0,0000000 | 216 | 14 | 8.028 | 0 | 0 | 0 | 220 | OK |
| Havn | +0,092068 | -0,0009317 | 0,0000000 | 429.394 | 53.694 | 4.925.258 | 125 | 250 | 2.936 | 5.087 | OK |
| Cykel | 0,000000 | 0,0000000 | 0,0000000 | 3.106 | 35 | 82.040 | 0 | 0 | 0 | 320 | OK |
| Bånd | +0,095058 | -0,0008607 | -0,0000273 | 1.442 | 125 | 64.734 | 124 | 805 | 0 | 793 | OK |
| Kaffe | +0,068168 | -0,0018869 | 0,0000000 | 71.578 | 8.360 | 756.834 | 20 | 40 | 1.684 | 740 | OK |

## R4

| Motiv | Δ MAE | Δ SSIM | Δ alfa | Punkter | Former | Byte | Gradienter | Stop | Spring | ms | Resultat |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Lunde | 0,000000 | 0,0000000 | 0,0000000 | 216 | 14 | 8.028 | 0 | 0 | 0 | 238 | OK |
| Havn | +0,092068 | -0,0009317 | 0,0000000 | 429.394 | 53.694 | 4.925.258 | 125 | 250 | 2.936 | 5.269 | OK |
| Cykel | 0,000000 | 0,0000000 | 0,0000000 | 3.106 | 35 | 82.040 | 0 | 0 | 0 | 319 | OK |
| Bånd | +0,095058 | -0,0008607 | -0,0000273 | 1.442 | 125 | 64.734 | 124 | 805 | 0 | 812 | OK |
| Kaffe | +0,068560 | -0,0018718 | 0,0000000 | 71.587 | 8.406 | 757.899 | 20 | 40 | 1.698 | 742 | OK |

## R5

| Motiv | Δ MAE | Δ SSIM | Δ alfa | Punkter | Former | Byte | Gradienter | Stop | Spring | ms | Resultat |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Lunde | 0,000000 | 0,0000000 | 0,0000000 | 216 | 14 | 8.028 | 0 | 0 | 0 | 255 | OK |
| Havn | +0,092068 | -0,0009317 | 0,0000000 | 429.394 | 53.694 | 4.925.258 | 125 | 250 | 2.936 | 5.187 | OK |
| Cykel | 0,000000 | 0,0000000 | 0,0000000 | 3.106 | 35 | 82.040 | 0 | 0 | 0 | 305 | OK |
| Bånd | +0,095058 | -0,0008607 | -0,0000273 | 1.442 | 125 | 64.734 | 124 | 805 | 0 | 833 | OK |
| Kaffe | +0,060118 | -0,0012972 | 0,0000000 | 72.332 | 8.369 | 764.069 | 20 | 40 | 1.694 | 817 | OK |
