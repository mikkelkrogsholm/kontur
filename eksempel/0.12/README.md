# Kontur 0.12 · Freehand studies

[Try the local demo](index.html) · [Measurements](measurements.md) · [Test instructions](../../tests/freehand/README.md)

A pen line has two edges. When those edges describe one continuous movement, Kontur can recover a path down the middle. Changing the weight of the [wave](wave.svg) leaves its shape intact. The browser demo edits actual SVG downloads from the test, with no network requests.

## Experiment

Kontur 0.11 at `ec36de9` is the fixed reference. Fontur uses `4ff816a`. The limit was 20 changes, with a complete comparison against 0.11 and the previous best for every candidate. The original 20 images are joined by five synthetic drawings. No personal handwriting was used.

- **00 · Baseline.** The five new drawings produced 188 path nodes and 6,297 bytes. The wave was a filled outline with 14 nodes.
- **01 · Organic centerlines, accepted.** Blood estimates the stroke along its longer axis and tries increasingly flexible cubic fits. Both edge samples and coverage constrain acceptance. The wave became a four-node path, with 0.0734 px maximum sampled deviation and a fitted width of 9.9973 px. Halving its width retained 49.4% of the ink. The handwriting underline became editable. The whole handwriting drawing gained one node and saved 562 bytes.
- **02 · Separate paints, accepted.** A thin second mark could prevent the first from reaching the fitter. The extra pass checks disconnected components for flat paint and coverage after ordinary tracing routes decline the image. Calligraphy fell from 22 nodes to six, with both paths editable. The brush underline also became a single cubic. This step left the emblem and technical drawing unchanged.
- **03 · Variable widths, accepted.** The curved brush drawing now has eight nodes. Adding the width profile increased it from 535 to 1,004 bytes. White-background error rose from 0.162 to 0.168, still below 0.364 in 0.11. The extra bytes preserve the measured profile. All three profiles regenerated the same alpha pixels in Chromium at their original weights.
- **04 · Crossings.** Two lines must account for the visible arms and the intersection. Blood fits their centerlines away from the join and checks the combined coverage. The technical sketch fell from 54 to 12 nodes. The X alone went from a 28-node outline to two paths with two endpoints each. A tilted cross with different arm lengths also passed. After deleting one diagonal, the surviving path was continuous at every sampled point. A translucent X remained a single shape.
- **05 · Compact export, selected.** Round new stroke coordinates to 0.01 input pixels. Use even tenths of a viewBox unit for the brush thickness so both edges can be reconstructed without additional rounding. The five new drawings saved another 539 bytes. Small error changes went in both directions. The weight controls and both edited crossings passed.

## Measured changes

| Drawing | Nodes 0.11 → 0.12 | Bytes 0.11 → 0.12 | White MAE 0.11 → 0.12 |
| --- | ---: | ---: | ---: |
| Calligraphy | 22 → 6 | 928 → 463 | 0.470 → 0.209 |
| Synthetic handwriting | 55 → 56 | 1,776 → 1,120 | 0.835 → 0.572 |
| Brush | 16 → 8 | 677 → 740 | 0.364 → 0.169 |
| Technical sketch | 54 → 12 | 1,549 → 880 | 0.735 → 0.261 |
| Emblem | 41 → 41 | 1,367 → 1,367 | 1.070 → 1.070 |

The five new drawings used 123 instead of 188 nodes and 4,570 instead of 6,297 bytes. Mean absolute error averaged across the five dropped from 0.695 to 0.456 on white and from 0.319 to 0.186 on black. The original 20 SVGs matched the baseline byte for byte in all five candidates. The full panel saved 65 of 508,323 nodes and 1,727 of 5,890,923 bytes. The extra shape is the second diagonal. All five Fontur SVGs, TTFs and proof sheets matched the baseline throughout.

The selected version was also tested on [five previously unseen PNG inputs](../../tests/freehand/holdout.cjs). A ribbon curve dropped from 14 to two nodes, a vertical pointed mark from 12 to two and an oblique cross from 22 to four. A branch and an overpainted tip retained their outlines. The maximum measured centerline error on the two reference curves and two reference crossings was below 0.077 px in Chromium. Two additional waves used three and five nodes. Two more curves fell back to outlines.

## Using a brush profile

The [brush drawing](brush.svg) contains a filled silhouette for ordinary SVG renderers. The same path carries a cubic `data-centerline`, a `data-width-axis` and an array of `data-widths` in viewBox units. Each width value corresponds to a control or endpoint in the centerline. The profile measures the distance between edges along the indicated x or y axis. On steep sections that differs from the distance normal to the curve.

The [example editor](profile.js) offsets the two edges by half the width in opposite directions and closes the path. Changing a data attribute alone has no effect in a generic SVG viewer. Editors that strip custom attributes can retain the visible silhouette while losing its width profile.

## Limits

The new fits target antialiased 8-bit PNGs with isolated, solid-color marks. Smooth strokes must progress along one main axis. The narrowest tips, sharp turns, self-intersections and densely connected script can fall back to outlines. The handwriting sample demonstrates an editable underline. The connected letters remain outlines. This release does not infer pen order or pressure history. Ambiguous junctions and semitransparent crossings are intentionally left alone.

## Timing and verification

The 25-image run took 8,402 ms against 8,202 ms for the baseline. The final five overlapped other checks, so the five drawings were timed separately with three runs per version, reversing the order in the middle round. Every repeated SVG matched the respective version byte for byte.

| Chromium total for five drawings | First | Second | Third | Median |
| --- | ---: | ---: | ---: | ---: |
| 0.11 | 398 ms | 396 ms | 398 ms | 398 ms |
| 0.12 | 448 ms | 446 ms | 429 ms | 446 ms |

The median rose by 48 ms (12.1%). This measures elapsed time from loading the file to export readiness, including browser scheduling. It is not a CPU benchmark. The local demo was tested at 390 and 1,170 pixels wide. Blood passed 41 core tests, 47 precision tests and 41 Fontur tests.

Chromium, WebKit and Firefox each exported all 25 inputs offline from the ZIP. Each browser's five new downloads matched the sizes and point and shape counts in its standalone run. The combined verification process was interrupted during Firefox. The remaining profile, editor and ZIP checks were rerun successfully. The checked-in comparison tables use Chromium consistently.
