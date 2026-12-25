'use strict';
/* SAHA-MATERYAL-KABUL2 — MP8_SCEN=SM: host + misafir B + C (ayrı Chromium, yerel relay). Özel materyal misafirin gerçek EKONOMİ panelinde seçilir,
   30 günlük özet host ile aynı (50+ defter olayında da), hediye konvoyu tek teslim, üçüncü oyuncu stoğu görmez, yetkisiz / geçersiz emir reddedilir. */
const assert=require('node:assert/strict');
module.exports=async({pg,test,settle,advance,wait,tap,cmd,shot})=>{
 const {H,B,C}=pg;let b,c;const keys=['stock','production','consumption','loaded','delivered','reserved'];
 const host=(id,k)=>H.evaluate(([i,k])=>EconomyLedger.resourceSummary(G.emps[i],k),[id,k]),guest=(P,k)=>P.evaluate(k=>EconomyLedger.resourceSummary(G.p,k),k);
 const same=async(P,id,k)=>{const x=await host(id,k),y=await guest(P,k);for(const q of keys)assert.ok(Math.abs(x[q]-y[q])<1e-6,k+' '+q+' host '+x[q]+' misafir '+y[q]);return y;};
 await test('SM1 · misafir B EKONOMİ panelinde yedi materyal seçilebilir; Kuantum gerçek dokunuşla seçilir, 30 günlük özet host ile aynı',async()=>{
  b=await B.evaluate(()=>MP1Join.empireId);c=await C.evaluate(()=>MP1Join.empireId);
  await H.evaluate(([b,c])=>{const x=G.emps[b],y=G.emps[c];if(!EconomyLedger.state())EconomyLedger.start();
   for(const e of [x,y]){const q=e.colonies[0],col=G.sys[q.s].planets[q.p].col;col.b.liman=Math.max(1,col.b.liman||0);e.res.ene=9000;}
   const p=G.sys[x.colonies[0].s],r=G.sys[y.colonies[0].s];if(!p.lanes.includes(r.id)){p.lanes=[...p.lanes,r.id];r.lanes=[...r.lanes,p.id];}
   for(const s of [p,r])for(const e of [x,y]){if(!s.seen.includes(e.id))s.seen.push(e.id);if(!s.surv.includes(e.id))s.surv.push(e.id);}
   x.contact[c]=y.contact[b]=true;(x.pact||={})[c]=(y.pact||={})[b]=true;x.rel[c]=y.rel[b]=85;
   EconomyLedger.sync();for(let i=0;i<50;i++){x.res.qcr=(x.res.qcr||0)+1;EconomyLedger.sync('Stratejik hammadde çıkarma','production');}
   x.res.qcr-=6;EconomyLedger.sync('Bina inşaatı peşin ödemesi','building');G.economyHistory.started=Math.min(G.economyHistory.started,G.day-60);MP1Host.host.publish();},[b,c]);
  await settle('SM1');await wait(B,()=>(G.p.res.qcr||0)===44,undefined,15000);
  await B.evaluate(()=>UI.openGlobal('ekonomi'));
  const chips=await B.locator('#diploPane [data-a="ecoPick"].ecoChip').evaluateAll(x=>x.map(e=>e.dataset.x));for(const k of ['nul','aet','qcr','neu','nan','exp','bio'])assert.ok(chips.includes(k),k);
  await tap(B,'#diploPane .ecoChip[data-x="qcr"]');assert.equal(await B.evaluate(()=>EconomyUI.resource),'qcr');
  const x=await same(B,b,'qcr');assert.equal(x.production,50);assert.equal(x.consumption,6);
  const row=await B.locator('#diploPane tr:has([data-stock="qcr"])').innerText();assert.match(row,/44[\s\S]*\+50 çıkarım/);
  assert.equal(await B.evaluate(()=>{const p=document.getElementById('diploPane');return p.scrollWidth>p.clientWidth+2;}),false);await shot(B,'sm1-ekonomi');console.log(JSON.stringify({chips:chips.length,x}));
 });
 await test('SM2 · C, B stoğunu göremez; B→C hediye: geçersiz miktar ret, 3 birim ayrılır, tek konvoy, tek teslim; iki panel host ile aynı',async()=>{
  const leak=await C.evaluate(b=>({stock:G.emps.filter(e=>e.id&&(e.res?.qcr||0)>0).length,rows:Object.keys(G.economyHistory?.empires||{})}),b);assert.equal(leak.stock,0);assert.deepEqual(leak.rows,['0']);
  const before=await H.evaluate(()=>[serialize(),RND_STATE]);
  for(const v of [0,13,1.5,-2])assert.notEqual((await cmd('B',{kind:'gift',target:c,r:'qcr',v})).status,'ok');
  assert.notEqual((await cmd('C',{kind:'gift',target:b,r:'qcr',v:3})).status,'ok','C stoğu yok');
  const mid=await H.evaluate(()=>[serialize(),RND_STATE]);assert.equal(mid[1],before[1]);
  assert.equal((await cmd('B',{kind:'gift',target:c,r:'qcr',v:3})).status,'ok');await settle('SM2 imza');
  assert.equal((await host(b,'qcr')).reserved,3);await same(B,b,'qcr');
  /* korsan yağması ayrı sınanır (M4); burada tek teslim ölçülür → yabani silahlı filolar fikstürden çıkar */
  await H.evaluate(()=>{const wild=f=>G.emps[f.e]?.wild;G.fleets=G.fleets.filter(f=>!wild(f));for(const s of G.sys)delete s.nest;MP1Host.host.publish();});
  const convoy=()=>H.evaluate(b=>{const v=G.commerce.convoys.find(v=>v.r==='qcr'&&v.e===b);return v?v.status:null;},b),day=()=>H.evaluate(()=>G.day),d0=await day();
  for(let i=0;i<6&&!(await convoy());i++)await advance(5);
  await settle('SM2 yükleme');const load=await same(B,b,'qcr');assert.equal(load.loaded,3);assert.equal(load.consumption,6,'yük gider sayılmaz');assert.equal(load.stock,41);
  /* iki başkent arası fikstür hattı uzundur; konvoy gerçek hızıyla gider (180 günlük sözleşme ömrü üst sınır) */
  while((await convoy())!=='delivered'&&(await day())<d0+400)await advance(10);
  await settle('SM2 teslim');const got=await H.evaluate(([b,c])=>({b:G.emps[b].res.qcr,c:G.emps[c].res.qcr,n:G.commerce.convoys.filter(v=>v.r==='qcr'&&v.e===b).map(v=>[v.status,v.delivered,v.lost])}),[b,c]);
  assert.deepEqual(got.n,[['delivered',3,0]]);assert.equal(got.c,3);assert.equal(got.b,41);
  const y=await same(C,c,'qcr'),x=await same(B,b,'qcr');assert.equal(y.delivered,3);assert.equal(y.stock,3);console.log(JSON.stringify({gun:(await day())-d0,load,got,b:x,c:y}));
 });
};
