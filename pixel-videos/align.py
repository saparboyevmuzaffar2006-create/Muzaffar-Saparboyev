"""Dialog yozuvini qatorlarga ajratish: raqamli jimliklar + DP.
NeuronAI bir ovozli qatorlar orasiga doim ~0,21 s, ovoz almashganda ~0,4 s jimlik qo'yadi;
gap ichidagi pauzalar esa boshqacha uzunlikda bo'ladi. Chegaralar shunga qarab tanlanadi.
Foydalanish: python3 align.py voice/d_1.1.wav voice/script_1.1.json voice/lines_1.1.json"""
import json
import re
import sys
import wave

import numpy as np


def runs(p,th,m=.15):
    w=wave.open(p);sr=w.getframerate();x=np.abs(np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(int))
    i=np.flatnonzero(np.diff(np.concatenate([[0],(x<=th).astype(int),[0]])))
    r=[[a/sr,b/sr] for a,b in zip(i[::2],i[1::2]) if (b-a)/sr>=.05]
    o=[]
    for a,b in r:
        if o and a-o[-1][1]<.01:o[-1][1]=b
        else:o.append([a,b])
    return [tuple(q) for q in o if q[1]-q[0]>=m],len(x)/sr
def weight(t):  # raqamlar so'z bo'lib o'qiladi
    t2=re.sub(r"\d+",lambda m:"x"*(5*sum(c!='0' for c in m[0])+(4 if len(m[0])>2 else 0)),t)
    return max(4,len(t2))
def align(p,texts,voices,th=2,W=(.19,.235)):
    g,total=runs(p,th)
    lead=g[0][1] if g and g[0][0]<.05 else 0.; tail=g[-1][0] if g and g[-1][1]>total-.05 else total
    inn=[q for q in g if q[0]>lead+.05 and q[1]<tail-.05]
    c=np.array([weight(t) for t in texts],float);k=len(c)-1;m=len(inn)
    exp=c/17.3+np.array([.25*len(re.findall(r"[.!?:] ",t)) for t in texts])
    exp*=((tail-lead)-.22*k)/exp.sum()
    def seg(a,b,i): return ((b-a-exp[i])/(.12*exp[i]+.12))**2
    def pen(i,j):
        L=inn[j][1]-inn[j][0]
        if voices[i-1]!=voices[i]: return 0 if L>=.36 else 200
        return 0 if W[0]<=L<=W[1] else 6
    D=np.full((k+1,m),1e18);B=np.zeros((k+1,m),int)
    for j in range(m):D[1][j]=seg(lead,inn[j][0],0)+pen(1,j)
    for i in range(2,k+1):
        for j in range(i-1,m):
            cs=[D[i-1][q]+seg(inn[q][1],inn[j][0],i-1) for q in range(i-2,j)]
            q=int(np.argmin(cs));D[i][j]=cs[q]+pen(i,j);B[i][j]=q+i-2
    j=int(np.argmin([D[k][j]+seg(inn[j][1],tail,k) for j in range(m)]));cuts=[]
    for i in range(k,0,-1):cuts.append(j);j=B[i][j]
    cuts=cuts[::-1];L=[];st=lead
    for q in cuts:L.append({"start":round(max(0,st-.03),3),"end":round(inn[q][0]+.06,3)});st=inn[q][1]
    L.append({"start":round(max(0,st-.03),3),"end":round(min(total,tail+.06),3)})
    return L,exp


if __name__ == "__main__":
    audio, script, out = sys.argv[1:4]
    js = json.load(open(script))
    lines, exp = align(audio, [d["text"] for d in js], [d["voice_id"] for d in js])
    for l, e, d in zip(lines, exp, js):
        t = l["end"] - l["start"]
        print(f"{l['start']:7.2f} {t:5.2f} (kutilgan {e:5.2f}){' <<<' if not .75 < t / e < 1.35 else ''} {d['text'][:60]}")
    json.dump(lines, open(out, "w"), indent=0)
