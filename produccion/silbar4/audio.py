import sys; sys.path.insert(0,".."); from comun import *
FX["w"]="asetrate=48000*0.95,aresample=48000,atempo=1.0526,highpass=f=100,equalizer=f=3000:t=q:w=1:g=2,aecho=0.9:0.9:90:0.12"
FX["k"]="asetrate=48000*1.13,aresample=48000,atempo=0.885,highpass=f=160,aecho=0.85:0.85:160|330:0.25|0.14"
N=lambda p,gap=.4:("n","em_alex",1.03,p,"n",gap)
U=lambda p,gap=.4:("u","em_santa",.98,p,"g",gap)
K=lambda p,gap=.4:("k","ef_dora",.92,p,"k",gap)
M=lambda p,gap=.4:("a","ef_dora",.92,p,"w",gap)
B=[(81,.34),(77,.34),(79,.55),(76,.30),(74,1.0)]
D,cuts,subs,clips,st=timeline([
 (.25,[N([("Para salvar una voz, alguien tenía que perder la suya.",0)])],.4,4.2),
 (.3,[U([("«Guarde ese silbido, niña.",.35),("A usted le falta mucho por hablar con su mamá».",0)])],.35,5),
 (.35,[U([("«Cóbrese la mía».",0)])],2.9,5),
 (.35,[K([("«Papá... esa es la canción».",0)],.6),N([("Y él volvió a recordar cómo sonaba su niña.",0)])],.5,6),
 (.4,[N([("Al amanecer, don Ulpiano bajó sin voz. Pero sonreía.",0)],.55),M([("«Inés... ya estamos en casa».",0)])],.6,6),
 (.4,[N([("Desde entonces, cada noche, la montaña canta una canción de cuna.",.55),("Con voz de viejo.",0)])],3.4,8)])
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
# cueva: aire grave y gotas; afuera: viento suave, pajaros al alba, grillos de noche
mx.add(noise(D,40,160),0,mx.curve([(0,.06),(c[4]-.3,.06),(c[4]+.4,0),(D,0)]))
mx.add(noise(D,200,700)*(.4+.6*np.sin(2*np.pi*.11*mx.t+1)**2),0,mx.curve([(0,.012),(c[4]-.3,.012),(c[4]+.4,.045),(D,.05)]))
for a in np.arange(.7,c[4]-.5,1.7): bell(mx,int(rng.choice([93,96,98,100])),a+rng.uniform(0,.5),.007,rng.uniform(-.7,.7))
for a in np.arange(c[4]+.2,c[5]-.4,.8):
    p=rng.uniform(-.8,.8)
    for j in range(3): mx.add(tone(rng.uniform(2800,3800),.07,.03)*np.minimum(1,np.arange(int(.07*SR))/200),a+j*.1,.01,p)
for a in np.arange(c[5],D-.5,.55): mx.add(tone(4300,.12,.05)*np.sin(np.linspace(0,25,int(.12*SR)))**2,a,.006,.5)
pad(mx,[38,45,50],0,c[2],.026); pad(mx,[41,48,57],c[2],c[3],.022); pad(mx,[50,57,62,66],c[3],c[4],.022); pad(mx,[48,55,60,64],c[4],c[5],.026); pad(mx,[38,45,53,57],c[5],D,.028)
whistle(B[:2],.05,.05,1)
for a in np.arange(c[2],c[2]+1.3,.9): mx.add(tone(52,.3,.09),a,.15)
w=st[2][0][1]+.35
whistle(B,w,.13,1)
for i,n in enumerate([81,77,79,76,74]): bell(mx,n,w+i*.36+.1,.012,(-1)**i*.4)
for i,n in enumerate([74,78,81]): bell(mx,n+12,st[3][0][0]+i*.12,.014)
end=st[5][0][1]+.45
low=[(n-12,d*1.15) for n,d in B]
whistle(low,min(end,D-3.1),.15,1)
mx.finish(clips,{"g":.62,"k":.56,"w":.6})
score({"lines":st,"w":w,"end":min(end,D-3.1)},D,cuts,subs); print(D,cuts,w,end)
for s in subs: print(s)
