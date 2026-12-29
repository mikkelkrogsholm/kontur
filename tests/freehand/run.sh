#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/../.."
d="build/v012/${1:?trial number}"
sha256sum -c tests/freehand/scenes.sha256
status=0
PANEL_DIR=v012 bash tests/adaptive/run.sh "$@" || status=1
node tests/freehand/measure.cjs chromium "$d"
node tests/strokes/probes.cjs chromium "$d" verify | tee "$d/strokes.log" || status=1
node tests/freehand/report.cjs "$1" "${2:-00}" || status=1
exit "$status"
