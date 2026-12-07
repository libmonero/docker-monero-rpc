#!/usr/bin/env bash

# usage: setup.sh [--check]
# initializes the submodules and makes build/tests/venv with the requirements of the tests
# --check only prints what is missing, and fails when something is
set -euo pipefail

cd "$(dirname "$0")/.."
VENV=build/tests/venv

# an initialized submodule is fine wherever it is, as monero-project after make update
submodules_ok() {
    local status
    status=$(git submodule status external/monero-lws external/monero-project &&
        git -C external/monero-project submodule status --recursive) && ! grep -q '^-' <<< "$status"
}

# the versions of the packages of the venv are the ones of the requirements
venv_ok() {
    "$VENV/bin/python" - tests/requirements.txt 2>/dev/null <<'EOF'
import sys
from importlib.metadata import version

for line in open(sys.argv[1]):
    name, _, pinned = line.split("#")[0].strip().partition("==")
    if name and version(name) != pinned:
        sys.exit(1)
EOF
}

if [ "${1:-}" = --check ]; then
    status=0
    submodules_ok || { echo "the submodules are not initialized"; status=1; }
    venv_ok || { echo "$VENV does not have the requirements of the tests"; status=1; }
    exit $status
fi

if ! submodules_ok; then
    for module in external/monero-lws external/monero-project; do
        [ -e "$module/.git" ] || git submodule update --init "$module"
    done
    git -C external/monero-project submodule update --init --recursive
fi

if ! venv_ok; then
    "$VENV/bin/python" -m pip --version > /dev/null 2>&1 || python3 -m venv --clear "$VENV"
    "$VENV/bin/python" -m pip install -r tests/requirements.txt
fi

# installed by hand, some of the tasks need them
for tool in docker pipx gh; do
    command -v "$tool" > /dev/null || echo "$tool is not installed"
done
echo "the environment is ready"
