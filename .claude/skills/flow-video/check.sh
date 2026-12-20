#!/usr/bin/env bash
# flow-video check: duration, a 1fps contact sheet to read, and the capture-gap check.
#   bash check.sh <outDir>        (the folder recorder.cjs wrote: master.mp4 + list.txt + frames/)
set -euo pipefail
OUT="${1:?usage: check.sh <outDir>}"
M="$OUT/master.mp4"
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$M")
echo "duration: ${DUR}s"
# Contact sheet: one frame per second, 10 per row. Read it: every beat should be legible and in order.
ffmpeg -y -loglevel error -i "$M" -vf "fps=1,scale=200:-1,tile=10x$(( ( ${DUR%.*} + 10 ) / 10 ))" -frames:v 1 "$OUT/contact.png"
echo "contact sheet: $OUT/contact.png"
# Gap check: the screencast only sends a frame when something changes. A long gap where the picture changed a lot
# means motion was skipped (a jump in the video). Gaps on still screens are fine.
python3 - "$OUT/list.txt" <<'EOF'
import subprocess, sys
lines = open(sys.argv[1]).read().split('\n')
files = [l[6:-1] for l in lines if l.startswith('file')]
durs = [float(l.split()[1]) for l in lines if l.startswith('duration')]
t, bad = 0.0, 0
for i, d in enumerate(durs):
    if d > 0.3:
        r = subprocess.run(['compare', '-metric', 'AE', '-fuzz', '3%', files[i], files[i + 1], 'null:'], capture_output=True, text=True)
        px = int(float(r.stderr.split()[0]))
        if px > 8000:
            bad += 1
            print(f"  look at {t:.2f}s: {d:.2f}s gap, {px} px changed (scrub this moment; small counts are just the tap circle)")
    t += d
print('gap check: clean' if not bad else f'gap check: {bad} moment(s) to look at')
EOF
