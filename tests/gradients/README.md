# Testing the 0.8 gradient fitter

From the repository root with Blood 0.0.26, the development dependencies and Playwright's browser binaries installed, run

```sh
blood check
BLOOD_NO_VERDICT_CACHE=1 blood test
blood lint
./build.sh --gradients
node tests/app.cjs Kontur.html
node experiments/precision/bench.cjs firefox --gradients
node experiments/precision/bench.cjs webkit --gradients
```

Open `Kontur.html` directly from disk. The 0.9 release includes the PNG fitter. Each browser writes real downloads under `build/precision/<browser>/` and all 15 measurements in `fifteen.json`. The app uses the PNG files themselves. It never reads drawing commands, masks or reference colors. To reproduce the historical 0.8 build, use commit `31fae6f` in a separate checkout.

## The fifteen inputs

- [Five existing images](../billeder.json) cover flat shapes, detailed illustration, lettering, transparency and photography.
- [Five PNG16 controls](../../experiments/precision/fixtures.cjs) test native color and opacity gradients and a deliberately imperfect fit.
- [Five PNG8 drawings](art/) test adjacent planes, a folded symbol, a metal can, a player and a planet with a transparent orbit. The PNGs are pinned to avoid renderer-dependent changes. [The generator](drawings.cjs) writes a separate set to `build/gradient-inputs` with `node tests/gradients/drawings.cjs` and `rsvg-convert`.

[Reference measurements](reference.json) come from Chromium and the previous regional build at `1d4ba40`. Original SVGs for the first ten must still match exactly. The last five have joint size and point targets and per-image appearance limits. [The shared metrics](../metrics.cjs) rasterize the actual download on white and black. The step count only samples abrupt RGB changes where the original is smooth and nearly opaque. It can miss loss of detail and soft opacity. A point is a path anchor, excluding Bézier handles. Bytes refer to the uncompressed SVG, including its paint definitions.

## Further checks

[Editor and geometry checks](check.cjs) exercise swatch ownership, stop ordering, manual profiles, physical width, node overlays and reset. The [small independent tests](probes.cjs) cover an opacity ramp, uneven stop positions, a sharper change of direction, an isolated accent and nonstandard gamma. None enters the fifteen-image totals. Existing native 16-bit shape and coverage checks run separately.

The [first validation set](validation.cjs) exposed a problem with diagonal gradients that reach the end color before the silhouette ends. Those images became regression checks. A [second set](holdouts.cjs) was frozen before work on that problem. Each set includes two additional rasterized drawings and three locally installed application icons. Run each script with Node to recreate its inputs. Both sets use exact hashes and do not redistribute those icons. A missing file or a different version means that comparison cannot be reproduced on that machine. Use fresh images for future independent validation.
