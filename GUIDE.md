# Kontur 0.16.0 user guide

[**Download Kontur 0.16.0**](https://github.com/mikkelkrogsholm/kontur/releases/download/v0.16.0/Kontur.zip) · [App with eight examples](https://github.com/mikkelkrogsholm/kontur/releases/download/v0.16.0/Kontur-0.16.zip) · [Twenty-image test](tests/objects/README.md) · [Development workflow](AGENTS.md) · [Project README](README.md)

Kontur converts PNG, JPG and WebP images to SVG with editable curves and strokes. Unzip the download and open `Kontur.html` in a recent browser. Puffin opens automatically. Choose **Harbor** from the **Example** menu or add `#harbor` after the filename in the address bar. You can copy the HTML file to another computer. It contains the entire app and both examples, and all image processing happens on your device.

### Embed Kontur

For a custom web page, try the [module demo](https://mikkelkrogsholm.github.io/kontur/embed.html) or read the [one-file integration guide](docs/module.md).

### Fit a file size

Enter a **Target size** in kB and choose **Fit to size**. Already small enough? Kontur keeps the current SVG. Otherwise it compares simpler traces and reports the exact byte count. Check small features and any custom colors before saving. **Undo fit** returns to the previous drawing. If the result is still too large, the status shows the difference. [See the size and detail measurements](docs/fit.md).

### Fine marks and strokes

Start with the automatic profile. If a small mark disappears, lower **Remove small specks** to 0 and inspect the result at full size. On a noisy scan, raise it above 10 px² to apply the area filter without the small-mark protection. Dense clusters or soft dust can still look like artwork. Compare the export before saving.

Suitable isolated pen strokes can become editable centerlines. Some three-way junctions export as separate paths. Complex or masked drawings may keep a single outline. See the [examples and measurements](eksempel/0.13/README.md).

![Harbor in Compare mode, with the original on the left and the SVG on the right.](docs/kontur-app.png)

## Edit the light, a shape or a layer

1. Choose **Open image** and load [Nova](tests/gradients/art/nova.png). Start with automatic settings. For supported PNGs an **8-bit** or **16-bit** label beside the shape count tells you Kontur used the original PNG samples.
2. Select a swatch to change a fill or a single gradient stop. The stop keeps its opacity. Switch the preview between white and black to check the faint part of the orbit. **Reset settings** restores the trace.
3. Choose **Save SVG**. Open the file in a vector editor and select the orbit. Move or hide it to expose the planet. The disk, its radial light and the orbit are editable separately. The [interactive comparison](https://mikkelkrogsholm.github.io/kontur/Compare.html) demonstrates this edit and five others.

On suitable 8-bit PNGs Kontur recognizes circles, ellipses and rounded rectangles. These use SVG geometry attributes and contribute no path nodes to **Show nodes**. A notch or cutout can make a path the better fit. For overlapping translucent paints, enough of each paint must be visible to estimate what is underneath.

Kontur can also read 16-bit PNG samples directly and fit linear gradients across a frame or inside individual shapes. The precision pass needs a PNG under 16 MiB at its original resolution, between 3 and 2,048 pixels per side. Resizing, unsupported color profiles, monochrome mode and some manual settings switch to the standard tracer. Turn **Local simplification** off to compare the two approaches. Check fine lines and very small marks before saving.

## Merging neighboring color regions in 0.7

On fully opaque images, **Most detail** with **Local simplification** can merge adjacent color regions before tracing their outlines. Where brightness changes by small amounts in quick succession, the curves follow the outlines more closely. Kontur then tries removing small shapes while preserving the curves it has already accepted. It checks thin lines, highlights and overlaps in the rendered result. This takes a little longer on images with many small regions.

Merging is active when the image uses more than 12 color groups, the color limit is above 128, **Local shading** is on and the background is retained. Logos, partially transparent images and smooth color areas that Kontur handles separately skip this step. To see the effect of turning off all local simplification, toggle **Local simplification** off. [Results for all five images](eksempel/0.7/udgivelse/oversigt.png) · [Comparison with 0.5](eksempel/0.7/udgivelse/README.md)

**Extra simplification** appears below **Local simplification** when the current trace can use it. It is off by default. It merges more small color regions and can remove fine detail. On Harbor, it reduces the node count from 429,394 to 411,843. Check the highlights and edges with **Compare**. Choosing another profile or opening a new image turns the option off again.

## Fewer nodes in 0.6

With **Most detail** and **Local simplification** enabled, Kontur can merge small areas of blended colors along edges and simplify hidden outlines. This is especially helpful on colorful illustrations. For soft transitions, it fits the colors across each gradient together. [Magnified details](eksempel/0.6/udsnit.png) · [Full comparison](eksempel/0.6/forloeb.md)

For graphics with transparent edges, check the result against both black and white backgrounds and at the size you plan to use. Some small color steps only become visible when the image is scaled down. Your editor needs to support SVG masks.

## Smooth gradients in 0.5

The blue arc and the orange highlight in Ribbon have smooth gradients in 0.5. The SVG shrank from 338,663 to **105,637 bytes** and from 30,220 to **2,201 nodes**. The standard exports of Puffin, Harbor, Bicycle and Coffee are identical to the ones from 0.4. [Ribbon SVG](eksempel/0.5/baand.svg) · [Original, 0.4 and 0.5 compared](eksempel/0.5/gradienter.png) · [Smaller Ribbon export with Compact](eksempel/0.5/baand-kompakt.svg)

When color changes smoothly in two directions, Kontur combines horizontal gradients with a vertical fade. A shared mask defines the silhouette and any holes. Four corner colors can suffice for a simple surface. Kontur splits the surface at sharp folds. Thin lines can lead Kontur to use regular outlines for the entire image.

In 0.5, this technique uses 175 gradients with 1,427 color stops for Ribbon. In 0.4, it used 272 gradients and 550 stops. If you plan to edit the SVG, check that your editor can import SVG masks. Choose **Compact** for fewer stops or turn off **Local simplification** to use the traditional division into color regions.

[All five images](eksempel/0.5/oversigt.png) · [Decisions from the 20 trials](eksempel/0.5/forloeb.md) · [Measurements for each image](eksempel/0.5/maalinger.md)

## Color and transparency

Load the Ribbon PNG with **Open image**. Select **Compare**, then use the three circles by the zoom controls to preview the image against a checkerboard, white or black background. These controls affect only the preview. Toggle **Partial transparency** to see how it affects the area around the ribbon and inside the openings. [Ribbon PNG](tests/billeder/baand.png)

- Kontur tries a linear or radial gradient with 2, 5 or 9 stops on a continuous color region. If it fits the whole image, one SVG shape can represent both color and transparency. [Five-color gradient](eksempel/0.4/kontrol/spectrum.svg) · [Radial fade](eksempel/0.4/kontrol/radial.svg)
- Uniform transparency can be applied to a group. A vector mask can represent discrete opacity levels. A diffuse glow can become a separate elliptical gradient.
- **Local simplification** uses fewer nodes for smooth transitions. Kontur checks the colors on both sides of each curve and keeps the usual precision at sharp edges. This feature and **Local shading** are enabled by default in the three most detailed profiles.

## Try it

1. Choose **Harbor** from the **Example** menu. Select **Compare** and drag the divider across the mast or the reflections.
2. Zoom with the mouse wheel or the **+** and **−** buttons. Drag the image to pan. With the preview focused, press **0** to fit the whole image in view.
3. Select **Show nodes** beside **SVG** to see the curve nodes. When nodes are close together, Kontur shows a subset. Zoom in to see more. Node markers are only visible in the preview.
4. Choose **Open image**, drag in a file or paste an image with **Ctrl + V**. Kontur suggests a profile based on the colors and the number of pixels.
5. Set **Width** in millimeters if you need a specific size. The height scales proportionally. Choose **Save SVG**.

## Choose a profile

| Profile | Maximum groups | Smoothing | Minimum area | Best for |
| --- | ---: | ---: | ---: | --- |
| Logo | 4 | 40% | 10 px² | A few flat color areas and very few nodes |
| Compact | 32 | 24% | 5 px² | Smaller files and fewer small shapes |
| Illustration | 128 | 12% | 2 px² | Colorful graphics and fine outlines |
| Most detail | 192 | 0% | 1 px² | Fine lines and subtle color differences |

**Local shading** lets each shape in a color group have its own shade or gradient. The image can therefore contain more visible colors than groups. Turn it off to use one flat color per group. It is available from 13 groups and requires a browser with `OffscreenCanvas` and `Path2D`.

On images with smooth transitions in two directions, editing a swatch also changes nearby shades to preserve the gradient. On Ribbon, you can adjust the glow separately. With regular outlines, editing a swatch applies one color to the whole group. Scroll the palette to see the remaining groups. Changing the profile or number of colors clears your manual color choices. The **Reset settings** button next to **Vectorization** restores the starting settings for the current image.

| If you see | Try |
| --- | --- |
| Small kinks along a curve | Increase **Smoothing** slightly and compare at high zoom. |
| Missing details | Try turning off **Local simplification**. Lower **Remove small specks** and **Smoothing**. |
| Rounded tips | Turn on **Keep sharp corners**. |
| An unwanted solid background | **Remove background** makes the most common edge color transparent throughout the image, including inside the subject. |
| An SVG file that is too large | Choose **Compact** and increase **Remove small specks** if needed. |

For line drawings, choose **Black and white** and adjust **Threshold**. Logos, icons and illustrations work best. Photos may show visible color steps. **Partial transparency** appears in color mode when the original has partially transparent pixels. Kontur may simplify transparency in complex shadows. With this setting off, Kontur uses an alpha threshold of 128. Kontur analyzes large images at up to 2,048 pixels on the longest side. Leave **Width** blank to export at the original dimensions. For very complex images, Kontur may switch to a lighter profile or ask you to reduce the detail.

Color layers can overlap to avoid pale gaps. Check the cut lines separately if you plan to laser-cut the SVG.

Standard color groups use the `color-` ID prefix introduced in 0.7.1. Earlier versions used `farve-`. A PNG export can also contain independent `circle`, `ellipse`, `rect` and `path` elements with their own fills and gradient references. Scripts should handle these elements directly.

## Where Kontur uses Blood

| Component | Role |
| --- | --- |
| [lib.blood](lib.blood) | Suggests a profile, selects the palette and distinguishes blended edge colors from small details. |
| [paint_merge.blood](paint_merge.blood) | Compares a pair of neighboring regions with a shared solid color or a single linear gradient. |
| [rings.blood](rings.blood) | Evaluates small color regions based on local contrast, follows outlines and records which shape is visible at each pixel. |
| [curves.blood](curves.blood) | Finds corners, fits cubic Bézier curves and proposes shorter lines or quadratic curves. |
| [simplify.blood](simplify.blood) | Compares trial renders with the original and decides which changes to the fitted outlines to keep. |
| [shades.blood](shades.blood) | Refines edges and colors based on the differences between the trial render and the original. |
| [ramps.blood](ramps.blood) | Compares linear and radial gradients using the colors and brightness within each shape. |
| [surface.blood](surface.blood) | Finds a shared gradient for the whole image and checks it against the original pixels. |
| [opacity.blood](opacity.blood) | Finds group opacity, grayscale mask values and faint glows. |
| [bands.blood](bands.blood) | Detects smooth surfaces, protects thin lines and splits surfaces at folds. |
| [profiles.blood](profiles.blood) | Calculates color swatches and fits the positions and colors of gradient stops. |
| [bilinear.blood](bilinear.blood) | Tests whether four corner colors can reproduce the entire visible surface. |
| [PNG fitter](experiments/precision/README.md) | Reads 8-bit and 16-bit PNG samples and fits gradients inside individual shapes. |
| [Geometry](experiments/precision/primitives8.blood) and [layers](experiments/precision/layers8.blood) | Test native SVG shapes and reconstruct supported translucent overlaps. |
| [worker.js](web/worker.js) | Runs Blood as WebAssembly, organizes holes, assembles color profiles, encodes curve commands and uses the browser renderer for trials. |
| [svg.js](web/svg.js) and [client.js](web/client.js) | Write the SVG and connect file opening, the interface and export. The [HTML](web/index.html) and [CSS](web/style.css) define the layout and appearance. |

## Build and test

Run the commands from the repository root with Blood 0.0.30, Node.js and a WebAssembly linker. If `wasm-ld` is missing from your PATH, the build script also looks in a local Rust installation. Set `BLOOD_WASM_LD` to specify the linker path.

Install `rsvg-convert` from librsvg for the shape tests. On a new development machine, fetch the locked Blood image dependency and the Playwright browser first.

```sh
npm ci
(cd experiments/precision && blood pkg fetch)
npx playwright-core install --only-shell chromium
```

`./build.sh` builds both WebAssembly modules into the standalone `Kontur.html` file and measures the original five pictures offline. See `build/maalinger/standard/README.md`. For each tracer change use the [complete twenty-image suite](tests/objects/README.md).

```sh
./build.sh --objects
```

Run `npm test` to repeat the full build and measurements and also check the Blood code, unit tests, controls with known colors and transparency, smooth surfaces, fine details and the interactive UI. [Color and transparency tests](tests/fields.cjs) · [Surface and detail tests](tests/sheets.cjs)

Run `node tests/suite.cjs compact` to measure all five images with **Compact**. Run `node tests/suite.cjs classic` to measure all five with both **Local simplification** and **Partial transparency** disabled. [Comparison with VTracer and ImageTracerJS](tests/sammenligning-0.6.md)
