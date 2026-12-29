#!/bin/sh
# Kontur owns the implementation. Fontur keeps a pinned copy for offline builds.
set -eu
cd "$(dirname "$0")/../.."
file=curve_geometry.blood
target="${FONTUR_ROOT:-../fontur}"
case "${1:-check}" in
  sync)
    git -C "$target" ls-files --error-unmatch "$file" >/dev/null
    git -C "$target" diff --quiet HEAD -- "$file" || {
      echo "Resolve the local Fontur geometry changes before updating." >&2
      exit 1
    }
    cp "$file" "$target/$file"
    ;;
  check) ;;
  *) echo 'Use check or sync.' >&2; exit 2 ;;
esac
cmp "$file" "$target/$file"
