import sys; sys.path.insert(0,".."); from comun import *
N=lambda p,gap=.4:("n","em_alex",1.03,p,"n",gap)
U=lambda p,gap=.4:("u","em_santa",.92,p,"g",gap)
I=lambda p,gap=.4:("i","ef_dora",1.03,p,"e",gap)
M=lambda p,gap=.4:("m","ef_dora",.78,p,"b",gap)
# silbido original: (midi, duracion)
A=[(81,.34),(84,.34),(86,.55),(84,.28),(79,.75)]
B=[(81,.34),(77,.34),(79,.55),(76,.30),(74,1.0)]
dA=sum(d for _,d in A); dB=sum(d for _,d in B)
D,cuts,subs,clips,st=timeline([
 (.25,[N([("En este pueblo está prohibido silbar de noche.",0)])],.5,3.6),
 (.7,[U([("«Cierre la ventana, niña.",.25),("Y oiga lo que oiga, no silbe».",0)],.35),I([("«¿Y por qué no?».",0)],.35),U([("«Porque le contestan».",0)])],.45,7),
 (.3,[N([("Inés no creía en cuentos. Y no podía dormir.",0)])],.35+dA+2.1,7.5),
 (dB+.9,[N([("La montaña no repitió su canción.",.35),("La terminó.",0)])],.6,7),
 (.4,[I([("«Ese final...",.35),("solo lo sabía mi mamá».",0)])],.8,5),
 (.9,[M([("«Sube, mi niña».",0)],1.0),U([("«No le haga caso».",0)])],1.4,7)])
wa=st[2][0][1]+.45; wb=cuts[3]+.45
mx=Mix(D); c=cuts+[D]
def whistle(notes,at,g,echo=0):
    t=at; f=[];env=[]
    for n,d in notes:
        k=int(d*SR); hz=440*2**((n-69)/12); tt=np.arange(k)/SR
        prev=f[-1][-1] if f else hz*.96
        gl=np.minimum(1,tt/.07); f.append(prev+(hz-prev)*gl if f else hz*(.96+.04*gl))
        env.append(np.clip(np.minimum(tt/.05,(d-tt)/.06),0,1)*.88+.12*np.clip(np.minimum(tt/.01,(d-tt)/.01),0,1))
    f=np.concatenate(f);env=np.concatenate(env); tt=np.arange(len(f))/SR
    f=f*(1+.008*np.sin(2*np.pi*5.5*tt)); ph=2*np.pi*np.cumsum(f)/SR
    x=(np.sin(ph)+.04*np.sin(2*ph))*env + noise(len(f)/SR+.01,700,3500)[:len(f)]*env*.05
    mx.add(x,at,g)
    for i,(dl,a) in enumerate(echo and [(.31,.35),(.62,.17),(.95,.08)] or []): mx.add(lp(x,2500),at+dl,g*a,(-1)**i*.7)
# viento y grillos; los grillos callan cuando contesta la montaña
mx.add(noise(D,200,700)*(.4+.6*np.sin(2*np.pi*.09*mx.t+1)**2),0,.05)
cri=mx.curve([(0,1),(wb-.3,1),(wb,0),(D,0)])
x=np.zeros(mx.N)
for a in np.arange(.15,D,.78):
    for j in range(3):
        i=int((a+j*.07)*SR); b=tone(4300,.045)*np.hanning(int(.045*SR))
        if i+len(b)<mx.N: x[i:i+len(b)]+=b
mx.add(x*cri,0,.012)
pad(mx,[45,52],0,c[2],.022); pad(mx,[45,52,59],wb,c[4],.02,1.2); pad(mx,[41,48,57],c[4],c[5],.022); pad(mx,[38,45,53,57],c[5],D,.026)
# golpes en la puerta
for k_ in (0,.22,.44): mx.add(lp(noise(.12,60,500),500)*np.exp(-np.arange(int(.12*SR))/SR/.03),c[1]+.03+k_,.35)
for a in (.05,.3): bell(mx,93,a,.012)
whistle(A,wa,.17)
whistle(B,wb,.2,1)
# latido y canto final
for a in np.arange(c[5],D-.8,1.15): mx.add(tone(52,.3,.09),a,.15); mx.add(tone(48,.3,.08),a+.24,.11)
whistle([(81,.4),(86,1.0)],st[5][1][1]+.3,.12,1)
mx.finish(clips,{"g":.62,"e":.6,"b":.6})
score({"lines":st,"wa":[wa,wa+dA],"wb":[wb,wb+dB],"A":A,"B":B},D,cuts,subs); print(D,cuts,st,wa,wb)
