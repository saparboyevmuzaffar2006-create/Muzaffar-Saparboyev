#!/bin/sh
# LIB = Lemo-Opuscar kutubxonasi manzili
set -e
HERE=$(cd "$(dirname "$0")" && pwd); LIB=${LIB:-/home/user/lemomo-ai/lemo-opuscar}; export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "LIB ni kutubxona papkasiga yo'naltiring"; exit 1; }
cd "$LIB"
node core/render/events.mjs "$HERE" --size 1080x1920
"$LIB/.venv/bin/python" "$HERE/mix.py" &
node core/render/video.mjs "$HERE" --size 1080x1920 --fps 30 --workers 4 --out "$HERE/out/video.mp4"
wait
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/4-1-tugruqdan-keyin.mp4" 30
