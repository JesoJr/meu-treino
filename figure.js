// Boneco 3D. Cada animação tem pose A e B; mãos e pés são resolvidos por cinemática inversa.
// h=[y,z] quadril; l=inclinação do tronco em graus (0 em pé, -90 deitado de costas, 90 de bruços); c=curva do tronco alto;
// H=mão direita [x,a,b] no modo m: W mundo, S relativo ao ombro, T eixos do tronco, H relativo ao quadril; E=polo do cotovelo;
// u,f=direções de braço e antebraço; F=tornozelo; K=polo do joelho; t,s=direções de coxa e canela; ft=direção da ponta do pé.
// L sobrescreve o lado esquerdo (x positivo = para fora). p=acessórios.
const ST={F:[.13,.09,0],K:[.15,0,1]},SEAT={h:[.55,0],F:[.17,.09,.42],K:[.1,1,1]},LIE={h:[.55,0],l:-90,F:[.27,.09,.36],K:[.3,1,.6]},FLR={h:[.12,0],l:-90,F:[.15,.09,.4],K:[0,1,.2]};
const bn=['bench',0],bi=['bench',-60],st=l=>['seat',l],bar=['bar',.21],db=a=>['db',a],lev=(x,y,z)=>['lever',x,y,z],cab=(x,y,z,s)=>['cable',x,y,z,s];
const HANG={F:null,t:[0,-1,.1],s:[0,-.7,-.7]},PRESS={m:'S',E:[1,-1,.1]};
const AN={
supino:[{...LIE,E:[1,-.6,.5]},{H:[.33,1.08,-.47]},{H:[.35,.77,-.40]},[bn,bar]],
supinoF:[{...LIE,E:[.35,-.3,1]},{H:[.2,1.11,-.47]},{H:[.2,.77,-.34]},[bn,bar]],
supinoH:[{...LIE,E:[1,-.6,.5]},{H:[.2,1.1,-.48]},{H:[.42,.74,-.42]},[bn,db('x')]],
supinoInc:[{...LIE,l:-60,E:[1,-.8,.2]},{H:[.33,1.32,-.36]},{H:[.35,.99,-.25]},[bi,bar]],
supinoIncH:[{...LIE,l:-60,E:[1,-.8,.2]},{H:[.2,1.33,-.36]},{H:[.42,.95,-.28]},[bi,db('x')]],
pressMaq:[{...SEAT,l:-6,m:'S',E:[1,-.3,-.3]},{H:[.36,-.12,.12]},{H:[.26,-.08,.53]},[st(-6),lev(.5,1.7,-.25)]],
desenvMaq:[{...SEAT,l:-6,...PRESS},{H:[.36,.06,.08]},{H:[.26,.54,.06]},[st(-6),lev(.5,1.2,-.5)]],
desenvH:[{...SEAT,l:-6,...PRESS},{H:[.38,.06,.05]},{H:[.22,.55,.02]},[st(-6),db('x')]],
desenvB:[{...ST,h:[.95,0],m:'S',E:[.5,-1,.5]},{H:[.28,.02,.16]},{H:[.28,.55,.02]},[bar]],
cross:[{h:[.92,0],l:14,F:[.1,.09,.2],K:[.1,0,1],L:{F:[.1,.12,-.28]}},{u:[1,.1,-.15],f:[.9,.15,.35]},{u:[.15,-.65,.75],f:[-.4,-.45,.8]},[cab(1.15,1.95,-.3,1)]],
peck:[{...SEAT,l:-4},{u:[1,0,-.1],f:[.9,0,.5]},{u:[.3,0,1],f:[-.35,0,1]},[st(-4),lev(.25,1.75,-.1)]],
fly:[{...LIE},{u:[.2,1,.05],f:[-.1,1,.05]},{u:[1,-.05,.12],f:[.8,.65,.1]},[bn,db('z')]],
flexao:[{F:[.1,.17,-.81],K:[0,-1,0],ft:[0,-1,.15],H:[.33,.05,.5],E:[1,.3,-.8]},{h:[.443,.016],l:71.7},{h:[.234,.058],l:86},[]],
flexaoF:[{F:[.1,.17,-.81],K:[0,-1,0],ft:[0,-1,.15],H:[.17,.05,.47],E:[.15,.3,-1]},{h:[.443,.016],l:71.7},{h:[.234,.058],l:86},[]],
pike:[{F:[.12,.17,-.42],K:[0,-.4,1],ft:[0,-1,.35],H:[.28,.05,.5],E:[.8,.2,-.6]},{h:[.86,0],l:125},{h:[.76,.05],l:138},[]],
prancha:[{F:[.1,.17,-.81],K:[0,-1,0],ft:[0,-1,.15],H:[.12,.05,.8],E:[.1,-1,-.1]},{h:[.278,.053],l:83},{h:[.29,.053],l:82},[]],
dip:[{...HANG,H:[.3,1.1,.06],E:[.25,.1,-1]},{h:[1.16,0],l:8},{h:[.92,-.12],l:26},[['rails']]],
mergulho:[{F:[.12,.09,.55],K:[0,1,.3],ft:[0,.5,1],H:[.25,.47,-.3],E:[.15,0,-1]},{h:[.5,-.18],l:0},{h:[.24,-.14],l:0},[['benchX',.42,-.45]]],
puxada:[{...SEAT,m:'S',E:[.7,-1,-.1]},{l:-4,H:[.42,.47,.1]},{l:-14,H:[.4,.05,.2]},[['stool'],['rod'],cab(0,2.3,.15),['pad']]],
barraFixa:[{...HANG,H:[.38,2.2,0],E:[.7,-1,.1]},{h:[1.18,0],l:0},{h:[1.53,-.12],l:-12},[['pull',2.2]]],
supinada:[{...HANG,H:[.2,2.2,0],E:[.1,-.6,1]},{h:[1.18,0],l:0},{h:[1.53,-.14],l:-12},[['pull',2.2]]],
elevPernas:[{F:null,H:[.3,2.2,0],E:[.7,-.5,.6]},{h:[1.17,0],l:0,t:[.05,-1,.08],s:[0,-1,0]},{h:[1.17,.05],l:-14,c:16,t:[.05,.15,1],s:[0,-.75,.6]},[['pull',2.2]]],
remada:[{...ST,h:[.84,-.24],l:62,m:'S',E:[.3,1,-.7]},{H:[.28,-.54,0]},{H:[.28,-.27,-.2]},[bar]],
remadaH:[{...ST,h:[.84,-.24],l:62,m:'S',E:[.2,1,-.7]},{H:[.24,-.55,0]},{H:[.27,-.24,-.2]},[db('z')]],
serrote:[{h:[.94,-.1],l:78,F:[.18,.09,-.12],K:[.1,0,1],m:'S',E:[.1,1,-.4],L:{m:'W',H:[.2,.48,.42],E:[.4,0,-1],F:null,t:[0,-1,.02],s:[0,0,-1]}},{H:[.22,-.56,0]},{H:[.25,-.2,-.24]},[['benchL'],['db','z',1]]],
remadaBaixa:[{h:[.35,0],F:[.14,.3,.74],K:[0,1,0],ft:[0,1,.15],m:'S',E:[.2,-.3,-1]},{l:16,H:[.09,-.2,.5]},{l:-5,H:[.1,-.3,.17]},[['low'],cab(0,.65,1.35),['foot',.3,.82]]],
remadaMaq:[{...SEAT,l:4,m:'S',E:[.3,-.3,-1]},{H:[.24,-.1,.54]},{H:[.27,-.2,.14]},[['stool'],['chestpad'],lev(.3,.4,.75)]],
pulldown:[{...ST,h:[.93,-.06],l:20},{u:[.05,.4,.9],f:[0,.3,.95]},{u:[.08,-1,.12],f:[.02,-1,.2]},[['rod'],cab(0,2.15,.95)]],
invertida:[{F:[.1,.1,.85],K:[0,1,0],ft:[0,1,.3],H:[.32,.95,-.42],E:[.8,-1,.1]},{h:[.29,0],l:-77},{h:[.53,.096],l:-60},[['pull',.95,-.42]]],
lateral:[{...ST,h:[.95,0]},{u:[.18,-1,0],f:[.12,-1,.12]},{u:[1,-.06,.1],f:[1,-.1,.25]},[db('z')]],
lateralCabo:[{...ST,h:[.95,0],L:{u:[.12,-1,0],f:[.05,-1,.1]}},{u:[.1,-1,.12],f:[-.05,-1,.2]},{u:[1,-.06,.1],f:[1,-.1,.25]},[cab(-.95,.15,.15,2)]],
inverso:[{...ST,h:[.84,-.24],l:74},{u:[.1,-1,0],f:[0,-1,.05]},{u:[1,.12,.05],f:[1,-.12,.15]},[db('z')]],
facepull:[{...ST,h:[.94,-.02],l:-4,m:'S',E:[1,.15,-.3]},{H:[.06,.08,.55]},{H:[.27,.16,.2]},[cab(0,1.6,1.35)]],
roscaB:[{...ST,h:[.95,0],u:[.1,-1,.05]},{f:[.12,-1,.15]},{f:[.05,.85,.6]},[bar]],
roscaCabo:[{...ST,h:[.95,0],u:[.1,-1,.05]},{f:[.06,-1,.2]},{f:[.0,.85,.6]},[['rod'],cab(0,.12,.75)]],
martelo:[{...ST,h:[.95,0],u:[.12,-1,.03]},{f:[.08,-1,.1]},{f:[.04,.85,.6]},[db('h')]],
alternada:[{...ST,h:[.95,0],u:[.12,-1,.03]},{f:[.1,-1,.1]},{f:[.04,.85,.6]},[db('x')],1],
roscaInc:[{...SEAT,l:-35,u:[.12,-1,-.08]},{f:[.12,-1,.08]},{f:[.06,.8,.65]},[st(-35),db('x')]],
scott:[{...SEAT,l:8,u:[0,-.65,.8]},{f:[0,-.5,.88]},{f:[0,1,-.02]},[['stool'],['armpad'],lev(.32,.72,.32)]],
pushdown:[{...ST,h:[.94,-.03],l:10,u:[.08,-1,.02]},{f:[0,.35,1]},{f:[.05,-1,.12]},[['rod'],cab(0,2.15,.42)]],
frances:[{...SEAT,l:-4,u:[.06,1,.08],E:[.2,.4,1]},{f:[-.35,-.6,-.8]},{f:[-.55,1,.02]},[st(-4),['db1']]],
testa:[{...LIE,u:[.04,1,-.2],E:[0,.4,1]},{f:[0,1,-.12]},{f:[0,-.25,-1]},[bn,['bar',.15]]],
agacha:[{...ST,F:[.17,.09,0],K:[.3,0,1],m:'T',H:[.38,-.03,-.11],E:[.3,-1,-.5]},{h:[.945,0],l:4},{h:[.5,-.28],l:38},[bar]],
goblet:[{...ST,F:[.19,.09,0],K:[.4,0,1],m:'T',H:[.05,-.12,.25],E:[.4,-1,.1]},{h:[.945,0],l:2},{h:[.46,-.24],l:26},[['db1']]],
agachaL:[{...ST,F:[.17,.09,0],K:[.3,0,1],m:'S',E:[.5,-1,0]},{h:[.945,0],l:2,H:[.23,-.55,.08]},{h:[.5,-.28],l:36,H:[.18,.02,.55]},[]],
hack:[{F:[.17,.12,.35],K:[.2,.5,1],ft:[0,.2,1],l:-15,m:'T',H:[.3,.03,.1],E:[.6,-1,.3]},{h:[.88,.02]},{h:[.47,.13]},[['backpad'],['ramp']]],
legpress:[{h:[.35,-.3],l:-45,K:[.35,1,-1],ft:[0,1,-1],H:[.33,.32,-.2],E:[.5,-.3,-1]},{F:[.17,.94,.29]},{F:[.17,.66,.01]},[['back'],['sled']]],
extensora:[{...SEAT,F:null,l:-10,t:[.03,0,1],H:[.27,.52,-.02],E:[.4,0,-1]},{s:[0,-1,-.12]},{s:[0,.03,1]},[st(-10),['roll',1]]],
flexoraS:[{...SEAT,F:null,l:-14,t:[.03,.02,1],H:[.27,.52,-.02],E:[.4,0,-1]},{s:[0,-.08,1]},{s:[0,-1,-.35]},[st(-14),['roll',-1],['pad']]],
flexora:[{h:[.6,0],l:88,t:[.02,-.04,-1],H:[.27,.36,.62],E:[1,0,.2]},{s:[0,-.03,-1]},{s:[0,1,.0]},[['benchP'],['roll',-1]]],
bulgaro:[{F:[.1,.09,.3],K:[.05,0,1],m:'S',H:[.24,-.56,0],E:[.3,0,-1],l:8,L:{F:[.1,.5,-.6],K:[0,-1,1],ft:[0,-.4,-1]}},{h:[.88,0]},{h:[.53,-.05]},[['benchX',.42,-.68],db('z')]],
afundo:[{F:[.1,.09,.32],K:[.05,0,1],m:'S',H:[.24,-.56,0],E:[.3,0,-1],l:4,L:{F:[.1,.19,-.42],K:[0,-1,1],ft:[0,-.8,.6]}},{h:[.88,0]},{h:[.5,0]},[db('z')]],
afundoL:[{F:[.1,.09,.32],K:[.05,0,1],m:'S',H:[.24,-.55,.03],E:[.3,0,-1],l:4,L:{F:[.1,.19,-.42],K:[0,-1,1],ft:[0,-.8,.6]}},{h:[.88,0]},{h:[.5,0]},[]],
stiff:[{...ST,m:'S',E:[.5,0,-1]},{h:[.95,0],l:0,H:[.26,-.56,.12]},{h:[.86,-.28],l:76,H:[.26,-.56,-.06]},[bar]],
stiffH:[{...ST,m:'S',E:[.5,0,-1]},{h:[.95,0],l:0,H:[.22,-.56,.13]},{h:[.86,-.28],l:76,H:[.22,-.56,-.04]},[db('x')]],
terra:[{...ST,E:[.5,0,-1]},{h:[.54,-.3],l:60,H:[.28,.25,.13]},{h:[.95,0],l:0,H:[.28,.89,.13]},[['bar',.24]]],
deslize:[{K:[0,1,.1],ft:[0,1,.3],H:[.32,.06,-.08],E:[.6,0,-1]},{h:[.34,-.05],l:-116,F:[.13,.09,.36]},{h:[.24,-.02],l:-103,F:[.13,.09,.78]},[['towel']]],
ponte:[{F:[.15,.09,.38],K:[0,1,.2],H:[.32,.06,-.08],E:[.6,0,-1]},{h:[.12,0],l:-90},{h:[.35,-.05],l:-117},[]],
hipthrust:[{F:[.17,.09,.42],K:[.1,1,.5],m:'H',E:[.8,-.2,-.3]},{h:[.25,-.07],l:-60,H:[.3,.14,.08]},{h:[.5,.0],l:-90,H:[.3,.17,.0]},[['benchX',.38,-.52],bar]],
coice:[{h:[.93,0],l:32,F:[.1,.09,.02],K:[0,0,1],H:[.2,1.1,.62],E:[.5,-1,0]},{L:{F:null,t:[0,-1,.2],s:[0,-1,-.15],H:[.2,1.1,.62]}},{L:{F:null,t:[0,-.8,-.65],s:[0,-.75,-.75],H:[.2,1.1,.62]}},[['post',.62],['cableF',.15,.75]]],
abdutora:[{...SEAT,F:null,l:-10,s:[0,-1,.05],H:[.28,.52,-.02],E:[.4,0,-1]},{t:[.05,0,1]},{t:[.8,0,.8]},[st(-10),['kneepad']]],
pantMaq:[{K:[0,0,1],m:'S',H:[.28,.02,.14],E:[.5,-1,.2]},{h:[1.0,0],F:[.12,.14,-.03],ft:[0,.3,1]},{h:[1.13,.03],F:[.12,.27,.03],ft:[0,-.8,1]},[['step'],['shpad']]],
pantH:[{K:[0,0,1],m:'S',H:[.25,-.56,0],E:[.3,0,-1]},{h:[1.0,0],F:[.12,.14,-.03],ft:[0,.3,1]},{h:[1.13,.03],F:[.12,.27,.03],ft:[0,-.8,1]},[['step'],db('z')]],
pantL:[{K:[0,0,1],H:[.2,1.35,.5],E:[.4,-1,0]},{h:[1.0,0],F:[.12,.14,-.03],ft:[0,.3,1]},{h:[1.13,.03],F:[.12,.27,.03],ft:[0,-.8,1]},[['step'],['wall',.56]]],
pantS:[{h:[.55,0],K:[0,1,.6],H:[.16,.72,.3],E:[.6,0,-1]},{F:[.15,.13,.38],ft:[0,.3,1]},{F:[.15,.24,.42],ft:[0,-.8,1]},[['stool'],['step',.52],['pad']]],
anjo:[{h:[.13,0],l:88,t:[.05,0,-1],s:[0,0,-1],ft:[0,-.2,-1]},{u:[.25,.12,1],f:[.1,.05,1]},{u:[.45,.12,-.9],f:[.1,.05,-1]},[]],
superman:[{h:[.13,0],ft:[0,-.1,-1]},{l:88,u:[.2,-.05,1],f:[0,0,1],t:[.05,0,-1],s:[0,0,-1]},{l:80,c:-18,u:[.2,.35,1],f:[0,.3,1],t:[.05,.22,-1],s:[0,.25,-1]},[]],
supinoChao:[{...FLR,E:[1,-.5,.4]},{H:[.2,.68,-.48]},{H:[.4,.36,-.42]},[db('x')]],
supinoEl:[{h:[.92,0],l:6,F:[.1,.09,.2],K:[.1,0,1],L:{F:[.1,.12,-.28]},m:'S',E:[1,-.4,-.4]},{H:[.32,-.12,.14]},{H:[.2,-.08,.54]},[cab(.3,1.3,-.95,1)]],
remadaEl:[{...ST,h:[.92,-.05],l:6,m:'S',E:[.2,-.3,-1]},{H:[.1,-.2,.51]},{H:[.17,-.3,.12]},[cab(0,1.1,1.35)]],
puxadaEl:[{h:[.52,0],F:null,t:[.02,-1,0],s:[0,-.02,-1],l:6,m:'S',E:[.7,-1,0]},{H:[.28,.42,.24]},{H:[.32,-.02,.17]},[cab(0,2,.75)]],
remadaBag:[{...ST,h:[.84,-.24],l:62,m:'S',E:[.5,1,-.7]},{H:[.13,-.53,0]},{H:[.13,-.3,-.18]},[['bag',-.17]]],
desenvEl:[{...ST,...PRESS},{H:[.32,.03,.1]},{H:[.24,.55,.02]},[['band']]],
lateralEl:[{...ST},{u:[.18,-1,0],f:[.12,-1,.12]},{u:[1,-.06,.1],f:[1,-.1,.25]},[['band']]],
roscaEl:[{...ST,u:[.1,-1,.05]},{f:[.12,-1,.15]},{f:[.05,.85,.6]},[['band']]],
roscaBag:[{...ST,u:[-.05,-1,.08]},{f:[-.12,-1,.3]},{f:[-.12,.75,.7]},[['bag',-.17]]],
pushEl:[{...ST,h:[.94,-.03],l:10,u:[.08,-1,.02]},{f:[0,.35,1]},{f:[.05,-1,.12]},[cab(0,2.15,.42)]],
gobletBag:[{...ST,F:[.19,.09,0],K:[.4,0,1],m:'T',H:[.13,-.14,.27],E:[.8,-1,.1]},{h:[.945,0],l:2},{h:[.46,-.24],l:26},[['bag',0]]],
stiffBag:[{...ST,m:'S',E:[.5,0,-1]},{h:[.95,0],l:0,H:[.13,-.54,.15]},{h:[.86,-.28],l:76,H:[.13,-.54,-.02]},[['bag',-.17]]],
abdPolia:[{h:[.52,0],F:null,t:[.02,-1,0],s:[0,-.02,-1],m:'T',E:[.6,-1,.6]},{l:14,H:[.11,.2,.18]},{l:42,c:48,H:[.11,.2,.18]},[cab(0,2,.85)]],
crunch:[{...FLR,m:'T',H:[.15,.2,.02],E:[1,0,.3]},{c:0},{c:38},[]],
deadbug:[{h:[.12,0],l:-90,F:null,t:[.03,1,.05],s:[0,0,1],u:[.05,1,0],f:[0,1,0]},{},{u:[.05,.3,-1],f:[0,.25,-1],L:{u:[.05,1,0],f:[0,1,0],t:[0,.25,1],s:[0,.1,1]}},[]]
};
// Corrida: ciclo de 6 quadros por perna [coxa, canela, braço] em graus para frente; a outra perna fica meio ciclo atrás.
AN.corrida=[{h:[.95,0],l:9,t:[0,-1,0],s:[0,-1,0],u:[0,-1,0],f:[0,0,1]},{},{},[],0,[[25,5,-42],[5,-20,-15],[-22,-38,22],[-8,-95,26],[28,-75,4],[42,-20,-26]]];
const Fig=(()=>{
let R,S,C,B,cur,box,ph=0,last=0,play=!matchMedia('(prefers-reduced-motion:reduce)').matches,slow=0,az=.8,el=.18,ctr,dist,props,loading,want;
const V=(x,y,z)=>new THREE.Vector3(x,y,z),mix=(a,b,p)=>a.map((v,i)=>v+(b[i]-v)*p);
function slerp(a,b,p){a=a.clone().normalize();b=b.clone().normalize();const w=Math.acos(Math.max(-1,Math.min(1,a.dot(b))));if(w<.01)return b;return a.multiplyScalar(Math.sin((1-p)*w)/Math.sin(w)).add(b.multiplyScalar(Math.sin(p*w)/Math.sin(w)))}
const UA=.3,FA=.27,TH=.44,SH=.43,X=()=>V(1,0,0);
let mats,parts;
function lathe(p){return new THREE.LatheGeometry(p.map(q=>new THREE.Vector2(q[0],q[1])),20)}
function build(){
  const M=(c,r=.62)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:0});
  mats={skin:M(0xc4cbd9),steel:new THREE.MeshStandardMaterial({color:0xc3c9d2,roughness:.35,metalness:.5}),dark:M(0x1b1f2a,.7),pad:M(0x2a3040,.8),plate:M(0xffd02b,.5),m:{}};
  for(const k in MUS)mats.m[k]=M(0xc4cbd9);
  const B=new THREE.Group();parts={};
  const mesh=(g,m,par,x=0,y=0,z=0,s)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);if(s)o.scale.set(...s);o.castShadow=true;par.add(o);return o};
  const ball=new THREE.SphereGeometry(1,20,14),G=n=>{const g=new THREE.Group();parts[n]=g;B.add(g);return g};
  const lo=G('lo'),up=G('up');
  mesh(ball,mats.skin,lo,0,.02,0,[.155,.12,.105]);mesh(ball,mats.skin,lo,0,.15,0,[.13,.16,.09]);
  for(const sx of[-1,1]){mesh(ball,mats.m.gluteo,lo,.075*sx,-.03,-.065,[.085,.1,.075]);for(let i=0;i<3;i++)mesh(ball,mats.m.abd,lo,.036*sx,.07+i*.068,.075,[.034,.032,.027]);mesh(ball,mats.m.costas,lo,.04*sx,.15,-.072,[.035,.12,.025])}
  mesh(ball,mats.skin,up,0,.13,0,[.165,.17,.1]);mesh(ball,mats.skin,up,0,.26,-.01,[.15,.06,.07]);
  for(const sx of[-1,1]){const pe=mesh(ball,mats.m.peito,up,.075*sx,.17,.07,[.088,.07,.048]);pe.rotation.z=.25*sx;const la=mesh(ball,mats.m.costas,up,.1*sx,.12,-.055,[.075,.15,.055]);la.rotation.z=-.3*sx;mesh(ball,mats.m.costas,up,.065*sx,.255,-.045,[.08,.06,.05])}
  mesh(new THREE.CylinderGeometry(.05,.058,.12,16),mats.skin,up,0,.33,0);
  const hd=new THREE.Group();hd.position.set(0,.36,.01);up.add(hd);parts.hd=hd;mesh(ball,mats.skin,hd,0,.11,.01,[.082,.115,.098]);mesh(ball,mats.skin,hd,0,.06,.045,[.052,.055,.055]);
  for(const s of['R','L']){
    const u=G('u'+s),f=G('f'+s),t=G('t'+s),c=G('s'+s),ft=G('k'+s),h=G('h'+s);
    mesh(ball,mats.m.ombro,u,0,.015,0,[.068,.085,.07]);mesh(lathe([[0,0],[.045,.02],[.042,.15],[.034,UA],[0,UA+.02]]),mats.skin,u);
    mesh(ball,mats.m.biceps,u,0,.17,.022,[.036,.085,.034]);mesh(ball,mats.m.triceps,u,0,.15,-.022,[.04,.1,.036]);
    mesh(lathe([[0,-.03],[.034,-.01],[.043,.06],[.036,.14],[.023,FA-.04],[0,FA-.03]]),mats.skin,f);
    mesh(ball,mats.skin,h,0,0,0,[.034,.045,.03]);
    mesh(lathe([[0,-.02],[.078,.02],[.075,.15],[.055,.34],[.047,TH],[0,TH+.03]]),mats.skin,t);
    mesh(ball,mats.m.quad,t,.018,.2,.03,[.055,.17,.05]);mesh(ball,mats.m.quad,t,-.03,.28,.026,[.034,.09,.036]);mesh(ball,mats.m.post,t,0,.22,-.034,[.056,.16,.042]);
    mesh(ball,mats.skin,c,0,0,.012,[.045,.05,.045]);mesh(lathe([[0,-.02],[.043,0],[.046,.1],[.034,.26],[.026,SH],[0,SH+.02]]),mats.skin,c);
    mesh(ball,mats.m.pant,c,.012,.12,-.03,[.038,.1,.035]);mesh(ball,mats.m.pant,c,-.018,.11,-.028,[.032,.085,.032]);
    mesh(ball,mats.skin,ft,0,.09,-.035,[.042,.115,.035]);
  }
  return B}
