import sys; sys.path.insert(0,".."); from comun import *
N=lambda p,gap=.4,s=1.0:("n","em_alex",s,p,"n",gap)
E_=lambda p,gap=.45,s=.92:("e","ef_dora",s,p,"e",gap)
R=lambda p,gap=.4:("e","ef_dora",.86,p,"r",gap)
Q=lambda p,gap=.45:("q","em_santa",.9,p,"q",gap)
D,cuts,subs,clips,st=timeline([
 (.4,[N([("Alguien en el fondo del mar sabe su nombre.",0)])],.5,4.5),
 (.3,[N([("Le tiembla la mano, pero pregunta:",0)],.35),E_([("«¿Desde cuándo me escuchas?»",0)])],.5,5.5),
 (.3,[N([("La respuesta son sus propias palabras, noche tras noche:",0)],.5),R([("«Hoy tampoco hablé con nadie.",.8),("Ojalá alguien me oyera».",0)])],.6,8),
 (.3,[E_([("«¿Por qué las guardaste?»",0)],.8),Q([("«Porque yo tampoco tengo a nadie».",0)])],.9,6),
 (.4,[E_([("«¿Dónde estás?»",0)],.8),Q([("«Abajo.",.6),("Muy abajo».",0)])],.7,5.5),
 (2.4,[Q([("«Espera.",.7),("Tengo que subir a respirar.",.7),("No apagues la luz».",0)])],1.8,9)])
mx=Mix(D); c=cuts+[D]
tapsR=[.25,.8,1.35]+[c[2]+.1+i*.5 for i in range(3)]; tapsE=[c[1]+2.4+i*.28 for i in range(8) if i!=3]
under=mx.curve([(0,0),(c[4]-.3,0),(c[4]+.3,1),(D,1)]); room=1-under
mx.add(noise(D,0,120)*(.25+under),0,.18); mx.add(noise(D,200,600)*under*(.5+.5*np.sin(2*np.pi*.21*mx.t))**2,0,.05)
mx.add(noise(D,250,900)*(.35+.65*np.maximum(0,np.sin(2*np.pi*.13*mx.t+.6))**2)*room,0,.08)
hum=sum(np.sin(2*np.pi*f*mx.t)*g for f,g in [(55,1),(110,.6),(221,.3)])*(1+.3*np.sin(2*np.pi*7*mx.t)); mx.add(hum*mx.curve([(0,.8),(c[1],.5),(c[2],.15),(D,0)]),0,.035)
for a in tapsR: mx.add(click(900),a,.24); mx.add(tone(98,.9,.22),a,.13)
for a in tapsE: mx.add(click(),a,.09,-.2)
pad(mx,[50,57,65],0,c[2]+.5); pad(mx,[46,53,62],c[2],c[3]+.5); pad(mx,[50,57,64],c[3],c[4],.022); pad(mx,[38,45],c[3]+2,c[4],.03); pad(mx,[38,45,50],c[4],D,.025)
for i,n in enumerate([74,72,69,70,65,69,62]): bell(mx,n,c[2]+.4+i*1.15,.026,(-1)**i*.35)
for i,n in enumerate([74,77,81,79]): bell(mx,n,c[3]+.3+i*1.2,.028,(-1)**i*.3)
for a in np.arange(c[4],D-1,1.7): mx.add(tone(52,.25,.07),a,.18)
for a in rng.uniform(c[5],D-.4,34):
    for i in range(int(rng.integers(1,5))): bubble(mx,a+i*.09)
breath(mx,c[5]+.1,2.4,.22,60,350); breath(mx,D-2.4,2.3,.2,60,500)
mx.finish(clips,{"e":.55,"r":.45,"q":.68})
score({"tapsR":tapsR,"tapsE":tapsE,"lines":st},D,cuts,subs); print(D,cuts)
