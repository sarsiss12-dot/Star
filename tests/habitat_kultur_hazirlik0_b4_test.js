'use strict';
/* (TEKNİK-KABUL.0 B12: yerel bonus +3; B4-1 / B4-3 beklentisi yeni sabite göre, anlam aynı.)
   HABITAT-KÜLTÜR-HAZIRLIK.0 B4 — Sensör Dizisi yerel görüşü (kurulduğu sistemden normal menzil + 1 hiperyol).
   Zincir: 0–9 E'nin; 10–14 sahipsiz 5–10–11–12–13–14 (fixture). mods.sensor=0 → normal menzil 1.
   B4-1 kendi sistemindeki dizi: 5'ten 2 sıçrama (10, 11); başka kaynakların menzili değişmez; dört görüş yolu aynı küme
   B4-2 sahipsiz sistemdeki kendi dizisi kendi sistemini ve 2 sıçramayı görür; yabancı sistemde eski kurucu kaydı görüş vermez
   B4-3 iki dizi: kapsama birleşir, menziller toplanmaz; çok kaynaklı yayılım en iyi kalan menzille (erken durma yok)
   B4-4 bulutsu: dizinin sistemi bulutsu ise yalnız kendisi; fetih / söküm sonrası görüş kalkar (indeks / önbellek)
   B4-5 paylaşım: sağlayıcının kendi dizisi alıcıya doğal görüşüyle gider; üçüncü tarafa zincirleme sızmaz; tarama (surv) atlanmaz
   B4-6 AI: sınırda gerçek ek görüş varsa sensör; her şeyi gören iç sistemde yok; RNG / Save8 baytı görüşle değişmez
   STARS_ROOT=<K0> negatif kontrol. */
const assert=require('node:assert/strict'),path=require('node:path');
const {fresh}=require('./helpers/dispatch-fixture');
const H=require('./helpers/95e-fixture').harness(),end=H.end;
const test=(n,f)=>H.test(n,()=>{const r=f();if(r!==undefined)console.log('  ↳ '+n.split(' ')[0]+' '+JSON.stringify(r));});
const root=process.env.STARS_ROOT?path.resolve(process.env.STARS_ROOT):path.resolve(__dirname,'..');
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')'));
const mk=()=>{const h=fresh(0,root);h.run(`
  for(let i=10;i<15;i++){G.sys[i].owner=-1;G.sys[i].x=i*100;G.sys[i].y=0;G.sys[i].seen=[];G.sys[i].surv=[];G.sys[i].built={};delete G.sys[i].nebulaS;}
  link(5,10);link(10,11);link(11,12);link(12,13);link(13,14);E.extra=E.extra||{};E.extra.sensor=0;recalcMods(E);E.mods.sensor=0;
  const ch=new Set([10,11,12,13,14]);
  function chain(set){return [...set].filter(id=>ch.has(id)).sort((a,b)=>a-b);}
  function all(e=E){G._structAt=-1;const n=chain(nativeSensorVision(e)),x=chain(explorationContext(e).visible),hv=chain(humanVisionContext(e).visible);let ui=null;if(e===G.p){updateVision(false);ui=chain(G.vis);}return {n,x,hv,ui};}`);return h;};

test('B4-1 · kendi sistemindeki dizi: normal menzil + 3 (TEKNİK-KABUL.0 B12; 10–13, 14 yok); dört görüş yolu aynı; dizisiz eski küme',()=>{
 const h=mk();
 const o=J(h,`(()=>{const a=all();G.sys[5].built.sensor=E.id;const b=all();return {a,b};})()`);
 assert.deepEqual(o.a.n,[10]);assert.deepEqual(o.b.n,[10,11,12,13]);
 for(const k of ['x','hv','ui'])assert.deepEqual(o.b[k],o.b.n,k);
 return o.b;
});

test('B4-2 · sahipsiz sistemdeki kendi dizisi: 12 ve 2 sıçrama (10–14); yabancı sistemde eski kurucu kaydı görüş vermez',()=>{
 const h=mk();
 const o=J(h,`(()=>{G.sys[12].built.sensor=E.id;const a=all();territoryOwnerSet(G.sys[12],G.emps[3].id);G.sys[12].built.sensor=E.id;const b=all();return {a:a.n,b:b.n};})()`);
 assert.deepEqual(o.a,[10,11,12,13,14]);assert.deepEqual(o.b,[10]);
 return o;
});

