#!/usr/bin/env bash
set -euo pipefail

tmp_output="$(mktemp)"
trap 'rm -f "$tmp_output"' EXIT

set +e
CI=true J12Z_CONTENT_MIRROR=dev J12Z_CONTENT_LOCAL_DEV_MIRROR=1 pnpm run sync >"$tmp_output" 2>&1
status=$?
set -e

cat "$tmp_output"

if [ "$status" -eq 0 ]; then
  echo "dev mirror guard unexpectedly passed" >&2
  exit 1
fi

if ! grep -q 'Refusing J12Z_CONTENT_MIRROR=dev in CI' "$tmp_output"; then
  echo "dev mirror guard failed for an unexpected reason" >&2
  exit 1
fi

echo "dev mirror guard refused CI dev mirror as expected"
