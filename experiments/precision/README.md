# Kontur · PNG16 experiment

**A very faint ramp survives as a gradient with two editable stops.** On the four smooth test images the exported SVG math stays within 0.53 of one 16-bit channel step at every pixel center. Display quality depends on the renderer. The mixed gray and opacity ramp looked worse by the white-background error measure in all three browsers. Keep this option in a separate offline build.

## Try it locally

After the [usual setup](../../README.md#build-and-test), run the following from the repository root. This run used Blood 0.0.26 and Node.js 24.18.0. The optional module uses the pinned [Blood image package](package.lock). The first build needs access to its source. The finished HTML works offline.

```sh
(cd experiments/precision && blood pkg fetch)
BLOOD_NO_VERDICT_CACHE=1 npm test
./build.sh --precision
npx playwright-core install firefox webkit
node experiments/precision/bench.cjs firefox
node experiments/precision/bench.cjs webkit
```

Open `build/precision/Kontur-16.html`, choose **Open image** and load `build/precision/holdouts/pearl.png`. A **16-bit** label beside the shape count confirms that the fit passed. Change either swatch to edit just that stop. Try `haze.png` on both backgrounds. Turn off **Local simplification** to compare the standard tracer.

The build runs the regular five images, compares their downloaded SVGs in both apps and generates five new 16-bit fixtures. Reports and actual downloads are in `build/precision/<browser>/`. The usual `Kontur.html` and `Kontur.zip` retain the standard build.

## What qualifies

The [Blood fitter](fit.blood) reads the original PNG bytes with `image.png_decode_16`. It estimates the change along both axes for each straight color and alpha channel in double precision. The strongest channel sets a common direction. Every pixel must agree with the resulting two-stop gradient to within four steps out of 65,535 in every channel. A full-range change of fewer than 12 steps, a fully invisible gradient or any larger local error declines the fit. No 8-bit conversion precedes the fit.

The [optional client](../../web/precision-client.js) accepts unscaled PNG16 files under 16 MiB, from 3 to 2,048 pixels per side. It handles grayscale, gray with alpha, RGB and RGBA. The SVG uses fractional RGB percentages, fractional opacity and pixel-center coordinates. It contains one four-node path. Swatch edits use the browser's 8-bit color picker and retain the original alpha. Embedded ICC profiles, nonstandard gamma, EXIF orientation, animation, keyed transparency and unknown chunks take the ordinary path. Some options including monochrome and background removal also use that path.

This is a full-frame linear gradient detector. A photo, a scan or an illustration with individual gradient regions normally falls back to the existing tracer. The experiment covers PNG only.

## Trial log · 29 December 2026

The fixed reference was Kontur 0.7.1 at `52b67a4`. We froze the [five ordinary originals](../../tests/billeder.json) and their exports before changing the compiler. We also froze five [independently generated PNG16 samples](fixtures.cjs) before developing the fitter. The fitter receives only the data and dimensions. No image name or expected answer is passed to the engine.

| Stage | Decision |
| --- | --- |
| 00 · 0.0.25 | Retain the original app and five SVGs as the reference. |
| 01 · 0.0.26 | Accept `545d417`. All five SVGs are byte-identical. The main WebAssembly module grew from 186,752 to 187,028 bytes. |
| 02 · Blood decoder and fit | Keep the isolated module at `9b51097`. It recovered the four ramps and refused the one-pixel outlier. The stock app stayed unchanged. |
| 03 · First offline integration | Keep for comparison. The four gradients fitted correctly. The five special exports totaled 1,831 bytes against 1,772 for stock. |
| 04 · Compact output | Select `a57e920` for the experiment. Removing the extra definition wrapper and redundant axis coordinates saved 105 bytes across the five exports. Rendered scores and node counts matched stage 03. The final total was 1,726 bytes. |

### Five existing images

All stages matched the original five SVGs byte for byte including path and gradient data. The contact sheets also matched. MAE and SSIM use the original PNG on white and black. The **Steps** column counts abrupt color jumps in smooth neighborhoods using the [existing definition](../../tests/metrics.cjs). Lower MAE and higher SSIM indicate a closer rendering.

| Image | White MAE / SSIM | Black MAE / SSIM | Alpha MAE | Steps | Nodes | Shapes | Gradients / stops | SVG bytes | ms 00 / 01 / 02 / 03 / 04 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Puffin | 0.819 / .99092 | 0.819 / .99092 | 0 | 0 | 216 | 14 | 0 / 0 | 8,028 | 238 / 242 / 222 / 165 / 150 |
| Harbor | 6.065 / .96317 | 6.065 / .96317 | 0 | 2,936 | 429,394 | 53,694 | 125 / 250 | 4,925,258 | 5,266 / 5,339 / 5,379 / 4,659 / 4,739 |
| Bicycle | 4.592 / .95918 | 4.592 / .95918 | 0 | 0 | 3,106 | 35 | 0 / 0 | 82,040 | 323 / 302 / 304 / 150 / 166 |
| Ribbon | 1.352 / .98993 | 1.732 / .95377 | 1.259 | 0 | 1,442 | 125 | 124 / 805 | 64,734 | 828 / 821 / 807 / 673 / 667 |
| Coffee | 3.994 / .92705 | 3.994 / .92705 | 0 | 1,694 | 72,332 | 8,369 | 20 / 40 | 764,069 | 781 / 849 / 769 / 691 / 660 |

Timings are individual observations. The first three runs used the standard harness. The last two used the comparison harness and a different upload method. These times cannot establish a speedup.

### Five PNG16 probes

Every SVG has four nodes and one shape. Pearl changed from one flat fill to one two-stop gradient. Ice, Haze and Lead contained one two-stop gradient in both versions. Inset retained its original flat fill. The fitter detected the outlier, then the standard tracer lost that pixel. None of the five probes triggered the abrupt color jump counter. Several ramps are too subtle to qualify for that counter.

| Image | SVG bytes stock / 03 / 04 | Chromium white MAE stock → 04 | Black MAE stock → 04 | Alpha MAE stock → 04 | White SSIM stock → 04 | ms stock / 03 / 04 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Pearl · faint RGB | 198 / 380 / 347 | .553 → .291 | .553 → .291 | 0 → 0 | .99999 → .99981 | 49 / 50 / 66 |
| Ice · diagonal RGB | 432 / 401 / 388 | .302 → .287 | .302 → .287 | 0 → 0 | .99702 → .99702 | 50 / 66 / 66 |
| Haze · opacity | 472 / 426 / 393 | .359 → .317 | .409 → .281 | .293 → .238 | .99654 → .99644 | 49 / 50 / 50 |
| Lead · gray and opacity | 472 / 426 / 400 | .333 → .426 | .314 → .331 | .057 → .143 | .99506 → .99471 | 50 / 50 / 49 |
| Inset · isolated outlier | 198 / 198 / 198 | 4.280 → 4.280 | 4.280 → 4.280 | 0 → 0 | .99120 → .99120 | 33 / 49 / 49 |

Pearl and Haze improved in all three browsers on white and black. Ice improved on white in Chromium and WebKit, while Firefox increased from .234 to .250. Lead's white error increased from .395 to .415 in Firefox and .218 to .628 in WebKit. A lower color error can coincide with a slightly lower structural score. A general reduction in visible banding has yet to be demonstrated.

### Where the extra precision helps

The [numerical check](accuracy.cjs) samples the serialized gradients directly, at every source pixel center. This table uses native 16-bit units. The rounded control first rounds each channel to 8 bits and then fits two endpoints with the true gradient direction supplied. This separates rounding loss from ordinary tracer choices. The browser results above use rendered 8-bit channels.

| Image | White MAE, standard SVG | White MAE, rounded control | White MAE, experimental SVG | Largest experimental channel error |
| --- | ---: | ---: | ---: | ---: |
| Pearl | 147.131 | 16.830 | .250 | .500 |
| Ice | 87.156 | .251 | .250 | .503 |
| Haze | 63.683 | 26.016 | .139 | .516 |
| Lead | 63.223 | 1.731 | .219 | .523 |

Extra precision mattered most for the faint color differences and the constant tint behind varying opacity. For the broad diagonal ramp the rounded control already fitted the source almost exactly. The next useful test is whether the same precision helps inside individual shapes while preserving the original contours.

## Verification

The standard suite passed 39 Blood tests, lint, five exports, the quality limits, 500 gradient profiles and offline UI tests. The precision package passed six uncached tests with zero lint findings. Its 223,832-byte WebAssembly module has no imports. The extra code increased the experimental HTML from 5,220,485 to 5,524,650 bytes.

Chromium 151, Firefox 153 and WebKit 26.5 exercised downloads, two independent swatches, opacity retention, physical size, four overlay nodes, reset and fallback. Separate checks covered gamma, orientation and sRGB metadata, monochrome and transparency toggles. The SVGs parsed as XML, all five experimental exports rendered in librsvg and the app made no network requests during offline checks. Visual review included the standard sheet, the five probes, the harbor railing, bicycle details and the ribbon on both backgrounds.
