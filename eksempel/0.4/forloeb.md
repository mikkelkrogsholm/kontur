# Kontur 0.4 development log

[Results and test method](../../tests/README.md) · [Runs with measurements for every image](forloeb.json) · [Final version](resultat.json)

On December 27, 2026, all five images were exported in 21 standard runs during 0.4 development. This yielded 105 measurements from 18 different app builds. The total includes repeat runs of the same version. The previous method was also tested separately.

Each cell shows **nodes · bytes** in the SVG. The second column gives the start of the app file’s SHA-256 hash. Repeat hashes identify identical app files.

| Run | Hash | Puffin | Harbor | Bicycle | Ribbon | Coffee |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 0.3 | a7e2bea | 216 · 8,028 | 484,460 · 5,580,802 | 3,106 · 82,040 | 33,229 · 369,609 | 81,860 · 864,091 |
| 1 | a66e6a1 | 216 · 8,028 | 484,460 · 5,580,802 | 3,106 · 82,040 | 33,232 · 374,041 | 81,860 · 864,091 |
| 2 | e9106d2 | 216 · 8,028 | 484,452 · 5,581,930 | 3,106 · 82,040 | 33,188 · 374,592 | 81,864 · 864,387 |
| 3 | 79392ee | 216 · 8,028 | 484,452 · 5,581,930 | 3,106 · 82,040 | 33,188 · 374,592 | 81,864 · 864,387 |
| 4 | 81fd7dd | 216 · 8,028 | 484,452 · 5,581,930 | 3,106 · 82,040 | 33,188 · 374,592 | 81,864 · 864,387 |
| 5 | f8bebe5 | 216 · 8,028 | 484,339 · 5,582,092 | 3,106 · 82,040 | 33,149 · 374,504 | 81,676 · 863,918 |
| 6 | db2f79f | 216 · 8,028 | 484,450 · 5,478,073 | 3,106 · 82,040 | 33,188 · 369,632 | 81,864 · 850,151 |
| 7 | ad62fda | 216 · 8,028 | 484,452 · 5,476,566 | 3,106 · 82,040 | 33,188 · 369,147 | 81,862 · 849,896 |
| 8 | d1ace5e | 216 · 8,028 | 483,611 · 5,474,062 | 3,106 · 82,040 | 33,049 · 368,250 | 81,747 · 849,390 |
| 9 | 5ee1bbb | 216 · 8,028 | 483,616 · 5,474,159 | 3,106 · 82,040 | 33,073 · 368,160 | 81,746 · 849,352 |
| 10 | 9285d94 | 216 · 8,028 | 483,606 · 5,474,022 | 3,106 · 82,040 | 33,055 · 368,151 | 81,746 · 849,367 |
| 11 | e438f5c | 216 · 8,028 | 483,616 · 5,474,159 | 3,106 · 82,040 | 33,119 · 368,712 | 81,746 · 849,367 |
| 12 | e438f5c | 216 · 8,028 | 483,616 · 5,474,159 | 3,106 · 82,040 | 33,119 · 368,712 | 81,746 · 849,367 |
| 13 | 7130c72 | 216 · 8,028 | 483,616 · 5,474,159 | 3,106 · 82,040 | 33,119 · 368,712 | 81,746 · 849,367 |
| 14 | 7130c72 | 216 · 8,028 | 483,616 · 5,474,159 | 3,106 · 82,040 | 33,119 · 368,712 | 81,746 · 849,367 |
| 15 | ca122e8 | 216 · 8,028 | 482,747 · 5,466,665 | 3,106 · 82,040 | 26,463 · 300,702 | 81,363 · 845,387 |
| 16 | 3ba3537 | 216 · 8,028 | 483,539 · 5,473,138 | 3,106 · 82,040 | 29,490 · 331,230 | 81,726 · 849,024 |
| 17 | ba0d3af | 216 · 8,028 | 483,614 · 5,474,149 | 3,106 · 82,040 | 31,831 · 358,595 | 81,740 · 849,345 |
| 18 | 66e8280 | 216 · 8,028 | 483,587 · 5,473,740 | 3,106 · 82,040 | 30,230 · 338,825 | 81,746 · 849,367 |
| 19 | c518cd3 | 216 · 8,028 | 483,587 · 5,474,106 | 3,106 · 82,040 | 30,220 · 338,663 | 81,746 · 849,367 |
| 20 | 9edb7b2 | 216 · 8,028 | 483,592 · 5,474,430 | 3,106 · 82,040 | 30,241 · 339,217 | 81,731 · 849,396 |
| 21 | c518cd3 | 216 · 8,028 | 483,587 · 5,474,106 | 3,106 · 82,040 | 30,220 · 338,663 | 81,746 · 849,367 |

## What determined the choice?

The first version to use less precise outlines in smooth color transitions produced the smallest Ribbon file. It also lost details in Harbor and Coffee. The selected version requires low contrast across a complete curve segment and accounts for changes in brightness. On all five images, its results are at least as good as 0.3 within measurement precision.

The second-to-last run slightly reduced Harbor’s color error and also slightly reduced SSIM. The final run therefore returned to the solution from before the second-to-last run. The [measurement data](forloeb.json) lists timings, transparency, structure, color error and shape counts for each image.
