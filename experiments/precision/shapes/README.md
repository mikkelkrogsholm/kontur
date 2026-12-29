# Kontur · Gradients inside shapes

**The ring and the capsule each have a gradient and two independent color stops.** On Halo the exported drawing falls from 140 to 18 points. The old SVG splits the artwork into eight flat shapes. The new one keeps the opening in the ring and changes color continuously across both shapes.

This is a local, opt-in build of the [16-bit PNG experiment](../README.md). Open the offline app and load `build/precision/chromium/inputs/halo.png`. Try changing the ring’s first stop. The capsule should keep both of its colors. Load `veil.png` and switch backgrounds to check the transparent window.

![Halo before and after the new gradient fit](comparison.png)

## Results

We tested 14 candidates against the frozen whole-frame build `ef4f5bf`. The selected tracer is `befd32a`. The [full log](measurements.md) records all ten controls and five generated shape drawings for every candidate, including rejected changes. Every one of the 140 control downloads matched its reference byte for byte. Their quality scores, point counts and file sizes stayed the same.

The table below covers the **five additional shape drawings only**. All five have equal dimensions. Each pair shows the reference followed by the selected result in Chromium. Lower errors and fewer steps are better. Higher SSIM indicates closer structure.

| Image | White MAE | Black MAE | Alpha MAE | White SSIM | Abrupt steps | Points | Paths | Gradients | SVG bytes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Facets | 0.222 → 0.611 | 0.222 → 0.611 | 0.000 | 0.99841 → 0.99828 | 0 | 168 → 22 | 42 → 5 | 12 → 3 | 4,324 → 1,071 |
| Halo | 1.457 → 0.389 | 1.497 → 0.431 | 0.632 → 0.484 | 0.97890 → 0.99681 | 296 → 0 | 140 → 18 | 8 → 2 | 0 → 2 | 2,237 → 972 |
| Harlequin | 0.386 → 0.911 | 0.386 → 0.911 | 0.000 | 0.99370 → 0.98671 | 76 → 0 | 466 → 75 | 21 → 5 | 20 → 4 | 8,898 → 1,853 |
| Orbit | 0.501 → 0.727 | 0.528 → 0.784 | 0.806 → 1.201 | 0.99056 → 0.98464 | 0 | 1,360 → 30 | 14 → 3 | 13 → 3 | 12,623 → 1,382 |
| Veil | 14.607 → 0.193 | 13.707 → 0.194 | 28.144 → 0.064 | 0.91305 → 0.99898 | 0 | 32 → 16 | 7 → 3 | 0 → 3 | 684 → 1,013 |

Together they went from **28,766 to 6,291 bytes** (78.1% smaller) and **2,166 to 161 points** (92.6% fewer). The [jump counter](../../../tests/metrics.cjs) went from 372 to 0. It detects abrupt changes in smooth areas and can miss subtle banding.

The average white-background error went from 3.434 to 0.566 on a 0–255 scale. Most of the gain comes from Veil. Recovering its opacity and opening costs 329 bytes. **Facets, Harlequin and Orbit all have higher rendered error in Chromium.** Browser conversion from 16-bit PNG to display colors can differ from SVG interpolation. A smooth vector curve also crosses some pixel centers differently from a hard raster outline. Orbit has smoother contours at high magnification but more alpha error at its original size.

## How it works

1. The [Blood module](../fit.blood) decodes the original samples. A whole-frame match still takes priority. The [region pass](../regions.blood) grows connected areas using local color changes. It fits along a common axis for color and opacity, then checks each sample. Each accepted ramp needs at least 12 samples. The maximum source-channel residual is four units out of 65,535.

