# Kontur 0.11 · Editable strokes

[Try the weight slider locally](index.html) · [Measurements for each trial](measurements.md) · [Repeat the tests](../../tests/strokes/README.md)

A solid stroke can become an open path with two endpoints, round caps and a measured width. Open the [diagonal](slash.svg), [arc](bow.svg) or [reflected pair](twins.svg) in an SVG editor. Change the stroke weight to thicken the mark without moving the centerline. The slider in the example changes the preview only. Kontur exports the measured weight.

The Blood engine fits a candidate to the boundary samples and checks the fit against the raster coverage. The web worker passes the geometry to the SVG writer, which uses a line or circular arc command. This is a local development build based on Kontur `f44a97f` with Fontur `4ff816a`.

## Trial decisions

The limit was 20 engine changes. Each candidate faced the same 20 images and five font designs, plus four mixed drawings and twelve stroke probes. Every comparison uses 00 and the last accepted candidate.

- **00 · Kontur 0.10.** Preserve the reference downloads. None of the twelve probes contained an editable stroke.
- **01 · Straight lines, accepted.** Ten strokes across seven probes became editable. Six of the twenty fixed exports gained centerlines. The palette test now tracks stroke paint and ignores unpainted fills. The same candidate was rerun after correcting that test.
- **02 · Circular arcs, accepted.** Fitting the two rims together recovered the semicircle and quarter circle. The semicircle went from 12 points and 574 bytes to 2 points and 267 bytes. The fixed exports were identical to 01.
- **03 · Reflected pairs, accepted.** Fit a shared axis for unique, separated pairs with matching paint. The two endpoints must agree under reflection within 0.3 input pixels and widths within 0.15 pixels. The exported paths share a width and carry `data-symmetry="x"` for a vertical axis or `"y"` for a horizontal axis. Both remain independently editable. The annotation records the fit and creates no live constraint.

## Scope

Recognition applies to isolated solid marks in the eligible 8-bit PNG pipeline. A long pill shape can be indistinguishable from a round-capped line. The measured weight is a fit to the available pixels. Tapers, branches and notches stay outlines in the tests. Freehand curves, variable widths, other cap styles and whole-drawing symmetry are outside this version. Reflection applies to straight strokes only. The shared geometry source in Fontur is unchanged.

## Results against 0.10

The six affected drawings contain 21 editable strokes. Their combined node count fell from 1,066 to 932 (12.6%) and SVG size fell from 28,039 to 27,582 bytes (1.6%). Mean absolute color error decreased on both backgrounds for each drawing. Console lost roughly 0.000001 SSIM. Fjord, Console and Pin grew by 5, 14 and 15 bytes. Console and Pin each gained two path nodes when a native rectangle became an open line. The symmetry annotations on Duet cost 36 bytes compared with trial 02.

Across all 20 drawings the savings were 134 of 508,269 nodes and 457 of 5,885,083 bytes. The other fourteen SVGs were identical. The panel took 7,689 ms versus 7,777 ms in single runs. Timing noise limits any speed comparison. The Heavy, Narrow, Slab, Serif and Mono SVGs, TTFs and proof sheets matched the reference in every trial.

The worst width error across the development and independent probes was 0.018 px rounded up, within the 0.5 px target. The worst sampled single-stroke position error was 0.260 px rounded up. Halving the widths on the nine editable development drawings left 48.3–49.5% of the ink in Chromium. The fitted vertical axis was 0.0042 px from the original.

| Independent input | Expected width in px | Recovered width in px | Reflection | SVG bytes 00 → 03 |
| --- | ---: | ---: | --- | ---: |
| incline | 11.5 | 11.509 | none | 390 → 240 |
| sweep | 8 | 7.998 | none | 491 → 266 |
| reflection | 13 | 13.018, 13.018 | horizontal | 731 → 404 |
| offset | 13 | 13.018, 13.007 | none | 732 → 367 |
| cutout | — | — | none | 342 → 342 |

## Verification

The selected build passed 41 Blood core tests, 45 precision tests and 41 Fontur tests. All three offline engines (Chromium, WebKit and Firefox) exported the twenty files from the packaged app. The separate stroke suite inspected the actual downloads, rendered width edits and tested recoloring, physical sizing, node display and reset. The demo slider was checked at mobile and desktop widths.

The comparisons use Chromium throughout. Cross-browser output can differ. For example, Harbor exported at 4,925,258 bytes in Chromium, 4,908,707 bytes in WebKit and 4,909,676 bytes in Firefox. The offline checks verify successful standalone exports and valid path numbers, without requiring identical files between engines.
