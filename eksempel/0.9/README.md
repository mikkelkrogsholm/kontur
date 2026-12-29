# Kontur 0.9 · What’s behind the blue circle?

Open [Compare.html](Compare.html) locally, choose **Duet** and click **Move blue disk**. The overlap vanishes. A whole red disk is still there, right down to the faded edge that was hidden underneath the blue one. The PNG only contained the final color of each pixel.

[![Comparison of the stepped 0.8 pearl and a single radial light in 0.9](Comparison.png)](Compare.html)

Try **Change highlight** on **Pearlight**. On **Pin**, watch the hole stay clear as the light changes. On **Console**, square off the outer frame. Switch the reference to **Source PNG**, change the background or zoom in to see the edges. **Save SVG** downloads the version on the right, with the edit if you made one. The table always shows the original downloads.

This preview runs offline. On `develop/0.9`, run `./build.sh --objects` and open `build/0.9/Kontur.html` in a browser. Choose a [sample PNG](../../tests/objects/art) or use your own. Select a color swatch to change a paint or a stop. **Reset** brings back the original. Save the SVG and open it in a vector editor to move shapes or adjust a radius. The comparison page demonstrates what you can change in the file.

## How Kontur reads a PNG

The [Blood code](../../experiments/precision) runs locally as WebAssembly. A small JavaScript layer connects the browser controls, the two WebAssembly modules and the SVG writer.

- **Light.** The [radial fitter](../../experiments/precision/radial8.blood) uses changes in color to estimate the center of the light. That center can sit well away from the center of the object. The fitter then measures color against distance and checks a curve with up to four [unevenly spaced stops](../../experiments/precision/radial_stops8.blood).
- **Geometry.** The [outline check](../../experiments/precision/primitives8.blood) compares an estimated circle, ellipse or rounded rectangle with the traced shape. A real hole, a notch or an irregular edge can rule the shortcut out. Those shapes keep editable paths.
- **Layers.** For [two translucent inks](../../experiments/precision/layers8.blood), Kontur estimates the two paints where each is seen alone. It tries both drawing orders, predicts the mixed color and opacity, and estimates how much of each pixel each shape covers. It traces the resulting outlines separately. A [detached shadow](../../experiments/precision/detached8.blood) can have its own opacity and geometry.
- **A fading band over a light.** The [foreground fit](../../experiments/precision/crossing_paints8.blood) uses visible parts of the band to infer its color and opacity change. It fits the exposed sections of the light, then [checks both paints together](../../experiments/precision/crossing8.blood) before giving each one a separate outline.

## The five new designs

We set two targets against the offline 0.8 build at `31fae6f` for the [five new PNGs](../../tests/objects/art) together. The SVGs had to use at least 30% fewer bytes and 40% fewer path anchors. Both targets were met. Chromium supplied the comparison measurements.

| Measure | 0.8 | 0.9 | Change |
| --- | ---: | ---: | ---: |
| SVG bytes | 72,950 | 5,406 | −92.59% |
| Path anchors | 6,710 | 37 | −99.45% |
| Native shapes | 0 | 20 | +20 |
| All shapes | 562 | 23 | −95.91% |
| Radial gradients | 0 | 2 | +2 |
| Total gradients | 8 | 10 | +25.00% |
| Gradient stops | 16 | 22 | +37.50% |
| Color steps | 6,674 | 0 | −100.00% |
| Color error on white | 0.769 | 0.164 | −78.61% |
| Color error on black | 0.769 | 0.151 | −80.33% |
| Alpha error | 0.296 | 0.107 | −63.99% |
| SSIM on white | 0.97798 | 0.9986 | +2.11% |
| SSIM on black | 0.97687 | 0.9986 | +2.22% |

**Pearlight** went from 331 shapes to a circle and its elliptical shadow. Resizing the circle leaves the shadow alone. The light uses three stops, one more than in the original drawing. **Console** contains eleven native objects. Its path point count is zero. **Duet** still has two short paths for the legend, and **Pin** keeps a path for the irregular outline and cutout. Those three paths account for the remaining 37 points.

| Drawing | Error white / black | Alpha | SSIM white / black | Steps | Points | Native | Objects | Gradients | Bytes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Console | 0.284 → 0.265 / 0.264 → 0.251 | 0.03 → 0.02 | 0.99745 → 0.99741 / 0.99746 → 0.99744 | 0 | 130 → 0 | 0 → 11 | 11 | 8 | 4,216 → 2,822 |
| Duet | 0.269 → 0.147 / 0.227 → 0.127 | 0.367 → 0.189 | 0.99618 → 0.99905 / 0.9937 → 0.9991 | 0 | 1,094 → 16 | 0 → 4 | 203 → 6 | 0 | 18,339 → 665 |
| Pearlight | 1.578 → 0.199 / 1.641 → 0.218 | 0.437 → 0.164 | 0.94243 → 0.99807 / 0.94032 → 0.99799 | 3,914 → 0 | 4,271 → 0 | 0 → 2 | 331 → 2 | 0 → 1 | 38,424 → 591 |
| Pin | 1.576 → 0.137 / 1.595 → 0.144 | 0.418 → 0.125 | 0.95555 → 0.9987 / 0.95533 → 0.99864 | 2,760 → 0 | 1,146 → 21 | 0 → 1 | 11 → 2 | 0 → 1 | 9,719 → 979 |
| Slides | 0.136 → 0.075 / 0.117 → 0.016 | 0.229 → 0.035 | 0.99831 → 0.99976 / 0.99753 → 0.99984 | 0 | 69 → 0 | 0 → 2 | 6 → 2 | 0 | 2,252 → 349 |

