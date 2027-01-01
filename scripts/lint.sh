#!/bin/sh
# OpenVibes lint script.
# Usage: scripts/lint.sh [--help]
set -eu
case "${1:-}" in
  -h|--help)
    echo "Usage: scripts/lint.sh"
    echo "Runs: npx prettier --check . && npx oxlint --deny-warnings"
    exit 0
    ;;
esac
npx prettier --check . && npx oxlint --deny-warnings
