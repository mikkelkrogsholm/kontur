# Kontur 0.6 · Trials and decisions

[Workflow](../../AGENTS.md) · [Fixed baseline](../0.5/resultat.json) · [Five fixed PNGs](../../tests/billeder.json) · [Five separate holdout files](../../tests/slutproeve-0.6.json)

Each trial runs `./build.sh` on all five fixed images. Results from the automatically selected profile are compared with 0.5 and the best approved version. All figures refer to editable SVG files without embedded raster graphics.

| Image | Nodes in 0.5 | Target | Stretch target | Bytes in 0.5 | Target | Stretch target |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Harbor | 483,587 | 250,000 | 100,000 | 5,474,106 | 3,000,000 | 1,500,000 |
| Coffee | 81,746 | 40,000 | 20,000 | 849,367 | 450,000 | 250,000 |
| Ribbon | 2,201 | 1,500 | 500 | 105,637 | 75,000 | 35,000 |

For each image on both black and white backgrounds, the selected version may increase color error by at most 0.1 and lower SSIM by at most 0.002. Alpha error may not rise. The visual check includes thin lines, letters and distinct outlines. File sizes and node counts are considered together.

Review the strategy every fifth iteration and the architecture every twentieth. Change the approach after three trials without progress. Substantial progress generally means at least 5% fewer nodes or bytes on one of the three main images without a substantial offsetting cost, or a comparable quality improvement that makes room for more simplification. Assess this for the strategy as a whole. Smaller improvements can be kept. Stop when the stretch targets are met, after 100 iterations or after three fundamentally different approaches in a row without substantial progress. Once the version is locked, measure five independent originals with both 0.5 and the selected version.

## Results after 45 trials

Trial **43** was selected. All 225 exports were measured using the same method. The final `npm test` run reproduced all five SVG files byte for byte.

[Measurements for each trial](maalinger.md) · [Magnified details](udsnit.png) · [Holdout test on five new images](slutproeve.md) · [VTracer and ImageTracerJS](../../tests/sammenligning-0.6.md)

| Image | Nodes | Fewer nodes | Bytes | Fewer bytes | Error on white | SSIM on white | Error on black | SSIM on black | Alpha error |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [Puffin](lunde.svg) | 216 | 0.0% | 8,028 | 0.0% | 0.819 | 0.99092 | 0.819 | 0.99092 | 0.0000 |
| [Harbor](havn.svg) | 434,344 | 10.2% | 4,980,614 | 9.0% | 6.054 | 0.96331 | 6.054 | 0.96331 | 0.0000 |
| [Bicycle](cykel.svg) | 3,106 | 0.0% | 82,040 | 0.0% | 4.592 | 0.95918 | 4.592 | 0.95918 | 0.0000 |
| [Ribbon](baand.svg) | 1,442 | 34.5% | 64,734 | 38.7% | 1.352 | 0.98993 | 1.732 | 0.95377 | 1.2590 |
| [Coffee](kaffe.svg) | 73,405 | 10.2% | 776,791 | 8.5% | 3.985 | 0.92677 | 3.985 | 0.92677 | 0.0000 |

**Ribbon** met both basic targets with 1,442 nodes and 64,734 bytes. Gradient counts fell from 175 to 124 and color stops from 1,427 to 805. At original size, neither version shows new measured color jumps. At 400 px the [separate test](skala.json) recorded 42 jumps compared with 23 in [0.5](skala-0.5.json). This is a drawback of the new version.

**Harbor and Coffee** fell short of both basic targets. 19,712 of Harbor’s 54,574 shapes and 4,947 of Coffee’s 8,723 shapes are at most 3 × 3 pixels. On both images, the smaller files come with slightly lower color accuracy and structure than in 0.5. None of the three images met the stretch targets. **Puffin and Bicycle** produced exactly the same SVG files as 0.5.

## Decisions

1. **Rejected** — Merge up to 12 line segments by projection onto a chord, and also try cubic curves. Harbor gained 5,608 nodes. Both large files grew.

2. **Rejected** — Require more consecutive segments before fitting a cubic and keep at least four sides per outline. Both files still grew.

