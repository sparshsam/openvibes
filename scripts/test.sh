#!/bin/sh
# OpenVibes test script.
# Usage: scripts/test.sh [--help]
set -eu
case "${1:-}" in
  -h|--help)
    echo "Usage: scripts/test.sh"
    echo "Runs: npm test"
    exit 0
    ;;
esac
npm test
