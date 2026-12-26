// Monta o treino a partir do perfil. Sem tela: pode ser testado sozinho.
const GOAL={hiper:{n:'Ganhar massa',c:[6,10,120],i:[10,15,75],v:1},forca:{n:'Ganhar força',c:[3,6,180],i:[8,12,90],v:.8},defin:{n:'Perder gordura',c:[8,12,90],i:[12,15,60],v:.85},resist:{n:'Condicionamento',c:[12,20,60],i:[15,20,45],v:.8}};
const LEVEL={ini:['Menos de 6 meses',8],int:['6 meses a 2 anos',12],adv:['Mais de 2 anos',16]};
const SPLIT={auto:'Automática',full:'Corpo inteiro',ul:'Superior e inferior',ppl:'Empurrar, puxar, pernas'};
const SHARE={peito:1,costas:1.1,quad:1,post:.8,ombro:.75,biceps:.6,triceps:.6,gluteo:.5,pant:.6,abd:.6};
const T={full:['Corpo inteiro','quad peito costas post ombro gluteo biceps triceps pant abd'],up:['Superior','peito costas ombro biceps triceps'],low:['Inferior','quad post gluteo pant abd'],push:['Empurrar','peito ombro triceps'],pull:['Puxar','costas biceps abd'],legs:['Pernas','quad post gluteo pant']};
const estMin=ex=>Math.round((300+ex.reduce((s,e)=>s+e.sets*(45+e.rest)+60,0))/60);
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
function noise(id,seed){let h=seed*7919+17;for(const c of id)h=(h*31+c.charCodeAt(0))>>>0;return(h%1000)/1000}
function targets(p){const t={};for(const m in MUS){let v=LEVEL[p.level][1]*SHARE[m]*GOAL[p.goal].v;if(p.legs=='less'&&['quad','post','gluteo','pant'].includes(m))v*=.8;v*=p.focus.includes(m)?1.5:p.focus.length?.9:1;t[m]=Math.max(3,Math.round(v))}return t}
const equipAt=(p,at)=>(at||(p.place=='home'?'home':'gym'))=='home'?p.home||[]:p.equip;
function fits(e,p,ban=[],at){const E=equipAt(p,at);return e.eq.every(q=>E.includes(q))&&!e.x.some(j=>p.limits.includes(j))&&!ban.includes(e.id)}
function dose(e,p){const g=GOAL[p.goal],d=e.c?g.c:g.i;if(e.sec)return{lo:30,hi:60,rest:60};if(!e.eq.length||e.eq.includes('elastico')||e.eq.includes('mochila'))return{lo:Math.max(8,d[0]),hi:Math.max(15,d[1]+5),rest:Math.min(d[2],90)};return{lo:e.m=='pant'||e.m=='abd'?Math.max(10,d[0]):d[0],hi:e.m=='pant'||e.m=='abd'?Math.max(15,d[1]):d[1],rest:d[2]}}
function weekVol(days){const v={};for(const m in MUS)v[m]=0;for(const d of days)for(const x of d.ex){const e=findEx(x.id);if(!e)continue;v[e.m]+=x.sets;for(const s of e.s)v[s]+=x.sets/2}return v}
let findEx=id=>EX.find(e=>e.id==id);
function buildPlan(p,ban=[],seed=0){
  const n=p.days,auto={1:'full',2:'full',3:'full',4:'ul'}[n];
  const pull=['gym','home'].filter(a=>p.place=='both'||a==(p.place=='home'?'home':'gym')).every(a=>EX.some(e=>e.m=='costas'&&e.eq.length&&fits(e,p,ban,a)));
  let keys;const sp=p.split=='auto'?(pull?auto:'full'):p.split;
  if(sp=='full')keys=Array(n).fill('full');
  else if(sp=='ul')keys=Array.from({length:n},(_,i)=>i%2?'low':'up');
  else if(n==5)keys=['up','low','push','pull','legs'];
  else keys=Array.from({length:n},(_,i)=>['push','pull','legs'][i%3]);
  const tgt=targets(p),used={},miss=[],cnt={},tot={};keys.forEach(k=>tot[k]=(tot[k]||0)+1);
  const days=keys.map(k=>{cnt[k]=(cnt[k]||0)+1;return{id:uid(),k,name:T[k][0]+(tot[k]>1?' '+'ABCDEF'[cnt[k]-1]:''),ex:[]}});
  // Local de cada dia: os dias em casa ficam espalhados na semana.
  const hd=p.place=='home'?n:p.place=='both'?Math.min(n-1,Math.max(1,p.homeDays||1)):0;days.forEach((d,i)=>d.place=Math.floor((i+1)*hd/n)>Math.floor(i*hd/n)?'home':'gym');
  const choose=(m,d,i,pick)=>{const all=EX.filter(e=>e.m==m),sc=e=>-.3*all.indexOf(e)+(e.c?(['biceps','triceps'].includes(m)?-1:i?-.5:2):0)+(p.goal=='forca'&&e.c&&e.eq.includes('barra')?1.5:0)-(used[e.id]||0)*3+noise(e.id,seed)*(seed?3:.2)-(!e.eq.length&&equipAt(p,d.place).length?2:0);
    return all.filter(e=>fits(e,p,ban,d.place)&&!pick.includes(e)&&!d.ex.some(x=>x.id==e.id)).sort((a,b)=>sc(b)-sc(a))[0]};
  Object.keys(MUS).sort((a,b)=>SHARE[b]-SHARE[a]).forEach((m,mi)=>{
    let D=days.filter(d=>T[d.k][1].split(' ').includes(m));if(!D.length)return;
    if(tgt[m]/D.length<2.5){const k=Math.max(1,Math.round(tgt[m]/3)),off=mi%D.length;D=Array.from({length:Math.min(k,D.length)},(_,i)=>D[(off+Math.floor(i*D.length/k))%D.length])}
    const per=tgt[m]/D.length;
    for(const d of D){
      const want=per<=4?1:per<=8?2:3,pick=[];
      for(let i=0;i<want;i++){const e=choose(m,d,i,pick);if(!e)break;pick.push(e);used[e.id]=(used[e.id]||0)+1}
      if(!pick.length){if(!miss.includes(m))miss.push(m);continue}
      let left=Math.max(2*pick.length,Math.round(per));
      pick.forEach((e,i)=>{const s=Math.min(pick.length<want?5:4,Math.max(2,Math.ceil(left/(pick.length-i))));left-=s;d.ex.push({id:e.id,sets:s,...dose(e,p)})})}
  });
  // Cabe no tempo: corta primeiro de onde sobra volume; músculos em foco por último.
  for(const d of days){let g=0;while(estMin(d.ex)>p.min&&d.ex.length>1&&g++<80){
    const v=weekVol(days),slack=x=>{const e=findEx(x.id),only=days.flatMap(q=>q.ex).filter(y=>findEx(y.id).m==e.m).length==1;return v[e.m]/tgt[e.m]-(p.focus.includes(e.m)?.35:0)-(only&&x.sets<=2?5:0)-(x.sets<=2?.25:0)-(e.c?.1:0)};
    const x=[...d.ex].sort((a,b)=>slack(b)-slack(a))[0];if(x.sets>2)x.sets--;else d.ex.splice(d.ex.indexOf(x),1)}}
  // Sobrou tempo: completa os músculos do dia mais longe da meta, sem passar de 1,5 vez a meta.
  for(const d of days){const T0=T[d.k][1].split(' ');for(let g=0;g<20&&d.ex.length<9;g++){const v=weekVol(days),ms=T0.map(m=>[v[m]/tgt[m]-(p.focus.includes(m)?.3:0),m]).filter(q=>v[q[1]]/tgt[q[1]]<1.5).sort((a,b)=>a[0]-b[0]);let ok=0;
    for(const[,m]of ms){const e=choose(m,d,1,[]);if(e){const x={id:e.id,sets:3,...dose(e,p)};if(estMin([...d.ex,x])>p.min)x.sets=2;if(estMin([...d.ex,x])<=p.min){d.ex.push(x);used[e.id]=(used[e.id]||0)+1;ok=1;break}}
      const y=d.ex.find(x=>findEx(x.id).m==m&&x.sets<4);if(y){y.sets++;if(estMin(d.ex)<=p.min){ok=1;break}y.sets--}}if(!ok)break}}
  const ord=Object.keys(SHARE),key=x=>{const e=findEx(x.id);return(e.m=='abd'?100:e.m=='pant'?50:0)+(e.c?0:20)+(p.focus.includes(e.m)?-10:0)+ord.indexOf(e.m)};
  for(let i=days.length;i--;)if(!days[i].ex.length)days.splice(i,1);
  for(const d of days){d.ex.sort((a,b)=>key(a)-key(b));delete d.k}
  return{days,miss:miss.filter(m=>!days.some(d=>d.ex.some(x=>findEx(x.id).m==m))),split:sp||(n==5?'mista':'ppl'),seed,made:Date.now()}}
