#!/usr/bin/env bash
# Re-apply the Transparency Plus colors (tp/brand-colors.sed) after merging a
# new Postiz version. Run from the repo root: bash tp/apply-brand-colors.sh
# Only files the color list actually changes are rewritten.
set -euo pipefail
cd "$(dirname "$0")/.."
find apps/frontend/src libraries/react-shared-libraries/src apps/frontend/public/success.svg \
  -type f \( -name '*.tsx' -o -name '*.ts' -o -name '*.scss' -o -name '*.css' -o -name '*.svg' \) \
  | while read -r f; do
    if ! sed -f tp/brand-colors.sed "$f" | cmp -s - "$f"; then
      sed -i -f tp/brand-colors.sed "$f"
      echo "recolored: $f"
    fi
  done