test('B4-3 · iki dizi: kapsama birleşir, menziller toplanmaz; geç gelen daha uzun menzil erken durdurulmaz',()=>{
 const h=mk();
 const o=J(h,`(()=>{for(let i=15;i<18;i++){G.sys[i].owner=-1;G.sys[i].built={};delete G.sys[i].nebulaS;}link(14,15);link(15,16);link(16,17);
  G.sys[5].built.sensor=E.id;G.sys[11].built.sensor=E.id;const v=[...nativeSensorVision(E)].filter(id=>id>=10&&id<18).sort((a,b)=>a-b);
  const r=[...sensorRangeVision([[11,1],[13,3]])].filter(id=>id>=10).sort((a,b)=>a-b);return {v,r};})()`);
 assert.deepEqual(o.v,[10,11,12,13,14,15],'5 → 13 ve 11 → 15 (her biri 4 sıçrama); birleşik, toplanmaz');
 assert.deepEqual(o.r,[10,11,12,13,14,15,16],'çok kaynaklı en iyi kalan menzil');
 return o;
});

test('B4-4 · bulutsu dizisi yalnız kendi sistemi; fetih ve söküm sonrası görüş kalkar',()=>{
 const h=mk();
 const o=J(h,`(()=>{G.sys[12].built.sensor=E.id;G.sys[12].nebulaS=true;const neb=all().n;delete G.sys[12].nebulaS;
  const before=all().n;captureSystem(G.sys[12],3,'cession');const after=all().n;return {neb,before,after,built:G.sys[12].built.sensor};})()`);
 assert.deepEqual(o.neb,[10,12]);assert.deepEqual(o.before,[10,11,12,13,14]);assert.deepEqual(o.after,[10]);assert.equal(o.built,3);
 return o;
});

test('B4-5 · paylaşım: sağlayıcının kendi dizisi alıcıya doğal görüşüyle; üçüncü tarafa zincirleme yok; tarama (surv) atlanmaz',()=>{
 const h=mk();
 const o=J(h,`(()=>{const P=G.emps[3],Q=G.emps[4];G.sys[13].built.sensor=P.id;P.dead=false;Q.dead=false;
  P.visionFrom={};E.visionFrom={[P.id]:1};Q.visionFrom={[E.id]:1};delete E.war[P.id];delete P.war[E.id];delete Q.war[E.id];delete E.war[Q.id];
  const eSees=chain(humanVisionContext(E).visible),qSees=chain(humanVisionContext(Q).visible),pNative=chain(nativeSensorVision(P));
  const surv=G.sys[14].surv.includes(E.id);return {pNative,eSees,qSees,surv};})()`);
 for(const id of [11,12,13,14])assert.ok(o.pNative.includes(id),'sağlayıcı dizisi '+id);assert.ok(o.eSees.includes(14),'alıcı sağlayıcının doğal görüşünü alır');
 assert.equal(o.qSees.includes(14),false,'üçüncü tarafa zincirleme sızıntı');assert.equal(o.surv,false);
 return o;
});

test('B4-6 · AI: sınırda gerçek ek görüş → sensör; her şeyi gören iç sistemde yok; RNG / Save8 baytı görüşle değişmez',()=>{
 const h=mk();
 const o=J(h,`(()=>{E.ai=true;const plan=aiEconomyPlan(E);const fill=s=>{for(const k of ['derin_goz','maden_ist','bilim_ist','platform','tersane_h','tic_ist','role','karakol'])s.built[k]=E.id;};
  fill(G.sys[5]);fill(G.sys[6]);G._structAt=-1;AI_VIEW_CACHE.delete(E);const rng=RND_STATE;
  const border=aiPickStruct(E,G.sys[5],plan),gain=aiSensorGain(E,G.sys[5]),inner=aiPickStruct(E,G.sys[6],plan),gainIn=aiSensorGain(E,G.sys[6]);
  const s0=serialize();updateVision(false);const s1=serialize();return {border,gain,inner,gainIn,rng:RND_STATE===rng,save:s0===s1};})()`);
 assert.equal(o.border,'sensor');assert.ok(o.gain>0);assert.equal(o.inner,null);assert.equal(o.gainIn,0);assert.equal(o.rng,true);assert.equal(o.save,true);
 return o;
});

end();
