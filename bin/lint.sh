#!/usr/bin/env bash

# usage: lint.sh <shellcheck|hadolint|actionlint|ruff|codespell|cspell> [arguments]
# runs the check of .github/workflows/lint.yml, with the same image or version
set -euo pipefail

CHECK=${1:?usage: $0 <shellcheck|hadolint|actionlint|ruff|codespell|cspell> [arguments]}
shift

cd "$(dirname "$0")/.."

command=$(sed -n "s/^ *run: \(.*$CHECK.*\)/\1/p" .github/workflows/lint.yml)
[ -n "$command" ] || { echo "no $CHECK in .github/workflows/lint.yml" >&2; exit 1; }
eval "$command $*"