function seg(g,o,dir,front){const y=dir.clone().normalize();let z=front.clone().addScaledVector(y,-front.dot(y));if(z.lengthSq()<1e-5)z=V(0,.3,1).addScaledVector(y,-V(0,.3,1).dot(y));z.normalize();const x=V().crossVectors(y,z);g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));g.position.copy(o)}
function ik(a,b,l1,l2,pole){const d=b.clone().sub(a);let L=Math.max(Math.abs(l1-l2)+.02,Math.min(l1+l2-.002,d.length()));d.normalize();const k=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-k*k)),q=pole.clone().addScaledVector(d,-pole.dot(d));if(q.lengthSq()<1e-6)q.set(0,0,1);q.normalize();return[a.clone().addScaledVector(d,k).addScaledVector(q,h),a.clone().addScaledVector(d,L)]}
const DEF={h:[.95,0],l:0,c:0,m:'W',H:[.24,.88,0],E:[.3,0,-1],F:[.13,.09,0],K:[.1,0,1],ft:null,u:null,f:null,t:null,s:null};
function side(a,k,sd){const c=a[0],o=a[k+1],b={...DEF,...c,...o};return sd=='L'?{...b,...c.L,...o.L}:b}
function pose(a,p,cy=0){
  const J={},N=side(a,0,'R'),Q=side(a,1,'R'),h=a[5]?[N.h[0]+.022*Math.sin(cy*4*Math.PI+2.6),0]:mix(N.h,Q.h,p),l=(N.l+(Q.l-N.l)*p)*Math.PI/180,c=l+(N.c+(Q.c-N.c)*p)*Math.PI/180;
  const hip=V(0,h[0],h[1]),d1=V(0,Math.cos(l),Math.sin(l)),n1=V(0,-Math.sin(l),Math.cos(l)),d2=V(0,Math.cos(c),Math.sin(c)),n2=V(0,-Math.sin(c),Math.cos(c));
  const mid=hip.clone().addScaledVector(d1,.22),sh=mid.clone().addScaledVector(d2,.28);seg(parts.lo,hip,d1,n1);seg(parts.up,mid,d2,n2);J.hip=hip;J.sh=sh;J.mid=mid;J.d=d1;J.n=n1;J.d2=d2;J.n2=n2;
  // cabeça: compensa parte da inclinação para olhar à frente
  parts.hd.rotation.x=l>.9?-.45:l>.3?-.3:l<-1.2?.15:0;
  for(const s of['R','L']){const g=s=='R'?1:-1,A=side(a,0,s),Z=side(a,1,s),q=a[4]&&s=='L'?1-p:p;if(a[5]){const x=((cy+(s=='L'?.5:0))%1)*6,k=Math.floor(x),F=a[5][k],G=a[5][(k+1)%6],an=F.map((v,i)=>(v+(G[i]-v)*(x-k))*Math.PI/180),dr=(r,x=0)=>[x,-Math.cos(r),Math.sin(r)];A.t=Z.t=dr(an[0]);A.s=Z.s=dr(an[1]);A.u=Z.u=dr(an[2],.16);A.f=Z.f=dr(an[2]+1.65,-.22)}
    const v=(k,f=1)=>A[k]&&Z[k]?V(...mix(A[k],Z[k],q)).multiply(V(g,1,1)):null,sl=k=>slerp(V(...A[k]),V(...Z[k]),q).multiply(V(g,1,1));
    const S0=sh.clone().add(V(.185*g,-.0,0)),pole=v('E');let e,w;
    if(A.u){const u=sl('u');e=S0.clone().addScaledVector(u.normalize(),UA);w=e.clone().addScaledVector(sl('f').normalize(),FA)}
    else{const H=v('H');let T;if(A.m=='W')T=H;else if(A.m=='S')T=V(H.x,sh.y+H.y,sh.z+H.z);else if(A.m=='H')T=V(H.x,hip.y+H.y,hip.z+H.z);else T=V(H.x,0,0).add(sh).addScaledVector(d2,H.y).addScaledVector(n2,H.z);[e,w]=ik(S0,T,UA,FA,pole)}
    const du=e.clone().sub(S0),df=w.clone().sub(e),un=du.clone().normalize(),bf=df.clone().normalize();bf.addScaledVector(un,-bf.dot(un)).addScaledVector(pole.clone().normalize(),-.25);
    seg(parts['u'+s],S0,du,bf);seg(parts['f'+s],e,df,bf);seg(parts['h'+s],w,df,bf);
    const H0=hip.clone().add(V(.09*g,-.01,0));let k,an;
    if(A.t){k=H0.clone().addScaledVector(sl('t').normalize(),TH);an=k.clone().addScaledVector(sl('s').normalize(),SH)}else[k,an]=ik(H0,v('F'),TH,SH,v('K'));
    const dt=k.clone().sub(H0),ds=an.clone().sub(k);let fr=V().crossVectors(dt,X()),fs=V().crossVectors(ds,X());
    seg(parts['t'+s],H0,dt,fr);seg(parts['s'+s],k,ds,fs);
    const toe=A.ft?v('ft'):A.t?fs.clone().normalize().addScaledVector(ds.clone().normalize(),.35):V(.12*g,0,1),upv=V().crossVectors(X(),toe);seg(parts['k'+s],an,toe,upv);
    J['e'+s]=e;J['w'+s]=w;J['k'+s]=k;J['a'+s]=an;J['f'+s]=df.clone().normalize();J['toe'+s]=toe.normalize()}
  return J}
