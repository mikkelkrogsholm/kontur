# Harbor in Kontur 0.2

[Harbor in 0.3](../0.3/havn.svg) · [Compact in 0.3](../0.3/havn-kompakt.svg) · [Later comparison across all five images](../../tests/sammenligning.md)

[Open Harbor in Kontur](../../Kontur.html#harbor) · [Original PNG](havn.png) · [Most detail SVG](havn.svg) · [Compact SVG](havn-kompakt.svg) · [SVG from Kontur 0.1](kontur-01.svg)

Harbor is an illustration created with the built-in ImageGen tool. The unchanged PNG is 1,254 × 1,254 pixels and 2,767,051 bytes. The image was chosen to test thin rigging, small windows, overlapping branches, stars and colored reflections. Both 0.2 files were exported with **Save SVG** and contain vector shapes without embedded images.

![The same three crops from the original, Kontur 0.1 and Kontur 0.2 at 150% zoom](sammenligning.png)

**Most detail** gave the closest result in this test. Kontur 0.2 found 67,976 shapes in 192 color groups, with 541,567 nodes, 117 linear gradients and 5 radial gradients. The rigging is more continuous. Some of the thinnest lines still look uneven at high zoom, and visible color steps remain around the moon. **Compact** brings the counts down to 15,663 shapes and 166,321 nodes.

## Comparison on the same PNG

All files were rendered in Chromium at the original size without a network connection. Lower color error and a smaller share of large errors are better. SSIM should be close to 1. File sizes are for uncompressed SVG in decimal MB.

| Program and settings | Color error | SSIM | Large errors | MB |
| --- | ---: | ---: | ---: | ---: |
| Kontur 0.1 with 4 colors | 26.983 | 0.72097 | 11.750% | 0.65 |
| Kontur 0.1 with 12 colors | 19.411 | 0.75311 | 7.035% | 1.90 |
| Kontur 0.2 Compact | 9.482 | 0.90657 | 1.821% | 2.00 |
| Kontur 0.2 Illustration | 6.433 | 0.95727 | 0.657% | 4.86 |
| **Kontur 0.2 Most detail** | **6.044** | **0.96322** | **0.580%** | **6.21** |
| VTracer 1.1.0 default | 13.057 | 0.83957 | 4.666% | 5.38 |
| VTracer 1.1.0 lowest measured color error (`vt-max`) | 6.781 | 0.93893 | 1.987% | 30.82 |
| ImageTracerJS 1.2.6 default | 18.078 | 0.82247 | 4.344% | 6.51 |
| ImageTracerJS 1.2.6 lowest measured color error (`it-192`) | 7.401 | 0.92578 | 0.738% | 50.53 |

Color error fell by 68.9% compared with the previous version’s maximum of 12 colors. Kontur was tuned on this Harbor image. The comparison applies to these files under the chosen conditions. It does not establish which program works best across all subjects, at equal file sizes or after manual editing. Commercial services were outside the comparison.

## Measurements

- **Color error** is the mean absolute difference per red, green and blue channel on the 0–255 scale.
- **SSIM** is the mean of local structural similarity scores for luminance in non-overlapping 8 × 8 pixel blocks. The [test code](../../tests/bench.cjs) specifies the weights, constants and edge handling.
- **Large errors** is the share of pixels with a mean absolute channel error above 50.
- Kontur’s profiles limit the number of groups. With Local shading, shapes in the same group can have different colors. A group can therefore contain more than one print color.

## Control tests

The [separate control image](../../tests/controls.cjs) contains 64 colored rings and 32 diagonal lines ranging from 1.25 to 3 pixels wide. Kontur receives only the rasterized pixels. The test found the background color in all 64 holes and the expected color in all 64 rings within tolerance. For each of the 32 lines, it found light pixels in every sampled row near the line’s expected position.

[Puffin](../README.md) still produces an 8,028-byte SVG in Logo with a color error of 0.819. Reducing the smoothing from 40% to 22% brought the error down to 0.681 and increased the file size to 12,016 bytes. This shows the trade-off between file size and retaining the last small details.

## Repeat the test

Follow the [build guide](../../GUIDE.md#build-and-test). Run these commands from the repository root to measure the saved files.

```sh
node tests/bench.cjs kontur-01 havn-kompakt havn
node tests/bench.cjs k-32-24-5 k-128-12-2 k-192-0-1
node tests/controls.cjs
```

The command with `k` uses the installed version. Turn **Local simplification** off in Kontur to reproduce the method used in 0.2. The numbers after `k` give the color groups, smoothing percentage and minimum area. [VTracer](https://github.com/visioncortex/vtracer) and [ImageTracerJS](https://github.com/jankovicsandras/imagetracerjs/blob/master/options.md) were run locally. You only need them to repeat the comparison. The [reference code](../../tests/reference.py) lists all nine VTracer configurations. ImageTracerJS was tested with its defaults and three different palette sizes. The names `vt-max` and `it-192` are local labels for the test settings.

```sh
uv pip install --target build/bench/py vtracer==1.1.0
npm install --prefix build/bench --ignore-scripts --no-audit --no-fund imagetracerjs@1.2.6
PYTHONPATH=build/bench/py python3 tests/reference.py
export NODE_PATH="$PWD/build/bench/node_modules${NODE_PATH:+:$NODE_PATH}"
node tests/bench.cjs vt vt-poster vt-photo vt-detail vt-fine vt-tight vt-max vt-ultra vt-48
node tests/bench.cjs it-default it-48 it-96 it-192
```

## Image source

The image was generated with the built-in ImageGen tool without reference images.

### Prompt

> Use case: illustration-story. Create one stunning original, richly detailed graphic illustration for a demanding PNG-to-SVG vectorization test, square full-bleed high-resolution PNG. A Danish fishing harbour at blue hour, seen from across the water. A striking coral-red and cream fishing cutter, large and unmistakable in the foreground facing left with beautiful curved hull, black tyre fenders with tiny round holes, deck lights, fine taut crisscross rigging, mast, pennants, lifering and cabin windows. Behind it a row of charming colourful Nordic gabled houses with differently painted facades, little window panes, potted flowers and stepped roofs. A slender striped lighthouse on the right, a radiant large golden moon in a deep indigo sky crowded with small stars and a few swooping gulls. Small boats and a richly patterned mosaic of many tapered multicolour reflections on the dark blue water. A foreground corner of wildflowers, leaves and a mooring post with rope. Strong big masses and calm negative space as well as many hundreds of tiny, precise, individually drawn details at different scales. Sophisticated, joyful contemporary Danish travel-poster art, polished vector illustration with beautiful clean silhouettes, varying fine line widths, nested cutouts, sharp corners and flowing curves. Use a complex harmonious palette of about 25 distinct bold flat colours: saturated navy, petrol, cobalt, periwinkle, sky blue, turquoise, emerald, seafoam, dark green, chartreuse, ochre, tangerine, saffron yellow, peach, scarlet, hot pink, blush, lilac, plum, lavender, cream and white, plus distinct shadow shades. Crisp edges, solid color fills, intentionally fine lines only a few pixels thick. No text, numbers, lettering, branding, watermark, signature or border. No artificial noise, grain, paper texture, mockup or photographic effects. Entire image is just the artwork.
