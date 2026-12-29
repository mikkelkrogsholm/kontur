#!/bin/sh
set -eu
cd -- "$(dirname -- "$0")/../.."
engine=${1:-chromium}
app=build/precision/Kontur-16.html
node experiments/precision/bench.cjs "$engine" --gradients
node tests/objects/measure.cjs "$engine" "$app" --editor
node tests/objects/score.cjs "$engine"
node tests/objects/boundaries.cjs "$engine" "$app"
node tests/objects/layers.cjs "$engine" "$app"
node tests/objects/edit.cjs "$engine"