function cyl(r,m,par){const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,1,14),m);o.castShadow=true;par.add(o);return o}
function span(o,a,b){const d=b.clone().sub(a);o.position.copy(a).addScaledVector(d,.5);o.scale.y=Math.max(.001,d.length());o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())}
function bx(par,m,s,p,rx=0){const o=new THREE.Mesh(new THREE.BoxGeometry(...s),m);o.position.set(...p);o.rotation.x=rx;o.castShadow=o.receiveShadow=true;par.add(o);return o}
function disc(par,r,w,m,x){const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,w,28),m);o.rotation.z=Math.PI/2;o.position.x=x;o.castShadow=true;par.add(o);return o}
// Cria os acessórios e devolve funções que os atualizam a cada quadro.
function gear(list,J0,g){const up=[],{steel,dark,pad,plate}=mats,two=f=>['R','L'].forEach((s,i)=>f(s,i?-1:1)),D=Math.PI/180;
  const legs=(x,z,y)=>{for(const sx of[-1,1]){bx(g,dark,[.04,y,.04],[sx*x,y/2,z])}},backR=(deg,y,z)=>{const r=deg*D,d=V(0,Math.cos(r),Math.sin(r)),n=V(0,-Math.sin(r),Math.cos(r)),c=V(0,y,z).addScaledVector(d,.3).addScaledVector(n,-.15);bx(g,pad,[.3,.68,.07],[0,c.y,c.z],r)};
  for(const[k,a,b,c,e]of list){
    if(k=='bar'){const o=new THREE.Group();g.add(o);disc(o,.013,2,steel,0);for(const s of[-1,1]){disc(o,a,.045,plate,.74*s);disc(o,a*.72,.04,dark,.79*s)}up.push(J=>{o.position.copy(J.wR).add(J.wL).multiplyScalar(.5);o.position.x=0})}
    if(k=='rod'){const o=new THREE.Group();g.add(o);disc(o,.014,Math.max(.4,Math.abs(J0.wR.x)*2+.16),steel,0);up.push(J=>{o.position.copy(J.wR).add(J.wL).multiplyScalar(.5)})}
    if(k=='db')two((s,i)=>{if(b&&s=='L')return;const o=new THREE.Group();g.add(o);disc(o,.014,.2,steel,0);for(const q of[-1,1])disc(o,.058,.075,plate,.095*q);up.push(J=>{o.position.copy(J['w'+s]);if(a=='h'){o.quaternion.setFromUnitVectors(X(),V().crossVectors(J['f'+s],X()).normalize())}else o.rotation.set(0,a=='z'?Math.PI/2:0,0)})});
    if(k=='db1'){const o=new THREE.Group();g.add(o);disc(o,.017,.24,steel,0);for(const q of[-1,1])disc(o,.075,.085,plate,.12*q);o.rotation.z=Math.PI/2;up.push(J=>o.position.copy(J.wR).add(J.wL).multiplyScalar(.5))}
    if(k=='bench'){if(a==0){bx(g,pad,[.3,.08,1.2],[0,.4,-.32]);legs(.1,.15,.38);legs(.1,-.8,.38)}else{bx(g,pad,[.32,.08,.4],[0,.4,.06]);backR(a,.55,0);legs(.1,.15,.38);legs(.1,-.42,.6)}}
    if(k=='seat'){bx(g,pad,[.36,.08,.42],[0,.42,.08]);backR(a,.55,0);legs(.13,.2,.4);legs(.13,-.12,.4)}
    if(k=='stool'){bx(g,pad,[.34,.08,.34],[0,.42,.02]);legs(.12,.1,.4);legs(.12,-.08,.4)}
    if(k=='low'){bx(g,pad,[.32,.07,.5],[0,.22,.02]);bx(g,dark,[.1,.18,1.3],[0,.09,.6])}
    if(k=='foot')two((s,i)=>bx(g,dark,[.16,.3,.03],[i*.14,a,b+.03],-.15));
    if(k=='benchX'){bx(g,pad,[1,.08,.28],[0,a,b]);for(const q of[-1,1])bx(g,dark,[.05,a,.2],[q*.4,a/2,b])}
    if(k=='benchL'){bx(g,pad,[.26,.08,1.1],[-.13,.41,0]);bx(g,dark,[.2,.38,.05],[-.13,.19,.4]);bx(g,dark,[.2,.38,.05],[-.13,.19,-.4])}
    if(k=='benchP'){bx(g,pad,[.34,.08,1.0],[0,.45,.2]);legs(.12,.6,.42);legs(.12,-.2,.42)}
    if(k=='back'){backR(-45,.35,-.3);bx(g,pad,[.36,.08,.3],[0,.22,-.2],-.3);bx(g,dark,[.3,.18,.5],[0,.09,-.35])}
    if(k=='backpad'){const o=bx(g,pad,[.36,.8,.07],[0,0,0]);up.push(J=>{const p=J.hip.clone().addScaledVector(J.d,.25).addScaledVector(J.n,-.16);o.position.copy(p);o.rotation.x=-15*D});for(const s of[-1,1]){const r=cyl(.022,steel,g);span(r,V(.24*s,.05,.12),V(.24*s,1.75,-.34))}}
    if(k=='ramp')bx(g,dark,[.6,.05,.42],[0,.03,.45],.15);
    if(k=='sled'){const o=bx(g,steel,[.6,.42,.04],[0,0,0],-Math.PI/4+Math.PI/2);o.rotation.x=-Math.PI*.25;up.push(J=>{o.position.set(0,J.aR.y,J.aR.z).add(V(0,.11,.0)).add(V(0,.0,.09))});for(const s of[-1,1]){const r=cyl(.022,dark,g);span(r,V(.36*s,.1,-.42),V(.36*s,1.25,.72));const w=disc(g,.2,.05,plate,.42*s);up.push(J=>{w.position.y=J.aR.y+.1;w.position.z=J.aR.z+.12})}}
    if(k=='rails')for(const s of[-1,1]){const r=cyl(.02,steel,g);span(r,V(.3*s,1.06,-.35),V(.3*s,1.06,.4));for(const z of[-.35,.4]){const q=cyl(.02,dark,g);span(q,V(.3*s,0,z),V(.3*s,1.06,z))}}
    if(k=='pull'){const r=cyl(.017,steel,g);span(r,V(-.75,a,b||0),V(.75,a,b||0));for(const s of[-1,1]){const q=cyl(.025,dark,g);span(q,V(.75*s,0,b||0),V(.75*s,a,b||0))}}
    if(k=='lever')two((s,i)=>{const o=cyl(.02,steel,g),h=cyl(.022,dark,g);up.push(J=>{const w=J['w'+s];span(o,V(a*i,b,c),w);span(h,w.clone().add(V(0,-.06,0)),w.clone().add(V(0,.06,0)))})});
    if(k=='cable'){const src=e==1?['R','L']:[e==2?'R':'M'];src.forEach(s=>{const o=cyl(.006,dark,g),i=s=='L'?-1:1,top=V(a*i,b,c),t=cyl(.03,steel,g),mz=e?c:c+.06;span(t,V(a*i,0,mz),V(a*i,Math.max(b+.1,1.2),mz));disc(g,.05,.03,plate,a*i).position.set(a*i,b,c);up.push(J=>span(o,top,s=='M'?J.wR.clone().add(J.wL).multiplyScalar(.5):J['w'+s]))})}
    if(k=='band')two(s=>{const o=cyl(.009,plate,g);up.push(J=>span(o,J['a'+s].clone().setY(.02).add(V(0,0,.05)),J['w'+s]))});
    if(k=='bag'){const o=new THREE.Group();g.add(o);const q=new THREE.Mesh(new THREE.SphereGeometry(1,20,14),plate);q.scale.set(.16,.2,.1);q.castShadow=true;o.add(q);bx(o,dark,[.2,.14,.05],[0,-.05,.085]);up.push(J=>o.position.copy(J.wR).add(J.wL).multiplyScalar(.5).add(V(0,a,0)))}
    if(k=='cableF'){const o=cyl(.006,dark,g);up.push(J=>span(o,V(-.09,a,b),J.aL))}
    if(k=='post'){const o=cyl(.02,steel,g);span(o,V(-.3,1.1,a),V(.3,1.1,a));for(const s of[-1,1]){const q=cyl(.025,dark,g);span(q,V(.3*s,0,a),V(.3*s,1.6,a))}}
    if(k=='wall')bx(g,pad,[1.1,2,.05],[0,1,a]);
    if(k=='step')bx(g,dark,[.6,.08,.24],[0,.04,a||.15]);
    if(k=='towel')two(s=>{const o=bx(g,plate,[.14,.02,.2],[0,0,0]);up.push(J=>o.position.set(J['a'+s].x,.012,J['a'+s].z))});
    if(k=='shpad')two((s,i)=>{const o=bx(g,pad,[.13,.07,.26],[0,0,0]),q=cyl(.02,steel,g);up.push(J=>{o.position.set(.2*i,J.sh.y+.085,J.sh.z);span(q,V(.2*i,J.sh.y+.085,J.sh.z-.1),V(.2*i,J.sh.y+.1,-.45))})});
    if(k=='chestpad'){bx(g,pad,[.26,.4,.07],[0,.95,.19]);bx(g,dark,[.06,.75,.06],[0,.38,.25])}
    if(k=='armpad'){bx(g,pad,[.5,.07,.34],[0,.8,.26],.72);bx(g,dark,[.07,.72,.07],[0,.36,.32])}
    if(k=='pad'){const o=disc(g,.055,.5,pad,0);up.push(J=>o.position.copy(J.hip).lerp(J.kR.clone().setX(0),.78).add(V(0,.115,0)))}
    if(k=='roll'){const o=disc(g,.05,.42,pad,0);up.push(J=>{const f=V().crossVectors(J.aR.clone().sub(J.kR).normalize(),X());o.position.copy(J.aR).lerp(J.kR,.12).setX(0).addScaledVector(f,.085*a)})}
    if(k=='kneepad')two((s,i)=>{const o=bx(g,pad,[.05,.16,.2],[0,0,0]);up.push(J=>o.position.copy(J['k'+s]).add(V(.085*i,0,-.05)))});
  }
  return J=>up.forEach(f=>f(J))}
