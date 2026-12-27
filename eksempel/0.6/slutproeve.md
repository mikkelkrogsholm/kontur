# Kontur 0.6 · Independent holdout test

[Files and SHA-256 hashes](../../tests/slutproeve-0.6.json) · [0.5](slutproeve-0.5.json) · [0.6](slutproeve.json) · [Repeat the test](../../tests/README.md#independent-holdout-test)

Both versions selected profiles automatically for five additional images held out from development. Measurements used SVG files exported from the packaged app and rendered in Chromium 151.0.7922.34. The original images and derived illustrations are omitted from this archive.

| Image | Version | Nodes | Bytes | Error on white ↓ | SSIM on white ↑ | Error on black ↓ | SSIM on black ↑ | Alpha error ↓ | Color jumps |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| SymPy | 0.5 | 6,866 | 64,727 | 0.886 | 0.99107 | 0.712 | 0.98406 | 0.9529 | 0 |
| SymPy | 0.6 | 6,866 | 64,727 | 0.886 | 0.99107 | 0.712 | 0.98406 | 0.9529 | 0 |
| Fuji | 0.5 | 98,609 | 990,792 | 2.244 | 0.94615 | 2.244 | 0.94615 | 0.0000 | 18,571 |
| Fuji | 0.6 | 93,374 | 944,426 | 2.247 | 0.94591 | 2.247 | 0.94591 | 0.0000 | 18,630 |
| Chart | 0.5 | 8,808 | 251,920 | 10.745 | 0.94530 | 10.745 | 0.94530 | 0.0000 | 0 |
| Chart | 0.6 | 8,808 | 251,920 | 10.745 | 0.94530 | 10.745 | 0.94530 | 0.0000 | 0 |
| Star | 0.5 | 15,618 | 161,400 | 20.662 | 0.91306 | 21.359 | 0.53592 | 40.2255 | 700 |
| Star | 0.6 | 15,618 | 161,400 | 20.662 | 0.91306 | 21.359 | 0.53592 | 40.2255 | 700 |
| Light bulb | 0.5 | 140,531 | 1,416,914 | 2.795 | 0.88770 | 2.795 | 0.88770 | 0.0000 | 143,302 |
| Light bulb | 0.6 | 124,781 | 1,289,339 | 2.802 | 0.88726 | 2.802 | 0.88726 | 0.0000 | 143,852 |

All five images were within the agreed quality limits. The limits apply to each image individually. File sizes are in uncompressed bytes. Timings are in the linked measurement data.

## Visual results

- **Fuji and Light bulb** both used Illustration. Fuji had 5,235 fewer nodes and was 46,366 bytes smaller. Light bulb had 15,750 fewer nodes and was 127,575 bytes smaller. The inspected crops showed that the contours at the top of the mountain and along the bulb’s light were preserved. Photographic texture and soft lighting still showed distinct color regions in both versions.
- **SymPy, Chart and Star** produced identical SVG files in both versions. The chart’s thin grid lines grow faint and the glow around the star has a hard edge. The high alpha error on Star is a significant limitation in both 0.5 and 0.6.
- An extra measurement at ten decimal places showed unchanged alpha quality, at most 0.00781 higher color error and at most 0.00045 lower SSIM. All SVGs were free of embedded images.

The final test checks changes against 0.5. It also exposed a coverage gap. None of the five new files triggered Most detail on a fully opaque image. The two photographs mainly show the effect of the new local simplification. A later test should also include dense, opaque illustrations and more kinds of translucent light effects.