2. The [coverage pass](../coverage.blood) handles one-pixel antialiasing between an opaque interior and a clear exterior. It validates straight colors on both sides of the half-alpha outline. Blood rounds the source alpha for the existing 8-bit contour fitter, so the browser’s PNG decoder cannot change the path. A broad opacity change belongs in the fill. The [outline worker](../../../web/precision-worker.js) reuses the ordinary Blood contour routines. Opaque paints can extend behind neighboring shapes to suppress seams. Close translucent shapes keep exact separate masks, which can add points to shared curves.

3. The [mixed pass](../mixed.blood) can recover whole gradient islands beside separate opaque artwork. A clear margin of at least four pixels keeps the two tracers apart. The ordinary remainder must fit in simple solid groups. Dense textures, ambiguous boundaries, unsupported transparency and tiny isolated components can send the entire drawing through the standard tracer.

4. The [client](../../../web/precision-client.js) writes linear SVG gradients in drawing coordinates. A swatch changes one stop or solid paint. Edited colors use the browser’s 8-bit picker. Untouched gradients keep fractional color values and opacity. SVG renderers can quantize them differently.

## Independent checks

The [verifier](../verify-shapes.cjs) reads the downloaded SVG, rasterizes path ownership and evaluates color and opacity using the serialized gradient parameters. It checked 241,700 painted interior samples across the five drawings, with 0 missing or split interior pixels and a maximum deviation of 0.5242 native units. The two-pixel boundary band is excluded from that calculation. The separate browser comparisons include the entire image, its holes and its edges on white and black.

The five [validation drawings](validation.cjs) were frozen before development. They were first evaluated on trial 13. After the cross-browser edge correction we repeated the test on trial 14. Run `node experiments/precision/shapes/validation.cjs` to recreate them in `build/precision/validation/`.

| Image | White MAE | Black MAE | Alpha MAE | White SSIM | Abrupt steps | Points | Paths | Gradients | SVG bytes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Arch | 1.537 → 0.405 | 1.520 → 0.371 | 0.193 → 0.462 | 0.98912 → 0.99370 | 706 → 0 | 323 → 17 | 10 → 2 | 0 → 2 | 2,631 → 838 |
| Bubbles | 1.468 → 0.358 | 1.458 → 0.340 | 0.241 → 0.405 | 0.99586 → 0.99616 | 0 | 49 → 8 | 4 → 2 | 0 → 2 | 1,045 → 826 |
| Grain | 3.674 | 3.674 | 0.000 | 0.96038 | 350 | 16 | 4 | 0 | 431 |
| Keel | 0.952 → 0.953 | 0.952 → 0.953 | 0.000 | 0.99532 → 0.99721 | 270 → 0 | 175 → 27 | 10 → 4 | 0 → 3 | 1,679 → 1,132 |
| Mist | 13.486 → 0.195 | 17.311 → 0.291 | 30.416 → 0.037 | 0.93758 → 0.99826 | 0 | 8 | 2 | 0 → 2 | 321 → 767 |

Four drawings use regional gradients, with a maximum channel deviation of 0.5454 over 193,296 interior samples. The noisy Grain drawing keeps its earlier SVG byte for byte, including its color steps and loss of texture. Keel loses its abrupt steps at nearly unchanged white error. Mist costs more bytes to preserve the opacity change. Across all five, 6,107 bytes fall to 3,994 and 571 points fall to 76.

## Browser checks

The white-background error below uses each engine’s own PNG decoding and SVG rendering. The first value in each cell is the earlier whole-frame app. All three engines exported the same five selected SVGs byte for byte.

| Engine | Facets | Halo | Harlequin | Orbit | Veil |
| --- | ---: | ---: | ---: | ---: | ---: |
| Chromium 151.0.7922.34 | 0.222 → 0.611 | 1.457 → 0.389 | 0.386 → 0.911 | 0.501 → 0.727 | 14.607 → 0.193 |
| Firefox 153.0 | 0.179 → 0.127 | 1.422 → 0.306 | 0.333 → 0.447 | 0.464 → 0.660 | 14.633 → 0.142 |
| WebKit 26.5 | 11.475 → 0.581 | 1.456 → 0.353 | 0.346 → 0.882 | 0.459 → 0.696 | 14.766 → 0.272 |

