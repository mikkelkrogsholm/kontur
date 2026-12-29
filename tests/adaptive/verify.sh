#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/../.."
d="build/v010/${1:?trial number}"
engine="${2:?browser}"
cmp "$d/Kontur.html" Kontur.html
node tests/adaptive/mixed.cjs "$engine" "$d" verify
node tests/adaptive/edits.cjs "$engine" "$d"
node tests/adaptive/corners.cjs "$engine" "$d" verify
node tests/adaptive/fresh.cjs "$engine" build/v010/00 "$d"
sha256sum --quiet -c tests/adaptive/validation.sha256
node tests/adaptive/validation.cjs "$engine" build/v010/00 "$d"
node tests/adaptive/offline.cjs "$engine" "$d"
