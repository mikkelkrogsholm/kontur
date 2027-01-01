This is a Blood package (`package.blood` + `.blood` files).
Run `blood guide` for syntax and laws, `blood guide std` for typed standard library signatures, and `blood guide list` for all topics.
Run `blood check` and `blood test` after edits. Both automatically sync with the files on disk.

## Kontur

Run `./build.sh` for every tracer iteration. It builds the app and measures all five fixed images in `tests/billeder.json`. Read the results for each image in `build/maalinger/standard/README.md`, even when you are mainly working on one image. Compare both image quality and the cost of editing the SVG. Report any regressions or trade-offs. Use the same test images and the fixed baseline for subsequent measurements. Targeted tests can supplement the full measurement run.

## Standard Kontur workflow

The lead agent directs development and checks the quality of each change. Use one developer at a time by default with GPT-6.2 Sol on Medium. Use Sol on High for a difficult alternative algorithm when there is a specific reason. Give the developer a scoped task, an isolated workspace and the latest approved version. The lead agent owns integration, testing, evaluation and the next task.

1. Establish the goal, the fixed baseline and the limit for the run. Save a copy of the best solution so it can be restored.
2. Try one change at a time and give a reason for each change. An iteration consists of measuring a changed tracer on all five images. Rerunning checks on unchanged code does not count as a new iteration.
3. Run the Blood checks and `./build.sh`. Read all five results and compare them with both the baseline and the best version so far. Visually inspect the original and the exported SVG. Zoom in and inspect against dark and light backgrounds where relevant.
4. Record color error, structure, transparency, visible color steps, file size, nodes, shapes, gradients and time per image. Compare the measurements with how easy the SVG is to edit. Protect outlines and details. Use no special rules for individual test images.
5. The lead agent reviews the code, decides whether to keep or reject the change, and records the reason briefly in the trial log. Save a new best version when results improve. Change strategy after three trials without progress.
6. Start the next iteration yourself within the active goal. Give brief status updates without waiting for a reply. Stop when the goal or agreed limit is reached, a genuine blocker arises or the user interrupts the run. Run the full test on the selected version and summarize the results, trade-offs and limitations. Read the trial log first when resuming.

Use the agreed limit for each run. [Development through 0.5](eksempel/0.5/forloeb.md) ended after 20 iterations with [0.4](tests/reference-0.4.json) as the baseline. [The 0.6 development run](eksempel/0.6/forloeb.md) uses [the locked 0.5 version](eksempel/0.5/resultat.json) as the baseline. See [all measurements](eksempel/0.6/maalinger.md) and [the final test](eksempel/0.6/slutproeve.md). The five separate holdout images are now known. Choose new images before the next independent final test.

[0.7](eksempel/0.7/forloeb.md) ended after 17 trials with [0.6](eksempel/0.6/resultat.json) as the locked baseline. See [all five images for each trial](eksempel/0.7/maalinger.md) and [the independent final test](eksempel/0.7/slutproeve.md). The extra images in `tests/slutproeve-0.7.json` are now known. Use five different images for the next independent final test.

[The 0.7 release](eksempel/0.7/udgivelse/README.md) follows the 17 development trials. Use [the locked 0.5 version](tests/reference-0.5.json) in the quality test to measure the cumulative changes across versions. [The five fixed standard exports](eksempel/0.7/udgivelse/resultat.json) have also been saved. Extra simplification is a separate opt-in setting.

The [regional PNG16 experiment](experiments/precision/shapes/README.md) measured 14 changes against `ef4f5bf`. Use `./build.sh --precision` for precision work. Review all ten fixed controls (the five standard images and five whole-frame PNG16 probes) and the additional shape tests. See [measurements for each candidate](experiments/precision/shapes/measurements.md). Both sets of five validation drawings are now known. Freeze a different validation set before another independent evaluation.

For [Kontur 0.8](eksempel/0.8/README.md), use `./build.sh --gradients` and review all 15 images for every changed tracer. The [test instructions](tests/gradients/README.md) cover the ten existing controls, the five 8-bit designs and the fixed reference at `1d4ba40`. See [the decisions](eksempel/0.8/trials.md) and [all measurements](eksempel/0.8/measurements.md) from ten trials. Both additional validation sets are now known. Freeze new images before the next independent evaluation.

For [Kontur 0.9](eksempel/0.9/README.md), use `./build.sh --objects` and review all 20 images after each tracer change. The [tests](tests/objects/README.md) count native shapes separately, check the opacity of the orbit and rerender edits to the downloaded SVGs. Compare with [0.8 at 31fae6f](tests/objects/reference.json) and the previous best. See [the eight decisions](eksempel/0.9/trials.md) and [all measurements](eksempel/0.9/measurements.md). Both sets of five validation images are now known. Freeze a different set before another independent evaluation.

For [Kontur 0.10](eksempel/0.10/README.md), follow the [joint run](tests/adaptive/README.md) for each engine change. Measure the 20 images and five Fontur designs against the fixed reference and the previous best. Verify the pinned Blood source in Fontur before building. The two supplementary sets have been reviewed. Reserve new inputs for a future independent evaluation.

For [Kontur 0.11](eksempel/0.11/README.md), follow the [stroke tests](tests/strokes/README.md) after every engine change. Keep the 20 images and five Fontur designs fixed. Compare each candidate with 0.10 and the previous best, then inspect the extra centerline probes and rerender edits. Keep the personal samples outside this repository.

For [Kontur 0.12](eksempel/0.12/README.md), follow the [freehand tests](tests/freehand/README.md) for each engine change. Compare all 25 images and five Fontur designs with the locked 0.11 build and the last accepted trial. Inspect the downloaded SVGs and rerender edits. Keep personal samples outside this repository.

For [Kontur 0.13](eksempel/0.13/README.md), retain all 30 image and five Fontur measurements. Add the [topology panel](tests/topology/README.md) to the 25 freehand controls. Run the [detail checks](tests/details/README.md) on the final offline app. Check the ZIP contents against the measured HTML before publishing.

## Blood engineering

For Blood changes and reviews, use both `$blood` and `$blood-engineering`. Check the project’s pinned toolchain. Pass the same guidance to delegated workers. If skill discovery is unavailable, look under `~/.blood/default/share/skill/SKILL.md` and `~/.codex/skills/blood-engineering/SKILL.md`. Keep computation free of host access, use typed errors and validated domain types, and verify changes against the project’s existing tests and baselines.
