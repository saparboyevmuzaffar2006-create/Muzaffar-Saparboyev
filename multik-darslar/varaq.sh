#!/bin/sh
# varaq.sh 1.1 chiqish_papkasi [ulush] → har kadrning bitta nuqtasi, 4 jarayonda
HERE=$(cd "$(dirname "$0")" && pwd); LIB=/home/user/lemomo-ai/lemo-opuscar; O=$2; F=${3:-.7}; mkdir -p "$O"
T=$(cd "$HERE" && node --input-type=module -e "
import fs from 'fs'; const J=JSON.parse(fs.readFileSync('dars/$1.json')); let s=fs.readFileSync('dars/$1.js','utf8'); s=s.replace(/^import.*from '\.\.\/props.*$/m,'const desk=0,door=0,bubble=0,paper=0,tick=0,lock=0,bigHeart=0,hands=0,clock=0,icon=0,card=0,glow=0,word=0,pop=0,line=0;').replace('/core/lib.js','$LIB/core/lib.js');
const E=await import('data:text/javascript,'+encodeURIComponent(s.replace(/^import.*lib.js.*$/m,'')));
J.lines.forEach((L,i)=>{const q=E.SHOTS[L.i],a=i?L.start-.12:0,b=i<J.lines.length-1?J.lines[i+1].start-.12:J.dur,W=q.reduce((x,y)=>x+(y.w||1),0);let t=a;q.forEach(x=>{const d=(b-a)*(x.w||1)/W;console.log((t+d*$F).toFixed(2).padStart(6,'0'));t+=d})})")
cd $LIB; N=$(echo "$T" | wc -l); echo "$N kadr"; echo "$T" | xargs -n $(( (N + 3) / 4 )) -P 4 node core/render/still.mjs "$HERE" --q d=$1 --size 1080x1920 --out "$O" 2>&1 | grep -v "note\|ms$" | head -20
