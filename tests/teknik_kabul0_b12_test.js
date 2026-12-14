'use strict';
/* TEKNİK-KABUL.0 B12 — Sensör Dizisi yerel bonusu +1 → +3 (kullanıcı isteği). Teknolojisiz toplam 4 hiperhat: dördüncü halka görünür,
   beşinci görünmez; teknoloji (mods.sensor) ayrıca eklenir; koloni / filo normal menzili değişmez; kesişen diziler birleşir, toplanmaz;
   dört görüş yolu ve AI kazanç hesabı aynı sabiti kullanır; bedel / süre aynı. STARS_ROOT=<K0> negatif kontrol (B12-1…B12-4 düşer). */
const assert=require('node:assert/strict'),path=require('node:path');
const {fresh}=require('./helpers/dispatch-fixture');
const H=require('./helpers/95e-fixture').harness(),end=H.end;
const test=(n,f)=>H.test(n,()=>{const r=f();if(r!==undefined)console.log('  ↳ '+n.split(' ')[0]+' '+JSON.stringify(r));});
const root=process.env.STARS_ROOT?path.resolve(process.env.STARS_ROOT):path.resolve(__dirname,'..');
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')'));
/* 5 (kendi) – 10 – 11 – … – 19 zinciri, hepsi sahipsiz ve bulutsuz */
const mk=()=>{const h=fresh(0,root);h.run(`
  for(let i=10;i<20;i++){G.sys[i].owner=-1;G.sys[i].x=i*100;G.sys[i].y=0;G.sys[i].seen=[];G.sys[i].surv=[];G.sys[i].built={};delete G.sys[i].nebulaS;}
  link(5,10);for(let i=10;i<19;i++)link(i,i+1);E.extra=E.extra||{};E.extra.sensor=0;recalcMods(E);E.mods.sensor=0;
  const ch=new Set([10,11,12,13,14,15,16,17,18,19]);
  function chain(set){return [...set].filter(id=>ch.has(id)).sort((a,b)=>a-b);}
  function all(e=E){G._structAt=-1;const n=chain(nativeSensorVision(e)),x=chain(explorationContext(e).visible),hv=chain(humanVisionContext(e).visible);let ui=null;if(e===G.p){updateVision(false);ui=chain(G.vis);}return {n,x,hv,ui};}`);return h;};

test('B12-1 · teknolojisiz: dizi kaynağından 4 sıçrama görünür, 5. görünmez; dört görüş yolu aynı',()=>{
 const h=mk();
 const o=J(h,`(()=>{G.sys[12].built.sensor=E.id;return all();})()`);
 assert.deepEqual(o.n,[10,11,12,13,14,15,16],'12 → 16 dördüncü halka (8 ve 17 beşinci)');
 for(const k of ['x','hv','ui'])assert.deepEqual(o[k],o.n,k);
 return o.n;
});

test('B12-2 · teknoloji ayrıca eklenir (mods.sensor=1 → 5 sıçrama); dizisiz koloni / filo menzili değişmez',()=>{
 const h=mk();
 const o=J(h,`(()=>{const base0=all().n;E.mods.sensor=1;const base1=all().n;G.sys[12].built.sensor=E.id;const arr=all().n;return {base0,base1,arr};})()`);
 assert.deepEqual(o.base0,[10],'koloni normal menzili 1');assert.deepEqual(o.base1,[10,11],'teknolojiyle 2');
 assert.deepEqual(o.arr,[10,11,12,13,14,15,16,17],'12 → 17 (1 + 3 + 1)');
 return o;
});

test('B12-3 · kesişen diziler birleşir, menzil zincirlenmez / toplanmaz',()=>{
 const h=mk();
 const o=J(h,`(()=>{G.sys[11].built.sensor=E.id;G.sys[13].built.sensor=E.id;return all().n;})()`);
 assert.deepEqual(o,[10,11,12,13,14,15,16,17],'13 → 17; 11 + 13 toplansaydı daha uzak');
 return o;
});

test('B12-4 · AI kazanç hesabı aynı menzili kullanır (dördüncü halka sayılır, beşinci sayılmaz)',()=>{
 const h=mk();
 const o=J(h,`(()=>{E.ai=true;G._structAt=-1;AI_VIEW_CACHE.delete(E);const vis=aiView(E).ctx.visible;const s=G.sys[12];
  const exp=[...sensorRangeVision([[12,1+(E.mods.sensor|0)+3]])].filter(id=>!vis.has(id)&&G.sys[id].owner!==E.id).length;
  return {gain:aiSensorGain(E,s),exp,c16:sensorRangeVision([[12,4]]).has(16),c17:sensorRangeVision([[12,4]]).has(17)};})()`);
 assert.equal(o.gain,o.exp);assert.ok(o.gain>=6,'12 çevresinde en az 6 yeni sistem (10 zaten görünür)');assert.equal(o.c16,true);assert.equal(o.c17,false);
 return o;
});

test('B12-5 · bedel / süre / açıklama: 240 min + 70 ala, 8 ay; metin üç hiperyol fazlası; sabit 3',()=>{
 const h=mk();
 const o=J(h,`({c:STRUCTS.sensor.c,ay:STRUCTS.sensor.ay,d:STRUCTS.sensor.d,k:typeof SENSOR_ARRAY_BONUS==='number'?SENSOR_ARRAY_BONUS:null})`);
 assert.deepEqual(o.c,{min:240,ala:70});assert.equal(o.ay,8);assert.match(o.d,/üç hiperyol fazlası/);assert.match(o.d,/4 sıçrama/);assert.equal(o.k,3);
 return {c:o.c,ay:o.ay,k:o.k};
});

end();
