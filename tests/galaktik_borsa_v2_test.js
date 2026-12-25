'use strict';
const assert=require('node:assert/strict');
const {fresh}=require('./helpers/dispatch-fixture');
const {setup}=require('./helpers/96a-fixture');
const {harness}=require('./helpers/95e-fixture');
const {test,end}=harness();
const root=process.env.STARS_ROOT;
const J=(h,s)=>JSON.parse(h.run('JSON.stringify('+s+')'));
function world(){
 const h=fresh(0,root);
 h.run(setup);
 h.run(`G.cfg.strategic=true;G.autoSave=false;
 G.council={name:'Sınama',founder:0,members:G.emps.map(e=>e.id),laws:{borsaKur:true},targeted:{},treasury:0,president:0,termStart:G.day,terms:{0:1},voteIn:12,vote:null,dead:false};
 for(const e of G.emps){Object.assign(e.res,{ene:5000,min:5000,ala:5000,yiy:5000,tuk:5000,etk:500});Object.assign(e.inc,{ene:25,min:25,ala:25,yiy:25,tuk:25});}
 for(const id of [0,3]){G.sys[id].planets[0].col.pop=180;G.sys[id].planets[0].col.b.liman=5;}
 EconomyLedger.start();
 const v2Sail=n=>{for(let i=0;i<n;i++)advanceCargo(1);};
 const v2Quick=(sat,al,v)=>marketTrade(G.p,sat,al,v,marketQuote(sat,al,v).stamp);`);
 return h;
}
test('A fiyat, yüzde 28/23, beş fiziksel kaynak, eski önizlemeyle tekrarlama yok',()=>{
 const h=world();
 const r=J(h,`(()=>{const before=G.p.res.min,energy=G.p.res.ene,rng=RND_STATE;
  const quote=marketQuote('min','ene',105),applied=marketTrade(G.p,'min','ene',105,quote.stamp);
  const after=serialize(),duplicate=marketTrade(G.p,'min','ene',105,quote.stamp);
  const same=serialize()===after;
  G.council.laws.piyasaReg=true;
  return {quote,applied,same,duplicate,charged:before-G.p.res.min,added:G.p.res.ene-energy,rng:rng===RND_STATE,adjusted:marketQuote('yiy','tuk',50),listingFee:Commerce.boardFee()};
 })()`);
 assert.equal(r.applied.ok,true);assert.equal(r.quote.fee,.28);
 assert.equal(r.duplicate.ok,false);assert.equal(r.duplicate.code,'stale');assert.equal(r.same,true);
 assert.equal(r.charged,105);assert.ok(Math.abs(r.added-r.quote.alinan)<1e-7);
 assert.ok(r.adjusted.ok);assert.equal(r.adjusted.fee,.23);assert.equal(r.listingFee,3);assert.equal(r.rng,true);
 console.log(JSON.stringify({quote:r.quote,regulation:r.adjusted}));
});
test('A yedi özel materyal alış, satış, ödeme ve yanlış kimlikte kapalı; ret saf',()=>{
 const h=world();
 const r=J(h,`(()=>{const all=STRATEGIC_IDS.concat(['ara','etk','bogus']),before=serialize(),rng=RND_STATE;
 const acts=all.flatMap(r=>[marketTrade(G.p,'min',r,5),marketTrade(G.p,r,'ene',5)]);
 acts.push(...[NaN,Infinity,-1,0,1.5,'45',1001].map(v=>marketTrade(G.p,'min','ene',v)),marketTrade(G.p,'ene','ene',3),
 marketTrade({...G.p},'min','ene',10));return {all,acts,same:serialize()===before,rng:RND_STATE===rng};})()`);
 assert.equal(r.all.length,10);assert(r.acts.every(r=>!r.ok));assert.equal(r.same,true);assert.equal(r.rng,true);
});
test('A çift, üçgen, bölünmüş ve hacim sınırı: net kaynak üretilmez',()=>{
 const h=world();
 const r=J(h,`(()=>{const pair=v2Quick('ene','min',120),back=v2Quick('min','ene',Math.floor(pair.alinan));
  const x=v2Quick('min','ala',100),y=v2Quick('ala','yiy',Math.floor(x.alinan)),z=v2Quick('yiy','min',Math.floor(y.alinan));
  marketInit().mul={ene:1,min:1,ala:1};delete G.p.marketInstant;
  const single=v2Quick('min','ene',300).alinan;
  marketInit().mul={ene:1,min:1,ala:1};delete G.p.marketInstant;
  let split=0;for(let i=0;i<30;i++)split+=v2Quick('min','ene',10).alinan;
  const before=serialize(),limit=v2Quick('ala','ene',1000);
  return {pair:back.alinan,triangle:z.alinan,single,split,limit,same:serialize()===before};
 })()`);
 assert.ok(r.pair<120);assert.ok(r.triangle<100);assert.ok(r.single>0&&r.split<=r.single+.03&&r.single-r.split<.4);
 assert.equal(r.limit.ok,false);assert.equal(r.same,true);
 console.log(JSON.stringify(r));
});
test('B #37 benzeri 78 yiyecek sıfır stokta nedenli ve atomik; 12 aylık açık da ret',()=>{
 const h=world();
 const r=J(h,`(()=>{G.day=9268.701939996945;
  const a=G.p,b=G.emps[1];b.ai=false;
  const p=Commerce.boardPost(a,{side:'buy',r:'ene',v:100,mode:'monthly',every:30,months:12,price:{r:'yiy',v:78},days:0});
  const bid=Commerce.boardBid(b,p.id,null),L=Commerce.boardGet(p.id),B=L.bids[0];
  a.res.yiy=0;a.inc.yiy=-15;
  const raw=serialize(),bad=Commerce.boardAccept(a,L.id,B.id,L.rev),stable=raw===serialize(),view=Commerce.boardView(a)[0].bids[0];
  a.res.yiy=200;const long=Commerce.boardAccept(a,L.id,B.id,L.rev);
  a.res.yiy=3200;const accept=Commerce.boardAccept(a,L.id,B.id,L.rev),again=Commerce.boardAccept(a,L.id,B.id,L.rev);
  return {p,bid,bad,stable,view,long,accept,again,stock:a.res.yiy};
 })()`);
 assert.equal(r.p.ok,true);assert.equal(r.bid.ok,true);assert.equal(r.bad.ok,false);assert.match(r.bad.why,/78 gerekli · 0 mevcut · 78 eksik/);
 assert.equal(r.stable,true);assert.equal(r.view.payment.short,78);assert.equal(r.long.ok,false);assert.match(r.long.why,/karşılanamıyor/);
 assert.equal(r.accept.ok,true);assert.equal(r.again.ok,false);assert.equal(r.stock,3200);console.log(JSON.stringify(r));
});
test('B ilk sözleşme sonraki onayı sınırlar; öngörü depoya gelen kargoyu saymaz',()=>{
 const h=world();
 const r=J(h,`(()=>{const a=G.p;a.inc.min=-2;a.res.min=310;
  const x=terms();x.give[0].v=22;x.give[0].months=x.want[0].months=12;
  const before=Commerce.supplyForecast(a,'min',22,30,12);
  const accepted=executeDeal(x),after=Commerce.supplyForecast(a,'min',22,30,12);
  return {before,after,accepted};
 })()`);
 assert.equal(r.before.ok,true);assert.equal(r.accepted,true);assert.equal(r.after.ok,false);
 assert.equal(r.after.already,22);console.log(JSON.stringify(r));
});
test('C 150 birim iki gerçek konvoya ayrılır, tek tek teslim edilir; kapasite sınırı sürer',()=>{
 const h=world();
 const r=J(h,`(()=>{const n=terms();n.give[0].v=150;n.want[0].v=60;
  const start=total('min'),ok=executeDeal(n),stock=G.p.res.min;
  v2Sail(3);const cs=G.commerce.convoys.filter(v=>v.e===0);const loaded=cs.map(v=>v.loaded),taken=stock-G.p.res.min;
  v2Sail(24);const rec=cs.map(v=>v.receipt),credit=G.emps[1].res.min-5000;
  const duplicate=Commerce.finish(cs[0],'delivered','yeniden');
  return {ok,loaded,taken,rec,credit,duplicate,mass:total('min')===start};
 })()`);
 assert.equal(r.ok,true);assert.deepEqual(r.loaded,[100,50]);assert.equal(r.taken,150);assert.equal(r.credit,150);
 assert.equal(new Set(r.rec).size,2);assert.equal(r.duplicate,false);assert.equal(r.mass,true);
});
test('C AI açık ve liman kapasitesine göre 50/100 üstündeki aylık alışı açar',()=>{
 const rows=[50,100,150].map(need=>{
  const h=world(),r=J(h,`(()=>{
   const a=G.emps[1],human=G.p;
   Object.assign(a.res,{ene:9000,min:2500,ala:0,yiy:0,tuk:0});
   Object.assign(a.inc,{ene:350,min:-${need},ala:0,yiy:0,tuk:0});
   Object.assign(human.inc,{min:250,ene:-45});
   const acts=Commerce.boardAiTick(a,{routes:Commerce.boardAiCfg.routes});
   const L=Commerce.boardState()?.list.find(x=>x.by===a.id&&x.mode==='monthly');
   if(!L)return {need:${need},acts};
   const required=L.price||{r:'ene',v:Math.ceil(L.v*1.1)};
   const reply=Commerce.boardBid(human,L.id,L.price?null:required);
   Commerce.boardAiTick(a,{routes:Commerce.boardAiCfg.routes});
   v2Sail(24);
   return {need:${need},acts,v:L.v,price:L.price,reply,status:L.st,amount:Commerce.state().convoys.filter(c=>c.borsa===L.id&&c.r==='min').map(c=>c.delivered)};
  })()`);
  assert.equal(r.v,need,JSON.stringify(r));assert.equal(r.status,'matched');
  assert.equal(r.amount.reduce((sum,value)=>sum+value,0),need);return r;
 });
 console.log(JSON.stringify(rows));
});
test('D yedi özel materyal düzenli fiziksel sözleşmede gerçekten teslim edilir',()=>{
 const h=world();
 const r=J(h,`STRATEGIC_IDS.map((key,i)=>{
  const other=STRATEGIC_IDS[(i+1)%STRATEGIC_IDS.length],a=G.p,b=G.emps[1];
  a.res[key]=20.5;b.res[other]=20.25;b.res[key]=.5;a.inc[key]=3;b.inc[other]=3;
  const n=terms();n.give[0].r=key;n.give[0].v=2;n.want[0].r=other;n.want[0].v=1;
  const raw=serialize(),signed=executeDeal(n),atSign=b.res[key];if(!signed)return {key,why:dealQuote(n).reasons,stable:serialize()===raw};
  const c=G.commerce.contracts.at(-1);
  v2Sail(24);const stock=b.res[key],convoys=G.commerce.convoys.filter(v=>v.contract===c.id);
  Commerce.cancel(c.id,a);return {key,signed,atSign,stock,receipts:convoys.map(v=>v.receipt)};
 })`);
 assert.equal(r.length,7);for(const x of r){assert.equal(x.signed,true,JSON.stringify(x));assert.equal(x.atSign,.5);assert.equal(x.stock,2.5);assert(x.receipts.every(Number.isSafeInteger));}
});
test('A Save8 yeni kur sayacı ve hacim kotası tekrar yüklemede tek',()=>{
 const h=world();const r=J(h,`(()=>{const x=v2Quick('min','ene',100);v2Quick('tuk','yiy',50);marketTick();
  const before=JSON.stringify(G.market),stamp=marketQuote('tuk','yiy',40).stamp,raw=serialize(),rng=RND_STATE,left=marketVolumeLeft(G.p);
  const R=deserialize(raw),equal=before===JSON.stringify(G.market),second=serialize();
  const R2=deserialize(second),next=serialize(),repeat=marketTrade(G.p,'min','ene',100,x.stamp);
  return {ok:x.ok,R,R2,left,equal,stampEqual:stamp===marketQuote('tuk','yiy',40).stamp,stable:second===next,left2:marketVolumeLeft(G.p),rng:RND_STATE===rng,repeat};
 })()`);
 assert.equal(r.ok,true);assert.equal(r.R,true);assert.equal(r.R2,true);assert.equal(r.stable,true);
 assert.equal(r.left,r.left2);assert.equal(r.rng,true);assert.equal(r.repeat.ok,false);assert.equal(r.equal,true);assert.equal(r.stampEqual,true);
});
test('C/D Save8 N/R/R2 · yoldaki parçalar ve özel yük, tek teslim ve tek kayıp',()=>{
 const results=[];
 for(const arm of ['N','R','R2']){
  const h=world();
  const r=J(h,`(()=>{const n=terms();n.give[0].v=150;n.want[0].r=STRATEGIC_IDS[0];n.want[0].v=1;
   const key=n.want[0].r;G.emps[1].res[key]=25;G.p.res[key]=.75;G.emps[1].inc[key]=2;
   if(!executeDeal(n))return {why:dealQuote(n).reasons};
   v2Sail(3);const start=serialize(),rng=RND_STATE;
   for(let i=0;i<${{N:0,R:1,R2:2}[arm]};i++)if(!deserialize(serialize()))return {load:false,error:SAVE_LOAD_REJECT};
   const parts=G.commerce.convoys.filter(v=>v.r==='min'),remaining=G.emps[0].res.min;
   const lost=Commerce.finish(parts[0],'destroyed','Kontrollü parça kaybı');
   v2Sail(24);const end=JSON.parse(serialize());
   return {started:true,res:G.emps.slice(0,2).map(e=>[e.res.min,e.res[key]]),lost,remaining,
    convoy:G.commerce.convoys.map(v=>[v.id,v.amount,v.loaded,v.delivered,v.lost,v.receipt,v.status]),
    rng:RND_STATE,rngStable:rng===RND_STATE,repeat:Commerce.finish(parts[0],'destroyed','yinelenen'),
    save:JSON.stringify([end.commerce,end.emps.slice(0,2).map(e=>e.res),end.rs])};
  })()`);
  assert.equal(r.started,true,JSON.stringify(r));assert.equal(r.lost,true);assert.equal(r.repeat,false);
  assert.equal(r.res[1][0],5050);assert.equal(r.res[0][1],1.75);assert.equal(r.remaining,4850);
  results.push(r);
 }
 assert.deepEqual(results[1],results[0]);assert.deepEqual(results[2],results[0]);
 const {save,...row}=results[0];console.log(JSON.stringify(row));
});
test('D aktif özel ihracat sonraki AI ayında çalışır ve uygun sözleşme sürer',()=>{
 const h=world(),r=J(h,`(()=>{
  const n=terms(),seller=G.emps[1],r=STRATEGIC_IDS[0];
  n.want[0].r=r;n.want[0].v=2;seller.res[r]=40;seller.inc[r]=2;
  if(!executeDeal(n))return {why:dealQuote(n).reasons};
  v2Sail(24);const c=G.commerce.contracts[0];
  Commerce.aiTick();return {cycle:c.cycle,status:c.status,delivered:c.delivered[r],remaining:seller.res[r]};
 })()`);
 assert.deepEqual(r,{cycle:1,status:'active',delivered:2,remaining:38});
});
test('D gerçek stratejik çıkarım AI aylık ilanını tetikler ve yük fiziksel teslim edilir',()=>{
 const h=world(),r=J(h,`(()=>{
  const buyer=G.p,seller=G.emps[1],p=G.sys[3].planets[0];
  STRATEGIC_V2_WORLDS.set(G.sys,true);
  p.strategic='nan';p.col.b.nano_isleme=1;seller.techs.m_robot=true;
  seller.res.nan=0;buyer.res.nan=0;delete seller.inc.nan;
  EconomyLedger.start();
  for(let i=0;i<6;i++){G.day+=30;strategicExtraction(seller);}
  const produced=seller.res.nan;
  Commerce.boardAiTick(seller,{routes:16});
  const row=Commerce.boardState()?.list.find(l=>l.by===seller.id&&l.mode==='monthly'&&l.r==='nan');
  if(!row)return {produced,rows:Commerce.boardState()?.list.map(l=>[l.r,l.mode])};
  const bid=Commerce.boardBid(buyer,row.id,{r:'ene',v:60});
  Commerce.boardAiTick(seller,{routes:16});
  v2Sail(90);
  const home=G.sys[0],owned=home.planets[0],delivered=buyer.res.nan;
  buyer.techs.m_dokum=true;owned.col.b={liman:5};
  const used=queueBuilding(buyer,home,owned,'nano_dokum');
  return {produced,bid:bid.ok,state:row.st,delivered,left:seller.res.nan,used,buyerStock:buyer.res.nan};
 })()`);
 console.log(JSON.stringify(r));
 assert.deepEqual(r,{produced:6,bid:true,state:'matched',delivered:3,left:3,used:true,buyerStock:0},JSON.stringify(r));
});
test('D kapalı stratejik ayar, savaş ve ambargo düzenli kargoyu atomik reddeder',()=>{
 const h=world();
 const r=J(h,`(()=>{const a=G.p,b=G.emps[1],key=STRATEGIC_IDS[0];a.res[key]=20;a.inc[key]=2;
  const n=terms();n.give[0].r=key;n.give[0].v=2;
  const attempt=()=>{const before=serialize(),ok=executeDeal(n),after=serialize();
   return {ok,same:before===after,diff:Object.keys(JSON.parse(before)).filter(k=>JSON.stringify(JSON.parse(before)[k])!==JSON.stringify(JSON.parse(after)[k]))};};
  G.cfg.strategic=false;EconomyLedger.start();dealQuote(n);const off=attempt();G.cfg.strategic=true;EconomyLedger.start();
  a.war[b.id]=true;const war=attempt();a.war[b.id]=false;
  a.embargo[b.id]=G.day+30;const embargo=attempt();
  return {off,war,embargo};
 })()`);
 console.log(JSON.stringify(r));for(const row of Object.values(r))assert.deepEqual(row,{ok:false,same:true,diff:[]});
});
test('A AI gerçek açık için fiyat ve eldeki rezervle tek acil işlem yapar',()=>{
 const h=world();
 const r=J(h,`(()=>{for(const e of G.emps)e.ai=false;const e=G.emps[1];e.ai=true;e.res.ene=0;e.inc.ene=-85;
 const a=e.res.min+e.res.ala+e.res.yiy+e.res.tuk;aiMarketTick();
 const chosen={energy:e.res.ene,pay:a-e.res.min-e.res.ala-e.res.yiy-e.res.tuk,cool:e.aiTalk?.instantMarket?.until};
 const before=serialize();aiMarketTick();return {...chosen,same:before===serialize()};})()`);
 assert.ok(r.energy>0&&r.pay>0);assert.ok(r.cool>120);assert.equal(r.same,true);
});
/* SAHA-MATERYAL-KABUL2: 30 günlük uyarı penceresi SON-DÜZELTME-UYARI1 A'dan beri (34a30b6f) yalnız insan sahibin satırını yazar; bu
   vaka eskiden AI devlet 1 ile kuruluydu ve AI'nın izini bekliyordu. Beklenti aynı, alıcılar gerçek insan koltukları (1 ve 2). AI alıcının
   görünür kartı olmadığı ve iz bırakmadığı E2'de ayrıca denetlenir. */
