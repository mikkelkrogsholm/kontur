#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/../.."
d="$PWD/build/${PANEL_DIR:-v010}/${1:?trial number}"
mkdir -p "$d"
sh tests/adaptive/core.sh
export BLOOD_NO_VERDICT_CACHE=1
(
  cd "${FONTUR_ROOT:-../fontur}"
  if grep -q 'toolchain: "0.0.26"' package.blood; then export BLOOD_TOOLCHAIN=0.0.26; fi
  ./build.sh
  node tests/measure.cjs "$d/fonts" --extended
) >"$d/font.log" 2>&1 &
font=$!
(blood check && blood test && blood lint && ./build.sh --objects) >"$d/image.log" 2>&1
wait "$font"
cp build/precision/chromium/twenty.json "$d/"
cp Kontur.html "${FONTUR_ROOT:-../fontur}/Fontur.html" "$d/"
cp build/maalinger/standard/oversigt.png "$d/"
node tests/adaptive/mixed.cjs chromium "$d"
node tests/adaptive/report.cjs "$1" "${2:-00}"
node tests/adaptive/corners.cjs chromium "$d" | tee "$d/corners.log"