function init(){
  R=new THREE.WebGLRenderer({antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio||1,2));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.outputEncoding=THREE.sRGBEncoding;
  S=new THREE.Scene();C=new THREE.PerspectiveCamera(32,1,.1,30);S.add(new THREE.HemisphereLight(0xffffff,0x4060b8,.5));
  const k=new THREE.DirectionalLight(0xffffff,.78);k.position.set(2,4,2.5);k.castShadow=true;k.shadow.mapSize.set(1024,1024);k.shadow.radius=4;Object.assign(k.shadow.camera,{left:-1.8,right:1.8,top:2.4,bottom:-1.4,near:.5,far:9});k.shadow.normalBias=.03;S.add(k);
  const r=new THREE.DirectionalLight(0xffffff,.25);r.position.set(-3,2,-3);S.add(r);
  const f=new THREE.Mesh(new THREE.CircleGeometry(12,40),new THREE.ShadowMaterial({opacity:.26}));f.rotation.x=-Math.PI/2;f.receiveShadow=true;S.add(f);
  B=build();S.add(B);
  const el0=R.domElement;let d=null;el0.style.touchAction='pan-y';
  el0.addEventListener('pointerdown',e=>{d=[e.clientX,e.clientY];el0.setPointerCapture(e.pointerId)});
  el0.addEventListener('pointermove',e=>{if(!d)return;az-=(e.clientX-d[0])*.011;el=Math.max(-.05,Math.min(1.2,el+(e.clientY-d[1])*.006));d=[e.clientX,e.clientY];draw()});
  for(const n of['pointerup','pointercancel'])el0.addEventListener(n,()=>d=null);
}
function show(ex){cur=ex;const a=AN[ex.a];if(props)S.remove(props);props=new THREE.Group();S.add(props);
  for(const k in MUS)mats.m[k].color.set(k==ex.m?0xff2a10:ex.s.includes(k)?0xff9a78:0xc4cbd9);
  const J=pose(a,0),J2=pose(a,1);props.up=gear(a[3],J,props);
  const bb=new THREE.Box3();for(const j of[J,J2])for(const k of['hip','sh','wR','wL','kR','kL','aR','aL'])bb.expandByPoint(j[k]);for(const j of[J,J2])bb.expandByPoint(j.sh.clone().addScaledVector(j.d2,.3));if(a[3].some(q=>q[0]=='bar'))for(const j of[J,J2])bb.expandByPoint(j.wR.clone().add(V(.35,.2,0))).expandByPoint(j.wL.clone().add(V(-.35,-.2,0)));bb.expandByScalar(.1);bb.min.y=0;
  ctr=bb.getCenter(V());dist=bb.getSize(V()).length()/2;az=['supino','fly','testa','flex','pike','pran','merg','inver','deslize','ponte','hipth','crunch','deadb','supinoChao','anjo','superman','legp'].some(q=>ex.a.startsWith(q))?1.05:['lateral','inverso','cross','abdutora','peck','facepull'].some(q=>ex.a.startsWith(q))?.35:.8;if(ex.a=='corrida')az=1.15;if(ex.a=='coice')az=-1;if(['pantMaq','pantH','pantL','stiff','stiffH','remada','remadaH','frances','pushdown','remadaMaq','stiffBag','remadaBag','remadaEl','puxadaEl','pushEl'].includes(ex.a))az=2.2;if(ex.m=='costas'&&['puxada','barraFixa'].includes(ex.a))az=2.5;el=.18;ph=0}
