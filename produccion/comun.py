import numpy as np, soundfile as sf, json, subprocess, sys
from kokoro_onnx import Kokoro
M="/home/claude/kokoro/"; k=Kokoro(M+"kokoro-v1.0.onnx", M+"voices-v1.0.bin")
SR=48000; rng=np.random.default_rng(7)
FX={"n":"highpass=f=70,equalizer=f=180:t=q:w=1:g=2,equalizer=f=6500:t=q:w=1.5:g=-3,acompressor=threshold=-20dB:ratio=2.5:attack=15:release=180",
"e":"highpass=f=110,equalizer=f=3000:t=q:w=1:g=1.5,equalizer=f=7000:t=q:w=1.5:g=-3,acompressor=threshold=-20dB:ratio=2:attack=10:release=150,aecho=0.9:0.9:23|41:0.12|0.08",
"r":"highpass=f=250,lowpass=f=2600,aecho=0.8:0.8:180|370:0.35|0.2",
"q":"asetrate=48000*0.9,aresample=48000,atempo=1.07,highpass=f=60,lowpass=f=3400,aecho=0.85:0.8:120|260:0.25|0.14",
"g":"highpass=f=80,equalizer=f=250:t=q:w=1:g=2,equalizer=f=6000:t=q:w=1.5:g=-4,acompressor=threshold=-20dB:ratio=2:attack=12:release=160",
"b":"highpass=f=180,equalizer=f=1500:t=q:w=1:g=2,aecho=0.85:0.8:220|430:0.3|0.18"}
def voz(i,v,s,parts,fx):
    out=[]; marks=[]; pos=0
    for txt,gap in parts:
        a,sr=k.create(txt.strip("«»"),voice=v,speed=s,lang="es-419")
        nz=np.where(np.abs(a)>0.006)[0]; a=a[max(0,nz[0]-500):nz[-1]+2200].copy()
        a[:200]*=np.linspace(0,1,200); a[-1200:]*=np.linspace(1,0,1200)
        marks.append((pos/sr,(pos+len(a))/sr,txt)); out+=[a,np.zeros(int(gap*sr),a.dtype)]; pos+=len(a)+int(gap*sr)
    sf.write(f"out/voz/{i}.wav",np.concatenate(out),sr)
    subprocess.run(["ffmpeg","-v","error","-y","-i",f"out/voz/{i}.wav","-af","aresample=48000,"+FX[fx],"-ac","1",f"out/voz/{i}_48.wav"],check=True)
    return sf.read(f"out/voz/{i}_48.wav")[0],marks
def timeline(scenes):
    """scenes: [(lead, [(who, voice, speed, parts, fx, gap_after)], tail, min_len)]"""
    t=0; cuts=[]; subs=[]; clips=[]; n=0; starts=[]
    for lead,lines,tail,mn in scenes:
        cuts.append(round(t,2)); s0=t; t+=lead; st=[]
        for who,v,sp,parts,fx,gap in lines:
            a,marks=voz(f"l{n}",v,sp,parts,fx); n+=1
            clips.append((t,a,fx)); st.append((round(t,2),round(t+len(a)/SR,2)))
            for x,y,txt in marks: subs.append({"a":round(t+x,2),"b":round(t+y+.25,2),"w":who,"text":txt})
            t+=len(a)/SR+gap
        t=max(t+tail,s0+mn); starts.append(st)
    return round(t,2),cuts,subs,clips,starts

