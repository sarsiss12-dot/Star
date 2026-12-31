'use strict';
/* KÜLTÜR-V3-KALİTE.4B — gerçek ay motoru (dailyTick yarım gün + monthTick) ve gerçek konvoyla 12 / 24 / 60 / 120 ay karşılaştırması.
   Her durum iki dünyada koşar: şirketli ve şirketsiz (aynı fikstür). "net" = ana stok farkı, yani izin, inşaat, yükleme ücreti, bakım ve
   gerçekten varan mal; depodaki ve yoldaki mal AYRI yazılır, nete girmez. Kullanım: node ekonomi.cjs [çarpan,...] */
const { J } = require('../../tests/helpers/kultur-v3-fixture');
const { firma } = require('../../tests/helpers/kultur-v3-kalite3-fixture');
const AY=`function ay(){const m=Math.floor(G.day/30);do{G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>m)monthTick();}while(Math.floor(G.day/30)===m);}`;
function dunya(o,sirket){
 const h=firma();h.run(AY);
 return J(h,`(()=>{const o=${JSON.stringify(o)},P=[],R=['min','ala','ene','etk'];CULTURE_FIRM.cost=o.cost;for(const e of G.emps)e.ai=false;
  if(o.stretch>1)for(const s of G.sys){s.x*=o.stretch;s.y*=o.stretch;}
  for(const r of R)E.res[r]=1e5;while(G.day%30)gun(1);let w=null;ins(3);   /* gemi iki dünyada da var: gemi bakımı farka girmez */
  if(${sirket}&&!o.yerli){const u=basvur(X,o.fee,o.cut,o.y);cultureCommand(A,'yanit',[0,u,1]);w=fir(u);must('sirket_kur',u);}
  if(o.yerli&&${sirket}){const c=structCost(E,'maden_ist');for(const r in c)E.res[r]-=c[r];}
  let load=false,hit=0;
  for(let m=1;m<=o.months;m++){
   if(o.yerli&&${sirket}&&m===9){G.sys[0].built={...(G.sys[0].built||{}),maden_ist:0};rebuildStructIndex();recalcMods(E);}
   if(w?.st===2&&!load&&o.ship){load=true;const r=cultureCommand(E,'sirket_yukleme',[w.u,0,o.lfee,o.quota,o.ly]);if(!r.ok)throw Error(r.why);const q=cultureOps(E,'sirket_yukleme')[0];cultureCommand(A,'yanit',[0,q.u,1]);if(!w.sv?.z)throw Error('yükleme imzası');}
   if(o.war&&m===o.war){E.war[1]=A.war[0]=true;}if(o.war&&m===o.war+12){makePeace(E,A,{force:true,quiet:true});}
   ay();
   if(o.raid&&w?.sv?.air&&w.sv.no>hit&&w.sv.no%o.raid===0){hit=w.sv.no;const v=G.commerce.convoys.find(v=>v.firma&&!Commerce.terminal(v));if(v)Commerce.finish(v,'destroyed','ölçüm: korsan');}
   if([12,24,60,120].includes(m))P.push({m,res:R.map(r=>E.res[r]),host:A.res.min,hostE:A.res.etk,stock:w?((w.prod?.stock||0)+(w.sv?.r?.v||0))/6000:0,air:(w?.sv?.air||0)/6000,del:(w?.sv?.del||0)/6000,lost:(w?.prod?.lost||0)/6000,trips:w?.sv?.no||0,work:w?.prod?.total?w.prod.total/(700*(100-o.cut)/100)/60:0,why:w?.sv?.why||'',days:w?.sv?.t!==undefined?cultureFirmPorts(E,3,true)[0].days:null});
  }
  return {P,c:w?.c,price:MARKET_BASE};})()`);
}
function durum(ad,x){
 const o={cost:1,cut:20,fee:20,y:10,ship:true,lfee:5,quota:21,ly:10,stretch:1,months:60,...x},a=dunya(o,true),b=dunya(o,false),pr=a.price;
 const r=n=>Math.round(n*100)/100;
 return {ad,...o,insaat:a.c,satir:a.P.map((p,i)=>{const d=p.res.map((v,k)=>r(v-b.P[i].res[k])),val=d[0]*pr.min+d[1]*pr.ala+d[2]*pr.ene;
  return {ay:p.m,min:d[0],ala:d[1],ene:d[2],etk:d[3],teslim:r(p.del),kayip:r(p.lost),depo:r(p.stock),yolda:r(p.air),sefer:p.trips,calisma:r(p.work),netEnerji:r(val),netEtkili:r(val+d[3]*pr.min),evSahibiMin:r(p.host-b.P[i].host),evSahibiEtk:r(p.hostE-b.P[i].hostE),gun:p.days,why:p.why};})};
}
if(require.main===module){
 const out=[durum('yerli istasyon (kendi sistemi)',{yerli:true,cut:0,months:120})],mul=(process.argv[2]||'1').split(',').map(Number);
 for(const cost of mul){
  for(const cut of [20,30])for(const stretch of [1,4])out.push(durum('rota '+(stretch>1?'uzun':'kısa'),{cost,cut,stretch,months:cut===20?120:60}));
  out.push(durum('yüksek lojistik: ücret 60 + 20, 7 / 30 gün',{cost,fee:60,lfee:20,quota:7}));
  out.push(durum('risk: 13. aydan 12 ay savaş',{cost,war:13}));out.push(durum('risk: her 4. konvoy yok olur',{cost,raid:4,stretch:4}));
  out.push(durum('sevkiyat yok: depo dolu kalır',{cost,ship:false}));out.push(durum('5 yıllık izin, süre sonu donmuş depo',{cost,y:5,ly:5,months:120}));
 }
 console.log(JSON.stringify(out,null,1));
}
module.exports={durum,dunya,AY};
