import sys; sys.path.insert(0,".."); from comun import *
N=lambda p,gap=.4:("n","em_alex",1.0,p,"n",gap)
E_=lambda p,gap=.45,s=.92:("e","ef_dora",s,p,"e",gap)
Q=lambda p,gap=.45:("q","em_santa",.9,p,"q",gap)
D,cuts,subs,clips,st=timeline([
 (.6,[N([("Algo le contesta a Elisa desde el fondo del mar.",0)])],.5,4.5),
 (.3,[N([("Algo enorme, que cada tanto necesita aire.",.5),("Y que vuelve siempre.",0)])],.8,6.5),
 (.3,[N([("Un año entero, junto al cable roto, escuchándola.",0)],.5),Q([("«Buenas noches, Elisa».",0)])],.5,6),
 (.3,[N([("Pero la tormenta se apaga. Y la línea también.",0)],.45),E_([("«No te vayas.",.5),("Por favor, no te vayas».",0)])],.7,6.5),
 (2.4,[E_([("«Buenas noches.",.7),("Aquí sigo».",0)],.3,.82)],1.0,6),
 (.6,[N([("Elisa no volvió a usar el telégrafo.",.6),("No le hizo falta.",0)])],2.6,7)])
mx=Mix(D); c=cuts+[D]
tapsR=[c[2]+.5+i*.45 for i in range(5)]
tapsE=[c[3]+3.2+i*.3 for i in range(9)]
blink=[]; 
for base in (c[4]+.5,c[4]+2.6): blink+= [base,base+.4,base+.8]
spout=[c[5]+1.4+x for x in (0,.4,.8,2.6,3.0,3.4)]
under=mx.curve([(0,1),(c[3]-.3,1),(c[3]+.3,0),(D,0)])
mx.add(noise(D,0,120)*(.25+under),0,.18); mx.add(noise(D,200,600)*under*(.5+.5*np.sin(2*np.pi*.21*mx.t))**2,0,.045)
mx.add(noise(D,250,900)*(.35+.65*np.maximum(0,np.sin(2*np.pi*.13*mx.t+.6))**2)*(1-under),0,.085)
hum=sum(np.sin(2*np.pi*f*mx.t)*g for f,g in [(55,1),(110,.6),(221,.3)])*(1+.3*np.sin(2*np.pi*7*mx.t)); mx.add(hum*mx.curve([(0,0),(c[3],0),(c[3]+.3,1),(c[3]+4.5,0),(D,0)]),0,.05)
breath(mx,.1,3,.2); breath(mx,c[1]+2.6,1.8,.26,400,3000)
for a in list(rng.uniform(.2,c[3]-.5,26)):
    for i in range(int(rng.integers(1,4))): bubble(mx,a+i*.09,.028)
for a in tapsR: mx.add(click(700),a,.22); mx.add(tone(90,.9,.22),a,.13)
for a in tapsE: mx.add(click(),a,.11,-.2)
song(mx,c[1]+.5,150,230,3.2,.07); song(mx,c[2]+3.6,120,200,2.6,.06)
for a in blink: mx.add(noise(.05,800,4000),a,.04)
for a in np.arange(.5,c[4],3.9): breath(mx,a,3.0,.03,120,1800)
for a in spout: breath(mx,a,.9,.09,500,3500)
pad(mx,[50,57,65],0,c[2]+.5); pad(mx,[46,53,62],c[2],c[3]+.3); pad(mx,[45,52,60],c[3],c[4],.022); pad(mx,[38,50],c[4]+3,c[5]+1,.02); pad(mx,[50,57,62,66],c[5],D,.028)
for i,n in enumerate([74,77,81,74,77,76,72,74]): bell(mx,n,c[5]+.8+i*.75,.03,(-1)**i*.35)
song(mx,D-3.2,180,300,3.0,.06)
mx.finish(clips,{"e":.52,"q":.68})
score({"tapsR":tapsR,"tapsE":tapsE,"blink":blink,"spout":spout,"lines":st},D,cuts,subs); print(D,cuts)