// Leva um dia para outro local: troca só o que não dá para fazer lá.
function adapt(d,at,p,ban=[]){const ex=[],gone=[],used=d.ex.map(x=>x.id);for(const x of d.ex){const e=findEx(x.id);if(!e)continue;if(e.eq.every(q=>equipAt(p,at).includes(q))){ex.push(x);continue}
  const n=EX.filter(z=>z.m==e.m&&fits(z,p,ban,at)&&!used.includes(z.id)).map(z=>[(z.c==e.c?2:0)+(z.eq.length?2:0)+(z.a==e.a?1:0),z]).sort((a,b)=>b[0]-a[0])[0];if(n){used.push(n[1].id);ex.push({id:n[1].id,sets:x.sets,...dose(n[1],p)})}else{const q=ex.find(y=>findEx(y.id).m==e.m);if(q)q===x||ex.splice(ex.indexOf(q),1,{...q,sets:Math.min(6,q.sets+x.sets)});else gone.push(e.m)}}return{...d,place:at,ex,gone:[...new Set(gone)].filter(m=>!ex.some(y=>findEx(y.id).m==m))}}
// Avaliação corporal. IMC; gordura pela fita (fórmula da Marinha dos EUA) ou, sem medidas, pelo IMC (Deurenberg).
function assess(p,b){const h=p.altura,o={};if(!h||!b.kg)return null;const m=h/100;o.imc=b.kg/(m*m);o.age=p.nasc?new Date().getFullYear()-p.nasc:null;const old=o.age>=60;o.lo=old?22:18.5;o.hi=old?27:25;
  if(o.age==null||o.age>=20)o.cls=o.imc<o.lo?'abaixo do peso':o.imc<o.hi?'peso adequado':old?'acima do peso':o.imc<30?'sobrepeso':'obesidade';
  o.min=o.lo*m*m;o.max=o.hi*m*m;if(!p.sexo||o.age==null||o.age<18)return o;const M=p.sexo=='m',g=Math.log10;let f=null;
  const d=M?b.cintura-b.pescoco:b.cintura+b.quadril-b.pescoco;if(d>0){f=M?495/(1.0324-.19077*g(d)+.15456*g(h))-450:495/(1.29579-.35004*g(d)+.221*g(h))-450;o.how='fita'}
  if(!(f>2&&f<65)){f=1.2*o.imc+.23*o.age-10.8*(M?1:0)-5.4;o.how='imc'}if(f>2&&f<65){o.fat=f;o.lean=b.kg*(1-f/100)}else delete o.how;return o}
