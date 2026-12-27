# Kontur 0.6 compared with VTracer and ImageTracerJS

[Measurement data](../eksempel/0.6/sammenligning.json) · [Test method](README.md) · [Comparison from 0.5](sammenligning-0.5.md)

For Harbor, Kontur produced the smallest file and the lowest color error in this test. For Coffee, VTracer's defaults produced a smaller file than Kontur's. ImageTracerJS with 192 colors gave the lowest color error and a much larger file.

![Close-ups of Harbor, Coffee, and Ribbon alongside 0.5 and the originals](../eksempel/0.6/udsnit.png)

## Method

Measurements were taken in Chromium 151.0.7922.34 using the five fixed originals. Kontur selected its profile automatically. VTracer 1.1.0 and ImageTracerJS 1.2.6 each used their defaults and the settings from the [Harbor test](../eksempel/havn/README.md) that gave the lowest color error. All 20 earlier exports were verified by SHA-256 and rendered again with the [same measurement code](metrics.cjs).

[VTracer](reference.py) uses `filter_speckle=0`, `color_precision=8`, `layer_difference=2`, `length_threshold=2`, `corner_threshold=40`, and `optimize=2` in `vt-max`. [ImageTracerJS](bench.cjs) uses `numberofcolors=192`, `pathomit=3`, `ltres=0.4`, `qtres=0.4`, `colorquantcycles=6`, and `roundcoords=2` in `it-192`.

File sizes are uncompressed. Error is the mean absolute channel error on a scale from 0 to 255. Structure is luminance SSIM over 8 × 8 pixel windows at the original resolution. Color steps are abrupt changes in smooth areas. These five images are used for development. An overall ranking would require more tools, settings, and images.

### [Puffin](../eksempel/0.6/lunde.svg)

| Tool | Bytes ↓ | Error on white ↓ | Structure on white ↑ | Error on black ↓ | Structure on black ↑ | Alpha error ↓ | Color steps ↓ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Kontur 0.6** | 8,028 | 0.819 | 0.99092 | 0.819 | 0.99092 | 0.0000 | 0 |
| VTracer default | 34,010 | 1.870 | 0.98119 | 1.870 | 0.98119 | 0.0000 | 127 |
| VTracer · vt-max | 1,632,488 | 1.661 | 0.98389 | 1.661 | 0.98389 | 0.0000 | 44 |
| ImageTracerJS default | 987,759 | 0.963 | 0.98584 | 1.161 | 0.97945 | 0.5123 | 2,382 |
| ImageTracerJS · it-192 | 19,784,771 | 0.711 | 0.98351 | 0.944 | 0.96888 | 0.6282 | 13,452 |

### [Harbor](../eksempel/0.6/havn.svg)

| Tool | Bytes ↓ | Error on white ↓ | Structure on white ↑ | Error on black ↓ | Structure on black ↑ | Alpha error ↓ | Color steps ↓ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Kontur 0.6** | 4,980,614 | 6.054 | 0.96331 | 6.054 | 0.96331 | 0.0000 | 2,984 |
| VTracer default | 5,380,133 | 13.057 | 0.83957 | 13.057 | 0.83957 | 0.0000 | 101 |
| VTracer · vt-max | 30,821,916 | 6.781 | 0.93893 | 6.781 | 0.93893 | 0.0000 | 1,385 |
| ImageTracerJS default | 6,507,273 | 18.078 | 0.82247 | 17.279 | 0.85063 | 4.1645 | 10,811 |
| ImageTracerJS · it-192 | 50,526,161 | 7.401 | 0.92578 | 7.463 | 0.94114 | 1.9987 | 25,185 |

### [Bicycle](../eksempel/0.6/cykel.svg)

| Tool | Bytes ↓ | Error on white ↓ | Structure on white ↑ | Error on black ↓ | Structure on black ↑ | Alpha error ↓ | Color steps ↓ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Kontur 0.6** | 82,040 | 4.592 | 0.95918 | 4.592 | 0.95918 | 0.0000 | 0 |
| VTracer default | 864,978 | 8.780 | 0.91751 | 8.780 | 0.91751 | 0.0000 | 127 |
| VTracer · vt-max | 8,644,568 | 4.702 | 0.96079 | 4.702 | 0.96079 | 0.0000 | 35 |
| ImageTracerJS default | 11,071,666 | 4.332 | 0.95985 | 9.480 | 0.70086 | 6.6891 | 0 |
| ImageTracerJS · it-192 | 51,501,124 | 1.722 | 0.97748 | 2.926 | 0.86521 | 2.0731 | 13,743 |

### [Ribbon](../eksempel/0.6/baand.svg)

| Tool | Bytes ↓ | Error on white ↓ | Structure on white ↑ | Error on black ↓ | Structure on black ↑ | Alpha error ↓ | Color steps ↓ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Kontur 0.6** | 64,734 | 1.352 | 0.98993 | 1.732 | 0.95377 | 1.2590 | 0 |
| VTracer default | 1,736,165 | 81.384 | 0.69362 | 88.842 | 0.45679 | 142.5822 | 53 |
| VTracer · vt-max | 8,811,760 | 69.431 | 0.69777 | 77.316 | 0.46267 | 142.5822 | 43,414 |
| ImageTracerJS default | 517,787 | 8.005 | 0.94990 | 8.403 | 0.91968 | 2.4549 | 20,884 |
| ImageTracerJS · it-192 | 5,246,011 | 2.956 | 0.95454 | 3.126 | 0.93324 | 2.1033 | 49,660 |

### [Coffee](../eksempel/0.6/kaffe.svg)

| Tool | Bytes ↓ | Error on white ↓ | Structure on white ↑ | Error on black ↓ | Structure on black ↑ | Alpha error ↓ | Color steps ↓ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Kontur 0.6** | 776,791 | 3.985 | 0.92677 | 3.985 | 0.92677 | 0.0000 | 1,678 |
| VTracer default | 757,625 | 10.508 | 0.74912 | 10.508 | 0.74912 | 0.0000 | 116 |
| VTracer · vt-max | 5,943,379 | 4.519 | 0.89526 | 4.519 | 0.89526 | 0.0000 | 48 |
| ImageTracerJS default | 1,121,842 | 10.081 | 0.74783 | 9.918 | 0.76227 | 3.9542 | 4,365 |
| ImageTracerJS · it-192 | 11,007,230 | 3.655 | 0.91783 | 3.725 | 0.93709 | 2.6241 | 5,437 |
