# Puffin

[Open in Kontur](../Kontur.html#puffin) · [Original PNG](lunde.png) · [SVG with background](lunde.svg) · [SVG with background removed](lunde-fritlagt.svg) · [User guide](../GUIDE.md)

![Finished SVG of a puffin](lunde.svg)

This image tests the shape of the round sun, the tips of the wing, the stripes on the beak and the tiny highlight in the eye. Choose **Puffin** from the **Example** menu. Kontur uses the same PNG in the app and in the test. Both SVG files were exported with **Save SVG**.

| Measurement | With default settings |
| --- | --- |
| ImageGen PNG | 1,254 × 1,254 pixels, 897,357 bytes |
| Exported SVG | 8,028 bytes |
| Color groups | 4 including the background |
| Shapes | 14 with a total of 17 closed outlines |
| Nodes | 216 |
| Silhouette overlap | 99.26% |

The test uses **4 colors**, **40% smoothing**, **10 px²** as the cutoff for small specks and **Keep sharp corners**. The version with the background removed also uses **Remove background**. This makes light areas transparent, including the highlights on the bird’s chest and eye.

The [browser test](../tests/roundtrip.cjs) renders the SVG at the original resolution. It counts a pixel as part of the subject when the sum of its red, green and blue channel values is below 600. Silhouette overlap is the number of pixels in both silhouettes divided by the number in at least one of them. This measures the silhouette for this example. Color differences within the subject require a separate check.

## Image source

Puffin was created with the built-in ImageGen tool in **generate a new image** mode, without a reference image. The PNG is unchanged. The actual resolution and measured colors differ slightly from those requested.

### Prompt

> Create a single original, beautifully crafted Nordic print emblem as a square 1024 x 1024 PNG for testing a raster-to-vector program. A proud Atlantic puffin facing right above three bold, sweeping ocean waves, with a round vermilion sun, one tiny four-point star and two small flying seabirds. Make the puffin's profile unmistakable, with a dramatic tapered, striped orange beak, a clear eye with a tiny white highlight, and elegant confident curves. Design the bird and sea together as a compact, near circular graphic with a strong silhouette. A midcentury Scandinavian screen-print design made from solid interlocking paper-cut shapes. Generous negative spaces and a few fine intentional details, both rounded contours and razor-sharp tips. Use exactly three perfectly flat inks: deep midnight navy #102D40, vivid vermilion orange #F45027, and sea teal #12A59C, plus the pure solid white #FFFFFF background showing through the design. Absolutely uniform solid colors and smooth crisp clean edges. Center the complete graphic with about 10% plain white margin on all four sides. No text or lettering, no external border, no texture, distress, noise, halftone, gradients, shadows, paper, mockup or photographic elements.
