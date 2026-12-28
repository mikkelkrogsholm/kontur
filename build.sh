#!/bin/sh
set -eu
cd -- "$(dirname -- "$0")"
if [ -z "${BLOOD_WASM_LD:-}" ] && ! command -v wasm-ld >/dev/null && command -v rustc >/dev/null; then
    linker="$(rustc --print sysroot)/lib/rustlib/$(rustc -vV | sed -n 's/^host: //p')/bin/gcc-ld/wasm-ld"
    if [ -x "$linker" ]; then export BLOOD_WASM_LD="$linker"; fi
fi
mkdir -p build
blood build kontur --target wasm32-unknown-unknown --emit cdylib -o build/kontur.wasm
node bundle.cjs
if [ "${1:-}" = --precision ]; then
    # Compare both offline apps on the same fixtures, even in a fresh checkout.
    node tests/suite.cjs
    ./experiments/precision/build.sh
    node bundle.cjs --precision
    exec node experiments/precision/bench.cjs chromium
fi

# Run the complete image set after every build of the tracer.
node tests/suite.cjs "$@"
