#!/bin/sh
# tekshir.sh 1.2 varaq.jpg → tayyor faylning kadrlari, balandligi, qora/qotgan joylari
cd "$(dirname "$0")"; F=tayyor/dars_$(echo $1 | tr . _).mp4
ffmpeg -v error -y -i $F -vf "fps=1/2.4,scale=180:-1,tile=12x4" -frames:v 1 $2 &
ffmpeg -hide_banner -i $F -vf "scale=270:-1,blackdetect=d=0.6:pix_th=0.05,freezedetect=n=0.0003:d=1.2" -af "ebur128=peak=true:framelog=quiet,silencedetect=n=-50dB:d=1.5" -f null - 2>&1 | grep -E "black_start|freeze_start|silence_start|I: |Peak:|rror" | tr -s ' ' | tr '\n' ';'; wait; echo; ffprobe -v error -show_entries format=duration,size -of compact $F
