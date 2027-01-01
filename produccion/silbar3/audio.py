import sys; sys.path.insert(0,".."); from comun import *
FX["w"]="asetrate=48000*0.95,aresample=48000,atempo=1.0526,highpass=f=100,equalizer=f=3000:t=q:w=1:g=2,aecho=0.9:0.9:90:0.12"
N=lambda p,gap=.4:("n","em_alex",1.03,p,"n",gap)
U=lambda p,gap=.4:("u","em_santa",1.0,p,"g",gap)
I=lambda p,gap=.4:("i","ef_dora",1.03,p,"e",gap)
A=lambda p,gap=.4:("a","ef_dora",.92,p,"w",gap)
M=lambda p,gap=.4:("m","ef_dora",.88,p,"b",gap)
B=[(81,.34),(77,.34),(79,.55),(76,.30),(74,1.0)]
D,cuts,subs,clips,st=timeline([
 (.25,[N([("Quien sube a esta montaña no vuelve con la misma voz.",0)])],.4,4.2),
 (.3,[U([("«¡Niña, vuelva! ¡Su mamá no ha vuelto!».",0)],.35),I([("«Por eso voy».",0)])],.4,5),
 (.6,[N([("Por dentro, la montaña no era de piedra.",.3),("Estaba llena de voces, enrolladas como lana.",0)])],2.2,8),
 (.4,[I([("«¿Mamá?».",0)],.8),A([("«No silbes, mi niña».",0)])],.9,6),
 (.5,[M([("«Puedes llevártela.",.4),("Pero una voz se paga con otra».",0)])],.6,6),
 (.5,[N([("Inés miró el ovillo rojo.",.5),("Y juntó los labios.",0)])],2.4,6.5)])
mx=Mix(D); c=cuts+[D]
def whistle(notes,at,g,echo=0):
    t=at; f=[];env=[]
    for n,d in notes:
        k=int(d*SR); hz=440*2**((n-69)/12); tt=np.arange(k)/SR
        gl=np.minimum(1,tt/.07); prev=f[-1][-1] if f else hz*.96
        f.append(prev+(hz-prev)*gl if f else hz*(.96+.04*gl))
        env.append(np.clip(np.minimum(tt/.05,(d-tt)/.06),0,1))
    f=np.concatenate(f);env=np.concatenate(env); tt=np.arange(len(f))/SR
    f=f*(1+.008*np.sin(2*np.pi*5.5*tt)); ph=2*np.pi*np.cumsum(f)/SR
    x=(np.sin(ph)+.04*np.sin(2*ph))*env + noise(len(f)/SR+.01,700,3500)[:len(f)]*env*.05
    mx.add(x,at,g)
    if echo:
        for i,(dl,a) in enumerate([(.31,.35),(.62,.17),(.95,.08)]): mx.add(lp(x,2500),at+dl,g*a,(-1)**i*.7)
# viento afuera; dentro, aire grave y gotas
mx.add(noise(D,200,700)*(.4+.6*np.sin(2*np.pi*.11*mx.t+1)**2),0,mx.curve([(0,.07),(c[2]-.2,.07),(c[2]+.3,.015),(D,.015)]))
mx.add(noise(D,40,160),0,mx.curve([(0,0),(c[2]-.2,0),(c[2]+.5,.06),(D,.06)]))
for a in np.arange(c[2]+.7,D-2,1.7): bell(mx,int(rng.choice([93,96,98,100])),a+rng.uniform(0,.5),.008,rng.uniform(-.7,.7))
pad(mx,[45,52],0,c[2],.022); pad(mx,[50,57,61,64],c[2],c[3],.018); pad(mx,[41,48,57],c[3],c[4],.022); pad(mx,[38,45,50],c[4],c[5],.028,1.0); pad(mx,[38,45,53,57],c[5],D,.028)
# pasos
for a in np.arange(.4,c[1]-.2,.55): mx.add(lp(noise(.09,80,900),900)*np.exp(-np.arange(int(.09*SR))/SR/.025),a,.12)
# voces guardadas: silbidos pequeños en el silencio
e=st[2][0][1]
for k_,(n,dt,p) in enumerate([(88,.15,-.6),(84,.65,.5),(91,1.15,-.2),(86,1.6,.7)]): whistle([(n,.25),(n-3,.3)],e+dt,.035,1)
whistle(B[:3],c[4]+.02,.06,1)
for a in np.arange(c[4],D-2.2,1.1): mx.add(tone(52,.3,.09),a,.15); mx.add(tone(48,.3,.08),a+.24,.11)
w=st[5][0][1]+.35
whistle([(81,.5),(84,.5),(86,.6)],w,.16,0)
for k_ in (0,.5,1.0): bell(mx,81+int(k_*6),w+k_,.018)
mx.finish(clips,{"g":.62,"e":.6,"b":.6,"w":.62})
score({"lines":st,"w":w},D,cuts,subs); print(D,cuts,st,w)
for s in subs: print(s)
