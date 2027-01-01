#!/bin/sh
set -eu
cd -- "$(dirname -- "$0")"
if [ -z "${BLOOD_WASM_LD:-}" ] && ! command -v wasm-ld >/dev/null && command -v rustc >/dev/null; then
    linker="$(rustc --print sysroot)/lib/rustlib/$(rustc -vV | sed -n 's/^host: //p')/bin/gcc-ld/wasm-ld"
    if [ -x "$linker" ]; then export BLOOD_WASM_LD="$linker"; fi
fi
mkdir -p build
blood build kontur --frozen --target wasm32-unknown-unknown --emit cdylib -o build/kontur.wasm
./experiments/precision/build.sh
if [ "${1:-}" = --module ]; then exec node bundle.cjs --module; fi
node bundle.cjs
cp Kontur.html build/precision/Kontur-16.html
if [ "${1:-}" = --precision ] || [ "${1:-}" = --gradients ] || [ "${1:-}" = --objects ]; then
    # Keep a separate control without the PNG fitter for the precision tests.
    node bundle.cjs --standard
    node tests/suite.cjs
    if [ "$1" = --objects ]; then
        sh tests/objects/check.sh chromium
        mkdir -p build/0.12
        cp Kontur.html build/0.12/Kontur.html
        exit 0
    fi
    if [ "$1" = --gradients ]; then
        exec node experiments/precision/bench.cjs chromium --gradients
    fi
    exec node experiments/precision/bench.cjs chromium
fi

# Run the complete image set after every build of the tracer.
node tests/suite.cjs "$@"