3. **Kept** — Assess proposals on the rendered image with greater tolerance for small local color differences. Coffee saved 8.06% in nodes and 5.44% in file size. The SSIM drop of 0.00177 was close to the limit. Harbor saved 1.90% in nodes.

4. **Kept** — Apply the same local error check to the shorter curve code from 0.5. Both Harbor and Coffee produced smaller files. Coffee had 710 more nodes than in trial 3. The benefit of the new cubic fit was too small to justify the extra code.

5. **Kept** — Use more of the error budget in uneven areas where the first render already deviates. This reduced nodes on Harbor by 5.36% and Coffee by 5.56% compared with 0.5. Coffee was slightly larger than in trial 4 and closer to the original.

### Strategy after five trials

Longer curves were often expensive to encode. Measuring the error around a curve offered a better way to reduce nodes. Both large images reached the threshold for substantial progress. The next trial should improve color near edges to make room for more simplification.

6. **Rejected** — Color-coded trial regions measured each adjacent color’s contribution to edge pixels. The combined check for channel error and squared luminance error rejected the new coloring. All five standard files were unchanged.

7. **Rejected** — Allow a small increase in squared luminance error. Mean color error fell by 0.014 on Harbor and 0.005 on Coffee compared with trial 5. SSIM fell, and the extra trial renders took longer.

8. **Rejected** — Give more weight to large color deviations at edges. The overall error check still chose the old coloring. This round of color correction work ended after three trials.

9. **Kept** — Try fewer horizontal color profiles and slightly more tolerance for color stops while preserving the silhouette. Ribbon had 72,121 bytes, 1,907 nodes, zero large jumps and the same alpha error. The file size target was met.

10. **Kept** — Simplify only boundaries inside the folds. This produced 1,603 nodes and 69,950 bytes with the same alpha error. Error on black was 0.091 above 0.5.

### Strategy after ten trials

Color correction with coded neighboring regions was rejected. Increasing the spacing between horizontal profiles substantially reduced Ribbon’s file size, and the shared silhouette protected alpha. Next, try more precise profile selection and a final simplification of the internal outlines.

11. **Rejected** — More room to smooth the folds saved 56 nodes on Ribbon. Color error on black rose by 0.101 compared with 0.5, exceeding the 0.1 limit.

12. **Rejected** — Space the color profiles according to the vertical change in color. Ribbon was reproduced more accurately, while the varying mask heights and extra rows produced 2,188 nodes and 103,462 bytes.

13. **Rejected** — Fewer adaptive profiles reduced Ribbon to 66,249 bytes. Color error on white rose by 0.113 and exceeded the limit. The simpler method from trial 10 became the starting point for the next strategy.

### Change of approach after three trials without progress

Ribbon’s outer silhouette still contains many nearly identical nodes. The next trial moves from color profiles to the silhouette itself. A change can be kept only if alpha error stays the same or improves.

14. **Kept** — Measure simpler silhouette proposals by rendering the alpha channel separately. Drop local proposals that degrade the edge. This saved 17 nodes and reduced alpha error to 1.2586.

15. **Kept** — Keep small local deviations if the entire edge is at least as accurate. Ribbon saved another ten nodes, with the same measured alpha error as trial 14.

### Strategy after fifteen trials

Ribbon met its first file size target and was 76 nodes from its first node target. Local replacements offered limited gains. Try placing the edge more accurately using alpha values. On Harbor and Coffee, larger gains will require better selection among the many small shapes.

16. **Kept** — An extra test after trial 15 found one weak point in a thin blue line. A check for opposite color jumps now protects all 180 pixels. This cost Harbor 15,906 extra nodes compared with trial 15 and reduced its color error from 5.991 to 5.978.

17. **Kept** — Limit the additional check to narrow lines that the proposed change would degrade. This saved 8,514 nodes on Harbor and 492 on Coffee. All ten extra images passed the original requirements.

18. **Rejected** — Estimate area at the alpha edge using 4 × 4 pixels, move the edge and try new tolerances. None of the proposals improved the overall mask within the local limits. The five exports were unchanged.

19. **Kept** — Finer increments in curve fitting and more room for local changes brought Ribbon to 1,442 nodes and 68,364 bytes. This met both the first node count and size targets. The unrounded total alpha error fell from 1,979,852 to 1,979,809 compared with 0.5. At 400 px there were 41 small jumps compared with 23 in 0.5.