[Inspect the five details at 4×](details.png)

## Lifting the orbit off Nova

![Source, old trace, new trace and the exposed planet after setting the orbit opacity to zero](nova.png)

On **Nova**, 0.8 lost most of the faint left arc. In Chromium, just 621 of 4,417 fixed interior samples had any opacity. None matched the source within eight levels. The new path covers all 4,417 samples and matches their opacity exactly in Chromium.

There is a second test on the opaque part of the drawing. Turn the opacity of both stops on the orbit down to zero. The disk should still have its own uninterrupted light. All 9,428 visibly obscured interior samples stayed opaque and matched the original disk within eight levels per channel. Both additional stripes, one shaded horizontally and one diagonally, passed the same kind of edit.

| Drawing | Error white / black | Alpha | SSIM white / black | Steps | Points | Native | Objects | Gradients | Bytes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Citrus | 0.328 / 0.336 | 0.068 | 0.99527 / 0.995 | 0 | 223 | 0 | 13 | 7 | 5,259 |
| Fjord | 0.34 / 0.34 | 0 | 0.99558 / 0.99558 | 0 | 563 | 0 | 27 | 10 | 8,444 |
| Nova | 1.525 → 0.234 / 2.433 → 0.269 | 3.474 → 0.261 | 0.97877 → 0.99715 / 0.9633 → 0.99659 | 437 → 0 | 1,711 → 130 | 0 → 3 | 52 → 9 | 29 → 4 | 23,887 → 3,099 |
| Pulse | 0.366 → 0.353 / 0.344 → 0.343 | 0.041 → 0.018 | 0.99567 → 0.99575 / 0.9957 → 0.99576 | 0 | 313 → 243 | 0 → 5 | 33 | 23 | 10,827 → 9,870 |
| Swift | 0.356 / 0.375 | 0.471 | 0.99494 / 0.98764 | 0 | 563 | 0 | 14 | 7 | 7,150 |

The five standard pictures and five PNG16 controls stayed byte-identical to their 0.8 versions in Chromium. Of the original fifteen, only Pulse and Nova changed. Some fine edges remain uneven, including the tips of the short bars in Pulse.

## Across all twenty

Harbor accounts for 4,925,258 bytes by itself and stayed unchanged. The savings on this whole collection are much smaller than the savings on the five new designs. The remaining 4,630 color steps are in Harbor and Coffee.

| Measure | 0.8 | 0.9 | Change |
| --- | ---: | ---: | ---: |
| SVG bytes | 5,974,372 | 5,885,083 | −1.49% |
| Path anchors | 516,593 | 508,269 | −1.61% |
| Native shapes | 0 | 28 | +28 |
| All shapes | 62,943 | 62,361 | −0.92% |
| Radial gradients | 30 | 15 | −50.00% |
| Total gradients | 357 | 334 | −6.44% |
| Gradient stops | 1,278 | 1,238 | −3.13% |
| Color steps | 11,741 | 4,630 | −60.57% |
| Color error on white | 1.459 | 1.243 | −14.82% |
| Color error on black | 1.517 | 1.255 | −17.31% |
| Alpha error | 0.359 | 0.15 | −58.30% |
| SSIM on white | 0.98298 | 0.98906 | +0.62% |
| SSIM on black | 0.97981 | 0.98691 | +0.72% |

## Two independent checks

**First check, after trial 07.** Two new drawings and three installed application icons exposed a missed case. A small triangle beside two translucent objects on **Transit** stopped the layer fit. Adding an unrelated pointed marker to two circles reproduced the failure. Trial 08 changed how Kontur checks the tips of detached, opaque marks. A tip still needs clear space beside it, and its pixels must match the paint. An unexplained change inside the mark still rules the fit out.

The first check originally saved 15.46% in bytes and 23.82% in points. These five inputs became known during the correction. On the repeat run below, Transit has three shapes instead of 53. Its mean alpha error in WebKit fell from 13.923 to 0.080. The other four exports stayed the same as in trial 07.

