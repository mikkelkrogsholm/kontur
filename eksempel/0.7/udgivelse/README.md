# Kontur 0.7 · Release test against 0.5

[Download the current English Kontur 0.7.1](https://github.com/mikkelkrogsholm/kontur/releases/download/v0.7.1/Kontur.zip) · [User guide](../../../GUIDE.md)

The results and images below are archived from the 0.7.0 release. [Archived 0.7.0 app](https://github.com/mikkelkrogsholm/kontur/releases/download/v0.7.0/Kontur.zip) · [All five trials](maalinger.md) · [Measurement data](resultat.json) · [Three browser engines](browsere.json) · [Repeat the test](../../../tests/README.md#repeat-the-comparison)

The automatically selected profile passed on all five fixed images in Chromium, Firefox and WebKit. The five earlier holdout images and five new images also passed in Chromium. Harbor and Coffee were each 10% smaller than in the public 0.5 release. Ribbon was 38.7% smaller. Puffin and Bicycle had identical exports byte for byte.

![Archived comparison of the five originals and their corresponding SVGs in 0.7.0](oversigt.png)

## Fixed images

The [0.5 baseline measurement](../../../tests/reference-0.5.json) came from the packaged app at Git revision `5b70692`. Re-exporting the SVGs from the corresponding HTML file gave the same results. For each image, color error (MAE) may increase by at most 0.1, structural similarity (SSIM) may drop by at most 0.002, and alpha error must stay the same or improve. Measurements use ten decimal places at original size against both white and black backgrounds. The SVG files were checked for embedded images, valid paths, gradient references and correct node counts.

| Chromium 151 | Nodes in 0.5 → 0.7 | Bytes in 0.5 → 0.7 | Δ MAE, worst background | Δ SSIM, worst background | Time in ms, 0.5 → 0.7 |
| --- | ---: | ---: | ---: | ---: | ---: |
| [Puffin](lunde.svg) | 216 → 216 | 8,028 → 8,028 | 0 | 0 | 240 → 255 |
| [Harbor](havn.svg) | 483,587 → 429,394 | 5,474,106 → 4,925,258 | +0.09207 | −0.000932 | 4,413 → 5,187 |
| [Bicycle](cykel.svg) | 3,106 → 3,106 | 82,040 → 82,040 | 0 | 0 | 323 → 305 |
| [Ribbon](baand.svg) | 2,201 → 1,442 | 105,637 → 64,734 | +0.09506 | −0.000861 | 730 → 833 |
| [Coffee](kaffe.svg) | 81,746 → 72,332 | 849,367 → 764,069 | +0.06012 | −0.001297 | 641 → 817 |

Harbor had 5,618 fewer shapes and Coffee had 899 fewer. Harbor still contains 53,694 shapes, which can make it cumbersome to edit. [Compact](havn-kompakt.svg) yields 15,646 shapes and 1.80 MB, with greater loss of detail. [All five images with Compact](kompakt.json)

On Ribbon, the gradient count fell from 175 to 124 and the color stop count from 1,427 to 805. Alpha error fell by 0.000027 on the 0–255 scale in Chromium. The other four images had zero alpha error.

## Visual checks

![Archived crops from the original, 0.5 and 0.7.0 at the same magnification, showing the railing, reflection and ribbon edge](udsnit.png)

The thin railing in front of the door and the highlight in the spoon are still visible. Small bright areas on the mooring post and along the rim of the plate changed shape. Shadows and smooth transitions in the photograph are visibly divided into color regions in both versions. [Magnified crops with the largest local increases in color error](lokal.png)

At full size, new jumps in smooth areas fell from 3,442 to 2,936 on Harbor and from 1,720 to 1,694 on Coffee. Ribbon still had zero. In the separate test at 400 px on the longest side, Harbor fell from 2,995 to 2,924 jumps. Ribbon rose from 23 to 42 and Coffee from 4,961 to 5,116. Check the export at the intended size in your drawing app as well. [Scale test in 0.5](skala-0.5.json) · [Scale test in 0.7](skala.json)

## Startup and browsers

The unzipped app ran locally on Linux with no internet connection or with HTTP and HTTPS blocked. Timings cover opening the file through **Save SVG** becoming active. The table compares the first 0.7 candidate with the final 0.7 release. Each timing is from a single run. The quality test compares the final 0.7 release with 0.5 in each browser engine.

| Browser engine | Before, with Harbor | After, with Puffin | Fixed images within limits |
| --- | ---: | ---: | ---: |
| Chromium 151.0.7922.34 | 5.25 s | 0.34 s | 5 of 5 |
| Firefox 153.0 | 35.89 s | 1.27 s | 5 of 5 |
| WebKit 26.5 | 5.14 s | 0.41 s | 5 of 5 |

Together, 0.5 and the final 0.7 release produced 30 valid exports. Results vary by engine, especially for masks and transparency. The WebKit test ran on Linux, so Safari on a phone is a separate test. In the archived 0.7.0 app, Harbor could be selected from the menu or opened with `#havn`. In Firefox, the Harbor conversion itself still took around 36 seconds. [Measurements on black and white](browsere.json) · [Open Harbor in the current app](../../../Kontur.html#harbor)

## Five trials after the development branch

The goal was to preserve overall quality since 0.5 and retain as much of the file size reduction as possible. The [first 0.7 candidate](../forloeb.md) met the goal against 0.6. Comparing directly with 0.5, Harbor, Coffee and Photo effects exceeded the limits.

1. **R1, rejected.** A color error histogram in the second color calculation helped Photo effects. Coffee lost 0.00354 SSIM compared with 0.5, and Harbor still exceeded the color tolerance.
2. **R2, revised.** This tightened the criteria for merging or removing shapes and moved the previous simplification to an opt-in setting. Harbor’s MAE was still 0.10428 above 0.5.
3. **R3, kept as a starting point.** This reduced merging of small color regions along edges. All five fixed images and the five additional control images passed. Dense texture could still lose structure.
4. **R4, rejected.** This reduced changes to color assignment where many pixels were slightly lighter or darker than both neighbors. Fine structure did not improve reliably.
5. **R5, released.** Keep R3’s color assignment and use the density of small brightness differences to limit how far curves can deviate from the outline. Coffee recovered 0.00059 SSIM at the cost of 754 extra nodes and 7,235 bytes compared with R3. The other four fixed SVGs stayed the same as in R3. The fifth trial met the quality requirements, and the extra tests confirmed the choice.

**Extra simplification** is opt-in and reproduces all five earlier SVG files exactly. It meets the [development goal against 0.6](../maalinger.md) of at least 5% fewer nodes and bytes on Harbor and Coffee. The default profile saves about 1–2% on those two images compared with 0.6. The stronger simplification exceeds the quality limits against 0.5. [Extra simplification measurements](ekstra.json)

Each trial included `blood check`, `blood test`, `blood lint`, `./build.sh` and a repeat on five extra control images. This produced 25 fixed and 25 additional exports with a total measured conversion time of 57.827 seconds. Build time, visual checks and repeat final tests were excluded from that time. The release round had no separate token accounting. [All trials and timings](maalinger.json)

A clean installation with Blood 0.0.25, Node.js and Playwright passed `npm test` with 39 Blood tests and zero lint findings. It reproduced the packaged HTML file and the five SVG files byte for byte.

## Additional tests

The [five known images from 0.7](../../../tests/slutproeve-0.7.json) were measured in each of the five trials. The MAE increase on Photo effects ended at 0.06780. The other images were also within limits. [0.5](slutproeve-0.5.json) · [Release](slutproeve.json)

The following five images were used only in the new holdout test. They came from the test machine’s wallpapers and were rendered in Chromium with the longest side at 1,080 px and high-quality smoothing, then saved as PNGs before exporting in both versions. They are fully opaque and have zero alpha error in both versions. [Source filenames, SHA-256 hashes and results](nye-motiver.json)

| Image | Nodes in 0.5 → 0.7 | Bytes in 0.5 → 0.7 | Δ MAE | Δ SSIM |
| --- | ---: | ---: | ---: | ---: |
| Southern France | 14,526 → 11,709 | 134,856 → 110,408 | +0.00829 | −0.000870 |
| Monument Valley | 13,880 → 10,780 | 136,416 → 109,654 | +0.00894 | −0.000328 |
| Clouds | 20,922 → 15,871 | 223,506 → 174,339 | +0.02287 | −0.000188 |
| Northern lights | 39,995 → 29,633 | 414,754 → 322,830 | +0.02034 | −0.000264 |
| Fuwafuwa | 3,755 → 3,755 | 95,538 → 95,538 | 0.00000 | 0.000000 |
