# Testing freehand recovery

Use the [joint setup](../adaptive/README.md) with the local five-design font set and Fontur at `4ff816a`. Install the Node dependencies in both projects, Playwright browser engines and `rsvg-convert`. The current app is built with Blood.

1. In a separate checkout at Kontur `ec36de9`, copy the current `tests/freehand` directory into place. Run `bash tests/freehand/run.sh 00` and preserve `build/v012/00` in the candidate checkout. This baseline uses the unmodified 0.11 application.
2. Run `bash tests/freehand/run.sh 01 00` in the candidate checkout. Use a new two-digit trial number every time the engine changes and the last approved trial as the second argument. Inspect `report.md`, `freehand.md`, the exported SVGs and the Fontur sheets. Use `node tests/freehand/preview.cjs 01 00` to see the inputs, 0.11, previous best and candidate side by side.
3. For final acceptance, make sure the measured app matches `Kontur.html`, run `zip -jX -9 Kontur.zip Kontur.html` and execute `bash tests/freehand/verify.sh 01 chromium` using the selected trial number. Repeat with firefox and webkit. The final browser checks use the ZIP for the 25 sequential exports. Run `npm test` for the other application checks.

The first twenty images retain the existing [quality checks](../adaptive/README.md#acceptance). The five drawings in scenes.cjs add calligraphy, synthetic handwriting, a brush mark, a technical sketch and an emblem. The same dual-background, alpha and structure limits apply to these, the six geometry controls and the previous twelve stroke controls. The five Fontur SVGs and TTFs must each match both reference sets byte for byte. Keep all font source material and proof sheets local.

The tracer sees raster input only. After export, edits.cjs checks centerlines at 65 positions by arc length. Maximum deviation must be below one input pixel and stroke width error below half a pixel. The test halves an organic stroke width or removes one crossing stroke, then measures rendered coverage. Fresh drawings are separate from the development set.

The brush test reconstructs both rails from the data attributes using the same routine as the local example. It allows up to 1.5% changed alpha coverage at the original width and expects 48–52% of the ink at half width. The crossing test samples the surviving centerline after deleting its neighbor. The additional controls include a vertical brush, an opacity group, a clipped intersection and a flat-ended nib. Use new independent inputs for the next evaluation.

Use `node tests/freehand/holdout.cjs chromium build/v012/05` with the selected directory for the final five independent drawings. They were first run after choosing the engine and are now known.
