# Kontur 0.5 · Fewer color steps

[Standard workflow](../../AGENTS.md) · [0.4 baseline](../0.4/resultat.json)

All 20 trials were completed on December 27, 2026, with GPT-6.2 Sol Medium as the primary developer. The lead agent directed the trials, reviewed the code, integrated changes, ran image measurements and made the decisions. All 100 standard exports were checked. Repeat checks and additional profile tests are counted separately.

**Trial 20 was selected.** Ribbon had 2,201 nodes, 175 gradients and a file size of 105,637 bytes. The other four standard files stayed the same throughout. The new method uses more color stops and requires mask support. A test at 400 px still measures a few small color jumps.

[Before and after](gradienter.png) · [Measurements for all trials](maalinger.md) · [Raw figures and checksums](forloeb.json) · [Test method and limitations](../../tests/README.md) · [Comparison with other programs](../../tests/sammenligning-0.5.md)

## Checking the selected version

- `npm test` passed with 28 Blood tests, the five fixed images, the control drawing with 64 rings and 32 lines, eight color and alpha tests, ten additional surface tests, and the offline interface test.
- All five images were also measured with Compact. With Local simplification and Partial transparency turned off, the five SVG files were identical to the 0.2 exports.
- The XML check passed for the five standard files, the two saved Compact files and the ten additional surfaces. The seven exports from the fixed images were also opened and rendered with librsvg. The numerical comparison uses Chromium.
- The [results](resultat.json) include the checksum of the standalone HTML file. The development machine has a source snapshot and measurement data for each iteration in `build/05/`.

## Decisions

1. **Rejected** — Merge two adjacent regions if they follow the same linear gradient and share a smooth edge. The strict test left all five exports unchanged.

2. **Rejected** — More room at color boundaries gave Ribbon 217 gradients and 22,504 color jumps. Local color error rose from 2.4660 to 2.5545. The other four were unchanged.

3. **Rejected** — A stricter check gave Ribbon 251 gradients, with higher color error and alpha error. After three trials without an overall gain, the next strategy addressed color transitions that vary in two directions.

4. **Rejected** — The new strategy blended gradients across two directions. The number of stops reached the safety limit during processing, so Kontur fell back to the old method.

5. **Kept** — Smoothing the color samples before placing stops removed the large jumps in Ribbon at original size. The export had 183 gradients, 2,538 nodes and 162,041 bytes. The other four exports measured the same as 0.4. Faint horizontal lines appeared when scaled down.

6. **Kept** — Extend the base surface a little farther at each transition. At 400 px, local alpha error fell from 0.3113 to 0.1618 and the horizontal lines disappeared. At full size, alpha error increased slightly compared with trial 5.

7. **Kept** — A shared mask for the whole silhouette removed repeated antialiasing. SSIM on white reached 0.99038 and alpha error fell to 1.2590.

8. **Rejected** — Increasing the spacing between gradients from 20 to 26 px saved 43 gradients and 28,570 bytes on Ribbon. Local color error rose from 1.1307 to 1.2403. The idea was saved for a lighter profile.

9. **Kept** — Robust color samples from inside each fold saved 772 stops and 34,660 bytes. Whole-image color error fell. Six new large jumps appeared and local error rose by 0.0187.

10. **Kept** — More closely spaced stops reduced both local and whole-image color error on Ribbon. The file grew by 20,529 bytes compared with trial 9. Six measured jumps remained.

11. **Kept** — In two additional images, a line and a small mark disappeared between samples. A check for short, distinct contrast changes protects those details. A final row one pixel high is now handled correctly. All five images measured the same as in trial 10.

12. **Kept** — Fitting stop colors with least squares gave Ribbon 1,579 stops and 120,715 bytes. Local error was slightly higher than in trial 11. All six jumps could be traced to a single fold.

13. **Kept** — Move the sampling line inside the region when a fold appears only at the edge of a strip. This removed the last six measured jumps and saved 172 stops. Color error on white rose by 0.001 from trial 12.

14. **Kept** — A surface that can be reproduced from four corner colors uses two color gradients and a mask. The control surface went from 14 to 3 gradients and from 60 to 16 nodes. Ribbon looked the same and grew by seven bytes.

15. **Kept** — Shorter gradient definitions saved 5,289 bytes with the same colors, shapes and stops. Stops were recounted on all five images to include any stop using black as its default color.

16. **Kept** — Separate sections with the same horizontal color profile share a gradient when they can be combined without overlap. Ribbon saved eight gradients and 85 nodes. Fewer shapes and a small drop in color error offset the 20 extra color stops.

17. **Kept** — Compact and Illustration now use wider spacing between profiles and fewer stops. The standard results for all five images were unchanged. In a separate Compact run, Ribbon had 114 gradients, 1,333 nodes and 57,827 bytes, with a color error of 1.393 on white. Color selection, reset and export were tested offline.

18. **Rejected** — An extra check after fitting tried to remove stops under fixed limits for channel error and mean squared error. It saved no stops on the five standard exports, and the extra code was removed.

19. **Kept** — Remove redundant nodes on straight lines and let the SVG close-path command draw a longer side when this saves space. Ribbon saved 252 nodes and 1,413 bytes. Color error, jumps and transparency stayed the same at both test sizes.

20. **Selected for 0.5** — All 180 pixels of a thin blue line were missing in an extra control image. The tracer now recognizes smaller color changes when they are connected along a line. All 180 pixels are visible again. The five standard SVG files match trial 19. The full extended test passed.
