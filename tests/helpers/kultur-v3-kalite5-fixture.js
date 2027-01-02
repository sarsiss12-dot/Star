'use strict';
const {trade}=require('./kultur-v3-kalite1-fixture');
const banka=(ready=true)=>{
 const h=trade([]);
 h.run(`
  function adoptBank(e,id='ET3'){
   const n=CULTURE_BY_ID.get(id);
   for(const r of n.req)adoptBank(e,r);
   const s=cultureState(e);if(!s.done.includes(id)){s.done.push(id);s.in+=n.k;s.out+=n.k;}
  }
  function use(e,k,...a){const r=cultureCommand(e,k,a);if(!r.ok)throw Error(k+' · '+r.why);return r;}
  function bankaIns(e=E,s=0){
   adoptBank(e);
   const f=newFleet(e,s,[{c:'ins',h:1}],'Banka inşaat gemisi');
   const job=RemoteConstruction.autoOrder(e,s,BANK_KEY,{queue:true});
   if(!job.ok)throw Error('inşaat · '+job.why);
   for(let i=0;i<300&&!bankState(e);i++){
    G.day++;RemoteConstruction.tick();stepFleets(1);structTick(1);cultureTick(1);
   }
   if(!bankState(e))throw Error('Bankanın inşası bitmedi');
   return bankState(e);
  }
  function docs(lender=E,r='min',max=30,fund=200){
   use(lender,'banka_kasa',0,r,fund);use(lender,'banka_urun',r,1,max,10,24,fund);use(lender,'banka_acik',1);
  }
  function iste(n=20,pay='min',plan=6,r='min',lender=E,borrower=A,port=3){
   use(borrower,'banka_kredi',lender.id,0,r,n,pay,10,plan,port);
   return cultureOps(borrower,'banka_kredi').at(-1);
  }
  function imza(w,lender=E,borrower=A){use(lender,'yanit',borrower.id,w.u,1,w.rev??0);}
  function loan(id=1,by=0){return GalacticBank.loan(by,id);}
  function freight(days){for(let i=0;i<days;i++){G.day++;Commerce.tick(1);cultureTick(1);}}
  function cargo(l=loan()){return G.commerce.convoys.find(v=>v.id===l.job?.ship);}
  function travel(l=loan()){for(let i=0;i<120&&l.job;i++)freight(1);if(l.job)throw Error('Kargo tamamlanmadı · '+JSON.stringify(l.job));}
  function resave(text=serialize()){if(!deserialize(text))throw Error(JSON.stringify(saveLoadReject()));E=G.p;A=G.emps[1];C=G.emps[2];}
  for(const o of [E,A,C])for(const id of [0,3,5]){
   const s=G.sys[id];if(!s.seen.includes(o.id))s.seen.push(o.id);if(!s.surv.includes(o.id))s.surv.push(o.id);
  }
  for(const id of [0,3,5])G.vis.add(id);
  for(const a of [E,A,C])for(const b of [E,A,C])if(a!==b){a.contact[b.id]=true;ensureIntel(a)[b.id]=3;}
  G.cfg.pirates=false;G.fleets=G.fleets.filter(f=>f.e===0&&f.ships.some(x=>x.c==='tem'));
  `);
 if(ready)h.run('bankaIns();docs()');
 return h;
};
module.exports={banka};
