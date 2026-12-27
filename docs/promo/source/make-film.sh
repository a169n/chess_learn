#!/bin/bash
# The whole film with one command. See README.md.
#   ./make-film.sh                         everything again from the screens that are there (film/assets/)
#   ./make-film.sh <site folder>           records both reviews from that build first
#   ./make-film.sh <site folder> all       records every screen from that build first
#   VERSIONS="ru:9x16" ./make-film.sh      only some versions (default: ru:9x16 kk:9x16 ru:16x9)
set -euo pipefail
cd "$(dirname "$(readlink -f "$0")")"
VERSIONS=${VERSIONS:-"ru:9x16 kk:9x16 ru:16x9"}
# engine/render.js looks for a browser even when it only measures
export CHROME_PATH=${CHROME_PATH:-$(node -p "require('@playwright/test').chromium.executablePath()")}
if [ $# -ge 1 ]; then
  [ -f "$1/chess_learn/index.html" ] || { echo "no $1/chess_learn/index.html: give the folder that HOLDS chess_learn/"; exit 1; }
  node film/record.mjs "$(readlink -f "$1")" "${2:-review-lose,review-win}"
fi
if [ ! -f audio/music.wav ] || [ film/score.js -nt audio/music.wav ] || [ audio/make.py -nt audio/music.wav ]; then python3 -I audio/make.py; fi
mkdir -p film/out; ln -sfn ../../audio/music.wav film/out/music.wav
bad=0
for v in $VERSIONS; do
  l=${v%%:*}; f=${v##*:}; n=tai-promo-$l; w=270; c=14x4
  [ "$f" = 16x9 ] && { n=$n-wide; w=480; c=8x7; }
  node film/render.mjs video "$l" "$f"
  node film/render.mjs poster "$l" "$f"
  ffmpeg -v error -y -i "out/$n.mp4" -vf "fps=2:round=up,scale=$w:-2,tile=$c:padding=6:color=white" -frames:v 1 -q:v 3 "out/$n-sheet.jpg"
  # sound within 20 ms and picture within a frame at every marker of score.js
  ln -sfn "../../out/$n.mp4" "film/out/$n.mp4"; (cd film && node engine/render.js verify "$n") || bad=1
done
ls -la out; [ $bad = 0 ] && echo "ALL DONE" || { echo "A MARKER IS OFF, read above"; exit 1; }
