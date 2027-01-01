import sys; sys.path.insert(0,".."); from comun import *
N=lambda p,gap=.4:("n","em_alex",1.03,p,"n",gap)
U=lambda p,gap=.4:("u","em_santa",.94,p,"g",gap)
I=lambda p,gap=.4:("i","ef_dora",1.03,p,"e",gap)
M=lambda p,gap=.4:("m","ef_dora",.8,p,"b",gap)
B=[(81,.34),(77,.34),(79,.55),(76,.30),(74,1.0)]            # canto de la montaña (cap. 1)
L=[(76,.45),(79,.45),(81,.8),(79,.45),(76,.45),(72,1.1)]    # canción de cuna, original
D,cuts,subs,clips,st=timeline([
 (.25,[N([("Cada casa de este pueblo le debe algo a la montaña.",0)])],.5,4.2),
 (.35,[U([("«Esa no es su mamá.",.25),("La montaña guarda lo que uno le silba».",0)],.4),I([("«¿Y usted qué le dio?».",0)])],.4,6.5),
 (.5,[U([("«La canción de cuna de mi niña.",.35),("Desde esa noche no recuerdo su voz».",0)])],2.5,8),
 (1.0,[M([("«Papá... cántame otra vez».",0)])],1.0,5),
 (.35,[I([("«¿Y mi mamá también le silbó?».",0)],.45),U([("«No.",.3),("Ella subió a recuperar una voz».",0)])],.6,6),
 (1.0,[N([("Y por la ladera empezó a bajar un hilo.",0)],.6),I([("«Rojo...",.3),("como su chal».",0)])],2.0,7.5)])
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
mx.add(noise(D,200,700)*(.4+.6*np.sin(2*np.pi*.09*mx.t+1)**2),0,.05)
cri=mx.curve([(0,1),(c[3]-.3,1),(c[3],0),(c[4],0),(c[4]+1,.8),(D,.5)])
x=np.zeros(mx.N)
for a in np.arange(.15,D,.78):
    for j in range(3):
        i=int((a+j*.07)*SR); b=tone(4300,.045)*np.hanning(int(.045*SR))
        if i+len(b)<mx.N: x[i:i+len(b)]+=b
mx.add(x*cri,0,.012)
# campanas al entrar los hilos
for k_,n in enumerate([81,84,88,86,93]): bell(mx,n,.1+k_*.3,.018,(-1)**k_*.5)
pad(mx,[45,52],0,c[2],.022); pad(mx,[41,48,57],c[2],c[3],.022); pad(mx,[38,45,50],c[3],c[4],.028,1.0); pad(mx,[45,52,59],c[4],c[5],.02); pad(mx,[38,45,53,57],c[5],D,.028)
# canción de cuna: caja de música durante el recuerdo y silbada en el silencio
def box(at,g):
    t=at
    for n,d in L: bell(mx,n+12,t,g); t+=d
box(c[2]+.2,.02)
u_end=st[2][0][1]
whistle(L[:4],u_end+.25,.09,1)
whistle(B,c[3]+.05,.07,1)
# latidos y tirones del hilo
for a in np.arange(c[5],D-.8,1.15): mx.add(tone(52,.3,.09),a,.14); mx.add(tone(48,.3,.08),a+.24,.1)
tug=[st[5][1][1]+.35+.5*k_ for k_ in range(3)]
for a in tug: mx.add(tone(98,.5,.12)+.4*tone(196,.5,.07),a,.28); bell(mx,81,a,.02)
mx.finish(clips,{"g":.62,"e":.6,"b":.6})
score({"lines":st,"tug":tug,"lull":[u_end+.25,u_end+2.4]},D,cuts,subs); print(D,cuts,st,tug)
for s in subs: print(s)
