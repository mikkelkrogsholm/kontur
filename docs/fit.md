# What fits in 500 kB?

[Open the workshop](https://mikkelkrogsholm.github.io/kontur/Kontur.html) · [Use the browser module](module.md)

Enter a target in kB and choose **Fit to size**. One kB is 1,000 bytes. Kontur keeps an SVG that already fits. A new search can change the palette and drop small features. Inspect the result before saving. Choose **Undo fit** to restore the previous trace and its palette.

The target is a request. If no candidate fits, the workshop reports how many bytes over budget the smallest result is. A script that needs a strict limit should check `budget.met` before using the output. The target covers the full UTF-8 SVG, including any physical dimensions.

## Five pictures

| Picture | Original bytes | Fit bytes | Original nodes | Fit nodes | Original error | Fit error |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [Puffin](examples/puffin.svg) | 8,028 | 8,028 | 216 | 216 | 0.819 | 0.819 |
| [Harbor](examples/harbor.svg) · [Fit](examples/harbor-fit.svg) | 4,925,258 | 442,615 | 429,394 | 30,006 | 6.065 | 19.782 |
| [Bicycle](examples/bicycle.svg) | 82,040 | 82,040 | 3,106 | 3,106 | 4.592 | 4.592 |
| [Ribbon](examples/ribbon.svg) | 64,734 | 64,734 | 1,442 | 1,442 | 1.352 | 1.352 |
| [Coffee](examples/coffee.svg) · [Fit](examples/coffee-fit.svg) | 764,069 | 301,413 | 72,332 | 27,905 | 3.994 | 5.851 |

Original means the ordinary automatic SVG. Error is the mean absolute difference per RGB channel on a white background, from 0 to 255. Lower is closer to the source. These are Chromium measurements. Image decoding, color conversion and rendering can vary by browser.

Look at the stars above Harbor, the flowers in front of the boat and the reflections in the water. A 500 kB target removes much of that texture. Structural similarity fell from 0.963 to 0.665. Coffee kept more of its shading, with similarity falling from 0.927 to 0.831. Use a larger target for detailed illustrations.

## Testing the trade-off

An early search enlarged Puffin from 8,028 to 56,715 bytes. The next version kept small SVGs intact but its smallest Harbor was 649,612 bytes with error 26.983. Kontur now uses the measured size of Compact to try fewer color groups, more smoothing and a larger cutoff for specks on textured images. Harbor used 20 groups, 60% smoothing and 53 square pixels. These settings come from the size ratio.

On the [40-image panel](../eksempel/0.14/README.md), 38 automatic SVGs already fit. At 500 kB per picture the total went from 5,928,942 to 983,643 bytes and from 509,974 to 66,159 nodes. All five Fontur reference designs remained unchanged. With no target, the full panel retained the 0.15 measurements.

After the [module checks](module.md), run the size tests on the same build. The panel compares the app with the module and writes each fitted SVG, measured errors, nodes, bytes and attempt log to a browser-specific directory.

```sh
node tests/size-fit.cjs chromium
node tests/fit-panel.cjs chromium "$d" 500000
```

Use firefox or webkit in either command for another browser. The focused tests include an impossible target, cancellation, manual settings and undo.
