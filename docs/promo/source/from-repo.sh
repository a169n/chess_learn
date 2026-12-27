#!/bin/bash
# The whole film from this checkout, all in one:
#   ./from-repo.sh           builds the site, takes over its pieces and wood, records every screen, makes the sound,
#                            renders the three versions with posters and contact sheets, measures sound and picture
#   ./from-repo.sh review    the same, but records only the two reviews (needs the other screens from an earlier run)
set -euo pipefail
cd "$(dirname "$(readlink -f "$0")")"
case "${1:-}" in ''|review) ;; *) sed -n 2,5p "$0"; exit 1 ;; esac
./build-site.sh
if [ "${1:-}" = review ]; then ./make-film.sh builds/site
else node film/build-assets.mjs; ./make-film.sh builds/site all; fi
