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
# telefonlar uchun oddiy yuv420p
F="$HERE/4-1-tugruqdan-keyin.mp4"
ffmpeg -v error -y -i "$HERE/out/video.mp4" -i "$F" -map 0:v -map 1:a -vf "scale=in_range=full:out_range=tv,format=yuv420p" -c:v libx264 -preset veryfast -crf 21 -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a copy -movflags +faststart "$HERE/out/final.mp4"
mv "$HERE/out/final.mp4" "$F"