test('E yinelenen ilan uyarısı insan alıcıda kişi ve neden bazında seyreltilir',()=>{
 const h=world(),r=J(h,`(()=>{
  for(const id of [1,2])G.emps[id].ai=false;
  const calls=[],previous=boardNote;
  boardNote=(ids,text,cls,id)=>calls.push({ids,text,cls,id});
  try{
   Commerce.boardTell([0,1],'Rota kapalı','war',12);
   Commerce.boardTell([0,1,2],'Rota kapalı','war',12);
   Commerce.boardTell([0,1],'Liman değişti','war',12);
   Commerce.boardTell([0,1],'Teslim','win',12);
   G.day+=30;Commerce.boardTell([0],'Rota kapalı','war',12);
  }finally{boardNote=previous;}
  return calls.map(c=>[c.cls,c.ids,c.text]);
 })()`);
 assert.deepEqual(r,[['war',[0,1],'Rota kapalı'],['war',[2],'Rota kapalı'],['war',[0,1],'Liman değişti'],['win',[0,1],'Teslim'],['war',[0],'Rota kapalı']]);
});
test('E2 AI alıcı: görünür kart yok, pencere satırı yok; oyuncunun kartı yinelenen uyarıda bir kez',()=>{
 const h=world(),r=J(h,`(()=>{
  G.inbox=[];for(let i=0;i<3;i++)Commerce.boardTell([1],'Rota kapalı','war',12);
  const ai={inbox:G.inbox.length,told:(G.market?.board?.told||[]).length};
  for(let i=0;i<3;i++)Commerce.boardTell([0,1],'Rota kapalı','war',12);
  return {ai,inbox:G.inbox.filter(n=>n.kind==='borsa').length,told:G.market.board.told.map(x=>x.slice(0,3))};
 })()`);
 assert.deepEqual(r,{ai:{inbox:0,told:0},inbox:1,told:[[0,12,'Rota kapalı']]});
});
end();
