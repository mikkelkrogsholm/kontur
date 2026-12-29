# Centerlines and reflection tests

Use the [joint geometry setup](../adaptive/README.md) with Fontur at `4ff816a`, the local five-design set, Playwright and `rsvg-convert`. The two projects must have matching copies of the shared geometry source. Run from the Kontur directory.

1. In a separate checkout at `f44a97f`, copy the current `tests/strokes` and `tests/adaptive` directories into place. Run `bash tests/strokes/run.sh 00`. This measures Kontur 0.10. Preserve the resulting `build/v011/00` in the candidate checkout.
2. Run `bash tests/strokes/run.sh 01 00` on a fresh candidate. Increment the first argument per change and point the second at the best approved run. Inspect the two logs, the downloaded drawings, the font sheets and both Markdown tables. The ordinary controls must meet the [existing tolerances](../adaptive/README.md#acceptance). The same error limits apply to the twelve additional drawings. Partial candidates report missing stroke capabilities during development.
3. For final acceptance, package the measured app with `zip -jX -9 Kontur.zip Kontur.html`. Run `bash tests/strokes/verify.sh 01 chromium` using the selected trial number. Repeat with Firefox and WebKit using lowercase engine names. Run `npm test` for the application suite.

The browser receives only raster pixels. The tests read the downloaded SVG and convert its viewBox units back to input pixels. Each width and the sampled endpoints and midpoint of each single stroke must be within 0.5 px of the reference. Replacing all stroke widths by half must leave 42–56% of the original alpha coverage, allowing for round caps. The reflection check compares both centerlines as well as reading the annotation. The independent set in validation.cjs is now known. Use new examples for the next blind evaluation.

Keep the generated font files and proof sheets local.
