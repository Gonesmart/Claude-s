import numpy as np, soundfile as sf, json
SR=44100;DUR=30.6;N=int(SR*DUR);rng=np.random.default_rng(7)
O="/tmp/claude-0/s/006210051118/scratchpad/vid/"
L=json.load(open(O+"lines.json"));T=[l["start"] for l in L]
mix=np.zeros(N)
def add(sig,t,g=1.0):
    i=int(t*SR);j=min(N,i+len(sig));mix[i:j]+=g*sig[:j-i]
def env(n,a=0.005,r=0.3):
    t=np.arange(n)/SR;e=np.minimum(1,t/a)*np.exp(-t/r);return e
def tone(f,d,r=0.4,a=0.005):
    n=int(d*SR);t=np.arange(n)/SR;return np.sin(2*np.pi*f*t)*env(n,a,r)
def S(*xs):
    n=max(len(x) for x in xs);o=np.zeros(n)
    for x in xs:o[:len(x)]+=x
    return o
def noise(d):return rng.standard_normal(int(d*SR))
def lp(x,k):  # simple one-pole lowpass, k in (0,1]
    y=np.zeros_like(x);acc=0.0
    for i in range(len(x)):acc+=k*(x[i]-acc);y[i]=acc
    return y
# --- music bed: dark drone + pulse (night 0-6.4, tense day, heavier from 18.6) ---
t=np.arange(N)/SR
drone=0.16*np.sin(2*np.pi*55*t)+0.09*np.sin(2*np.pi*82.4*t+0.3)+0.05*np.sin(2*np.pi*110*t*(1+0.002*np.sin(2*np.pi*0.2*t)))
pad=0.05*np.sin(2*np.pi*164.8*t)*(0.5+0.5*np.sin(2*np.pi*0.25*t))
bed=(drone+pad)
fade=np.clip(t/1.0,0,1)*np.clip((29.2-t)/0.3,0,1)
swell=1+0.6*np.clip((t-18.6)/6,0,1)
mix+=bed*fade*swell*0.55
# pulse ticks (clock) 0.5s grid during tense parts
for x in np.arange(6.4,29.0,0.5):
    add(tone(1800,0.05,0.015)*0.6,x,0.07)
# heartbeat from 21.3
for x in np.arange(21.3,29.1,0.62 if True else 0):
    add(lp(tone(60,0.25,0.08),0.3),x,1.6);add(lp(tone(55,0.25,0.07),0.3),x+0.18,1.1)
# --- SFX ---
# doorbell ding-dong at 0.35 and 2.1
for s0 in (0.3,):
    add(S(tone(659,1.2,0.5),0.3*tone(1318,1.0,0.3)),s0,0.28);add(S(tone(523,1.6,0.6),0.3*tone(1046,1.2,0.35)),s0+0.55,0.28)
# door creak during open ~4.45-5.4
n=int(1.0*SR);tt=np.arange(n)/SR;f=320+120*np.sin(2*np.pi*1.3*tt)+40*rng.standard_normal(n).cumsum()/400
creak=np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*0.5*np.minimum(1,tt/0.05)*np.clip((1-tt)/0.2,0,1)
add(lp(creak,0.15),T[1]+0.2,0.12)
# whoosh on cuts
def whoosh(d=0.5):
    n=noise(d);e=np.sin(np.pi*np.linspace(0,1,len(n)))**2;return lp(n*e,0.08)
cuts=[T[1],T[2],T[3],T[4],T[5],T[6],T[7],T[9],T[10],T[11]]
for c in cuts: add(whoosh(),c-0.25,0.35)
# birds in morning shot
for x in (T[2]+0.3,T[2]+1.4,T[2]+2.6):
    n=int(0.12*SR);tt=np.arange(n)/SR;add(np.sin(2*np.pi*(3200+1500*tt/0.12)*tt)*env(n,0.01,0.05),x,0.08);add(np.sin(2*np.pi*(3600-900*tt/0.12)*tt)*env(n,0.01,0.05),x+0.16,0.07)
# lock click
add(lp(noise(0.04),0.6)*env(int(0.04*SR),0.001,0.01),T[5]+0.62,0.9);add(tone(2400,0.06,0.02),T[5]+0.66,0.3)
# counter ticks
for x in np.arange(T[7]+0.05,T[7]+2.3,2.3/13): add(tone(2600,0.04,0.012),x,0.18)
# impact + red flash at "one of us wasn't real"
def impact():
    n=int(1.6*SR);tt=np.arange(n)/SR;s=np.sin(2*np.pi*(90*np.exp(-tt*2)+35)*tt)*np.exp(-tt*2.2)
    return s+0.4*lp(rng.standard_normal(n),0.2)*np.exp(-tt*8)
add(impact(),T[8]-0.05,0.75)
# riser before reveal
n=int(2.0*SR);tt=np.arange(n)/SR;r=lp(rng.standard_normal(n),0.15)*(tt/2.0)**2+0.3*np.sin(2*np.pi*(200+600*(tt/2)**2)*tt)*(tt/2)**2
add(r,T[11]-1.8,0.25)
add(impact(),T[11]+1.55,0.9)
# stinger after cut to black
add(S(tone(98,2.0,0.9),0.5*tone(103.8,2.0,0.9),0.3*tone(196,1.5,0.6)),29.25,0.35)
mix=np.tanh(mix*1.2)*0.8
sf.write(O+"sfx.wav",mix.astype(np.float32),SR)
print("ok",mix.max())
