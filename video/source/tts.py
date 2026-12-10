import soundfile as sf, numpy as np, json
from kokoro_onnx import Kokoro
K="/tmp/claude-0/s/006210051118/scratchpad/kok/"
O="/tmp/claude-0/s/006210051118/scratchpad/vid/"
k=Kokoro(K+"kokoro-v1.0.onnx",K+"voices-v1.0.bin")
N="am_michael"
lines=[
 (N,"In this town, nobody answers the doorbell after midnight.",0.35,1.0),
 (N,"Last month, Mister Hale did.",0.25,1.0),
 (N,"The next morning, he walked out smiling. Same face. Same voice.",0.35,1.05),
 (N,"But my little sister whispered...",0.15,1.0),
 ("af_nicole","He doesn't have a shadow.",0.4,0.95),
 (N,"Dad locked the door.",0.15,1.05),
 ("am_fenrir","Count every shadow on this street.",0.35,1.0),
 (N,"Forty-one neighbors. Forty shadows.",0.25,1.05),
 (N,"One of us wasn't real.",0.45,0.95),
 (N,"Dad slowly looked at me.",0.3,1.0),
 (N,"I looked down...",0.35,0.95),
 (N,"and my shadow was gone.",0.6,0.9),
]
sr=24000; out=[]; t=0.25; meta=[]
out.append(np.zeros(int(sr*0.25),dtype=np.float32))
for v,txt,gap,sp in lines:
    a,sr=k.create(txt,voice=v,speed=sp,lang="en-us")
    a=a.astype(np.float32)
    meta.append({"text":txt,"start":round(t,3),"end":round(t+len(a)/sr,3),"voice":v})
    out.append(a); t+=len(a)/sr
    out.append(np.zeros(int(sr*gap),dtype=np.float32)); t+=gap
sf.write(O+"voice.wav",np.concatenate(out),sr)
json.dump(meta,open(O+"lines.json","w"),indent=1)
print("total",round(t,2))
for m in meta: print(m["start"],m["end"],m["text"])
