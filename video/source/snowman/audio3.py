# Builds the sound bed from real recordings only (Kenney CC0 packs + Freesound CC0), then mixes
# narration, music (ducked under the voice) and the bed.
import json,subprocess,numpy as np,os,sys
B=os.path.dirname(os.path.abspath(__file__));S=os.path.join(B,'..');SR=48000;DUR=149.6
K=S+'/sfxlib/impact-sounds/Audio/';RP=S+'/sfxlib/rpg-audio/Audio/';FS=S+'/sfxlib/fs/'
def load(f):
    raw=subprocess.run(['ffmpeg','-v','0','-i',f,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout
    return np.frombuffer(raw,np.float32).copy()
cache={}
def snd(f):
    if f not in cache:cache[f]=load(f)
    return cache[f]
bed=np.zeros(int(SR*(DUR+2)),np.float32)
def put(f,t,g=1.0,fade_out=None,maxlen=None):
    x=snd(f)
    if maxlen:x=x[:int(maxlen*SR)].copy()
    if fade_out:n=min(len(x),int(fade_out*SR));x=x.copy();x[-n:]*=np.linspace(1,0,n)
    i=int(t*SR);j=min(len(bed),i+len(x));bed[i:j]+=x[:j-i]*g
def amb(f,t0,t1,g):
    x=snd(f);n=int((t1-t0)*SR);r=np.tile(x,n//len(x)+2)[int(SR*(t0*1.7%20)):][:n].copy()
    f_=int(0.8*SR);r[:f_]*=np.linspace(0,1,f_);r[-f_:]*=np.linspace(1,0,f_);i=int(t0*SR);bed[i:i+n]+=r*g
T=[s['start'] for s in json.load(open(S+'/snow/sentences.json'))];T[0]=0
snowsteps=[K+f'footstep_snow_00{i}.ogg' for i in range(5)];wood=[K+f'footstep_wood_00{i}.ogg' for i in range(5)]
def steps(t0,t1,period,g,lib,two=False):
    t=t0;k=0
    while t<t1:
        put(lib[k%5],t,g);
        if two:put(lib[(k+2)%5],t+period*0.37,g*0.8)
        t+=period;k+=1
# ambience: wind in the night town, the forest and through the bedroom window
W=FS+'wind_blizzard.mp3'
amb(W,0,3.6,0.30);amb(W,22.0,33.3,0.22);amb(W,54.8,67.1,0.10);amb(W,71.8,83.4,0.26);amb(W,83.3,135.6,0.24);amb(W,135.5,149.3,0.16)
# whooshes on cuts
sw=[FS+'whoosh_swosh.mp3',FS+'whoosh_swipe.mp3']
cuts=[T[1],T[2],T[2]+1.4,T[2]+2.7]+T[3:44]+T[45:]
big={T[24],T[29],T[30],T[46],T[10]}
for i,c in enumerate(cuts):
    if c in big:put(FS+'whoosh_deep.mp3',c-0.25,0.55,fade_out=1.0,maxlen=2.2)
    else:put(sw[i%2],c-0.12,0.22)
# footsteps
steps(T[2]+2.7,T[3],0.45,0.35,snowsteps)            # dog walk
steps(T[3],T[4],0.6,0.35,snowsteps)                  # snowman carrying grandma
steps(T[5],T[6],0.45,0.30,snowsteps,two=True)       # people walking past
steps(T[22],T[22]+1.6,0.24,0.45,wood)                # I run into her bedroom
steps(T[27],T[29]-0.2,0.45,0.45,snowsteps,two=True)  # Noah and me in the forest (stop at the reveal)
steps(T[41],T[41]+1.5,0.5,0.45,snowsteps)            # walking toward the figure
steps(T[45],T[46],0.24,0.5,snowsteps,two=True)       # running back
steps(T[46]+1.5,T[46]+2.5,0.45,0.35,wood)            # mom walks to the door
# objects
put(K+'impactSoft_medium_001.ogg',T[2]+2.0,0.5)      # package set down
put(RP+'doorClose_1.ogg',T[8]+2.25,0.7)              # rule 2 door shuts
put(FS+'whoosh_swipe.mp3',T[14]+0.55,0.5)            # shovel swing
put(K+'impactSoft_heavy_002.ogg',T[14]+0.95,0.9);put(K+'impactMetal_light_001.ogg',T[14]+0.95,0.5);put(K+'footstep_snow_003.ogg',T[14]+1.2,0.6)
for k,dt in enumerate([1.2,1.5,2.4,2.7]):put(K+f'impactWood_light_00{k}.ogg',T[17]+dt,0.9);put(K+f'impactGlass_light_00{k}.ogg',T[17]+dt,0.25)   # knocking on the window
put(RP+'cloth1.ogg',T[18]+0.4,0.7);put(RP+'cloth3.ogg',T[18]+0.8,0.6)   # curtains
put(RP+'doorOpen_2.ogg',T[22]-0.1,0.5)
put(RP+'doorOpen_1.ogg',T[46]+0.35,0.75);put(RP+'creak1.ogg',T[46]+0.6,0.45)
for k in range(5):put(K+f'footstep_snow_00{k}.ogg',T[49]+0.3+k*0.55,0.12)  # snow crumbs off her cheek
# scare hits and heartbeats
for t,g in [(T[7],0.5),(T[9]+3.0,0.8),(T[20]+1.4,0.7),(T[26]+1.05,0.8),(T[29],0.9),(T[42]+0.75,0.6),(T[48]+0.2,0.7)]:put(K+'impactPunch_heavy_001.ogg',t,g)
for t in [T[20],T[25],T[38],T[47]]:put(FS+'heartbeats.mp3',t,0.55,fade_out=0.6)
put(K+'impactBell_heavy_002.ogg',148.95,0.45)
pk=np.max(np.abs(bed));print('bed peak',pk);bed*=0.9/max(pk,0.9)
bed=bed[:int(SR*DUR)]
bed.astype(np.float32).tofile(S+'/aud/bed.f32')
subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i',S+'/aud/bed.f32',S+'/aud/bed.wav'],check=True)
# final mix: voice (compressed), music looped & ducked under voice, sfx bed lightly ducked
fc=("[0:a]aresample=48000,rubberband=pitch=1.1225:pitchq=quality:formant=preserved:transients=smooth,apad,atrim=0:%.2f,acompressor=threshold=-20dB:ratio=3:attack=5:release=120,volume=1.0,asplit=3[v][vk1][vk2];"
    "[1:a]aresample=48000,atrim=0:%.2f,afade=t=in:d=1.5,afade=t=out:st=%.2f:d=1.2,volume=0.30[m];"
    "[m][vk1]sidechaincompress=threshold=0.04:ratio=6:attack=20:release=350[md];"
    "[2:a]volume=1.4[b];[b][vk2]sidechaincompress=threshold=0.05:ratio=2.5:attack=10:release=250[bd];"
    "[v][md][bd]amix=inputs=3:normalize=0,alimiter=limit=0.95,loudnorm=I=-14:TP=-1.2:LRA=11[out]")%(DUR,DUR,DUR-1.3)
subprocess.run(['ffmpeg','-y','-v','error','-i',S+'/snow/narration105.mp3','-i',S+'/music2/user_bg_loop.wav','-i',S+'/aud/bed.wav','-filter_complex',fc,'-map','[out]','-ar','48000','-ac','2',S+'/aud/mix.wav'],check=True)
print('ok')
