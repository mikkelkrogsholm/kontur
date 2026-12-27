# Kontur 0.3 compared with VTracer and ImageTracerJS

[Open Kontur](../Kontur.html) · [Five fixed test images](README.md) · [All measurement data](../eksempel/0.3/sammenligning.json) · [Earlier Harbor test](../eksempel/havn/README.md)

On white, **Kontur had the highest structure score on four of five images**. On Bicycle, ImageTracerJS with 192 colors had the highest structure score and the lowest color error. Kontur's SVG takes 82 kB, compared with 51.5 MB for ImageTracerJS at that setting.

**Harbor** was the one image where Kontur also had the lowest mean color error on white. ImageTracerJS with 192 colors had the lowest error on the other four. Kontur gave the smallest files for Puffin, Bicycle, and Ribbon. For Harbor and Coffee, VTracer's defaults produced smaller files with higher color error.

**Ribbon** shows a limitation of Kontur's alpha threshold. Many almost transparent pixels disappear. This is most visible on black, where Kontur scored 0.63946 for structure and ImageTracerJS with 192 colors scored 0.93324. Both tested VTracer settings produced a large alpha error on this image.

![Originals and exports from Kontur](../eksempel/0.3/oversigt.png)

## How to read the results

Measurements were taken on December 27, 2026 in Chromium 151.0.7922.34. All three tools used the same PNGs. Each finished SVG was rendered at the original size. File sizes are uncompressed. Error is the mean absolute channel error from 0 to 255. Structure is luminance SSIM over 8 × 8 pixel windows. Transparency is also measured separately.

Kontur selected its profile automatically. VTracer 1.1.0 and ImageTracerJS 1.2.6 each used their default settings and the settings that gave the lowest color error in the earlier Harbor test. Each tool used the same two settings on all five images. These settings produce different file sizes. The images are used throughout Kontur development. A broader assessment also needs previously unseen images and tests at equivalent file sizes.

### [Puffin](../eksempel/0.3/lunde.svg)

| Tool | Bytes ↓ | Error on white ↓ | Structure on white ↑ | Error on black ↓ | Structure on black ↑ | Alpha error ↓ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Kontur 0.3** | 8,028 | 0.819 | 0.99092 | 0.819 | 0.99092 | 0.0000 |
| VTracer default | 34,010 | 1.870 | 0.98119 | 1.870 | 0.98119 | 0.0000 |
| VTracer · vt-max | 1,632,488 | 1.661 | 0.98389 | 1.661 | 0.98389 | 0.0000 |
| ImageTracerJS default | 987,759 | 0.963 | 0.98584 | 1.161 | 0.97945 | 0.5123 |
| ImageTracerJS · it-192 | 19,784,771 | 0.711 | 0.98351 | 0.944 | 0.96888 | 0.6282 |

### [Harbor](../eksempel/0.3/havn.svg)

| Tool | Bytes ↓ | Error on white ↓ | Structure on white ↑ | Error on black ↓ | Structure on black ↑ | Alpha error ↓ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Kontur 0.3** | 5,580,802 | 5.973 | 0.96411 | 5.973 | 0.96411 | 0.0000 |
| VTracer default | 5,380,133 | 13.057 | 0.83957 | 13.057 | 0.83957 | 0.0000 |
| VTracer · vt-max | 30,821,916 | 6.781 | 0.93893 | 6.781 | 0.93893 | 0.0000 |
| ImageTracerJS default | 6,507,273 | 18.078 | 0.82247 | 17.279 | 0.85063 | 4.1645 |
| ImageTracerJS · it-192 | 50,526,161 | 7.401 | 0.92578 | 7.463 | 0.94114 | 1.9987 |

### [Bicycle](../eksempel/0.3/cykel.svg)

| Tool | Bytes ↓ | Error on white ↓ | Structure on white ↑ | Error on black ↓ | Structure on black ↑ | Alpha error ↓ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Kontur 0.3** | 82,040 | 4.592 | 0.95918 | 4.592 | 0.95918 | 0.0000 |
| VTracer default | 864,978 | 8.780 | 0.91751 | 8.780 | 0.91751 | 0.0000 |
| VTracer · vt-max | 8,644,568 | 4.702 | 0.96079 | 4.702 | 0.96079 | 0.0000 |
| ImageTracerJS default | 11,071,666 | 4.332 | 0.95985 | 9.480 | 0.70086 | 6.6891 |
| ImageTracerJS · it-192 | 51,501,124 | 1.722 | 0.97748 | 2.926 | 0.86521 | 2.0731 |

### [Ribbon](../eksempel/0.3/baand.svg)

| Tool | Bytes ↓ | Error on white ↓ | Structure on white ↑ | Error on black ↓ | Structure on black ↑ | Alpha error ↓ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Kontur 0.3** | 369,609 | 3.005 | 0.97240 | 4.781 | 0.63946 | 6.2056 |
| VTracer default | 1,736,165 | 81.384 | 0.69362 | 88.842 | 0.45679 | 142.5822 |
| VTracer · vt-max | 8,811,760 | 69.431 | 0.69777 | 77.316 | 0.46267 | 142.5822 |
| ImageTracerJS default | 517,787 | 8.005 | 0.94990 | 8.403 | 0.91968 | 2.4549 |
| ImageTracerJS · it-192 | 5,246,011 | 2.956 | 0.95454 | 3.126 | 0.93324 | 2.1033 |

### [Coffee](../eksempel/0.3/kaffe.svg)

| Tool | Bytes ↓ | Error on white ↓ | Structure on white ↑ | Error on black ↓ | Structure on black ↑ | Alpha error ↓ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Kontur 0.3** | 864,091 | 3.935 | 0.92830 | 3.935 | 0.92830 | 0.0000 |
| VTracer default | 757,625 | 10.508 | 0.74912 | 10.508 | 0.74912 | 0.0000 |
| VTracer · vt-max | 5,943,379 | 4.519 | 0.89526 | 4.519 | 0.89526 | 0.0000 |
| ImageTracerJS default | 1,121,842 | 10.081 | 0.74783 | 9.918 | 0.76227 | 3.9542 |
| ImageTracerJS · it-192 | 11,007,230 | 3.655 | 0.91783 | 3.725 | 0.93709 | 2.6241 |

<a id="gentag-sammenligningen"></a>

## Repeat the comparison

After [installing the test tools](../README.md#build-and-test), run the following from the project directory. The two additional tools are used only for this comparison.

```sh
uv pip install --target build/bench/py vtracer==1.1.0
npm install --prefix build/bench --ignore-scripts --no-audit --no-fund imagetracerjs@1.2.6
./build.sh
node tests/compare.cjs
```

The [comparison script](compare.cjs) reads the five exports from the latest default run and runs [VTracer](reference.py) and [ImageTracerJS](bench.cjs) locally. It saves results and all 20 comparison exports under `build/maalinger/sammenligning/`. All three tools share the same [measurement code](metrics.cjs).

After the next `./build.sh` run, `node tests/compare.cjs --reuse` renders the 20 saved SVGs again and compares them with the five new exports. The script checks the originals and saved SVGs against their recorded checksums. Run without `--reuse` to regenerate the comparison exports.
