# Kontur 0.7 · Independent holdout test

> These figures cover development through trial 17. In the [0.7 release](udgivelse/README.md), this level of simplification is available as **Extra simplification**. The default profile was subsequently measured against 0.5.

[Files and SHA-256 hashes](../../tests/slutproeve-0.7.json) · [0.6](slutproeve-0.6.json) · [0.7](slutproeve.json) · [Repeat the test](../../tests/README.md#independent-holdout-test)

Both versions selected profiles automatically for five additional images held out from development. Measurements used SVG files exported from the packaged app and rendered in Chromium 151.0.7922.34. The original images and derived illustrations are omitted from this archive.

| Image | Version | Nodes | Bytes | Error on white ↓ | SSIM on white ↑ | Error on black ↓ | SSIM on black ↑ | Alpha error ↓ | Color jumps |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Numbat | 0.6 | 88,160 | 887,122 | 2.824 | 0.95658 | 2.824 | 0.95658 | 0.0000 | 60,589 |
| Numbat | 0.7 | 88,160 | 887,122 | 2.824 | 0.95658 | 2.824 | 0.95658 | 0.0000 | 60,589 |
| Photo effects | 0.6 | 28,633 | 323,552 | 3.309 | 0.95192 | 3.309 | 0.95192 | 0.0000 | 333 |
| Photo effects | 0.7 | 27,386 | 308,998 | 3.357 | 0.95116 | 3.357 | 0.95116 | 0.0000 | 328 |
| Printer | 0.6 | 9,248 | 107,148 | 4.325 | 0.96634 | 2.781 | 0.96751 | 3.0036 | 23 |
| Printer | 0.7 | 9,248 | 107,148 | 4.325 | 0.96634 | 2.781 | 0.96751 | 3.0036 | 23 |
| Chord diagram | 0.6 | 1,569 | 42,053 | 3.533 | 0.97398 | 3.533 | 0.97398 | 0.0000 | 0 |
| Chord diagram | 0.7 | 1,569 | 42,053 | 3.533 | 0.97398 | 3.533 | 0.97398 | 0.0000 | 0 |
| Type specimen | 0.6 | 95,972 | 1,167,432 | 3.474 | 0.98657 | 3.474 | 0.98657 | 0.0000 | 0 |
| Type specimen | 0.7 | 94,500 | 1,149,505 | 3.481 | 0.98659 | 3.481 | 0.98659 | 0.0000 | 0 |

All five images were within the agreed quality limits. The limits apply to each image individually. File sizes are in uncompressed bytes. Timings are in the linked measurement data.

On Photo effects, the node count fell by 4.36% and the file size by 4.50%. On Type specimen, the reductions were 1.53% and 1.54%. The other three files were identical to the 0.6 exports. Automatic profile selection chose Illustration for Numbat and Logo for Chord diagram. Printer has transparent pixels, with alpha error unchanged at 3.0036. The two new optimizations therefore applied to only two of these five images.

The [check at ten decimal places](praecision.json) shows a maximum color error increase of 0.04853 and a maximum SSIM drop of 0.00076, both on Photo effects. Visual inspection showed clear color edges in the magnified characters in both versions. The five new examples show where the method helps and how modest the savings can be.
