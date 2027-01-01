# Kontur 0.14 measurements

A thin channel above a loop in a synthetic pen stroke used to close during curve fitting. Keeping the two banks apart removed the extra hole. Ten round dots across four drawings now export as circles.

[Input PNG](../../docs/examples/cursive.png) · [Editable SVG](../../docs/examples/cursive.svg) · [Five visual comparisons](topology.png)

## Image panel

Chromium 151 on Linux ARM64. W and B are white and black backgrounds. Lower mean absolute error (MAE) and higher structural similarity (SSIM) are better. Alpha is mean absolute opacity error. Deltas compare 0.14 with 0.13.1 on identical inputs. Timing is one local run with other tests running. Native SVG shapes do not count as path nodes.

| Drawing | MAE W | MAE B | Alpha | SSIM W | SSIM B | Steps | Nodes | Shapes | Gradients | Bytes | ms | Δ MAE W | Δ nodes | Δ bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| lunde | 0.819492 | 0.819492 | 0 | 0.990917 | 0.990917 | 0 | 216 | 14 | 0 | 8028 | 166 | 0.0 | 0 | 0 |
| havn | 6.064619 | 6.064619 | 0 | 0.963173 | 0.963173 | 2936 | 429394 | 53694 | 125 | 4925258 | 4427 | 0.0 | 0 | 0 |
| cykel | 4.591626 | 4.591626 | 0 | 0.959184 | 0.959184 | 0 | 3106 | 35 | 0 | 82040 | 167 | 0.0 | 0 | 0 |
| baand | 1.352489 | 1.732134 | 1.259007 | 0.989931 | 0.95377 | 0 | 1442 | 125 | 124 | 64734 | 690 | 0.0 | 0 | 0 |
| kaffe | 3.994171 | 3.994171 | 0 | 0.927049 | 0.927049 | 1694 | 72332 | 8369 | 20 | 764069 | 762 | 0.0 | 0 | 0 |
| pearl | 0.291403 | 0.291403 | 0 | 0.999808 | 0.999808 | 0 | 4 | 1 | 1 | 347 | 67 | 0.0 | 0 | 0 |
| ice | 0.286521 | 0.286521 | 0 | 0.99702 | 0.99702 | 0 | 4 | 1 | 1 | 388 | 84 | 0.0 | 0 | 0 |
| haze | 0.316793 | 0.280638 | 0.238095 | 0.996436 | 0.996785 | 0 | 4 | 1 | 1 | 393 | 67 | 0.0 | 0 | 0 |
| lead | 0.426266 | 0.330508 | 0.143266 | 0.994708 | 0.995785 | 0 | 4 | 1 | 1 | 400 | 67 | 0.0 | 0 | 0 |
| inset | 4.280417 | 4.280417 | 0 | 0.991202 | 0.991202 | 0 | 4 | 1 | 0 | 198 | 66 | 0.0 | 0 | 0 |
| citrus | 0.324736 | 0.332186 | 0.067999 | 0.995414 | 0.995143 | 0 | 205 | 13 | 7 | 5199 | 102 | 0.0 | 0 | 0 |
| fjord | 0.335801 | 0.335801 | 0 | 0.995648 | 0.995648 | 0 | 503 | 27 | 10 | 8449 | 118 | 0.0 | 0 | 0 |
| nova | 0.23356 | 0.269169 | 0.260947 | 0.997147 | 0.996588 | 0 | 130 | 9 | 4 | 3099 | 167 | 0.0 | 0 | 0 |
| pulse | 0.340012 | 0.329956 | 0.018285 | 0.996602 | 0.99661 | 0 | 195 | 33 | 23 | 9441 | 117 | 0.0 | 0 | 0 |
| swift | 0.355932 | 0.374926 | 0.470886 | 0.99494 | 0.987642 | 0 | 563 | 14 | 7 | 7150 | 133 | 0.0 | 0 | 0 |
| console | 0.264373 | 0.250623 | 0.02043 | 0.997412 | 0.997434 | 0 | 2 | 11 | 8 | 2836 | 132 | 0.0 | 0 | 0 |
| duet | 0.128479 | 0.121239 | 0.165613 | 0.999131 | 0.99919 | 0 | 4 | 6 | 0 | 663 | 117 | 0.0 | 0 | 0 |
| pearlight | 0.199095 | 0.217966 | 0.163726 | 0.998071 | 0.997991 | 0 | 0 | 2 | 1 | 591 | 83 | 0.0 | 0 | 0 |
| pin | 0.136568 | 0.14446 | 0.124482 | 0.9987 | 0.998642 | 0 | 23 | 2 | 1 | 994 | 116 | 0.0 | 0 | 0 |
| slides | 0.074889 | 0.015861 | 0.035343 | 0.999763 | 0.999844 | 0 | 0 | 2 | 0 | 349 | 116 | 0.0 | 0 | 0 |
| freehand-calligraphy | 0.209015 | 0.092478 | 0.301003 | 0.998787 | 0.999086 | 0 | 6 | 2 | 0 | 450 | 85 | 0.0 | 0 | 0 |
| freehand-handwriting | 0.572344 | 0.190579 | 0.762888 | 0.995047 | 0.996489 | 0 | 56 | 3 | 0 | 1103 | 102 | 0.0 | 0 | 0 |
| freehand-brush | 0.168962 | 0.145428 | 0.314104 | 0.999097 | 0.999015 | 0 | 8 | 2 | 0 | 740 | 88 | 0.0 | 0 | 0 |
| freehand-technical | 0.260731 | 0.109078 | 0.363396 | 0.999346 | 0.999501 | 0 | 12 | 6 | 0 | 880 | 100 | 0.0 | 0 | 0 |
| freehand-emblem | 1.0282 | 0.378409 | 1.407941 | 0.988497 | 0.990289 | 0 | 45 | 4 | 0 | 1423 | 84 | -0.04156 | 4 | 56 |
| topology-cursive | 0.815659 | 0.245138 | 1.060457 | 0.992379 | 0.993735 | 0 | 119 | 10 | 0 | 4009 | 100 | -0.02109 | -5 | -165 |
| topology-botanical | 0.807115 | 0.296082 | 1.103137 | 0.991761 | 0.991755 | 0 | 105 | 9 | 0 | 3190 | 116 | -0.016601 | -12 | -406 |
| topology-calligraphy | 0.801172 | 0.304309 | 1.10515 | 0.988036 | 0.991021 | 0 | 94 | 9 | 0 | 3134 | 117 | -0.009117 | -4 | -127 |
| topology-ornament | 1.367901 | 0.472853 | 1.841424 | 0.987703 | 0.987346 | 0 | 118 | 18 | 0 | 2797 | 150 | -0.03753 | -16 | -496 |
| topology-mixed-sketch | 0.329794 | 0.115527 | 0.439904 | 0.998294 | 0.998377 | 0 | 293 | 20 | 0 | 4851 | 183 | 0.0 | 0 | 0 |
| extra-baselinep2_0 | 0.94781 | 0.234481 | 1.182508 | 0.984398 | 0.987898 | 0 | 96 | 26 | 0 | 3327 | 99 | 0.0 | 0 | 0 |
| extra-baselinep2_1 | 0.101608 | 0.027272 | 0.128881 | 0.998169 | 0.999023 | 0 | 135 | 29 | 0 | 2645 | 82 | 0.0 | 0 | 0 |
| extra-controlp0_0 | 0.218608 | 0.060246 | 0.278373 | 0.997263 | 0.997057 | 0 | 52 | 15 | 0 | 1140 | 86 | 0.0 | 0 | 0 |
| extra-controlp0_1 | 0.042098 | 0.043582 | 0.085246 | 0.99947 | 0.998885 | 0 | 61 | 15 | 0 | 1741 | 83 | 0.0 | 0 | 0 |
| extra-sharp | 0.248548 | 0 | 0.248548 | 0.997674 | 1 | 0 | 58 | 13 | 0 | 1023 | 100 | 0.0 | 0 | 0 |
| extra-sweepp0_0_1 | 0.081646 | 0.023082 | 0.104357 | 0.999173 | 0.999532 | 0 | 48 | 15 | 0 | 2045 | 149 | 0.0 | 0 | 0 |
| extra-sweepp0_1_2 | 0.042098 | 0.043582 | 0.085246 | 0.999234 | 0.998349 | 0 | 61 | 15 | 0 | 1739 | 82 | 0.0 | 0 | 0 |
| extra-variantsu1_0 | 0.098876 | 0.026503 | 0.125357 | 0.998194 | 0.99898 | 0 | 135 | 29 | 0 | 2504 | 101 | 0.0 | 0 | 0 |
| extra-variantsv0_0 | 0.763468 | 0.188339 | 0.951762 | 0.989734 | 0.990995 | 0 | 111 | 26 | 0 | 3082 | 222 | 0.0 | 0 | 0 |
| extra-variantsv1_1 | 0.189204 | 0.050606 | 0.239246 | 0.997427 | 0.998736 | 0 | 226 | 29 | 0 | 2493 | 130 | 0.0 | 0 | 0 |

