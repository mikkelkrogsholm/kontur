#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/../.."
d="build/v011/${1:?trial number}"
engine="${2:?browser engine}"
for check in probes geometry controls validation; do
    node "tests/strokes/$check.cjs" "$engine" "$d" verify
done
node tests/adaptive/offline.cjs "$engine" "$d"
