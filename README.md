# Kontur 0.7

<p align="center">
  <img src="docs/kontur.png" alt="Kontur. From pixels to curves. PNG, JPG and WebP to SVG." width="100%">
</p>

Kontur is an SVG image tracer that converts PNG, JPG and WebP raster images into editable vector shapes. The vectorizer is written in the [Blood programming language](https://blood-lang.org/) and runs as WebAssembly in your browser. Your images stay on your device, and the whole app fits in one HTML file you can open offline.

<p align="center">
  <a href="https://mikkelkrogsholm.github.io/kontur/Kontur.html"><strong>Open Kontur</strong></a>
  &nbsp;·&nbsp;
  <a href="https://mikkelkrogsholm.github.io/kontur/">Visit the Kontur site</a>
</p>

<p align="center">
  <a href="https://github.com/mikkelkrogsholm/kontur/releases/download/v0.7.0/Kontur.zip"><img src="docs/hent.svg" alt="Download the Kontur 0.7 offline ZIP" width="274" height="50"></a>
</p>

## From painting to SVG

[![Bertha Wegmann’s Summer at the same scale. The original JPG is on the left and the rendered Kontur SVG is on the right.](docs/sommer-comparison.jpg)](https://mikkelkrogsholm.github.io/kontur/#painting)

Look at the wheat behind the mother and the folds of her dress. Up close, the brushwork becomes distinct shapes of color. Drag the divider and zoom in to see where the trace follows the original and where it simplifies the detail. [Open the interactive comparison](https://mikkelkrogsholm.github.io/kontur/#painting).

Bertha Wegmann, *Sommer* (*Summer*), c. 1906. The input is a 1061 × 1280 JPG. [About the painting](https://www.mynewsdesk.com/dk/bruun-rasmussen-kunstauktioner/pressreleases/et-forsvundet-mestervaerk-vender-hjem-bertha-wegmanns-sommer-tilbage-i-polen-efter-75-aar-3415082) · [Original JPG](https://mikkelkrogsholm.github.io/kontur/examples/sommer.jpg).

| Trace | Nodes | Paths | SVG bytes |
| --- | ---: | ---: | ---: |
| [Automatic SVG](https://mikkelkrogsholm.github.io/kontur/examples/sommer.svg) | 455,841 | 49,747 | 5,127,017 |
| [Compact SVG](https://mikkelkrogsholm.github.io/kontur/examples/sommer-compact.svg) | 198,167 | 16,981 | 2,175,730 |

## Try Kontur

Open the app in your browser or download and unzip the offline ZIP, then double-click **Kontur.html**. It starts with **Lunden** (Puffin). Pick **Havnen** (Harbor) from **Eksempel** (Example) to try a more detailed image.

The interface is in Danish. These are the controls to look for.

1. **Åbn billede** means **Open image**. Pick a file or drag it into the app. Kontur chooses a profile based on the image.
2. **Sammenlign** means **Compare**. Drag the divider to compare the original and the SVG. Use the mouse wheel or the **+** and **−** buttons to zoom. Try another **Profil** (Profile) if a line you want to keep disappears.
3. **Gem SVG** means **Save SVG**. Edit the color swatches first if you like. Set **Bredde** (Width) to give the SVG a width in millimeters, or leave it blank to keep the original dimensions.

![Kontur showing the harbor in Compare mode, with the original on the left and the traced curves on the right.](eksempel/0.7/udgivelse/Kontur.png)

## What changed in 0.7

Follow the railing past the life ring, then look at the small highlight in the spoon and the purple fold in the ribbon. In 0.7, Kontur can merge neighboring color regions before tracing their boundaries. It tries removing small shapes, then restores them when the rendered trial loses too much of the original. Where many small changes in brightness sit close together, the fitted curves stay closer to the edges.

![Magnified crops from the original, Kontur 0.5 and Kontur 0.7. The ribbon is shown against a dark background.](eksempel/0.7/udgivelse/udsnit.png)

| Automatic tracing | Nodes in 0.5 → 0.7 | Fewer nodes | SVG size in 0.5 → 0.7 | Fewer bytes |
| --- | ---: | ---: | ---: | ---: |
| [Harbor](eksempel/0.7/udgivelse/havn.svg) | 483,587 → **429,394** | 11.2% | 5.47 → **4.93 MB** | 10.0% |
| [Coffee](eksempel/0.7/udgivelse/kaffe.svg) | 81,746 → **72,332** | 11.5% | 849 → **764 kB** | 10.0% |
| [Ribbon](eksempel/0.7/udgivelse/baand.svg) | 2,201 → **1,442** | 34.5% | 105.6 → **64.7 kB** | 38.7% |
| [Puffin](eksempel/0.7/udgivelse/lunde.svg) | 216 → **216** | 0% | 8.03 → **8.03 kB** | 0% |
| [Bicycle](eksempel/0.7/udgivelse/cykel.svg) | 3,106 → **3,106** | 0% | 82.04 → **82.04 kB** | 0% |

Puffin and Bicycle are byte-for-byte identical to their 0.5 exports. The other three have slightly higher color error and all five passed the release thresholds on white and black backgrounds in Chromium, Firefox and WebKit. The table uses Chromium results and uncompressed SVG sizes.

[Release measurements and timings](eksempel/0.7/udgivelse/README.md) · [All five originals and traces side by side](eksempel/0.7/udgivelse/oversigt.png) · [Source images](tests/billeder.json)

## Choose a profile

| [Puffin](eksempel/0.7/udgivelse/lunde.svg) | [Harbor](eksempel/0.7/udgivelse/havn.svg) | [Bicycle](eksempel/0.7/udgivelse/cykel.svg) |
| :---: | :---: | :---: |
| <img src="eksempel/lunde.png" width="252" alt="Puffin made from flat turquoise and navy shapes"> | <img src="eksempel/havn/havn.png" width="252" alt="Fishing boat and colorful waterfront buildings at night"> | <img src="tests/billeder/cykel.png" width="252" alt="Bicycle drawing with fine spokes and hand lettering"> |
| Logo · 216 nodes | Most detail · 429,394 nodes | Logo · 3,106 nodes |

- **Logo** suits flat colors, lettering and line art.
- **Kompakt** (Compact) keeps files smaller by dropping some fine detail. Harbor goes from 4.93 to 1.80 MB. [Compact Harbor SVG](eksempel/0.7/udgivelse/havn-kompakt.svg)
- **Illustration** suits colorful graphics with many small outlines.
- **Flest detaljer** (Most detail) keeps more of the subtle color differences in complex drawings and soft transitions.

On detailed opaque images, **Ekstra forenkling** (Extra simplification) can cut file size further. Check thin lines and highlights before saving. [Harbor with extra simplification, 4.72 MB](eksempel/0.7/havn.svg)

Photos and paintings can turn into thousands of little shapes and produce large SVGs. For transparent artwork, check that your editor supports SVG masks. Preview the export at the size you plan to use, as downscaling can make small color steps visible. [Detailed guide in Danish](VEJLEDNING.md)

## How Kontur traces an image

The tracer is written in the [Blood programming language](https://blood-lang.org/) and compiled to WebAssembly. In a browser worker, Blood analyzes colors, traces outlines and fits Bézier curves and gradients. JavaScript runs the interface, calls the WebAssembly module, uses the browser to render trial shapes and writes the SVG. The export contains editable vector shapes, fills, gradients and masks where needed. It leaves out the source bitmap. [Browser worker](web/worker.js) · [SVG writer](web/svg.js)

<details>
<summary><strong>Follow a pixel from color region to curve</strong></summary>

1. Color analysis chooses a palette and distinguishes antialiased edges from separate color regions. [Palette and segmentation](lib.blood)
2. The tracer evaluates neighboring regions together, then follows the boundaries of each region and its holes. [Region merging](paint_merge.blood) · [Outlines](rings.blood)
3. Curve fitting finds corners and fits Bézier segments, allowing less deviation around closely spaced changes in brightness. [Curve fitting](curves.blood)
4. Color and opacity models describe soft transitions across a shape or the whole image. [Color profiles](profiles.blood) · [Opacity](opacity.blood)
5. Local simplification checks trial renders against the source before keeping a change. [Simplification](simplify.blood)

</details>

<a name="byg-og-test"></a>

## Build and test

To build from source, you need Blood 0.0.25, Node.js and a WebAssembly linker. Run these commands from the repository root. See the [build guide in Danish](VEJLEDNING.md#byg-og-test) for linker and browser overrides.

```sh
npm ci
npx playwright-core install --only-shell chromium
npm test
```

Every tracer build runs the five fixed test images through the packaged app. The suite renders the SVG exports on light and dark backgrounds and compares them with the originals. Find the report in `build/maalinger/standard/README.md`.

[Release tests against 0.5](eksempel/0.7/udgivelse/README.md) · [Test method and image credits](tests/README.md) · [0.7 development log](eksempel/0.7/forloeb.md) · [Independent test of the 0.7 candidate](eksempel/0.7/slutproeve.md) · [Comparison with VTracer and ImageTracerJS](tests/sammenligning-0.6.md)
