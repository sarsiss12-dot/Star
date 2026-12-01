'use strict';
/* STRATEJİK-TALEP.1 — çoklu eşzamanlı stratejik konvoy CPU stresi (PR87'de NOT RUN).
   Kullanım: node research/stratejik-talep1/konvoy-stres.cjs <kök> [konvoy sayısı ...]   (varsayılan 0 12 24)
   500 sistem / 16 AI dünyası (seed 23) + 30 sıçramalık koridor; satıcı AI 1, en çok 12 alıcı AI koridor boyunca kendi limanlı
   kolonisinde. Her alıcıya gerçek executeDeal ile tek seferlik Nulllit / Aether kargosu (iki tur = 24 eşzamanlı). Ölçülen: yarım günlük
   Commerce.tick süresi (gerçek saat, hrtime), teslim / kayıp / stok korunumu. Dünyaya yalnız fikstür kurulumu yazar; RNG çekmez. */
const path=require('path'),{fresh}=require('../../tests/helpers/dispatch-fixture');
const {strategicCorridor}=require('../../tests/helpers/stratejik-kaynak-pilot.cjs');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../..'));
const counts=(process.argv.slice(3).length?process.argv.slice(3):['0','12','24']).map(Number);
const q=(a,p)=>{const s=[...a].sort((x,y)=>x-y);return +s[Math.min(s.length-1,Math.floor(p*(s.length-1)))].toFixed(4);};
const rows=[];
for(const n of counts){
  const h=fresh(0,root);h.sb.TICKS=+(process.env.TICKS||400);h.sb.__now=()=>Number(process.hrtime.bigint())/1e6;
  h.run(`setupGame({...CFG,seed:23,size:'s500',aiCount:16});G.autoSave=false;
    template=JSON.parse(JSON.stringify(G.sys.flatMap(s=>s.planets).find(p=>p.col).col));`);
  h.run(strategicCorridor.replaceAll('18','30'));
  h.run(`seller.techs.t_lojistik=true;seller.res.nul=200;seller.res.aet=200;seller.res.ene=20000;
    var buyers=[buyer];
    for(let j=1;j<12;j++){const b=G.emps[2+j];if(!b||b===seller)continue;const id=30-2*j,s=G.sys[id],pl=s.planets[0];
      b.colonies=[];b.war={};b.embargo={};b.contact={};b.pact={};b.portTransit={};b.intel={};b.aiTalk={};
      pl.owner=b.id;pl.t='oky';pl.col=JSON.parse(JSON.stringify(template));pl.col.pop=30;pl.col.b={tersane:1,liman:1,santral:2};pl.col.q=[];pl.col.e=b.id;
      b.colonies=[{s:id,p:0}];b.home=id;b.contact[seller.id]=b.pact[seller.id]=seller.contact[b.id]=seller.pact[b.id]=true;
      b.intel[seller.id]=seller.intel[b.id]=3;b.rel[seller.id]=85;b.techs.t_lojistik=true;delete b.res.nul;delete b.res.aet;
      if(!s.seen.includes(b.id))s.seen.push(b.id);if(!s.surv.includes(b.id))s.surv.push(b.id);
      for(let i=0;i<=30;i++)if(!G.sys[i].seen.includes(b.id))G.sys[i].seen.push(b.id);
      relayOwner.portTransit[b.id]=relayOwner.portTransit[seller.id];buyers.push(b);}
    var signed=0,refused=[];const want=${n};
    for(let k=0;signed<want&&k<want*6;k++){const b=buyers[k%buyers.length],r=k%2?'aet':'nul',v=(r==='nul'?4:3)+Math.floor(k/buyers.length);
      const deal={from:seller.id,to:b.id,give:[{t:'cargo',r,v}],want:[]};const qq=dealQuote(deal);
      if(qq.ok&&executeDeal(deal))signed++;else refused.push(qq.reasons&&qq.reasons[0]);}
    var stock0={nul:seller.res.nul,aet:seller.res.aet},got0=buyers.map(b=>[b.res.nul||0,b.res.aet||0]);
    var PEAK=0,times=[];for(let i=0;i<(+(typeof TICKS!=="undefined"?TICKS:400));i++){G.day+=.5;const t=__now();Commerce.tick(.5);times.push(__now()-t);PEAK=Math.max(PEAK,G.commerce.convoys.filter(v=>!Commerce.terminal(v)).length);}`);
  const r=JSON.parse(h.run(`JSON.stringify({signed,refused:[...new Set(refused)].slice(0,3),buyers:buyers.length,
    contracts:G.commerce.contracts.length,convoys:G.commerce.convoys.length,peak:PEAK,delivered:G.commerce.convoys.filter(v=>v.status==='delivered').length,
    loaded:G.commerce.convoys.reduce((s,v)=>s+(v.loaded||0),0),got:buyers.reduce((s,b,i)=>s+(b.res.nul||0)-got0[i][0]+(b.res.aet||0)-got0[i][1],0),
    lost:G.commerce.convoys.reduce((s,v)=>s+(v.lost||0),0),reasons:[...new Set(G.commerce.contracts.filter(c=>!G.commerce.convoys.some(v=>v.contract===c.id)).map(c=>c.status+": "+c.reason))].slice(0,4),sellerDebit:${'stock0.nul+stock0.aet'},times})`));
  const t=r.times;delete r.times;
  r.tickMs={n:t.length,med:q(t,.5),p95:q(t,.95),max:q(t,1),sum:+t.reduce((a,b)=>a+b,0).toFixed(2)};
  r.conserved=Math.abs(r.got+r.lost-r.loaded)<1e-9;
  rows.push({n,...r});console.log(JSON.stringify({n,...r}));
}
console.log('ÖZET '+JSON.stringify({root,rows:rows.map(r=>({n:r.n,signed:r.signed,delivered:r.delivered,conserved:r.conserved,med:r.tickMs.med,p95:r.tickMs.p95}))}));
