#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/../.."
trial="build/v012/${1:?trial number}"
d="$trial/verified-${2:?browser engine}"
mkdir -p "$d"
cp "$trial/Kontur.html" "$d/"
engine="${2:?browser engine}"
for check in probes geometry controls;do node "tests/strokes/$check.cjs" "$engine" "$d" verify;done
node tests/freehand/measure.cjs "$engine" "$d"
node tests/freehand/measure.cjs "$engine" build/v012/00 fresh
node tests/freehand/measure.cjs "$engine" "$d" fresh
node tests/freehand/validation.cjs "$engine" "$d"
node tests/freehand/edits.cjs "$engine" "$d"
node tests/freehand/budget.cjs "$engine" "$d"
node tests/freehand/extra.cjs "$engine" "$d"
node tests/freehand/profile.cjs "$engine" "$d"
node tests/freehand/controls.cjs "$engine" "$d"
node tests/adaptive/offline.cjs "$engine" "$d" freehand
