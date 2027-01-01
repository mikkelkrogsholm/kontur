# Joint geometry tests

Kontur and current Fontur import [Struktur](https://github.com/mikkelkrogsholm/struktur/tree/v0.9.0) as a locked Blood package. For the historical five-design control, set `FONTUR_ROOT` to an absolute path to a separate Fontur worktree at `4ff816a`. The default is `../fontur`. Install both Blood 0.0.30 and 0.0.26. The harness selects the older compiler inside the reference checkout. Run `sh tests/adaptive/core.sh check` to verify the dependency and reference.

## Repeat the experiment

Use the [Kontur prerequisites](../../GUIDE.md#build-and-test), Playwright's three browser engines and Fontur’s local five-design font set. Install the Node dependencies in both repositories. Use a fresh workspace for reproductions. Each trial writes its two standalone apps, PNG and SVG probes, local font specimens and reports to `build/v010/NN`. Keep the reference fonts, specimen sheets and installed icons local.

1. For trial 00 use Kontur `ac8efc7` and Fontur `56e7606`. Copy the current `tests/adaptive` directory into that Kontur checkout. Run `bash tests/adaptive/run.sh 00`. This benchmark rebuilds both apps and checks the five font hashes.
2. Keep the 00 output directory. In the 0.10 checkout use the Fontur geometry branch at `4ff816a`. Run `bash tests/adaptive/run.sh 01 00` for the first candidate. The arguments are the new two-digit trial number and the previous best. Repeat with a new number after each change. For an independent repeat of the final code use `bash tests/adaptive/run.sh 04 00`.
3. With the selected build in both `Kontur.html` and its ZIP, run `bash tests/adaptive/verify.sh 04 chromium`. Repeat with `firefox` and `webkit`. The final five include three installed icons pinned by [SHA-256](validation.sha256). To run just the standalone mixed probes, use `npm test` in Kontur.
4. To compare Full Latin, run Fontur’s `tests/latin.cjs` from each saved app directory. Pass a local output directory and the absolute path to Fontur’s `tests/designs/five.json`. Compare the exported SVGs, TTFs and proof sheets byte for byte.

## Acceptance

The [report](report.cjs) tests all 20 controls and four mixed drawings against both the baseline and the previous best. Each white, black and alpha error may rise by at most 0.25, and each SSIM score may fall by at most 0.003. Review the byte and point counts per image and inspect both font sheets. The five 46-glyph SVGs and TTFs must match exactly, including their outlines and advances.

The positive mixed cases must each contain one native element and a path. The negative control must retain its notch. [Edit checks](edits.cjs) remove the native element and render the remaining SVG to confirm the neighboring ink and hole are intact. [Corner checks](corners.cjs) toggle the actual control and compare both downloads. The first five supplementary scenes informed trial 04. Both supplementary and final sets are now known. Use fresh independent inputs next time.

[Decisions and limitations](../../eksempel/0.10/README.md) · [Measurements](../../eksempel/0.10/measurements.md)
