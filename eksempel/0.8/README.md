# Kontur 0.8 · Editable gradients from an ordinary PNG

Open [Compare.html](Compare.html) locally and drag the divider across the can. The old trace split the reflection into strips. Kontur now describes the body with one linear gradient and five editable stops. The whole illustration takes **223 points instead of 1,404**. Switch to the source PNG, zoom in on the label and try the other four designs.

[![Interactive comparison showing the old and new trace of an orange can](Comparison.png)](Compare.html)

This is a local preview on `develop/0.8`. Run `./build.sh --gradients` and open `build/0.8/Kontur.html` from disk. Load a [sample PNG](../../tests/gradients/art), select a swatch, then save an SVG. **Reset** restores the automatic result. Turning off **Local simplification** gives you the standard trace. The app works offline.

## What changed

The [Blood fitter](../../experiments/precision/regions8.blood) reads the original PNG samples and looks for connected areas with consistent color or opacity changes. It fits the inside of a shape first and estimates coverage at its edge. It can recover inclined linear gradients, including [gradients with a constant end](../../experiments/precision/clamped8.blood), and [horizontal or vertical gradients with up to eight stops](../../experiments/precision/profiles8.blood). The browser runs the compiled WebAssembly and writes editable SVG paths and paints.

The automatic route requires an unscaled, supported PNG under 16 MiB. Incompatible metadata, radial shading, complex overlaps or even a tiny unexplained mark can send the whole image through the standard tracer. The **8-bit** indicator tells you when the new fit succeeded.

## Ten trials on the same fifteen images

The frozen reference is the regional 16-bit build at `1d4ba40`. Trial 10 at `96b1144` is the selected tracer. The five 8-bit drawings had joint targets of at least 30% fewer SVG bytes, 40% fewer points and fewer abrupt color steps. **All ten older controls kept byte-identical SVGs in Chromium in every trial.** Harbor alone accounts for 4,925,258 bytes, so it dominates the combined total.

| Test set | SVG bytes | Points | Abrupt steps | RGB error on white | RGB error on black | Alpha error |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Five new designs | 96,314 → 55,567 | 6,310 → 3,373 | 5,102 → 437 | 0.848 → 0.583 | 1.037 → 0.766 | 0.825 → 0.811 |
| All fifteen | 5,942,169 → 5,901,422 | 512,820 → 509,883 | 9,732 → 5,067 | 1.778 → 1.689 | 1.857 → 1.767 | 0.384 → 0.380 |

The five designs use **42.3% fewer bytes** and **46.5% fewer points**. Abrupt steps fell by **91.4%**. The number of paths fell from 322 to 139, gradients from 134 to 76 and stops from 268 to 159. The full panel uses 0.69% fewer bytes and 0.57% fewer points.

| Image | Export | MAE white / black | SSIM white / black | Alpha MAE | Steps | Points | Paths | Gradients | Stops | SVG bytes |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Citrus | Regional | 0.996 → 0.328 / 1.01 → 0.336 | 0.9686 → 0.99527 / 0.96709 → 0.995 | 0.128 → 0.068 | 4,004 → 0 | 1,404 → 223 | 56 → 13 | 37 → 7 | 74 → 21 | 22,706 → 5,259 |
| Fjord | Regional | 0.703 → 0.34 / 0.703 → 0.34 | 0.99306 → 0.99558 / 0.99306 → 0.99558 | 0 | 12 → 0 | 1,323 → 563 | 59 → 27 | 28 → 10 | 56 → 20 | 18,765 → 8,444 |
| Nova | Standard | 1.525 / 2.433 | 0.97877 / 0.9633 | 3.474 | 437 | 1,711 | 52 | 29 | 58 | 23,887 |
| Pulse | Regional | 0.71 → 0.366 / 0.652 → 0.344 | 0.99283 → 0.99567 / 0.9933 → 0.9957 | 0.079 → 0.041 | 640 → 0 | 924 → 313 | 121 → 33 | 17 → 23 | 34 → 46 | 16,282 → 10,827 |
| Swift | Regional | 0.308 → 0.356 / 0.386 → 0.375 | 0.9961 → 0.99494 / 0.9902 → 0.98764 | 0.444 → 0.471 | 9 → 0 | 948 → 563 | 34 → 14 | 23 → 7 | 46 → 14 | 14,674 → 7,150 |

**Pulse** now has a gradient for each illuminated bar. Its extra gradients save 611 points. At high zoom a few tips remain uneven. **Swift** has a slightly higher error on white and lower structural similarity on black. Across the five images the mean fraction of pixels with a large local RGB error on white rose from 0.042% to 0.061%. **Nova** retains all 437 remaining steps. Its transparent orbital trail still partly disappears. Radial lighting and translucent intersections need further work.

![Magnified comparisons of the source PNG, previous build, trial 9 and trial 10 on all five inputs](edge.png)

## First validation and correction

[These five inputs](../../tests/gradients/validation.cjs) were first opened after trial 9. All five outputs matched the baseline. The bands on Key and Sail exposed a limitation when a diagonal gradient reached its final color before the silhouette ended. Those images then became regression cases. Trial 10 fixed both and also recognized Sheet. The totals fell from 69,453 to 55,410 bytes and from 4,877 to 3,444 points.

