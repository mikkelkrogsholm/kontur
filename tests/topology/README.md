# Kontur 0.13 topology panel

Run the panel from the Kontur checkout with its Node dependencies and Playwright Chromium installed. Install `rsvg-convert` from librsvg. Place the offline app to test at `Kontur.html` in the evidence directory.

```sh
NODE_PATH="$PWD/node_modules" node tests/topology/measure.cjs chromium /path/to/evidence
```

The panel uses five fixed synthetic drawings. Their source SVGs are in [fixtures](fixtures) and their T and Y arm coordinates are in [fixtures.cjs](fixtures.cjs). Kontur imports only the PNG from `rsvg-convert`, at 520 × 320 pixels. Use the same fixtures, browser and librsvg version when comparing candidates. The metrics include SHA-256 digests of the source SVG and raster input.

| Fixture | Ink components | Holes | Marked junctions |
| --- | ---: | ---: | --- |
| Cursive study | 8 | 2 | 1 T |
| Botanical branches | 7 | 6 | 1 Y |
| Calligraphy and swashes | 7 | 1 | 1 T |
| Geometric ornament | 12 | 4 | 2 T, 1 Y |
| Mixed architectural sketch | 16 | 5 | 1 T, 1 Y |

## Evidence

The run writes to `evidence/topology/`.

| File | Contents |
| --- | --- |
| `<id>.source.svg` | Synthetic drawing used to make the input |
| `<id>.png` | Transparent PNG uploaded to the offline application |
| `<id>.svg` | SVG downloaded through the application |
| `<id>.rendered.png` | Download rendered by the browser at input size |
| `metrics.json` | Standard tracer metrics and topology measurements keyed by fixture ID |
| `contact-sheet.png` | Five inputs and rendered downloads side by side |

## Measurement

- Use an alpha cutoff of 128 at native input resolution. Label ink with eight-neighbor connectivity and background with four-neighbor connectivity. Count regions of at least four pixels. A background region counts as a hole if it misses the image border. Match input and rendered regions one to one by at least 0.50 intersection over union, highest overlap first. The panel reports total counts, matches, missing input regions and extra output regions.
- At each marked T or Y, check for ink within two pixels of each arm tip and clear space within two pixels of its guard point just beyond the tip. Within the annotated window, every arm tip must be connected to the marked center. Cutting a disk of radius 13 pixels around the center must separate the three arm tips into three distinct ink regions. `endpoints` counts tips with clear guards, `connections` counts attached tips and `junctions` counts junctions meeting all three criteria. The panel records the input and output checks for every marked junction. It validates fixture annotations against the input raster on every run. Results cover the marked junctions and the full-frame region counts.
- Count exported vector geometry, native stroked elements and elements with centerline and width-profile metadata. For each intact output junction, rerender the download after removing one vector element at a time. A selective edit clears at least one tip while keeping the center and remaining tips connected. A local edit also preserves every thresholded pixel outside the junction window. Count individual arms only when they can be independently removed with a local edit. `features[].edits` records the element index, removed arm numbers and changed pixels outside the window. Indexes and arm numbers start at one.

A topology loss in an export is recorded in the metrics so trial comparisons can inspect the difference. An invalid input annotation, failed browser import or failed SVG render stops the run.

## Reference check

Chromium on the saved Kontur 0.12 build at `build/v012/05/Kontur.html` matched all 50 source components and 18 source holes. The output introduced one additional cursive hole. All 24 marked endpoints and connections survived at all eight junctions. No marked junction supported a selective edit in that export.

## Release check

Run `node tests/topology/verify.cjs /path/to/evidence` after measurement. It checks every drawing independently and requires all 50 components, 18 holes, eight junctions and 24 individually removable arms. A new hole fails even if the original holes survive.
