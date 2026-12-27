# Kontur 0.7 · Merging color regions before tracing outlines

> These figures cover development through trial 17. In the [0.7 release](udgivelse/README.md), this level of simplification is available as **Extra simplification**. The default profile was subsequently measured against 0.5.

[Five source images](../../tests/billeder.json) · [Locked 0.6 baseline](../0.6/resultat.json) · [All measurements](maalinger.md) · [Independent holdout test](slutproeve.md)

## Result after 17 trials

Trial **17** met the target on both images. All five fixed images were measured for each change, for a total of 85 exports. [Originals and SVGs](oversigt.png) · [Magnified details](udsnit.png) · [Largest local error increases](lokal.png) · [Check at ten decimal places](praecision.json)

| Image | Nodes | Fewer nodes | Bytes | Fewer bytes | Color error on white | SSIM on white | Alpha error | New color jumps in smooth areas |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [Puffin](lunde.svg) | 216 | 0% | 8,028 | 0% | 0.819 | 0.99092 | 0.0000 | 0 |
| [Harbor](havn.svg) | 411,843 | 5.18% | 4,718,309 | 5.27% | 6.148 | 0.96266 | 0.0000 | 2,795 |
| [Bicycle](cykel.svg) | 3,106 | 0% | 82,040 | 0% | 4.592 | 0.95918 | 0.0000 | 0 |
| [Ribbon](baand.svg) | 1,442 | 0% | 64,734 | 0% | 1.352 | 0.98993 | 1.2590 | 0 |
| [Coffee](kaffe.svg) | 69,041 | 5.95% | 728,459 | 6.22% | 4.041 | 0.92571 | 0.0000 | 1,672 |

The new [region merging in Blood](../../paint_merge.blood) alone saved 3,658 nodes on Harbor and 801 on Coffee in trial 5. The [small-shape check](../../simplify.blood) after curve fitting then saved another 18,843 and 3,563 nodes. The two steps were measured in that order. There are now 4,410 and 888 fewer shapes to edit. Gradients increased from 128 to 133 on Harbor and from 19 to 22 on Coffee. New color jumps fell by 189 and six, respectively.

Puffin, Bicycle and Ribbon are unchanged byte for byte. Harbor and Coffee show the same error on white and black. In the ten-decimal-place remeasurement, color error rose by 0.09476 and 0.05608, while SSIM fell by 0.00065 and 0.00106, respectively. Color error in smooth areas is also slightly higher. Ribbon still measures 1.732 color error and 0.95377 SSIM on black. In the [test at 400 px](skala.json), color jumps fell from 2,952 to 2,929 on Harbor and from 5,087 to 5,060 on Coffee compared with [0.6](skala-0.6.json). Ribbon still has 42.

**Rendering took longer.** Remeasuring 0.6 and trial 17 took Harbor from 4.58 to 5.42 seconds and Coffee from 0.67 to 0.84 seconds. Each figure is from one run. The final build took 5.57 and 0.83 seconds for the same two images in the browser.

## Trial goals

