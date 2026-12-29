#!/bin/sh
set -eu
cd -- "$(dirname -- "$0")"

if [ -z "${BLOOD_WASM_LD:-}" ] && ! command -v wasm-ld >/dev/null && command -v rustc >/dev/null; then
    linker="$(rustc --print sysroot)/lib/rustlib/$(rustc -vV | sed -n 's/^host: //p')/bin/gcc-ld/wasm-ld"
    if [ -x "$linker" ]; then export BLOOD_WASM_LD="$linker"; fi
fi

blood check --frozen
BLOOD_NO_VERDICT_CACHE=1 blood test --frozen
blood lint --frozen
mkdir -p ../../build/precision
wasm=../../build/precision/fit.wasm
blood build kontur_precision --target wasm32-unknown-unknown --emit cdylib --frozen -o "$wasm"
node - "$wasm" <<'NODE'
const fs = require('node:fs');
const module = new WebAssembly.Module(fs.readFileSync(process.argv[2]));
if (WebAssembly.Module.imports(module).length) {
  throw new Error('The precision fitter must run without WASM imports');
}
const exports = new WebAssembly.Instance(module).exports;
if (!(exports.memory instanceof WebAssembly.Memory) ||
    ['kt16_fit', 'kt16_regions', 'kt16_outline_regions', 'kt16_outline_alpha', 'kt8_outline_alpha', 'kt8_outline_profiles', 'kt8_outline_gradients', 'kt8_outline_objects', 'kt8_primitive', 'kt8_straight_stroke', 'kt8_arc_stroke', 'kt8_organic_stroke', 'kt8_brush_stroke', 'kt8_line_crossing', 'kt8_reflect_strokes', 'kt8_layers', 'kt8_isolated_ink', 'blood_alloc', 'blood_free'].some(name => typeof exports[name] !== 'function')) {
  throw new Error('The precision fitter is missing a required WASM export');
}
NODE
