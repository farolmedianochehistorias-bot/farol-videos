import sys; sys.path.insert(0,".."); from comun import *
N=lambda p,gap=.4:("n","em_alex",1.02,p,"n",gap)
G_=lambda p,gap=.45:("g","em_santa",.88,p,"g",gap)
B=lambda p,gap=.45:("b","ef_dora",.95,p,"b",gap)
D,cuts,subs,clips,st=timeline([
 (.3,[N([("El barco no traía marineros.",.4),("Solo faroles.",0)])],.6,4.4),
 (.3,[G_([("«¿Quiénes son ustedes?»",0)],.7),B([("«Los que navegaron con tu luz».",0)])],.5,6),
 (.4,[N([("Había uno por cada noche que él creyó perdida.",0)])],2.2,6),
 (.4,[G_([("«Yo pensé que nadie miraba».",0)],.8),B([("«Sube.",.4),("Te espera el mar».",0)])],.6,6),
 (.4,[N([("Baltasar puso un pie en la escalera.",.5),("Y a su espalda, el faro se apagó.",0)])],1.0,6),
 (.4,[G_([("«¿Y quién lo va a encender?»",0)],.6),B([("«Mira abajo».",0)],1.0),N([("Por la arena venía alguien. Con un farol.",0)])],2.2,8)])
mx=Mix(D); c=cuts+[D]
mx.add(noise(D,250,800)*(.35+.65*np.maximum(0,np.sin(2*np.pi*.11*mx.t+.4))**2),0,.1)
mx.add(noise(D,1500,6000)*np.maximum(0,np.sin(2*np.pi*.11*mx.t+.4))**4,0,.012)
def pluck(n,at,g=.05,pan=0):
    f=440*2**((n-69)/12); x=tone(f,1.4,.3)+.5*tone(f*2,1.4,.15)+.25*tone(f*3,1.4,.08); mx.add(x,at,g,pan)
for base in (.2,c[2]+.5):
    for i,n in enumerate([62,63,66,67,69]): pluck(n,base+i*.55,.033,(-1)**i*.3)
off=st[4][0][1]-1.3
pad(mx,[38,45],0,c[2],.03); pad(mx,[50,57,62,66],c[2],c[4],.022,1.0); pad(mx,[38,45,51],c[4],c[5],.032,.8); pad(mx,[38,45,50],c[5],D,.028)
for i in range(22): bell(mx,int(rng.choice([86,90,93,95,98])),c[2]+.2+i*.16,.012,rng.uniform(-.8,.8))
for a in np.arange(c[0]+.4,c[4],2.4): breath(mx,a,2.2,.05,150,1400)
mx.add(click(500),off,.35); mx.add(tone(49,1.6,.5),off,.22)
for a in np.arange(off+.8,c[5]+3,1.2): mx.add(tone(55,.3,.09),a,.14); mx.add(tone(52,.3,.08),a+.25,.1)
def horn(at,f,d,g):
    tt=np.arange(int(d*SR))/SR; x=sum(np.sin(2*np.pi*f*h*tt)/h for h in range(1,7)); mx.add(lp(x,900)*np.interp(tt,[0,.25,d-.6,d],[0,1,1,0]),at,g)
horn(.05,110,1.5,.035); horn(D-2.2,98,2.1,.06)
for a in np.arange(st[5][1][1]+.4,D-.8,.6): mx.add(lp(noise(.12,200,1500),1500)*np.exp(-np.arange(int(.12*SR))/SR/.03),a,.05,-.4)
mx.finish(clips,{"g":.62,"b":.55})
score({"lines":st},D,cuts,subs); print(D,cuts)