| Image | Export | MAE white / black | SSIM white / black | Alpha MAE | Steps | Points | Paths | Gradients | Stops | SVG bytes |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Browser | Standard | 1.775 / 1.596 | 0.96341 / 0.96008 | 1.245 | 1,043 | 2,132 | 94 | 30 | 60 | 27,443 |
| Desktop | Standard | 1.919 / 1.921 | 0.95694 / 0.96528 | 0.71 | 0 | 1,029 | 248 | 0 | 0 | 18,306 |
| Key | Regional | 1.214 → 0.166 / 1.198 → 0.168 | 0.9684 → 0.99881 / 0.96907 → 0.99875 | 0.42 → 0.157 | 1,085 → 0 | 367 → 34 | 11 → 2 | 0 → 2 | 0 → 4 | 3,978 → 1,155 |
| Sail | Regional | 0.335 → 0.268 / 0.335 → 0.268 | 0.99538 → 0.99561 / 0.99538 → 0.99561 | 0 | 415 → 0 | 571 → 71 | 28 → 6 | 22 → 3 | 44 → 6 | 10,065 → 1,743 |
| Sheet | Regional | 0.3 → 0.241 / 0.28 → 0.23 | 0.99474 → 0.99685 / 0.9939 → 0.99675 | 0.102 → 0.05 | 0 | 778 → 178 | 23 → 20 | 11 → 18 | 22 → 36 | 9,661 → 6,763 |

## Independent final validation

[Five fresh images](../../tests/gradients/holdouts.cjs) were frozen before trial 10 and opened only after the tracer was locked. Two are original drawings and three are installed application icons. Together they went from **97,502 to 82,743 bytes** (−15.1%) and **7,402 to 6,844 points** (−7.5%). Steps fell from 636 to 542. Mean error fell from 2.090 to 1.804 on white and 1.404 to 1.002 on black. These results are separate from the fifteen development images.

| Image | Export | MAE white / black | SSIM white / black | Alpha MAE | Steps | Points | Paths | Gradients | Stops | SVG bytes |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Atom | Standard | 2.23 / 1.522 | 0.91809 / 0.97035 | 1.986 | 1 | 2,238 | 262 | 13 | 26 | 27,453 |
| Dunes | Regional | 0.448 → 0.27 / 0.448 → 0.27 | 0.99515 → 0.99264 / 0.99515 → 0.99264 | 0 | 0 | 171 → 50 | 38 → 5 | 25 → 2 | 52 → 4 | 7,633 → 1,399 |
| Loops | Regional | 0.473 → 0.22 / 0.527 → 0.242 | 0.99373 → 0.99824 / 0.99052 → 0.99781 | 0.698 → 0.288 | 37 → 0 | 463 → 20 | 17 → 2 | 15 → 2 | 30 → 5 | 8,613 → 907 |
| Photo | Standard | 6.064 / 2.578 | 0.88367 / 0.95307 | 4.951 | 541 | 4,467 | 519 | 19 | 38 | 51,388 |
| Remote | Regional | 1.234 → 0.236 / 1.946 → 0.398 | 0.98303 → 0.99766 / 0.90912 → 0.99183 | 0.712 → 0.162 | 57 → 0 | 63 → 69 | 7 → 3 | 0 → 2 | 0 → 4 | 2,415 → 1,596 |

Loops now needs two paths and two gradients. Remote gains six points and loses its color bands. Atom and Photo were unchanged. Dunes has lower color error and slightly worse structure. At 3× a thin light edge is visible on the upper contour of the orange dune.

![Dunes at three times natural size in Chromium, comparing the original PNG with both SVGs](dunes.png)

## How to read the measurements

- [Every image in every trial](measurements.md) records the baseline and all ten candidates, including the two held for repair. [The trial log](trials.md) records each decision. Timings are individual observations.
- Each build received raster images only. Tests loaded them through the offline file picker, downloaded SVGs and rendered the files on white and black. Tables use Chromium. A single value means unchanged. Error is mean absolute error per channel on a 0–255 scale. Lower is better. Higher structural similarity (SSIM) is better. Aggregate errors give each image equal weight.
- Bytes include the complete uncompressed SVG. Points are path anchors excluding control handles. We checked the counts independently by parsing every panel download. A step is a sudden color jump in a smooth, nearly opaque region. The [metric](../../tests/metrics.cjs) misses translucent edges and cannot tell whether a detail vanished.
- The [test suite](../../tests/gradients/README.md) checks appearance on both backgrounds, alpha, stop ordering, swatches, width, points, profile changes and reset. The selected version passed 39 standard and 28 precision Blood tests. The four new fits on the main panel and the six new fits across the additional sets produced identical SVG files in Chromium 151, Firefox 153 and WebKit 26.5. Output from the standard tracer can differ between browsers, including on Nova.
- A separate [opacity test](../../tests/gradients/probes.cjs) reproduced all 182 sampled columns within 0.001 of an 8-bit alpha level in the SVG. Adding a one-pixel red accent forced the standard path and lost the fade. Its alpha error was 64.74 in both builds. A low step count alone would miss that failure.
