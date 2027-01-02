'use strict';
/* Sabit kayıt, dönüşümlü sıra, ısınma. "clock" ortak ticaret/kültür adımı; "full" günlük motor ve ay kapanışı. */
const fs=require('node:fs');
const path=require('node:path');
const {runtime}=require('../../tests/helpers/runtime');
const [control,file,rounds='3',mode='clock',list='A:0:0,A2:0:0,B:0:0,B:0:1,B:0:20,B:20:20,B:100:50,B:192:200']=process.argv.slice(2);
const save=fs.readFileSync(file,'utf8');
const specs=list.split(',').map(a=>a.split(':'));
const now=()=>Number(process.hrtime.bigint())/1e6;
const summary=values=>{
 const q=values.slice().sort((a,b)=>a-b);
 const pick=p=>q[Math.max(0,Math.ceil(q.length*p)-1)];
 return {n:q.length,median:pick(.5),p95:pick(.95),max:pick(1),raw:values};
};
const clone=(root,companies,loans)=>{
 const h=runtime(root?{root:path.resolve(root)}:{});h.sb.raw=save;h.sb.now=now;
 h.run(`
 if(!deserialize(raw))throw Error('Başlangıç kaydı açılamadı');
 G.autoSave=false;
 const nFirm=${companies},nBank=${loans},gas=Object.keys(PLANETS).find(k=>PLANETS[k].k==='gaz');
 if(nFirm||nBank)G.cfg.culture=true;
 const states=G.emps.filter(e=>!e.dead&&!e.wild&&!e.crisisSide&&!diploBlocked(e,e));
 const ports=states.flatMap(e=>Commerce.terminals(e).filter(id=>G.sys[id].owner===e.id).slice(0,1).map(id=>[e,G.sys[id]]));
 if(nFirm||nBank)for(const e of states){e.res.ene=Math.max(10000,e.res.ene);e.war={};e.embargo={};}
 let companiesBuilt=0;
 function learn(e,id){
  const node=CULTURE_BY_ID.get(id);for(const r of node.req)learn(e,r);
  const c=cultureState(e);if(!c.done.includes(id)){c.done.push(id);c.in+=node.k;c.out+=node.k;}
 }
 for(let i=0;i<nFirm&&ports.length>=2;i++){
  const [host,s]=ports[i%ports.length],[e,t]=ports[(i+1+i%Math.max(1,ports.length-1))%ports.length];
  if(e===host||cultureFirms(e).length>=48)continue;
  e.contact[host.id]=host.contact[e.id]=true;
  const p={...s.planets[0],t:gas,i:s.planets.length,name:'Ölçüm sahası'};
  for(const k of ['col','hab','owner','shattered','strategic'])delete p[k];
  s.planets.push(p);learn(e,'ET2');
  const w=cultureOpAdd(e,{t:'sirket',u:cultureNo(e),s:s.id,b:p.i,k:'maden4b',st:2,m:40,e:host.id,r:20,left:1800,c:{min:132,ala:24},
    prod:{stock:50400,total:50400},sv:{t:t.id,oto:1,z:{u:cultureNo(e),e:host.id,t:t.id,a:21,m:0,d:G.day,end:G.day+1800}}});
  companiesBuilt++;
 }
 let signed=0;
 if(nBank&&ports.length>=2){
  const eligible=nBank===1?ports.slice(0,1):ports;
  for(const [o,s] of eligible){
   learn(o,'ET3');(s.built||={})[BANK_KEY]=o.id;GalacticBank.install(o,s);
   o.res.min=Math.max(2000,o.res.min);cultureCommand(o,'banka_kasa',[0,'min',500]);
   cultureCommand(o,'banka_urun',['min',1,20,10,6,500]);cultureCommand(o,'banka_acik',[1]);
  }
  if(nBank!==1)for(let pass=0;pass<24&&signed<nBank;pass++)for(const [lender,s] of eligible){
   if(signed>=nBank)break;
   const nearby=ports.filter(([e])=>e!==lender).sort((a,b)=>dist(s,a[1])-dist(s,b[1])||a[0].id-b[0].id);
   for(const [borrower,t] of nearby){
    lender.contact[borrower.id]=borrower.contact[lender.id]=true;ensureIntel(lender)[borrower.id]=ensureIntel(borrower)[lender.id]=3;
    for(const p of [s,t])for(const e of [lender,borrower]){if(!p.seen.includes(e.id))p.seen.push(e.id);if(!p.surv.includes(e.id))p.surv.push(e.id);}
    const r=cultureCommand(borrower,'banka_kredi',[lender.id,0,'min',1,'min',10,106,t.id]);
    if(!r.ok)continue;
    const q=cultureOps(borrower,'banka_kredi').at(-1),before=bankState(lender).loans.length;
    cultureCommand(lender,'yanit',[borrower.id,q.u,1]);
    if(bankState(lender).loans.length===before+1){signed++;break;}
   }
  }
 }
 let routeCalls=0;
 const route0=Commerce.route;Commerce.route=function(){routeCalls++;return route0.apply(this,arguments);};
 function cycle(){
  const t=[],start=Math.floor(G.day/30);
  do{
   const a=now();G.day+=.5;
   if(${JSON.stringify(mode)}==='full'){dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();}
   else{Commerce.tick(.5);cultureTick(.5);}
   if(Math.floor(G.day/30)>start){if(${JSON.stringify(mode)}==='full')monthTick();else cultureMonth();}
   t.push(now()-a);
  }while(Math.floor(G.day/30)===start);
  return t;
 }
 `);
 h.run(fs.readFileSync(path.resolve(root||path.join(__dirname,'../..'),'research/mp6/mirror.js'),'utf8'));
 return h;
};
const arms=Object.fromEntries(specs.map(([k,f,b])=>{
 const h=clone(k==='B'?null:control,Number(f),Number(b));
 const key=[k,f,b].join(':');
 return [key,{h,day:[],month:[],mirror:[],delta:[],save:[],routes:[],flows:[],counts:[]}];
}));
for(let turn=-1;turn<Number(rounds);turn++){
 const keys=Object.keys(arms);
 for(let j=0;j<keys.length;j++){
  const key=keys[(j+turn+keys.length)%keys.length],a=arms[key],h=a.h;
  const days=JSON.parse(h.run('JSON.stringify(cycle())'));
  if(turn<0)continue;
  a.day.push(...days.slice(0,-1));a.month.push(days.reduce((x,y)=>x+y,0));
  const metrics=JSON.parse(h.run(`JSON.stringify((()=>{
    const m=StarsMirror.build(1,{cosmeticSeed:1,log:[],news:[]}),t=now();
    const n=StarsMirror.build(1,{cosmeticSeed:1,log:[],news:[]}),ms=now()-t;
    const d=typeof StarsMirror.diff==='function'?StarsMirror.diff(m,n):null;
    const live=(G.commerce?.convoys||[]).filter(v=>!Commerce.terminal(v)),bank=typeof GalacticBank!=='undefined'?GalacticBank.owners():[];
    const loans=bank.flatMap(e=>bankState(e).loans);
    return {ms,delta:JSON.stringify(d).length,save:serialize().length,routes:routeCalls,
     counts:{companies:companiesBuilt,signed,open:loans.filter(l=>bankLive(l)).length,waiting:loans.filter(l=>l.job&&!l.job.ship).length,
      convoys:live.length,companyConvoys:live.filter(v=>v.firma).length,loanConvoys:live.filter(v=>v.kredi).length},
     flows:loans.reduce((o,l)=>{for(const f of Object.values(l.flows)){o.arrived+=f.received;o.lost+=f.lost;}return o;},{arrived:0,lost:0})};
  })())`));
  a.mirror.push(metrics.ms);a.delta.push(metrics.delta);a.save.push(metrics.save);a.routes.push(metrics.routes);
  a.counts.push(metrics.counts);a.flows.push(metrics.flows);
 }
 process.stderr.write('Tur '+(turn+1)+'\n');
}
console.log(JSON.stringify({file,mode,rounds:Number(rounds),arms:Object.fromEntries(Object.entries(arms).map(([k,a])=>[k,{
 day:summary(a.day),month:summary(a.month),mirror:summary(a.mirror),save:summary(a.save),delta:summary(a.delta),routes:a.routes,
 counts:a.counts,flows:a.flows}]))},null,2));