The emblem used four more nodes and 56 more bytes. Its white-background error fell from 1.070 to 1.028. The 35 unchanged drawings kept their quality, node and byte measurements.

## Five-design control

The historical Fontur reference uses its own frozen implementation. Byte equality checks the reference run. It does not measure changes to current Fontur. The [Struktur geometry dependency](https://github.com/mikkelkrogsholm/struktur/tree/v0.9.0) is locked independently.

| Design | Source % | Hidden % | Extra % | TTF match % | Points | SVG bytes | TTF bytes | ms | Identical to 00 / best |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Heavy | 99.01 | 77.19 | 74.43 | 97.73 | 1037 | 12675 | 5296 | 4.4 | true / true |
| Narrow | 97.77 | 69.38 | 67.55 | 94.64 | 1057 | 12692 | 5360 | 3.7 | true / true |
| Slab | 98.42 | 76.95 | 68.16 | 96.3 | 1235 | 14038 | 5796 | 5.9 | true / true |
| Serif | 97.79 | 68.25 | 58.48 | 96.84 | 1277 | 14377 | 5988 | 3.8 | true / true |
| Mono | 97.99 | 73.76 | 63.52 | 96.21 | 1009 | 12154 | 5224 | 2.9 | true / true |

Appearance and font checks passed.

## Trial decisions

1. Tightening every narrow gap kept the channel open at a cost of 29 extra nodes on the cursive study. Rejected.
2. Requiring widening on both sides reduced the excess to three nodes but altered a protected row of tick marks. Rejected.
3. Checking that each bank continues past the narrow point retained the ticks. All 26 small-mark checks passed.
4. Replaced local curve primitives with Struktur 0.9.0. All 40 rows retained their measured quality and size.
5. Added a radial alpha and symmetry test for isolated marks 6 to 16 pixels across. Four drawings improved, with 40 fewer path nodes and 1,291 fewer bytes across them relative to trial 4.
6. Rebuilt for release and checked all rows against trial 5.

## Reproduce

Follow the [joint panel setup](../../tests/adaptive/README.md). Run the commands below in two clean checkouts, first at v0.13.1 with the current tests and then at v0.14.0. Use the same frozen reference, browser and rasterizer. Preserve the baseline directory as build/v012/00 in the second checkout. Set n to 00 for the baseline and 06 for the release. The final assertion requires the corrected topology and should fail on the baseline.

~~~sh
bash tests/freehand/run.sh "$n" 00
d=build/v012/$n
node tests/topology/measure.cjs chromium "$d"
node tests/details/panel.cjs "$d"
node tests/details/check.cjs chromium "$d/Kontur.html"
node tests/topology/verify.cjs "$d"
~~~
