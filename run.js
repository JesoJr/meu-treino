// Treino híbrido: programa de corrida e encaixe com a musculação. Sem tela, pode ser testado sozinho.
const RLEVEL={zero:'Não corro ainda',bola:'Só jogo bola',ini:'Corro 20 a 30 min',adv:'Já corro 5 km ou mais'};
const RGOAL={base:'Fôlego e saúde','5k':'Correr 5 km','10k':'Correr 10 km'};
const RUNEX={id:'corrida',n:'Corrida',m:'quad',s:['post','gluteo','pant'],eq:[],c:0,x:[],a:'corrida',t:['Tronco alto, com leve inclinação para frente a partir dos tornozelos.','Passos curtos e rápidos, com o pé caindo perto da linha do quadril.','Cotovelos dobrados a uns 90°, ombros e mãos soltos.'],e:'Dar passos longos, com o pé caindo muito à frente do corpo.'};
// Da caminhada até 30 min seguidos: [correr, caminhar, repetições], em minutos.
const WALKRUN=[[1,1.5,8],[1.5,1.5,7],[2,1.5,6],[3,1.5,5],[4,1.5,4],[5,1.5,4],[8,2,3],[10,2,2],[12,1,2],[15,1,2],[20,0,1],[25,0,1],[30,0,1]];
const RTYPES={1:['longo'],2:['leve','longo'],3:['leve','ritmo','longo'],4:['leve','ritmo','leve','longo']};
// Futebol já é estímulo intenso: com jogo na semana, os tiros viram corrida leve.
const rtypes=r=>RTYPES[r.days].map(t=>t=='ritmo'&&r.sport?.length?'leve':t);
const START={bola:4};
const EFF={andar:'Caminhe',leve:'Corra leve: dá para conversar em frases completas',forte:'Corra forte: só saem poucas palavras',firme:'Corra firme: ritmo que você sustentaria por uns 40 min'};
const seg=(k,m)=>({k,m});
// Semana w do programa. Cresce cerca de 7% por semana e alivia a cada 4ª.
function runWeek(r,w,limits=[]){const soft=limits.includes('joelho');let lv=r.level,v=w;
  if(lv=='zero'||lv=='bola'){if(w<=WALKRUN.length)return rtypes(r).map(t=>{const[a,b,n0]=WALKRUN[w-1],n=t=='longo'&&n0>1&&r.days>1?n0+1:n0,S=[seg('andar',5)];for(let i=0;i<n;i++){S.push(seg('leve',a));if(b&&i<n-1)S.push(seg('andar',b))}S.push(seg('andar',5));return pack(n0>1?'Corrida e caminhada':'Corrida contínua','leve',S)});lv='ini';v=w-WALKRUN.length+2}
  const bl=Math.floor((v-1)/4),ps=(v-1)%4,rest=ps==3,k=(1+(bl*3+Math.min(ps,2))*.07)*(rest?.75:1),A=lv=='adv';
  const cap={base:A?60:45,'5k':A?65:50,'10k':A?90:75}[r.goal],easy=Math.round(Math.min(A?50:40,(A?35:23)*k)),long=Math.round(Math.min(cap,(A?50:28)*k));
  return rtypes(r).map(t=>{
    if(t=='leve')return pack('Corrida leve','leve',[seg('leve',easy)]);
    if(t=='longo')return pack(r.days==1?'Corrida contínua':'Corrida longa','longo',[seg('leve',long)]);
    if(soft||rest)return pack('Corrida leve','leve',[seg('leve',easy)]);
    if(!A&&v<=2)return pack('Leve com acelerações','leve',[seg('leve',easy-8),...Array.from({length:4},()=>[seg('forte',1/3),seg('andar',1.5)]).flat()]);
    if((A||r.goal=='10k')&&v%2==0){const m=Math.min(15,8+bl*2);return pack('Ritmo firme','forte',[seg('leve',10),seg('firme',m),seg('leve',3),seg('firme',m),seg('leve',6)])}
    const n=Math.min(A?7:6,4+bl),m=A?3:2,S=[seg('leve',10)];for(let i=0;i<n;i++){S.push(seg('forte',m));if(i<n-1)S.push(seg('leve',2))}S.push(seg('leve',6));return pack('Tiros','forte',S)})}
function pack(n,kind,S){return{n,kind,hard:kind!='leve',S,min:Math.round(S.reduce((a,s)=>a+s.m,0))}}
const LEG=['quad','post'];
const isLeg=d=>d.ex.filter(x=>LEG.includes(findEx(x.id)?.m)).reduce((a,x)=>a+x.sets,0)>=4;
// Distribui na semana (0=segunda). Custos: corrida dura colada em perna, dias dobrados, falta de descanso.
function schedule(days,types,sport=[],free=[],rest=2){const isS=d=>sport.includes((d+7)%7);const n=Math.min(7,days.length),legs=days.map(isLeg),R=types.length;let best=null,bc=1e9;const near=(a,b)=>(b-a+7)%7;
  const combos=(s,k)=>k?Array.from({length:7-s},(_,i)=>s+i).flatMap(x=>combos(x+1,k-1).map(c=>[x,...c])):[[]];
  for(const g of combos(0,n)){let gc=g[0]?.4*g[0]:0;for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(i!=j&&near(g[i],g[j])==1)gc+=legs[i]&&legs[j]?4:.6;
    g.forEach((d,i)=>{if(free.includes(d))gc+=1e3;if(isS(d))gc+=8+(legs[i]?8:0);if(legs[i]&&isS(d+1))gc+=5;if(legs[i]&&isS(d-1))gc+=3});
    const at=Array(7).fill(-1);g.forEach((d,i)=>at[d]=i);
    for(let c=0;c<7**R;c++){const r=[];for(let q=c,i=0;i<R;i++){r.push(q%7);q=Math.floor(q/7)}if(new Set(r).size<R)continue;let s=gc;
      for(let i=0;i<R;i++){const hard=types[i]!='leve',hw=types[i]=='longo'?.4:1,d=r[i];if(free.includes(d))s+=1e3;if(at[d]>=0)s+=7+(hard?4:0)+(legs[at[d]]?1:0);const nx=at[(d+1)%7],pv=at[(d+6)%7];if(hard&&nx>=0&&legs[nx])s+=5*hw;if(hard&&pv>=0&&legs[pv])s+=3*hw;
        if(isS(d))s+=12;if(isS(d+1)||isS(d-1))s+=hard?6:2;if(types[i]=='longo'&&d>=5&&!sport.length)s-=1.5;for(let j=0;j<R;j++)if(i!=j&&near(d,r[j])==1)s+=hard&&types[j]!='leve'?6:2}
      const busy=new Set([...g,...r,...sport]).size;if(busy==7)s+=8;if(7-busy<rest)s+=300*(rest-7+busy);if(s<bc){bc=s;best=[g,r]}}}
  const W=Array.from({length:7},()=>[]);best[0].forEach((d,i)=>W[d].push('g'+i));best[1].forEach((d,i)=>W[d].push('r'+i));sport.forEach(d=>W[d].push('b'+d));return W}
function agendaOf(c){const want=[...c.plan.days.slice(0,7).map((_,i)=>'g'+i),...rtypes(c.run).map((_,i)=>'r'+i),...(c.run.sport||[]).map(d=>'b'+d)].sort().join(),a=c.run.week;return c.run.rest!=null&&Array.isArray(a)&&a.length==7&&a.flat().sort().join()==want?a:schedule(c.plan.days,rtypes(c.run),c.run.sport,c.run.free,c.run.rest??2)}
const paceT=(min,km)=>{const s=Math.round(min*60/km);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')+' /km'};
