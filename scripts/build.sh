#!/bin/sh
# OpenVibes build script.
# Usage: scripts/build.sh [--help]
set -eu
case "${1:-}" in
  -h|--help)
    echo "Usage: scripts/build.sh"
    echo "Runs: npm run build"
    exit 0
    ;;
esac
npm run build