const e1rm=s=>s.kg>0&&s.r>0?s.kg*(1+Math.min(s.r,15)/30):0;
function step(e){if(!e)return 2.5;if(e.eq.includes('barra'))return['quad','post','gluteo'].includes(e.m)?5:2.5;if(e.eq.includes('halter'))return 2;if(e.eq.includes('mochila'))return 1;if(e.eq.includes('maq')||e.eq.includes('polia'))return['quad','post','gluteo','costas','peito'].includes(e.m)?5:2.5;return 2.5}
// Progressão dupla: enche a faixa de repetições, depois sobe a carga.
function suggest(id,lo,hi,sessions){
  const e=findEx(id),h=sessions.filter(s=>s.ex.some(x=>x.id==id&&x.sets.some(q=>q.ok))).sort((a,b)=>b.at-a.at).slice(0,2).map(s=>s.ex.find(x=>x.id==id).sets.filter(q=>q.ok));
  const u=e&&e.sec?'s':'reps';
  if(!h.length)return{kg:null,r:null,k:'new',txt:e&&!e.eq.length?`Primeira vez: pare quando sentir que ainda faria mais 2.`:`Primeira vez: escolha uma carga em que sobrem 2 repetições no final.`};
  const L=h[0],kg=Math.max(...L.map(q=>q.kg||0)),r=Math.min(...L.map(q=>q.r)),st=step(e),f=x=>String(x).replace('.',',');
  if(L.every(q=>q.r>=hi)){if(kg>0)return{kg:kg+st,r:lo,k:'up',txt:`Você fechou todas as séries em ${hi}. Suba para ${f(kg+st)} kg.`};return{kg:0,r:hi,k:'up',txt:e&&e.sec?`Você já segura ${hi} s. Aumente a faixa ou escolha uma variação mais difícil.`:e&&e.eq.includes('elastico')?`Você já faz ${hi}. Use um elástico mais forte ou afaste-se do ponto fixo.`:`Você já faz ${hi}. Acrescente carga ou desça mais devagar.`}}
  if(h.length>1&&kg>0&&h.every(q=>q.some(z=>z.r<lo))&&Math.max(...h[1].map(q=>q.kg||0))<=kg){const k=Math.round(kg*.9/st)*st;if(k>0&&k<kg)return{kg:k,r:hi,k:'down',txt:`Duas sessões abaixo de ${lo} ${u}. Volte para ${f(k)} kg e reconstrua.`}}
  return{kg,r:Math.min(hi,r+1),k:'same',txt:kg>0?`Mantenha ${f(kg)} kg e busque ${Math.min(hi,r+1)} ou mais em cada série.`:`Busque ${Math.min(hi,r+1)} ${u} ou mais em cada série.`}}
