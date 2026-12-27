#!/bin/bash
# Builds the site of this checkout for the recording:  builds/site/chess_learn/
set -euo pipefail
cd "$(dirname "$(readlink -f "$0")")"
SITE=$PWD/builds/site
cd "$(git rev-parse --show-toplevel)"
ASTRO_TELEMETRY_DISABLED=1 BASE_PATH=/chess_learn/ npx astro build --outDir "$SITE/chess_learn"
echo "$SITE   ($(git log -1 --format='%h %s'))"