Firefox originally rounded the coverage on Halo differently from Chromium. The fix is tested by comparing all five native SVG downloads for the same app build. Ordinary palette estimates in a mixed drawing can still depend on the browser. Firefox chose a slightly different solid color on Stipple. Its native gradient stayed the same.

The enlarged edge review covered both backgrounds, the shallow one-pixel step, shared diagonals, curves and the transparent window. Additional probes check reversed gradients that round to the same 8-bit source, a one-pixel divider, a translucent ring and an isolated gradient next to an opaque pattern. Tests exercise color edits, opacity preservation, physical width, node display, download, reset and the ordinary tracer switch.

The standard suite passed 39 Blood tests and 500 gradient profiles. The precision module passed 17 Blood tests. Both had zero lint findings. The selected HTML has 5,562,834 bytes and contains a 244,055-byte precision module. The regular offline HTML and its WebAssembly are byte-identical to the frozen build.

On a second mixed example with two isolated ramps around a textured panel, the SVG dropped from 564 to 84 points and from 4,302 to 1,380 bytes. White error went from 10.707 to 0.851. The ordinary tracer still approximates the patterned panel as a flat paint. A fainter example increased from 291 to 435 bytes and from 0.910 to 1.080 white error.

The [build instructions](../README.md#try-it-locally) reproduce the full precision benchmark. The mixed route counts each native region and ordinary path toward a budget of 48. A narrow gap, a complex remainder or an unsupported fill can lead to standard output for the whole graphic.

## Additional check for soft outlines

A second set of five drawings was frozen before trial 14. The whole-frame reference and the selected app give the following Chromium results.

| Image | White MAE | Black MAE | Alpha MAE | White SSIM | Abrupt steps | Points | Paths | Gradients | SVG bytes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Defect | 1.662 | 1.528 | 0.390 | 0.95995 | 643 | 54 | 5 | 0 | 1,073 |
| Dots | 1.134 → 0.369 | 1.174 → 0.425 | 0.436 → 0.546 | 0.99498 → 0.99650 | 258 → 0 | 97 → 32 | 11 → 8 | 0 → 8 | 2,288 → 2,940 |
| Planet | 1.461 → 0.400 | 1.425 → 0.377 | 0.856 → 0.543 | 0.98879 → 0.99527 | 2 → 0 | 18 → 12 | 3 → 2 | 0 → 2 | 978 → 921 |
| Switch | 1.591 → 0.681 | 1.327 → 0.514 | 0.695 → 0.490 | 0.98641 → 0.99635 | 0 | 20 → 15 | 3 → 2 | 0 → 1 | 845 → 636 |
| Ticket | 3.049 → 0.431 | 3.098 → 0.458 | 0.680 → 0.389 | 0.98511 → 0.99619 | 4 → 0 | 33 → 31 | 3 → 2 | 0 → 2 | 1,135 → 1,077 |

Planet, Switch, Dots, Ticket used native gradients. Chromium, Firefox and WebKit exported byte-identical SVGs for those four drawings. The ordinary fallback can vary across engines. Checks of 152,082 interior samples found a maximum channel deviation of 0.5251. The deliberately damaged drawing includes one detached faint pixel and keeps its ordinary export.

## Decisions

| Run | Commit | Result |
| --- | --- | --- |
| 00 | `ef4f5bf` | Freeze the previous whole-frame PNG16 app, ten existing inputs and all ten downloaded SVGs. Three of the five additional scenes have banding or substantial opacity loss. |
| 01 | `cb882b3` | Keep the isolated Blood model. It identified 16 separate regions in four new scenes. Direct Wasm verification found no missing interiors and at most 0.51 native units of channel error. The antialiased scene declined. All 15 browser exports remain unchanged until integration. |
| 02 | HTML `1fe9bcf` | First integration measured before commit. Retain the approach for refinement. Four multi-shape inputs now have two editable stops per ramp. Veil recovers its window and its alpha error drops from 28.144 to 0.064. The other three fits need tighter contours. Small transparency noise at an opaque endpoint can select the wrong contour path. |
| 03 | `bc64d52` | Accept the integration with the endpoint guard. The ten controls and five new scenes reproduce stage 02. The first four detected drawings each expose the correct controls, but the boundary of an opaque region can cut across a shallow one-pixel step. Keep refining. |
| 04 | `939d288` | Reject the fixed 0.2 px automatic tolerance. It fixes a shallow step and improves boundary error, but shared diagonals jump from 41 to 483 nodes. Reset changes the Orbit drawing because it uses the manual path. Keep the prior app for the next trial. |
| 05 | `21bab34` | Accept exact short orthogonal paths and consistent smoothing. Reset restores the downloaded bytes. Orbit improves from 0.800 to 0.727 error and gains 10 points over trial 03. Harlequin uses 75 points instead of 483 at trial 04. Still investigate color error on opaque art. |
| 06 | `082f398` | Accept one-pixel coverage on separated opaque cores. Halo is now two editable paths instead of eight bands. Its white error falls from 1.457 to 0.395 and its 296 abrupt steps disappear. The other fourteen exports match trial 05. |
| 07 | `70e5fbc` | Accept constant one-pixel separators when wider fitted surfaces support both sides. A separate vertical stripe test goes from 55 to 12 nodes with error 2.086 → 0.183 for 82 more bytes. Its visible width is one pixel. The solid underpaint continues below the next panel. The fifteen tracked SVGs are unchanged. |
| 08 | `26ebc42` | Accept smooth curves for well-separated translucent silhouettes. An extra ring and disk drawing falls from 996 to 26 points and 4,176 to 1,109 bytes, with edge error increasing from 0.223 to 0.567. Shared or close boundaries still use exact masks. Four extra curve checks confirm every interior region. The fifteen tracked SVGs are unchanged. |
| 09 | `b488b3e` | Keep isolated native ramps beside ordinary solids for refinement. On a separate two-ramp drawing with texture the white error falls from 10.707 to 0.760 and 4,302 bytes fall to 2,250. A more complex texture loses detail, with error 1.550 → 2.223. Repeated flat fills also double the cost of a checkerboard. Require safeguards before selection. |
| 10 | `0b94abb` | Keep profile detection for the separate ordinary artwork but do not select this build. The dense texture is still a regression, now 150,795 bytes and 10,693 nodes against 96,337 and 7,489 at the reference. The earlier mixed successes remain, as do the fifteen measured controls. Require a conservative complexity limit. |
| 11 | `12c17af` | Accept a combined budget of 48 regions and ordinary paths in mixed drawings. Restore the original bytes on the dense texture, four checkerboards, a speck, adjacent objects and a translucent texture. On the separate two-ramp test, fitting the isolated curves cuts 428 points to 84 and 2,250 bytes to 1,431. White error rises to 0.851, still well below 10.707 in the reference. |
| 12 | HTML `6636bcb` | Accept bounded axis rounding and shorter paint strings. The five shape exports lose 323 bytes with identical browser quality and geometry. Maximum native error is now 0.525 units or less. Replayed this exact HTML after the next build replaced its transient benchmark files. |
| 13 | `b977c52` | Keep the shorter representation of axes that become vertical or horizontal after rounding. Facets saves another 18 bytes and Harlequin saves 64. Every measured rendering and point count matches trial 12. The five shape exports total 6,291 bytes. |
| 14 | `befd32a` | Select native alpha for edge placement after the cross-browser check found a tenth-pixel discrepancy on Halo. Chromium white error improves from 0.395 to 0.389 at the same 18 points and 972 bytes. The other fourteen images reproduce the previous SVGs. |
