#!/bin/sh
# yig.sh 1.1 → tayyor/dars_1_1.mp4 va muqova
set -e
HERE=$(cd "$(dirname "$0")" && pwd); LIB=${LIB:-/home/user/lemomo-ai/lemo-opuscar}; D=$1; N=$(echo $D | tr . _); mkdir -p "$HERE/tayyor" "$HERE/out"
$LIB/.venv/bin/python "$HERE/ovoz.py" $D; cd "$LIB"
node core/render/still.mjs "$HERE" -1 --q d=$D --size 1080x1920 --out "$HERE/out/m_$N" >/dev/null 2>&1; cp "$HERE/out/m_$N/t_-1.jpg" "$HERE/tayyor/dars_${N}_muqova.jpg"
node core/render/video.mjs "$HERE" --q d=$D --size 1080x1920 --fps 24 --workers 4 --out "$HERE/out/$N.mp4" 2>&1 | tail -2
ffmpeg -v error -y -i "$HERE/out/$N.mp4" -i "$HERE/out/$D.wav" -map 0:v -map 1:a -vf "scale=in_range=full:out_range=tv,format=yuv420p" -af "loudnorm=I=-15:TP=-1.5:LRA=9,aresample=48000" -c:v libx264 -preset veryfast -crf 23 -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 160k -shortest -movflags +faststart "$HERE/tayyor/dars_$N.mp4"
ffprobe -v error -show_entries format=duration,size:stream=codec_name,pix_fmt,width,height,duration -of compact "$HERE/tayyor/dars_$N.mp4"
