# Kontur 0.10 · One native shape beside a free path

A PNG contains a blue ellipse and a ring. Can we resize the ellipse without filling the hole in the ring? [Open the downloaded SVG](badge.svg). The ellipse has its own radii. The ring is a path with two contours. Removing the ellipse and rendering the edited file leaves the ring in place and the hole transparent.

![An ellipse beside a ring](badge.svg)

[All 20 images and five font designs per trial](measurements.md) · [Test instructions](../../tests/adaptive/README.md)

## Two applications, one curve calculation

In version 0.10 both Kontur and Fontur called [the same Blood implementation](https://github.com/mikkelkrogsholm/kontur/blob/c12ca76/curve_geometry.blood) for distances and quadratic Bézier fitting. Kontur owned this file. Fontur vendored an exact copy so either application can build on its own. The joint test checks equality before measuring. Fontur fits both coordinates of a glyph control point. Kontur uses the same weighted sum and denominator to estimate a bend perpendicular to the chord. Sampling, error budgets and final acceptance remain specific to each application.

The shared code runs in both WebAssembly builds. Fontur still rasterizes imported SVG files. Direct glyph import, typography and color reconstruction are outside this shared module.

## What changed in the tracer

The [Blood region fitter](../../experiments/precision/regions8.blood) can now supply several flat paints to the object pass. Each eligible outer contour is tested independently by the [Blood geometry checks](../../experiments/precision/primitives8.blood). The [worker](../../web/precision-worker.js) assembles accepted primitives alongside fitted paths. Holes stay with their parent paths. The flat pass requires an accepted primitive. Touching colors, insufficient separation and unsupported paint mixtures can send the image back to earlier tracing methods.

These changes primarily affect isolated, flat shapes in compatible 8-bit PNGs. They do not reconstruct arbitrary textured layers or resolve every overlap.

### Decisions

The baseline was Kontur `ac8efc7` and Fontur `56e7606`, both built with Blood 0.0.26. The limit was 20 trials. We selected trial 04 after four measured changes.

| Trial | Decision and evidence |
| --- | --- |
| 01 · `e741a95` / Fontur `33c8790` | Keep. Share the distance and quadratic calculations. All 20 image exports and five font pairs were byte-identical to the controls. |
| 02 · `2f9e140` | Keep. Let isolated shapes and irregular paths coexist. The three positive drawings went from 1,797 to 1,018 bytes. Pennant gained a path point. Cuts stayed identical. |
| 03 · `a386eed` | Keep. Turning off sharp corners now adjusts path fitting without turning off PNG precision. The five additional drawings exposed too many anchors on slanted edges, 102 versus 84. |
| 04 · `5acc6fa` | Select. Start free paths at 0.5 px tolerance for multiple isolated flat regions. The five additional drawings fell to 72 points. The three development drawings use 24 points. Their errors increased slightly from trial 03, but stayed below 0.9 on each background and in alpha. Markers grew by 12 bytes from trial 03. |

### Mixed drawings in Chromium

| Drawing | SVG bytes, 0.9 → 0.10 | Path anchors | Result |
| --- | ---: | ---: | --- |
| Pennant | 466 → 268 | 11 → 8 | Circle and flag |
| Badge | 692 → 418 | 12 → 8 | Ellipse and ring |
| Arrow | 639 → 306 | 17 → 8 | Rounded rectangle and flag |
| Cuts | 396 → 396 | 12 → 12 | Both paths preserved, including the notch |

Across the three positive cases the saving was 44.8% in bytes and 40% in path anchors. On the fixed 20 images the downloads remained identical to 0.9 in every trial. They still use 5,885,083 bytes and 508,269 anchors in Chromium. The selected run took 8.20 seconds in total versus 7.93 seconds for the control. No speed improvement is claimed.

With **Keep sharp corners** switched off, Pearlight went from 40,314 to 591 bytes, Slides from 2,849 to 349 and Nova from 24,741 to 3,217. Restoring the switch restored the original export byte for byte.

## Independent checks

The first five supplementary scenes (Ticket, Comet, Switchboard, Window and Markers) informed trial 04. Their combined size changed from 3,064 to 1,853 bytes. Five different inputs were reserved for final validation.

| Final input | SVG bytes | Path anchors | MAE white | MAE black | Alpha error |
| --- | ---: | ---: | ---: | ---: | ---: |
| Blossom | 687 → 450 | 13 → 17 | 0.343 → 0.160 | 0.165 → 0.077 | 0.509 → 0.237 |
| Tab | 574 → 322 | 17 → 8 | 0.338 → 0.067 | 0.170 → 0.034 | 0.507 → 0.101 |
| LibreOffice Math | 3,106 | 158 | 0.403 | 0.392 | 0.100 |
| Aisleriot | 64,405 | 5,528 | 3.611 | 2.492 | 1.850 |
| IBus Table | 12,561 | 1,015 | 1.228 | 0.884 | 1.117 |

Blossom gained four anchors. The three installed icons were byte-identical within each browser. Total bytes across the final five fell by 0.6%. The selected builds passed 41 Kontur, 42 PNG and 41 Fontur Blood tests. Chromium, Firefox and WebKit exported the 20 images offline, exercised the controls, removed primitives from downloads, rerendered the edits and ran the two supplementary sets. The 46-glyph Fontur benchmark was measured on each trial. A separate Full Latin check against the control reproduced all five 350-character SVG and TTF exports exactly.
