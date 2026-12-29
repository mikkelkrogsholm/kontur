# Kontur image tests

[Open Kontur](../Kontur.html) · [VTracer and ImageTracerJS on all five images](sammenligning-0.6.md) · [All five SVGs in 0.7](../eksempel/0.7/udgivelse/oversigt.png) · [Version 0.2 reference](reference-0.2.json) · [Build and test](../README.md#build-and-test)

Every tracer build with `./build.sh` runs the original five pictures. Use `npm test` for the full twenty-image set. Check each result. An average can hide missing small letters, thin lines, or transparency.

## Release 0.9.0

Run `./build.sh --objects` to test [all twenty images](objects/README.md) against 0.8 and rerender edits to the downloaded SVGs. See [the results](../eksempel/0.9/README.md) and [every measured trial](../eksempel/0.9/measurements.md).

## 0.8 development build

Run `./build.sh --gradients` for the [fifteen-image suite](gradients/README.md). It adds five native PNG16 controls and five new 8-bit designs. See [the results](../eksempel/0.8/README.md) and [every measured trial](../eksempel/0.8/measurements.md).

## Release 0.7

[The five images](../eksempel/0.7/udgivelse/oversigt.png) · [Close-up crops](../eksempel/0.7/udgivelse/udsnit.png) · [Results and decisions](../eksempel/0.7/udgivelse/README.md) · [Earlier development trials](../eksempel/0.7/forloeb.md)

`npm test` tests the Blood code and builds the app with `./build.sh`. The [quality check](quality.cjs) then compares each image with [the ten-decimal reference for public release 0.5](reference-0.5.json). It allows an increase of at most 0.1 in mean color error, a decrease of at most 0.002 in SSIM, and zero increase in alpha error. The limits apply on black and white. The exported SVG must be free of embedded images. Other tests cover holes, thin lines, abrupt color changes, gradients, offline use, and export.

The archived exports and byte counts in this section are from 0.7.0. Version 0.7.1 uses `color-` in place of `farve-` in SVG color group IDs. The five exports retain their file sizes, node counts, and appearance.

<a id="gentag-sammenligningen"></a>

### Repeat the comparison

After `npm test`, you can recover 0.5 from the pinned Git revision and check all five measurements. The script checks the HTML file's SHA-256. Run these commands from the project root.

```sh
mkdir -p build/release07/05
git show 5b70692:Kontur.html > build/release07/05/Kontur.html
node tests/suite.cjs reference 0.5
node tests/quality.cjs build/maalinger/reference-0.5/resultat.json build/maalinger/standard/resultat.json
node tests/inspect.cjs
node tests/suite.cjs extra
node tests/suite.cjs compact
```

The last two commands measure all five with **Extra simplification** where available, and with **Compact**, respectively. The release thresholds apply to automatic profile selection.

<a id="uafhængig-slutprøve"></a>

### Independent holdout test

[The five additional PNGs](slutproeve-0.7.json) were held back from the first 17 trials and used in [the original holdout test](../eksempel/0.7/slutproeve.md). The images were already known by the release round. The PNG files are external fixtures. Update the manifest paths to local copies with matching SHA-256 hashes if needed.

```sh
node tests/suite.cjs holdout 0.5
node tests/suite.cjs holdout
node tests/quality.cjs build/maalinger/slutproeve-0.5/resultat.json build/maalinger/slutproeve/resultat.json
```

These commands use the 0.7 holdout manifest. [The 0.6 holdout test](../eksempel/0.6/slutproeve.md) used [a separate set of five images](slutproeve-0.6.json).

The [scaling test](scale.cjs) sets the longest side to 400 pixels. You can compare the number of color steps across versions at this size. The full-resolution measurement uses a separate test.

## Measurements in 0.6

[Decisions](../eksempel/0.6/forloeb.md) · [Measurements](../eksempel/0.6/maalinger.md) · [Holdout test](../eksempel/0.6/slutproeve.md) · [Comparison with other tracers](sammenligning-0.6.md)

## Results from 0.5 with smooth color surfaces

[0.5 measurement data](../eksempel/0.5/resultat.json) · [All 100 measurements](../eksempel/0.5/maalinger.md) · [Decisions in the 20 trials](../eksempel/0.5/forloeb.md) · [0.4 reference](reference-0.4.json) · [Kontur with Ribbon open](../eksempel/0.5/Kontur.png)

On **Ribbon**, file size fell by 68.8%, the node count by 92.7%, and the gradient count by 35.7%. Mean color error on white fell by 33.5%. In smooth transitions, the error fell by 55.0%. Puffin, Harbor, Bicycle, and Coffee have identical SVGs in 0.4 and 0.5. Automatic tracing chose the new method for one of the five images.

| Image and export | Nodes | Shapes | Bytes | Gradients | Color stops | New color steps | Color error on white ↓ | Structure on white ↑ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [Puffin](../eksempel/0.5/lunde.svg) | 216 | 14 | 8,028 | 0 | 0 | 0 | 0.819 | 0.99092 |
| [Harbor](../eksempel/0.5/havn.svg) | 483,587 | 59,312 | 5,474,106 | 115 | 230 | 3,442 | 5.973 | 0.96411 |
| [Bicycle](../eksempel/0.5/cykel.svg) | 3,106 | 35 | 82,040 | 0 | 0 | 0 | 4.592 | 0.95918 |
| [Ribbon in 0.4](../eksempel/0.4/baand.svg) | 30,220 | 868 | 338,663 | 272 | 550 | 25,461 | 1.895 | 0.97283 |
| [Ribbon in 0.5](../eksempel/0.5/baand.svg) | 2,201 | 176 | 105,637 | 175 | 1,427 | 0 | 1.260 | 0.99079 |
| [Ribbon in 0.5 with Compact](../eksempel/0.5/baand-kompakt.svg) | 1,150 | 115 | 56,758 | 114 | 692 | 0 | 1.393 | 0.98988 |
| [Coffee](../eksempel/0.5/kaffe.svg) | 81,746 | 9,268 | 849,367 | 18 | 36 | 1,720 | 3.934 | 0.92835 |

Ribbon's color error on **black** fell from 2.287 to 1.637, the structure score rose from 0.93724 to 0.95463, and alpha error fell from 1.4780 to 1.2590. Transparency in the diffuse glow is still approximate. The other four images have zero alpha error. The [Compact results for all five images](../eksempel/0.5/kompakt.json) also show why simple logos usually work best with Logo. Their SVGs are larger with Compact.

![The same ribbon as PNG, Kontur 0.4, and Kontur 0.5 with crops on black](../eksempel/0.5/gradienter.png)

**Color steps** are new, large jumps between adjacent pixels. Each pixel in a 5 × 5 area of the PNG must have alpha of at least 240. On white, the largest deviation from the center pixel in any RGB channel must be 2–10. The measurement counts a jump to the right or down if the largest channel difference goes from at most 3 in the PNG to at least 10 in the SVG. The test checks 1,245,478 pairs on Ribbon. **Local color error** is the mean absolute channel error at the center pixels of the areas. A solid color area can have zero steps and still be the wrong color. Review both measures alongside the full image.

**Downscaling** is a separate test for visible seams between layers. The [400 px test](scale.cjs) examines three pixels vertically when all three have alpha of at least 240 in the original. The largest absolute second difference in any color channel must be at most 5 in the original. The test counts values above 10 in the SVG. Out of 63,856 locations on Ribbon, the count fell from [4,980 in 0.4](../eksempel/0.5/skala-0.4.json) to [23 in 0.5](../eksempel/0.5/skala.json) and [28 with Compact](../eksempel/0.5/skala-kompakt.json). The full-size measurement uses different criteria.

**Editing** involves fewer outlines and more stops per gradient. The default Ribbon export has 1,427 stops including the glow and mask. The app opening the SVG needs to support masks. Kontur's color picker changes related colors and preserves their stops and transparency. The browser test reproduces the original file byte for byte after a color edit and reset.

**Additional tests** cover ten [synthetic surfaces](sheets.cjs). A [simple surface](../eksempel/0.5/kontrol/plane.svg) needs 16 nodes and three gradients, including the mask. [Two separate areas](../eksempel/0.5/kontrol/islands.svg) share gradients and leave the gap transparent. The test of a [thin blue line](../eksempel/0.5/kontrol/blue.svg) chooses ordinary outlines. This adds nodes and preserves the line. See [all ten results](../eksempel/0.5/kontrol/metrics.json).

![The five originals and their corresponding SVGs from 0.5](../eksempel/0.5/oversigt.png)

## Results from 0.4 with gradients and transparency

[0.4 measurement data](../eksempel/0.4/resultat.json) · [Nodes and bytes in all 21 runs](../eksempel/0.4/forloeb.md) · [Comparison with other tracers](sammenligning-0.4.md) · [Kontur with Ribbon open](../eksempel/0.4/Kontur.png)

Each arrow goes from 0.3 to 0.4. File sizes are for saved, uncompressed SVGs. Node counts include outlines in masks and any shapes behind the subject.

| Image and export | Nodes | Bytes | Shapes in 0.4 | Color error on white ↓ | Structure on white ↑ |
| --- | ---: | ---: | ---: | ---: | ---: |
| [Puffin](../eksempel/0.4/lunde.svg) | 216 → 216 | 8,028 → 8,028 | 14 | 0.819 → 0.819 | 0.99092 → 0.99092 |
| [Harbor](../eksempel/0.4/havn.svg) | 484,460 → 483,587 | 5,580,802 → 5,474,106 | 59,312 | 5.973 → 5.973 | 0.96411 → 0.96411 |
| [Bicycle](../eksempel/0.4/cykel.svg) | 3,106 → 3,106 | 82,040 → 82,040 | 35 | 4.592 → 4.592 | 0.95918 → 0.95918 |
| [Ribbon](../eksempel/0.4/baand.svg) | 33,229 → 30,220 | 369,609 → 338,663 | 868 | 3.005 → 1.895 | 0.97240 → 0.97283 |
| [Coffee](../eksempel/0.4/kaffe.svg) | 81,860 → 81,746 | 864,091 → 849,367 | 9,268 | 3.935 → 3.934 | 0.92830 → 0.92835 |

Puffin and Bicycle are identical byte for byte. Harbor is still cumbersome to edit. [Harbor with Compact](../eksempel/0.4/havn-kompakt.svg) is 1.88 MB and shows less detail. At the report's precision, every default export matched or improved on the image quality, node counts, shape counts, and byte counts. Runtime varies. Ribbon took 1.43 seconds, compared with 1.32 seconds in the archived 0.3 run.

### How much transparency is preserved?

Ribbon is the only one of the five originals with partial transparency. On **black**, color error fell from 4.781 to 2.287 and the structure score rose from 0.63946 to 0.93724. Mean alpha error fell from 6.2056 to 1.4780 on the 0–255 scale. The other four images have zero alpha error and the same scores on black and white.

![Ribbon as the original and in 0.3 and 0.4. The bottom row highlights the faint glow by multiplying alpha by eight.](../eksempel/0.4/baand-sammenligning.png)

The faint glow in the PNG becomes an elliptical gradient with eight stops. The gradient approximates the small irregularities in the glow. There are still visible steps between colors in the ribbon itself, especially around the upper curve and the orange highlight. Recreate the figure with `node tests/opacity-preview.cjs`. The alpha amplification applies only to the figure.

### Checks with known colors and transparency

[Eight additional tests](fields.cjs) each draw a 256 × 192 image, trace it, and render the SVG. The first five export a single rectangle with an SVG gradient. Color samples and stops are excluded from the node count. All fully transparent pixels remained transparent in the eight tests.

| Check and SVG | Stops | Nodes | Bytes | Alpha error |
| --- | ---: | ---: | ---: | ---: |
| [Two colors](../eksempel/0.4/kontrol/linear.svg) | 2 | 4 | 421 | 0 |
| [Five colors](../eksempel/0.4/kontrol/spectrum.svg) | 5 | 4 | 546 | 0 |
| [Diagonal color and alpha](../eksempel/0.4/kontrol/alphaColor.svg) | 2 | 4 | 462 | 0.120 |
| [Linear fade](../eksempel/0.4/kontrol/fade.svg) | 2 | 4 | 446 | 0 |
| [Radial fade](../eksempel/0.4/kontrol/radial.svg) | 2 | 4 | 463 | 0.013 |
| [Semitransparent frame with a hole](../eksempel/0.4/kontrol/ring.svg) | 0 | 8 | 247 | 0 |
| [Two separate opacities](../eksempel/0.4/kontrol/multiple.svg) | 0 | 16 | 523 | 0 |
| [Opaque and transparent areas](../eksempel/0.4/kontrol/mixed.svg) | 0 | 16 | 512 | 0 |

[All check results](../eksempel/0.4/kontrol/metrics.json) · [Color fitting](../ramps.blood) · [Full color surfaces](../surface.blood) · [Transparency](../opacity.blood) · [Curve fitting](../curves.blood)

## The five originals and the 0.2 reference

[Archived 0.2 overview with original Danish labels](billeder/oversigt-0.2.png)

| Original | What to check | Nodes in 0.2 | Shapes | Shapes ≤ 3 × 3 px |
| --- | --- | ---: | ---: | ---: |
| [Puffin](../eksempel/lunde.png) | Large solid color areas, smooth curves, beak, and eye | 216 | 14 | 0 |
| [Harbor](../eksempel/havn/havn.png) | Rigging, window bars, reflections, and overlapping colors | 541,567 | 67,976 | 32,615 |
| [Bicycle](billeder/cykel.png) | Spokes, lettering, holes, and a woven basket | 3,106 | 35 | 0 |
| [Ribbon](billeder/baand.png) | Smooth gradients, openings, and semitransparent edges | 43,038 | 887 | 389 |
| [Coffee](billeder/kaffe.png) | Photograph with porcelain, polished metal, and wood grain | 92,594 | 10,146 | 6,426 |

## Results from 0.3 with local simplification

[0.3 measurement data](../eksempel/0.3/resultat.json) · [See the images](../eksempel/0.3/oversigt.png) · Check with the new features disabled (`node tests/suite.cjs uden` in 0.3)

| Image and export | Nodes in 0.3 | Shapes in 0.3 | Bytes in 0.2 → 0.3 | Reduction | Color error on white in 0.2 → 0.3 | Structure on white in 0.2 → 0.3 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [Puffin](../eksempel/0.3/lunde.svg) | 216 | 14 | 8,028 → 8,028 | 0% | 0.819 → 0.819 | 0.99092 → 0.99092 |
| [Harbor](../eksempel/0.3/havn.svg) | 484,460 | 59,312 | 6,213,823 → 5,580,802 | 10.2% | 6.044 → 5.973 | 0.96322 → 0.96411 |
| [Bicycle](../eksempel/0.3/cykel.svg) | 3,106 | 35 | 82,040 → 82,040 | 0% | 4.592 → 4.592 | 0.95918 → 0.95918 |
| [Ribbon](../eksempel/0.3/baand.svg) | 33,229 | 879 | 461,501 → 369,609 | 19.9% | 3.008 → 3.005 | 0.97211 → 0.97240 |
| [Coffee](../eksempel/0.3/kaffe.svg) | 81,860 | 9,268 | 967,492 → 864,091 | 10.7% | 3.955 → 3.935 | 0.92789 → 0.92830 |

Harbor has 8,664 fewer shapes and 57,107 fewer nodes. Small shapes measuring at most 3 × 3 pixels fell from 32,615 to 24,141. The file is still cumbersome to edit. [Compact](../eksempel/0.3/havn-kompakt.svg) takes 1.92 MB with less detail. Ribbon saves space mainly through shorter curves. The large difference between white and black backgrounds persists. The structure score on black went from 0.63920 to 0.63946.

All recorded image metrics matched or improved on 0.2 across the five images. Trial renders take time. Harbor took about 4.3 seconds with the feature on and 2.9 with it off in two local runs. With the feature off, all five exports matched the saved 0.2 files byte for byte in the test browser.

### What Kontur measures while tracing

1. [Color areas](../rings.blood) of up to nine pixels can switch to an adjacent color if that color fits the original pixels closely enough. The check considers contrast in a 5 × 5 pixel area. Every pixel must be within the limit. This estimate comes before curve fitting.
2. [Curve fitting](../curves.blood) proposes a shorter line or quadratic Bézier curve between two fixed points. An additional [color adjustment](../shades.blood) compensates for narrow shapes that cover only part of a pixel.
3. The [renderer](../web/worker.js) draws the current layers with colors and gradients, then tries omitting small shapes and replacing curve segments. [Blood](../simplify.blood) evaluates the changes locally against the original and also checks neighboring pixels and alpha. Proposals are tested in groups and the remaining proposals are checked again. The tests run at the analysis resolution and may miss differences at high zoom.
4. The method is active with more than 12 actual color groups when **Local shading** and **Local simplification** are on. Puffin and Bicycle use **Logo** and follow the earlier code path.

## Early trials based on 0.2

All three variants make the same change to all five images with local simplification off.

- Raising **Smoothing** by 15 percentage points (`node tests/suite.cjs smooth 15`) reduced the node count on Bicycle by 26%, and color error rose from 4.592 to 6.223. On Ribbon, error rose from 3.008 to 3.010.
- Raising the threshold for **Remove small specks** by 3 px² (`node tests/suite.cjs noise 3`) removed 30,823 Harbor shapes. The local structure score fell from 0.96322 to 0.93042.
- Merging with a nearby color (`node tests/naerfarve.cjs`) tries to preserve small high-contrast details. The [Blood experiment](naerfarve.patch) checks connected areas of up to nine pixels. It selects a neighboring opaque color and limits the area-weighted color difference.

| Image | Nodes before → after merging | File size change | Color error on white before → after |
| --- | ---: | ---: | ---: |
| Puffin | 216 → 216 | Unchanged | 0.819 → 0.819 |
| Harbor | 541,567 → 445,041 | −17.5% | 6.044 → 6.225 |
| Bicycle | 3,106 → 3,106 | Unchanged | 4.592 → 4.592 |
| Ribbon | 43,038 → 40,726 | −4.5% | 3.008 → 3.008 |
| Coffee | 92,594 → 69,586 | −25.4% | 3.955 → 4.387 |

Merging alone saved considerable space, and color error on Coffee rose by 10.9%. Version 0.3 took a more conservative approach using local checks. It still used an alpha threshold of 128.

## How measurements work

1. The [test suite](suite.cjs) checks the five originals against the [manifest](billeder.json) and locked reference. It starts the built app offline in Chromium, loads each file through the file picker, and lets Kontur select the profile.
2. The test uses **Save SVG**, checks the size and vector geometry, and renders the file at the original resolution. The [measurement code](metrics.cjs) compares the image with the original on white and black. The screenshot is for visual review only.
3. The [report](report.cjs) shows changes since 0.2, 0.3, 0.4, 0.5, 0.6, and the latest run with the same settings. Each variant has its own output directory with SVGs, an overview, measurement data, and history. Runs leave the reference files intact.
4. If one conversion fails, the test still tries the remaining images and exits with an error. It records quality changes in the report for review. A trade-off means at least one measure improved and another worsened.

**Color error** is the mean absolute channel error from 0 to 255. **Structure** is local luminance SSIM over 8 × 8 pixel windows. Higher is better. **Large errors** is the percentage of pixels with mean channel error above 50. **Alpha error** is the mean absolute difference in alpha. The assessment also considers root mean square error, and shape, node, and byte counts. Small shapes are counted using the bounding box of each exported curve in original image pixels. The time until **Save SVG** becomes available varies with machine load.

The five images form a development set. Ranking the tools also requires a separate test on previously unseen images.

## Repeat the trials

Run `npm test` from the project directory to measure all five images and run the other tests, including the [control drawing](controls.cjs) with 64 rings and 32 lines. The following commands run the default measurement, the Compact profile, the scale comparison, a run with **Local simplification** and **Partial transparency** off, and three separate trials. The final trial requires `patch` and builds in a temporary copy.

```sh
./build.sh
node tests/suite.cjs compact
node tests/scale.cjs build/maalinger/standard build/maalinger/kompakt
node tests/suite.cjs classic
node tests/suite.cjs smooth 15
node tests/suite.cjs noise 3
node tests/naerfarve.cjs
```

Recreate the comparison of the original Ribbon and two traced versions with `node tests/gradients-preview.cjs`. The figure uses the archived exports. See also the [separate comparison with other tracers](sammenligning-0.5.md).

## Image sources

[Puffin](../eksempel/README.md) and [Harbor](../eksempel/havn/README.md) are the two built-in examples. Bicycle and Ribbon are original, unmodified PNGs generated with ImageGen without reference images. Rachel Michetti took the Coffee photograph and released it as CC0 according to [scikit-image](https://scikit-image.org/docs/stable/api/skimage.data.html#skimage.data.coffee). A local copy of [the original file from version 0.24.0](https://raw.githubusercontent.com/scikit-image/scikit-image/v0.24.0/skimage/data/coffee.png) lets the tests run offline.

### Bicycle prompt

> Use case: illustration-story. Create a brand new, exceptionally well drawn monochrome ink logo for an imaginary Danish bicycle repair shop, horizontal 3:2 PNG. Straight side elevation of a classic Danish black city bicycle, step-through steel frame, fine true circular wheels with many delicate individually drawn straight spokes, hubs, a chainring with holes, chain guard, mudguards, pedals, small saddle with a spring, rear parcel carrier. A woven handlebar basket and a handful of little daisy flowers add a delicate organic touch. Top-centred, in large strong, slightly arched vintage lettering set exactly "CYKELVÆRK". Beneath the bicycle, straight smaller widely tracked clean lettering exactly "KØBENHAVN". Two small four-point stars flanking the lower word. These are the only words. An original, professional, beautifully composed black ink typographic mark on pure opaque white, perfectly flat orthographic graphic, printed with only black. High contrast, hard, clean edges, a few very fine tapered lines. Leave a plain white margin around ALL ink, bicycle and all letters fully contained. No simulated print distress, no paper texture, no gray washes, no shadows, no photographic context, no extra brand or signature.

### Ribbon prompt for a transparent background

> Use case: logo-brand. Design a single exquisite abstract three-dimensional folded ribbon knot in the shape of an elegant asymmetrical trefoil, a modern digital brand symbol. Standalone cutout on an entirely transparent PNG canvas. One broad satin band weaves under and over itself in a continuous loop, with three clear generous openings that are completely transparent through the symbol. Sculptural flowing, perfectly smooth curves and knife-edge folds. Dramatic smooth color gradients from cyan to rich cobalt to deep violet, then electric magenta, coral pink to glowing apricot at one small highlight. Soft, long, continuous transitions within each band. Crisp outer edge. Use soft internal shading where the ribbon overlaps itself to show depth. Entire symbol fully in frame, centered, substantial clear margin all around. Square format. It should look like high-end polished gradient vector icon artwork, with precise silhouettes and no microtexture. No text, no lettering, no background, no drop shadow, no ground, no pedestal, no border, no container, no pattern.