function draw(){if(!R||!cur||!box)return;const p=(1-Math.cos(ph*Math.PI*2))/2,J=pose(AN[cur.a],p,ph);props.up(J);
  const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;if(R._w!=w||R._h!=h){R.setSize(w,h);R._w=w;R._h=h}
  C.aspect=w/h;const fv=C.fov*Math.PI/360,fh=Math.atan(Math.tan(fv)*C.aspect),D=dist*.98/Math.sin(Math.min(fv,fh));
  C.position.set(ctr.x+Math.sin(az)*Math.cos(el)*D,ctr.y+Math.sin(el)*D,ctr.z+Math.cos(az)*Math.cos(el)*D);C.lookAt(ctr);C.updateProjectionMatrix();R.render(S,C)}
function loop(t){requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000);last=t;if(!box||!box.isConnected||document.hidden||!play)return;ph=(ph+dt/(AN[cur.a][5]?slow?2.6:.78:slow?6.5:3.4))%1;draw()}
function load(){return loading||(loading=new Promise((ok,no)=>{const s=document.createElement('script');s.src='three.min.js';s.onload=()=>{try{init();requestAnimationFrame(loop);ok()}catch(e){no(e)}};s.onerror=no;document.head.append(s)}))}
return{async mount(b,ex){if(!b)return box=null;want=[b,ex];try{await load()}catch(e){b.classList.add('no3d');return}
    if(want[0]!=b||!b.isConnected)return;b.classList.add('on');b.prepend(R.domElement);box=b;R._w=0;if(cur!=ex)show(ex);draw()},
  toggle(){play=!play;return play},slow(){slow=!slow;return slow},view(v){az={frente:0,lado:Math.PI/2,tras:Math.PI}[v];el=.12;draw()},at(p){ph=p;draw()},get play(){return play},get slowOn(){return slow}}
})();
