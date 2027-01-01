#!/bin/sh
# The five-design reference is the historical Fontur build, even after
# Kontur moved its fitting primitives to the locked Struktur package.
set -eu
cd "$(dirname "$0")/../.."
target="${FONTUR_ROOT:-../fontur}"
if [ "${1:-check}" != check ]; then
    echo "Use check. The reference checkout must remain unchanged." >&2
    exit 2
fi

# This panel is also copied into older Kontur checkouts for reproductions.
if [ -f curve_geometry.blood ]; then
    cmp curve_geometry.blood "$target/curve_geometry.blood"
    exit 0
fi
if grep -q '^    version: "0[.]9[.]0"$' package.blood; then
    # The original 0.9 baseline predates the shared geometry file.
    exit 0
fi

blood pkg fetch --frozen
blood pkg info struktur --json | node -e '
const {source, version} = JSON.parse(require("node:fs").readFileSync(0, "utf8"));
if (version !== "0.9.0" || source.url !== "https://github.com/mikkelkrogsholm/struktur.git" ||
    source.tag !== "v0.9.0" || source.commit !== "3e6722912c9d5760af2322bced9efa846ad8d873" ||
    source.hash !== "blake3:3bedaa046498f4ef609330b9604ae06d4a5a52ce1c2e6ea0c7b9a2d875d6ad6b") {
    throw new Error("Expected the pinned Struktur v0.9.0 source");
}'

fontur=4ff816ac32721438da6488a9df4ccb718b7fd8bc
if [ "$(git -C "$target" rev-parse HEAD)" != "$fontur" ] ||
   ! git -C "$target" diff --quiet HEAD -- '*.blood' ||
   [ -n "$(git -C "$target" ls-files --others --exclude-standard -- '*.blood')" ]; then
    echo "Set FONTUR_ROOT to Fontur at $fontur with clean Blood sources." >&2
    exit 1
fi
