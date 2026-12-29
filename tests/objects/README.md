# Testing Kontur 0.9

From the repository root with Blood 0.0.26, the development dependencies, Playwright browser binaries and `rsvg-convert` installed, run

```sh
BLOOD_NO_VERDICT_CACHE=1 npm test
./build.sh --objects
node tests/app.cjs build/0.9/Kontur.html
sh tests/objects/check.sh firefox
sh tests/objects/check.sh webkit
```

Open `build/0.9/Kontur.html` from disk. Browser outputs live under `build/precision/<engine>/`. The app takes PNGs through the normal file chooser. It has no access to the scenes, filenames in the test list or expected geometries when estimating an object.

## What counts as a trial

A changed tracer runs on [all fifteen earlier inputs](../gradients/README.md) plus [five new PNGs](art/). A test-only rerun with the same tracer doesn't consume another trial. The [frozen reference](reference.json) is the local 0.8 build at `31fae6f`. The Chromium run supplies fixed comparison measurements. Browser-specific behavior is checked separately.

| Input | Challenge |
| --- | --- |
| Pearlight | A circular light with an off-center highlight and a faint oval shadow |
| Pin | A gradient with an uneven middle stop and a hole through its center |
| Duet | Two transparent disks and a separate color key |
| Slides | Overlapping rounded cards at different opacities |
| Console | A control panel with a large rounded frame, vertical bars and two dials |

The [generator](drawings.cjs) writes a separate copy to `build/objects-inputs` by default. The checks use the committed PNGs and their hashes. To repeat a panel run, use `./build.sh --objects`. The original [0.8 checks](../gradients/check.cjs) still run. [Measurement](measure.cjs) downloads the other five actual SVGs and checks the editable paints. [Scoring](score.cjs) combines both runs only if the app and browser match. Its output is `twenty.json`.

Each file is rendered on both white and black. The [shared metrics](../metrics.cjs) measure RGB error and structural similarity on both, plus opacity and sudden color jumps. For each image the error increase may be at most 0.25 per channel or alpha level, and the SSIM loss at most 0.003. A point is a path anchor. Circles, ellipses and rectangles count as native objects, each with zero path anchors. File sizes include the full uncompressed SVG. The joint size and point targets apply only to the new five.

## Checks beyond the scores

- [Editing tests](edit.cjs) change the XML of real downloads, rerender the result and sample pixels. Moving the upper layer must uncover the correct color and opacity beneath it. The edited files and the pixel evidence live in `objects/edited/`.
- [The orbit check](orbit.cjs) measures interior samples from the translucent left arc on the original Nova PNG. The app never gets those sample locations. The test checks presence and alpha within eight levels in at least 95% and 85% of the samples respectively. It then hides the orbit and compares the underlying disk to the original drawing specification. At least 95% of the 9,428 visibly obscured interior samples must match within eight levels in each channel. The entire sampled area must remain opaque.
- [Boundary checks](boundaries.cjs) cover three geometric shapes and four counterexamples with a cut, an aperture, a clipped corner and an irregular silhouette. The extra [layer probes](layers.cjs) use both paint orders, an incompatible third paint, a detached pointed marker and a stripe with horizontal or diagonal shading across a light. Run `node tests/objects/layers.cjs` to repeat these probes alone after building.
- [First validation](holdouts.cjs) and [final validation](validation.cjs) each use two new drawings and three locally installed application icons. Separate lists pin the [first](holdout.sha256) and [final](validation.sha256) inputs. The icons are not redistributed. To repeat the runs on a matching system use the commands below. Both sets are now known. Choose fresh examples for future independent evaluation.

```sh
node tests/objects/holdouts.cjs
node tests/objects/measure.cjs chromium build/0.9/Kontur.html build/validation-09 build/objects-validation
node tests/objects/validation.cjs
node tests/objects/measure.cjs chromium build/0.9/Kontur.html build/final-09 build/objects-final --validation
```

See the [trial log](../../eksempel/0.9/trials.md) and [all measurements](../../eksempel/0.9/measurements.md).
