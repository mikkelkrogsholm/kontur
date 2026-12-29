#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/../.."
d="build/v011/${1:?trial number}"
PANEL_DIR=v011 bash tests/adaptive/run.sh "$@"
node tests/strokes/probes.cjs chromium "$d" | tee "$d/strokes.log"
node tests/strokes/score.cjs "$1" "${2:-00}"
