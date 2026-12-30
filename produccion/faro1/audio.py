import sys; sys.path.insert(0,".."); from comun import *
N=lambda p,gap=.4:("n","em_alex",1.02,p,"n",gap)
G_=lambda p,gap=.45:("g","em_santa",.86,p,"g",gap)
B=lambda p,gap=.45:("b","ef_dora",.95,p,"b",gap)
D,cuts,subs,clips,st=timeline([
 (.4,[N([("Este faro alumbra un mar que se secó hace diez mil años.",0)])],.5,5),
 (.3,[N([("Y Baltasar, su último guardián, lo enciende cada noche.",0)],.5),G_([("«Por si acaso».",0)])],.6,6),
 (.3,[N([("Nunca ha pasado nada.",.5),("Solo arena, viento y estrellas.",0)])],.8,5.5),
 (.3,[N([("Hasta que hoy, sobre las dunas, aparecieron velas.",0)],.7),G_([("«No puede ser».",0)])],.7,6),
 (2.2,[B([("«¡Farero!",.55),("¿Todavía se puede atracar?»",0)])],.8,6),
 (.5,[G_([("«Hace diez mil años que los espero».",0)],.9),B([("«Lo sabemos.",.6),("Venimos por ti».",0)])],1.8,7)])
mx=Mix(D); c=cuts+[D]
mx.add(noise(D,250,800)*(.35+.65*np.maximum(0,np.sin(2*np.pi*.11*mx.t+.4))**2),0,.11)
mx.add(noise(D,1500,6000)*np.maximum(0,np.sin(2*np.pi*.11*mx.t+.4))**4,0,.012)
for a in rng.uniform(.2,c[3]-.3,110): mx.add(tone(4200,.06,.015)*np.sin(np.linspace(0,9,int(.06*SR)))**2,a,.006,rng.uniform(-.8,.8))
# motivo tipo cuerda pulsada, modo árabe
def pluck(n,at,g=.05,pan=0):
    f=440*2**((n-69)/12); x=tone(f,1.4,.3)+.5*tone(f*2,1.4,.15)+.25*tone(f*3,1.4,.08); mx.add(x,at,g,pan)
for base in (.3,c[1]+3.4,c[2]+.4):
    for i,n in enumerate([62,63,66,67,69]): pluck(n,base+i*.55,.035,(-1)**i*.3)
pad(mx,[38,45],0,c[3],.03); pad(mx,[38,45,51],c[3],c[4],.035,.8); pad(mx,[50,57,62,66],c[4]+1.6,D,.022); pad(mx,[38,45],c[4],D,.03)
for a in (c[1]+.2,): breath(mx,a,1.6,.12,100,2000)
def horn(at,f,d,g):
    tt=np.arange(int(d*SR))/SR; x=sum(np.sin(2*np.pi*f*h*tt)/h for h in range(1,7)); mx.add(lp(x,900)*np.interp(tt,[0,.25,d-.6,d],[0,1,1,0]),at,g)
horn(c[4]+.2,110,1.9,.07); horn(c[5]+6.0 if c[5]+6.0<D-2 else D-2.2,98,2.1,.06)
for a in [c[3]+.6,c[3]+2.2]: bell(mx,86,a,.03)
for a in np.arange(c[4],D-1.5,2.4): breath(mx,a,2.2,.06,150,1400)
for a in np.arange(c[5],D-.6,1.3): mx.add(tone(55,.3,.09),a,.16)
mx.finish(clips,{"g":.62,"b":.55})
score({"lines":st},D,cuts,subs); print(D,cuts)