class Mix:
    def __init__(s,D): s.D=D; s.N=int(SR*D); s.t=np.arange(s.N)/SR; s.m=np.zeros((s.N,2))
    def add(s,x,at,g=1,pan=0):
        i=max(0,int(at*SR)); x=x[:max(0,s.N-i)]
        s.m[i:i+len(x),0]+=x*g*(1-max(0,pan)); s.m[i:i+len(x),1]+=x*g*(1+min(0,pan))
    def curve(s,pts): return np.interp(s.t,*zip(*pts))
    def finish(s,clips,gain):
        v=np.zeros(s.N)
        for at,a,fx in clips:
            a=a/np.abs(a).max()*gain.get(fx,.6); j=int(at*SR); v[j:j+len(a)]+=a[:s.N-j]
        key=np.clip(lp(np.abs(v),6)/.04,0,1); m=s.m*(1-.45*key)[:,None]+v[:,None]
        m*=np.interp(s.t,[0,s.D-.8,s.D],[1,1,0])[:,None]; m/=max(1,np.abs(m).max()/.95)
        sf.write("out/raw.wav",m,SR)
        subprocess.run(["ffmpeg","-v","error","-y","-i","out/raw.wav","-af","loudnorm=I=-14:TP=-1.5:LRA=11","-ar","48000","out/music.wav"],check=True)
def lp(x,hz):
    f=np.fft.rfft(x); fr=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(f/(1+(fr/hz)**4),len(x))
def noise(d,lo,hi):
    x=rng.standard_normal(int(d*SR)); x=lp(x,hi)-(lp(x,lo) if lo else 0); return x/np.abs(x).max()
def tone(f,dur,dec=None):
    tt=np.arange(int(dur*SR))/SR; x=np.sin(2*np.pi*f*tt); return x*np.exp(-tt/dec) if dec else x
def click(f=1700):
    n=int(.05*SR); x=tone(f,.05,.008)+lp(rng.standard_normal(n),4000)*np.exp(-np.arange(n)/SR/.004); return x*np.minimum(1,np.arange(n)/40)
def pad(mx,notes,a,b,g=.02,att=1.5):
    dur=b-a; tt=np.arange(int(dur*SR))/SR; x=0
    for n in notes:
        f=440*2**((n-69)/12)
        for dt in (.997,1,1.004): x=x+np.sin(2*np.pi*f*dt*tt+rng.uniform(0,6))
    att=min(att,dur/3); mx.add(x*np.interp(tt,[0,att,dur-att*.7,dur],[0,1,1,0]),a,g)
def bell(mx,n,at,g=.035,pan=0):
    f=440*2**((n-69)/12); mx.add(tone(f,2.2,.6)+.3*tone(f*2.01,2.2,.3)+.12*tone(f*3,2.2,.15),at,g,pan)
def bubble(mx,at,g=.035):
    f=rng.uniform(450,1100); tt=np.arange(int(.1*SR))/SR
    mx.add(np.sin(2*np.pi*(f*tt+2600*tt**2))*np.sin(np.pi*tt/.1)**2,at,g,rng.uniform(-.7,.7))
def breath(mx,at,d,g,lo=80,hi=700):
    x=noise(d,lo,hi); e=np.interp(np.arange(len(x))/SR,[0,d*.3,d],[0,1,0])**1.5; mx.add(x*e,at,g)
def song(mx,at,f0,f1,d,g):  # canto de ballena
    tt=np.arange(int(d*SR))/SR; f=np.interp(tt,[0,d*.6,d],[f0,f1,f0*.9])+4*np.sin(2*np.pi*4*tt); ph=np.cumsum(f)/SR
    x=np.sin(2*np.pi*ph)+.35*np.sin(4*np.pi*ph)+.12*np.sin(6*np.pi*ph); x=x*np.sin(np.pi*tt/d)**2
    mx.add(x,at,g,-.2); mx.add(x,at+.28,g*.45,.4)
def score(extra,D,cuts,subs):
    s={"FPS":30,"FORMAT":"9:16","W":1080,"H":1920,"DURATION":D,"cuts":cuts,"subs":subs,"markers":{}}; s.update(extra)
    open("score.js","w").write("(function(){const S="+json.dumps(s,ensure_ascii=False)+";if(typeof module!=='undefined')module.exports=S;else globalThis.SCORE=S;})();\n")