20. **Kept** — Isolate the effect of edge placement by letting the existing code choose among the finer tolerance increments. All five SVG files matched trial 19 byte for byte. The new area calculation could therefore be removed.

### Strategy and architecture after twenty trials

- Variable mask spacing was rejected. Ribbon’s shared silhouette became easier to edit, with 34.5% fewer nodes and 35.3% fewer bytes than in 0.5. The next major issue is the number of small shapes in the complex images.
- Harbor still has 59,139 shapes, including 24,006 at most 3 × 3 pixels. Coffee has 9,199 shapes, including 5,408 small ones. Four nodes per small shape already carry a substantial cost. More efficient curve encoding alone cannot eliminate it.
- The next approach merges small neighboring regions before creating outlines, then checks the rendered version. He, Kang and Morel describe how region merging and boundary smoothing interact in [A Formalization of Image Vectorization by Region Merging](https://arxiv.org/abs/2409.15940). This trial uses a narrower form of the approach for blended edge colors.
- Keep the separate handling of smooth color regions, logos and complex color layers. The local check compares simplification with the image’s actual pixels. Check the remaining joins in Ribbon again at 400 px.

21. **Rejected** — Neighboring colors can sometimes cover small intermediate colors on opaque edges. Harbor lost 706 shapes, with a gain of under 1% in nodes, and Coffee came close to the SSIM limit.

22. **Kept** — Prioritize intermediate colors on high-contrast edges and let neighboring colors vary a little more. Compared with trial 20, Harbor saved 1,223 shapes and 68,748 bytes, and Coffee saved 138 shapes and 8,118 bytes.

23. **Kept** — Allow neighbors with different palette indices to support one another when their actual colors are close. Harbor now has 55,933 shapes and Coffee 8,868. Color error rose, and Coffee’s SSIM is 0.00028 above the minimum.

24. **Kept** — Raise the budget for changes in intermediate colors from 0.16 to 0.24 per channel and require higher contrast. Each island is still capped at six pixels. Harbor saved another 3,911 nodes. This cost Coffee 179 nodes and 63 bytes. Close-ups, outline tests and gradient tests passed. Compared with trial 20, Harbor saved 3.9% in nodes and 4.0% in bytes, below the threshold for substantial progress.

## F · Varying precision along a curve

25. **Rejected** — Relax tolerance along hidden and low-contrast stretches of the same curve. Harbor lost 11,315 nodes, and Coffee’s SSIM fell by 0.00304.

### Strategy after 25 trials

Small intermediate colors yielded a measurable gain and used most of Coffee’s quality margin. First, isolate the part of curve fitting that can verify overlap. Then try only a slight relaxation for nearly identical colors.

26. **Kept** — Increase tolerance only for nodes covered by two pixels on all sides. The visible contrast test caught an initial error before the image run. After the fix, Harbor saved 7,991 nodes and Coffee saved 1,126. Coffee had 0.00017 SSIM left above the limit.

27. **Rejected** — Relaxing tolerance at low-contrast nodes to 0.23 and 0.28 px saved 1,132 and 429 nodes, respectively. Coffee exceeded the SSIM limit by 0.00012. Visible edges therefore kept their original tolerance.

28. **Kept** — Set tolerance for hidden nodes to 1.65 px and remove the rejected visible-edge handling. Compared with trial 24, Harbor saved 8,522 nodes in total and Coffee saved 1,189. This corresponds to 1.9% and 1.6%, both below 5%. Close-ups and control images passed.

## G · Color stops in a continuous gradient

Two strategies in succession yielded smaller savings. Coffee has only 0.00017 SSIM left above its limit. On Ribbon, color stops now account for more than half of the file. Try fitting the colors jointly with fewer stops. Also check for color steps at 400 px.

29. **Kept** — Remove one interior color stop at a time and recalculate the remaining colors. Keep the end stops fixed and compare each candidate with the original sequence. A local budget of 0.06 gave 844 stops and a small improvement in color error on both backgrounds. All other files were unchanged.

30. **Kept** — Raise the limit for individual samples by 1.15 and the whole sequence budget to 0.10. Ribbon now has 822 stops and 66,746 bytes with zero recorded jumps. Color error is 0.002 above trial 29.

### Strategy after 30 trials

Removing 36 stops reduced file size by 2.4% compared with trial 28. Long and even stretches can tolerate more error on individual samples. Keep the total color error limit on both black and white, and check small highlights.

31. **Kept** — Allow larger individual errors and an average of 0.18. This gave 791 stops. Color error on black was 0.09955 above 0.5 before rounding. On white, the difference was 0.09668. At 400 px there were 42 jumps, two more than in trial 30.

32. **Kept** — Distribute the error budget more evenly between short and long gradients. A limit of 34 per color channel over the full sequence gave 805 stops, an extra margin of 0.00444 on black and one fewer jump when scaled down. The file was 626 bytes larger than in trial 31.

33. **Kept** — Use a short decimal for each position while keeping the shift below 0.25 original pixels and 0.05 per color channel. This saved 1,248 bytes. Ribbon still had zero measured jumps at original size and 42 at 400 px. Compared with trial 28, the file shrank by 5.31% and stop count by 6.18%. A fresh measurement at ten decimal places confirmed compliance on both backgrounds.

## H · Coordinate precision in a large drawing

Harbor uses 3,446,340 characters to describe individual outlines. A coarser coordinate grid could save around 298,000 characters. To prevent rounding errors from accumulating, calculate each node in absolute coordinates before storing it relative to the preceding node. Pay particular attention to sharp edges in tests.

34. **Rejected** — Keep 0.1 px precision on curves with a color difference above 42 in a single channel, and try 0.2 px on the rest. The cost of switching grids so often outweighed the gains. All five files were unchanged and processing took longer.

35. **Rejected** — Use the existing color groups and allow coarser placement at full contrast. Harbor saved 256,000 bytes and Coffee saved 34,791. Both images exceeded both the color error and SSIM limits.

### Strategy after 35 trials

The many small outlines often contain a sharp point. Mixed-precision trials should choose placement for whole groups and preserve the original precision at substantial contrasts. If savings remain small, return to reducing the number of required segments.

36. **Rejected** — Protect shapes where contrast exceeds 58 and calculate the cheapest combination of coordinate grids for each color group. None of the five files showed a net gain. All three trials yielded no usable change, so the existing coordinate precision was kept.

## I · Selecting simplifications together along an outline

Several proposals can be evaluated together before choosing among the available merges of short segments. The challenge is to select compatible proposals and retain the check on the rendered version.

37. **Rejected** — Choose the best combination of short chords between already approved changes. Require identical pixels in an extra trial render. Coffee saved one node and three bytes, too little to justify another full render.

38. **Rejected** — Allow a difference of at most four levels per channel with identical alpha. Coffee saved 453 nodes and 2,259 bytes. Harbor showed no gain. The extra full renders and over 200 lines of code outweighed a gain below 1%.

39. **Rejected** — Try up to six full renders and a maximum difference of seven per color channel. Harbor saved 1,998 nodes. Coffee lost 0.00223 SSIM compared with 0.5, exceeding the limit. Choosing among multiple curves also fell short of substantial progress.

## J · Palette consistency before tracing outlines

Check whether pixels that match two colors almost equally well can be assigned based on their neighbors. Assignment that cuts down switches between colors could remove small outlines before curve fitting.

40. **Rejected** — Let eight neighbors influence ambiguous color choices based on the distance to their original pixel values. With a weight of 420 and a budget of 0.05 per channel, new jumps on Harbor fell from 3,397 to 2,915. Coffee lost 0.00228 SSIM compared with 0.5.

### Strategy and architecture after 40 trials

- Keep color assignment, curve fitting, trial rendering and export separate. An extra pass over curves after a trial render required up to six additional renders with little benefit. Reducing color changes before fitting curves may still help. Test a cautious version and weight the original luminance difference.
- On Harbor, coordinates account for 3,446,340 of 5,011,873 bytes. Color definitions account for around 826,000 bytes. Rounding all coordinates coarsely made the differences too visible. The numerous distinct color regions remain the bottleneck. More than half of the shapes in Coffee are at most 3 × 3 pixels.
- Ribbon has 805 color stops. They take up 32,165 bytes in the SVG. Getting the entire file close to 35,000 bytes would require a different representation for smooth regions with fewer independent color sequences. Keep the extra check at 400 px.

41. **Rejected** — With a weight of 300 and a budget of 0.03, all five images stayed within limits and had fewer jumps. Harbor’s color error rose to 6.066, and its file grew by 1,156 nodes and 24,737 bytes. Coffee saved only 303 bytes.

42. **Kept** — Limit the increase in luminance error from choosing a neighboring color to two levels. On Coffee, the SSIM loss went from 0.00183 to 0.00026. On Harbor it went from 0.00094 to 0.00062. Color error fell on both, and Harbor had 338 fewer jumps. The costs were 9,528 and 8,808 bytes. At 400 px, Coffee gained 52 jumps. The margin recovered at original size made room to retest simplification at low contrast.

43. **Kept** — Retry the tolerances from trial 25 with luminance protected during color assignment. All five passed. For the first time, both large files had under 90% of the original node count in the same approved version. Harbor also fell below 5 MB and had 2,984 jumps compared with 3,442 in 0.5.

44. **Rejected** — Moving the contrast thresholds from 14 and 24 to 17 and 27 saved another 2,113 and 906 nodes. The unrounded SSIM loss on Coffee was 0.00199914. That was close enough to the limit that the slight savings did not justify the risk to other images.

45. **Rejected** — Allow a slightly smoother curve for hue differences where luminance values are close. Harbor saved 296 nodes, and Coffee gained 30. The small extra savings did not outweigh the extra logic and loss of precision.

### Strategy after 45 trials and stopping rule

Trial 43 was selected for the holdout test. The latest three methods had not turned their respective improvements into substantially smaller drawings.

| Method | Best gain in the selected version | Decision |
| --- | --- | --- |
| H · Coordinate grid at export | None | The large reduction exceeded the quality limits. |
| I · Dynamic selection among overlapping curves | None | 0.61% on Coffee would require another render of the whole image. |
| J · Neighbor-weighted color selection followed by curve fitting | 1.63% fewer nodes and 1.00% fewer bytes on Coffee | Kept. The gains on Harbor are 0.89% and 0.62%. |

Trial 42 improved quality and made it possible to reduce Coffee’s nodes by 2.65% from trial 42 to 43. Even close to the SSIM limit in trial 44, the gain from trial 42 was just 3.85%. Fewer jumps on Harbor helped, while the overall gain in precision and ease of editing did not make room for a reduction on the order of 5%. Development stopped here, before the 100-trial limit.

## Possible larger improvements

- Try using a shared curve for the boundary between two colors. The same edge can currently appear in several overlapping outlines. Measure seams at several zoom levels before shortening individual layers.
- In graphic illustrations, repeated windows, boards and parts of letters might be reused as editable SVG symbols. Count both unique and expanded nodes to distinguish actual gains from a change in counting.
- On smooth surfaces, a model fitted to the direction of a fold could replace some horizontal transitions. A new test should weight joins at several resolutions and keep the checks on black and white.
- Compare more tracers at equal file sizes on a larger set of new images. The five fixed images show changes between versions. An international ranking requires a broader comparison.

## Final checks

- `npm test` passed. It covered 32 Blood tests, zero lint findings, 500 randomly assembled color profiles with a fixed seed, and a duplicate color stop. The targeted checks for thin lines, masks, curves and the full offline interface also passed.
- The [five fixed images](resultat.json) and the [five new images](slutproeve.md) passed on both backgrounds, including at ten decimal places. `xmllint` parsed the SVGs and `rsvg-convert` rendered them. The glow on Star shows how an unchanged alpha error can still be high.
- [Compact](kompakt.json) makes a different trade-off. Harbor was 1,802,073 bytes with 153,419 nodes and a color error of 9.266, above the limit for the automatically selected profile. The [test without Local simplification and Partial transparency](uden.json) shows what happens when both are disabled.
- In the [limited comparison](../../tests/sammenligning-0.6.md), Kontur produced the smallest file on four of the five images. On Coffee, VTracer with default settings used 757,625 bytes and had a color error of 10.508 compared with 3.985 in Kontur.