Can a shared solid color or gradient replace separate regions while preserving sharp edges? The approach was inspired by [Studi0Trace and Vexel](https://github.com/timothynice/Studi0Trace/blob/d62b1dac81477940ecee9e052bfaca7b009fbb62/backend/vexel-rs/src/merge.rs#L198-L270). The changes build on Kontur’s own Blood code.

Rebuilding 0.6 (`aa8d471`) produced five SVG files identical to the saved files byte for byte. The target for each of the two complex drawings is a reduction of at least 5% in both nodes and uncompressed bytes. The stretch target is 10%.

| Image | Nodes in 0.6 | Maximum for 5% | Maximum for 10% | Bytes in 0.6 | Maximum for 5% | Maximum for 10% |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Harbor | 434,344 | 412,626 | 390,909 | 4,980,614 | 4,731,583 | 4,482,552 |
| Coffee | 73,405 | 69,734 | 66,064 | 776,791 | 737,951 | 699,111 |

Each trial runs `blood check`, `blood test`, `blood lint` and `./build.sh` on all five images with automatic profile selection. On white and black, each image may have at most 0.1 higher mean color error and 0.002 lower SSIM than in 0.6. The criteria also require no increase in alpha error, no embedded raster graphics and no visible loss of important detail. Each version is also compared with the best one so far. The development run allows up to 20 trials. Review the strategy every fifth trial and change it after three trials without progress. Development stops when the goal or limit is reached, or after three different methods in a row without substantial progress. A substantial gain means a 5% reduction in nodes or bytes on one of the two images within the quality limits.

Five [other PNG files](../../tests/slutproeve-0.7.json) were selected and checksummed before the first trial. They were held out of development until the final test.

## Trials and decisions

1. **Kept** — Try a shared solid color, then a linear gradient, on pairs of adjacent regions of at least ten pixels. Require at least 16 shared edges before defining a separate gradient. Harbor saved 2,889 nodes and 33,497 bytes, with 15 more gradients and 122 fewer color jumps. Coffee saved 721 nodes and 8,842 bytes, with nine more jumps. The largest local change in the inspected 32 × 32 blocks appeared at the flowers and the tabletop. Both images retained their distinct lines. The first unit test used an image too small for its local change to fit within the error budget. Only the test image’s width was adjusted before measuring the images.

2. **Kept** — Include smaller regions and prioritize pairs by estimated error per edge removed. A local brightness check protects small highlights. This saved another 521 and 237 nodes. Coffee recovered a little structure and showed seven fewer jumps. On Harbor, color error rose from 6.097 to 6.100 and SSIM fell from 0.96312 to 0.96300. The rope remained recognizable in the worst crop.

3. **Rejected** — Increase the strength from 8 to 16 to test more shared regions. Both drawings became smaller. Coffee saved 2.22% in nodes and 2.29% in bytes, with a 0.00147 drop in SSIM and 26 more jumps than in 0.6. This used nearly three quarters of the allowed SSIM drop. The candidate was saved for comparison, and the work continued from trial 2 for more room to try the next method.

4. **Kept** — Always keep the larger region’s stacking position when merging. Both images had lower color error and fewer jumps than in trial 2. In the extra check, Coffee’s worst local increase in color error fell from 1.097 to 0.285. Coffee gained 122 nodes and Harbor lost another 0.00016 SSIM. There was more room for small simplifications.

5. **Kept** — Require at least 28 shared pixel edges before fitting a gradient to a pair. The synthetic gradient in the test now has a 32-pixel edge. Both images gained a little structure and used fewer gradients. Node counts and file sizes changed slightly. Harbor had 13 more jumps than in trial 4 and 153 fewer than in 0.6.

### Strategy after five trials

A · Model selection before tracing outlines. In the selected version, nodes and bytes fell by about 1% on both demanding images. The more aggressive merge in trial 3 achieved about 2% on Coffee and left less room for further simplification. Many adjacent color regions have distinct boundaries or share too little edge to justify a gradient. The first strategy alone therefore fell short of the substantial progress threshold.

B · Evaluate small shapes after Kontur renders them. Trial 1 tested 42,940 small shapes on Harbor and 7,638 on Coffee against the visible background. Ranking them by their actual effect on color and brightness per node saved can supplement the early selection of color regions. Keep the checks on adjacent pixels and thin lines.

6. **Rejected** — Select small shapes by actual additional color error and squared luminance error per node saved. Unexpectedly, node counts rose by 32,599 and 8,314. The usual simplifications were missing. The new sort uses temporary WebAssembly memory, so the browser’s view of the selected edits needed checking for invalidation.

7. **Kept** — Recreate the view of the edits after any WebAssembly memory growth. The missing simplifications returned. Harbor had 583 fewer shapes and 364 more nodes than in trial 5. Coffee fell in nodes and bytes. Checking regions and curves together makes edits in the same area strongly affect one another.

8. **Kept** — Distinguish between already ranked regions and curves in the last two checks. Give regions more room and keep the original curve check. Coffee saved 5.45% in bytes and 4.92% in nodes, coming within 58 nodes of the target. SSIM fell by 0.00187. Harbor saved 2.71% in nodes and 2.91% in bytes, with 186 fewer jumps.

9. **Kept** — Weight luminance error more heavily in areas of even color using local variation in a 5 × 5 block. Coffee gained 0.00058 SSIM and had seven fewer jumps at the cost of 208 more nodes. Harbor showed a similar but smaller change, with 18 additional jumps. Both had room for a larger trial.

10. **Kept** — Set the initial budget for positive deviations on each shape’s own pixels to 0.07 per channel across the whole image. Coffee met both targets with 5.68% fewer nodes and 6.26% fewer bytes. Harbor saved 3.09% and 3.33%. The largest error change in the Coffee crop was in the wood grain.

### Strategy after ten trials

B · Ranking met the threshold for substantial progress on Coffee. The remaining margin was only 0.00015 SSIM on Coffee and 0.021 color error on Harbor. To save the last 8,307 nodes and 83,000 bytes on Harbor, changing a small shape must avoid causing Kontur to reject a good simplification of the neighboring curve.

C · Finish the curves first. Then compare alternatives that omit some small shapes. Use the difference between the actual renders to limit error in the finished drawing, including outside pixels marked as belonging to the shape.

11. **Rejected** — Finish the curves first and then decide which remaining small shapes can be omitted. An extra render is compared with a render using the same curves, both locally and across the whole drawing. On Harbor, Kontur proposed saving 10,322 nodes. Overall error rose by only 0.04994, while a luminance difference of 85.22 exceeded the local limit of 20. Kontur rejected both proposals. On Coffee, the second proposal passed, with 1,988 fewer nodes than trial 5. The result was larger than in trial 10.

12. **Kept** — Limit the first selection to each shape’s own pixels. Restore the few shapes that cause errors above the limit in neighboring areas and check the final render again. This improved structure and reduced file sizes compared with trial 10. Coffee saved 6.05% in nodes and 6.34% in bytes. Harbor’s second proposal passed, saving an additional 12,697 nodes compared with trial 5. The first proposal was still rejected at a local luminance difference of 30.34 after neighboring areas were restored. Harbor’s time rose to 5,436 ms.

13. **Kept** — Check adjacent pixels again after each restoration, up to three times. This helped Harbor, where overlapping shapes affect one another. It saved another 2,353 nodes and 28,316 bytes. The other four drawings were unchanged from trial 12.

14. **Kept** — Try more of the lowest-cost changes together, first with an estimated deviation of 0.07 on a shape’s own pixels, then at 0.05 if needed. The overall limit of 0.055 for the actual change still applies to the subsequent check. Harbor was 997 nodes and 8,996 bytes short of its targets. Coffee exceeded 6.5% on both measures.

15. **Rejected** — Raise the estimated selection budgets to 0.08 and 0.06. Both proposals failed the extra check. Color error rose by 0.05830 and 0.05979 for the two smaller selections compared with the render with finished curves. Both were above the internal limit of 0.055. Kontur therefore fell back to the trial 5 result.

### Strategy after fifteen trials

C · Keeping the curves fixed while evaluating the smallest shapes reduced node counts and error. From trial 10 to 14, color error on Coffee fell from 4.058 to 4.051 and 741 nodes were removed. Harbor dropped by 7,310 nodes while its error rose from 6.133 to 6.138. Several proposals were still rejected in full. The next trial allocates 0.06 of the total allowed error increase of 0.1 to the final check. The limits against locked 0.6 remain unchanged for every image.

16. **Rejected** — With 0.06 per channel for small shapes, Harbor met both targets at 5.18% fewer nodes and 5.27% fewer bytes. On Coffee, the second proposal still failed the internal SSIM check. Kontur therefore chose the original curves with no extra removal of small shapes. Harbor and Coffee needed to meet the targets in the same version.

17. **Kept** — Add a third, smaller selection at 0.04 after the two at 0.08 and 0.06. This keeps a more cautious simplification available if the others fail the final internal check. Harbor retained the result from trial 16. Coffee met both its node and byte targets with lower color error and better structure than in trial 14. This version was locked for the holdout test.

## Final checks and possible next steps

- The automatically selected profile met the 5% target, ending the run at 17 of a maximum of 20 trials. The 10% stretch target remained unmet. These results establish no ranking against other tracers.
- `npm test` passed. It covered 38 Blood tests, zero lint findings, unchanged export after three forced WebAssembly memory expansions, 64 rings, 64 color samples, 32 lines, 500 gradient profiles, and checks for masks, holes and the offline app. All five SVG files were reproduced byte for byte. `xmllint` parsed and `rsvg-convert` rendered all ten SVG files. The first attempt to send output to a device file failed. The repeated test wrote to regular PNG files and passed.
- [All five additional images](slutproeve.md) met the quality requirements. Two produced smaller files. Alpha did not change on any of the ten images. Visual checks of the overviews, railing, highlights, magnified regions and largest local error increases found no significant loss of detail compared with 0.6. Each crop in [lokal.png](lokal.png) is centered on a 32 × 32 block selected from a grid spaced 16 pixels apart and shown at three times magnification.
- One possible saving is to recalculate only the affected areas when restoring a few shapes. Currently the whole trial image is rendered again. Another option is to let more than two neighboring regions share a gradient. Check whether the actual size of the gradient’s SVG code is offset by fewer edges. Currently the shared edge length serves as an estimate.

## Resource use

The lead agent integrated and checked changes. GPT-6.2 Sol Medium developed the merging and initial small-shape selection. Sol High developed the separate final check. The 85 image measurements took a total of 120.147 seconds from opening the PNG to readiness for export. That figure excludes building, extra tests and reviewing results. The first unit test in trial 1 was corrected before the image run. The separate visual check required loading same-origin images in Chromium. All 17 image runs had complete measurements.

The goal log recorded a final total of 379,989 tokens and 22 minutes and 9 seconds. No budget limit interrupted the run.
