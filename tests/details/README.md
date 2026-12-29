# Small marks and speck removal

After building the offline app, run `npm run test:details`. Run `node tests/details/check.cjs firefox` or `node tests/details/check.cjs webkit` for additional browsers. The check opens the local app, traces each fixed synthetic PNG and measures its downloaded SVG.

The seven speck fixtures use one rounded rectangle on transparency, with 80 scattered rectangular marks in the nonempty cases. The file suffix gives the area of each mark in pixels. The automatic logo profile filters the isolated marks below 10 px². The 12 px² marks must remain. The sharp fixture checks repeated 2 × 2 pixel squares.

The 18 other fixtures include a dial, dot patterns, aligned ticks, rotations, reflections, subpixel offsets and width changes. Their SVG hashes and region matching limits come from the pre-cleanup 94a7399 build. All components must remain. Two thin tick patterns already had imperfect overlap at a 50% intersection-over-union threshold. Their SVG bytes must remain identical, including those existing shape differences.

The distinction is heuristic. Very soft specks and aligned dirt can resemble artwork. The noise slider still lets you opt out of cleanup or apply a stricter area filter.