| Drawing | Error white / black | Alpha | SSIM white / black | Steps | Points | Native | Objects | Gradients | Bytes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Badge | 4.246 / 1.784 | 3.249 | 0.89724 / 0.97954 | 1 | 1,066 | 0 | 96 | 7 | 13,483 |
| Pendant | 1.523 → 0.143 / 1.554 → 0.147 | 0.279 → 0.133 | 0.96805 → 0.9986 / 0.96633 → 0.99825 | 2,801 → 0 | 944 → 0 | 0 → 3 | 10 → 3 | 0 → 1 | 7,900 → 568 |
| Talk | 0.436 → 0.427 / 0.42 → 0.411 | 0.15 | 0.97966 → 0.98154 / 0.97948 → 0.98136 | 0 | 162 → 146 | 0 → 1 | 14 | 5 | 3,779 → 3,618 |
| Transit | 0.271 → 0.15 / 0.219 → 0.095 | 0.328 → 0.098 | 0.99147 → 0.99944 / 0.99632 → 0.99919 | 0 | 294 → 12 | 0 → 2 | 53 → 3 | 0 | 5,712 → 414 |
| Web | 0.811 / 0.954 | 0.535 | 0.99213 / 0.99105 | 60 | 1,564 | 0 | 140 | 9 | 17,596 |

**Final check, after trial 08.** We froze five different PNGs before making the change and opened the results only after selecting the new build. The five SVGs used **59.97% fewer bytes** (62,341 → 24,958) and **61.84% fewer path anchors** (5,597 → 2,136). White error fell from 1.409 to 1.055. Black error fell from 0.945 to 0.593. Alpha error fell from 0.883 to 0.829.

**Leaves** came back as two translucent ellipses and a separate diamond. **Lens** kept the highlight on its rounded frame, plus a small dot and a translucent ellipse. Its middle stop was estimated at 0.35997 for an original position of 0.36. **Paper** saved twelve anchors. **Cards** and **Key** matched the corresponding 0.8 downloads byte for byte. The 137 remaining steps are all in Cards.

| Drawing | Error white / black | Alpha | SSIM white / black | Steps | Points | Native | Objects | Gradients | Bytes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Cards | 2.073 / 1.829 | 1.397 | 0.96347 / 0.96987 | 137 | 1,135 | 0 | 54 | 20 | 16,097 |
| Key | 2.607 / 0.557 | 2.364 | 0.97373 / 0.99593 | 0 | 844 | 0 | 28 | 1 | 4,413 |
| Leaves | 0.224 → 0.084 / 0.222 → 0.096 | 0.38 → 0.163 | 0.98992 → 0.99913 / 0.99302 → 0.99885 | 0 | 1,069 → 23 | 0 → 2 | 185 → 3 | 0 | 16,317 → 499 |
| Lens | 1.76 → 0.139 / 1.754 → 0.127 | 0.119 → 0.067 | 0.95819 → 0.99863 / 0.95791 → 0.99867 | 4,612 → 0 | 2,403 → 0 | 0 → 3 | 159 → 3 | 0 → 1 | 22,121 → 674 |
| Paper | 0.379 → 0.37 / 0.366 → 0.357 | 0.154 | 0.98549 → 0.98701 / 0.98533 → 0.98686 | 0 | 146 → 134 | 0 → 1 | 13 | 5 | 3,393 → 3,275 |

## Verification and limits

- All 39 core and 42 precision Blood tests passed with the verdict cache disabled. The two packages passed `blood check` and `blood lint`. The standard suite also checked 500 gradient profiles.
- We measured all twenty images for each of eight tracer changes. No increase in white, black or alpha error exceeded 0.25 per image. No SSIM drop exceeded 0.003. These comparisons cover both 0.8 and the previous best. A separate SVG parser checked all 180 path counts, including the reference.
- Chromium, Firefox and WebKit opened the local app with network access blocked. Each browser exported the twenty fixed pictures and both validation sets. All seven changed panel downloads matched byte for byte across the three engines. Engine differences remain on Harbor, Ribbon and Coffee. Even identical SVG files can render slightly differently.
- The [editing checks](../../tests/objects/edit.cjs) changed actual downloads and rendered them again. They covered two highlight changes, a circle, an ellipse, rounded corners, two layer moves and a hidden orbit. Four irregular silhouettes kept their paths. The cuts and openings tested stayed clear.
- The new fitting code works on compatible 8-bit PNGs at their original resolution, below 16 MiB and up to 4,194,304 pixels. It needs enough visible paint to estimate a gradient or a pair of overlapping shapes. A fully obscured color, a texture or an unsupported mixture can send the image to the standard tracer. Turning off **Local simplification** selects the standard method.
- This remains an approximation. Recovered stops can differ from the original artist’s stops. Small details can still disappear on fallback. For example, a single red pixel inside a translucent ramp is lost in the separate accent test, just as in 0.8. The size savings on geometric artwork do not predict file sizes for paintings.

## Reading the results

The [test instructions](../../tests/objects/README.md) cover the offline builds, inputs and checks. [All measurements](measurements.md) include twenty rows per build and comparisons with both 0.8 and the previous best. The [trial log](trials.md) records each decision.

File sizes are uncompressed. Each point is an anchor in an SVG path. Circles, ellipses and rectangles count as native shapes and contribute zero path anchors. **All shapes** includes paths and native shapes. Size, geometry and step counts are totals. The error and similarity columns average the per-image results, giving each picture the same weight.

White and black error measure the mean absolute RGB difference on each background. Alpha measures mean absolute opacity error. Each uses a 0–255 scale where zero is an exact match. Higher structural similarity (SSIM) is better. A step is an abrupt color jump in an area where the source is smooth and nearly opaque. The separate orbit check covers faint transparency that this measure misses.
