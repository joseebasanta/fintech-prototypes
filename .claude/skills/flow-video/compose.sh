#!/usr/bin/env bash
# flow-video compose: one 9:16 master → four social formats, same motion in each.
#   bash compose.sh <master.mp4> <outPrefix>
# Writes <outPrefix>_9x16.mp4 (1080×1920), _4x5.mp4 (1080×1350), _1x1.mp4 (1080×1080), _16x9.mp4 (1920×1080).
# The master already frames the phone edge to edge vertically, so each format scales the whole master to the target
# height (downscaled from the 2× capture, so it stays sharp) and extends the sides with the master's own edge colour.
# (A tight crop + flat fill shows a box: the background carries the bezel's soft shadow, it isn't one flat colour.)
set -euo pipefail
M="${1:?usage: compose.sh <master.mp4> <outPrefix>}"; P="${2:?outPrefix}"
TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
ffmpeg -y -loglevel error -ss 0.3 -i "$M" -frames:v 1 "$TMP/f.png"
# Side colour: the average of the left and right 8px columns, which is what the padding has to meet.
BG=$(convert "$TMP/f.png" \( +clone -gravity west -crop 8x+0+0 \) \( -clone 0 -gravity east -crop 8x+0+0 \) -delete 0 +append -resize '1x1!' -format '%[hex:p{0,0}]' info: | cut -c1-6)
echo "side colour #$BG"

render() { # name W H
  local name=$1 W=$2 H=$3
  ffmpeg -y -loglevel error -i "$M" -vf "scale=-2:$H:flags=lanczos,pad=$W:$H:(ow-iw)/2:0:color=0x$BG,setsar=1,format=yuv420p" \
    -c:v libx264 -preset slow -crf 17 -r 60 -movflags +faststart "${P}_${name}.mp4"
  echo "${P}_${name}.mp4  ${W}x${H}"
}
cp "$M" "${P}_9x16.mp4"; echo "${P}_9x16.mp4  1080x1920"
render 4x5 1080 1350
render 1x1 1080 1080
render 16x9 1920 1080
