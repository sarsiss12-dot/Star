'use strict';
/* ÇIKARIM-TERRAFORM.0 C17 — Sensör Dizisi.
   S1 kusur (aday ve K0'da aynı, bilinçli olarak değişmedi): rebuildStructIndex b.sensor sayacı artar ama hiçbir görüş kodu okumaz —
      nativeSensorVision / updateVision / mods.sensor sensörlü ve sensörsüz aynı; sahipsiz sistemdeki sensör kendi sistemini bile göstermez.
      Yeni menzil / istihbarat gücü uydurulmadı (kullanıcı kararı).
   S2 AI dar uygunluk düzeltmesi: işlevsiz yapıya yatırım yok — kendi sisteminde (görüş ve ikmal zaten var) aiPickStruct sensör seçmez
      (K0: son yedek olarak 'sensor' döner); sahipsiz sistemde ileri ikmal işlevi gerçek olduğundan seçim kuralı aynı.
   S3 yetkisiz bilgi yok: sensörlü sahipsiz sistem kurucunun görünür kümesine girmez; ayna / Save8 alanı yok; RNG çekilmez.
   STARS_ROOT=<K0> negatif kontrol (S2 K0'da FAIL). */
const assert=require('node:assert/strict'),path=require('node:path');
const {fresh}=require('./helpers/dispatch-fixture');
const H=require('./helpers/95e-fixture').harness(),end=H.end;
const test=(n,f)=>H.test(n,()=>{const r=f();if(r!==undefined)console.log('  ↳ '+n.split(' ')[0]+' '+JSON.stringify(r));});
const root=process.env.STARS_ROOT?path.resolve(process.env.STARS_ROOT):path.resolve(__dirname,'..');
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')'));
const mk=()=>{const h=fresh(0,root);h.run(`
  /* 0–9 E'nin; 10–14 sahipsiz zincir 5–10–11–12–13–14 */
  for(let i=10;i<15;i++){G.sys[i].owner=-1;G.sys[i].x=i*100;G.sys[i].y=0;G.sys[i].seen=[];G.sys[i].surv=[];}
  link(5,10);link(10,11);link(11,12);link(12,13);link(13,14);
  function vis(){const v=[...nativeSensorVision(E)].sort((a,b)=>a-b);updateVision(false);return {native:v,ui:[...G.vis].sort((a,b)=>a-b),mods:E.mods.sensor|0};}`);return h;};

test('S1 · kusur: b.sensor sayılır ama görüş aynı (kendi ve sahipsiz sistem); menzil uydurulmadı',()=>{
 const h=mk();
 const o=J(h,`(()=>{recalcMods(E);const a=vis();G.sys[5].built.sensor=E.id;G.sys[13].built.sensor=E.id;G._structAt=-1;const sb=structBonus(E).sensor;recalcMods(E);const b=vis();
  return {a,b,sb,sees13:b.native.includes(13),sees14:b.native.includes(14)};})()`);
 assert.equal(o.sb,2);assert.deepEqual(o.b,o.a);assert.equal(o.sees13,false);assert.equal(o.sees14,false);
 return {sensorCounter:o.sb,visible:o.b.native.length,mods:o.b.mods};
});

test('S2 · AI kendi sisteminde işlevsiz sensör seçmez (görüş / ikmal zaten var); sahipsizde kural aynı',()=>{
 const h=mk();
 const o=J(h,`(()=>{E.ai=true;const plan=aiEconomyPlan(E);const own=G.sys[6];
  for(const k of ['derin_goz','maden_ist','bilim_ist','platform','tersane_h','tic_ist','role','karakol'])own.built[k]=E.id;G._structAt=-1;
  const rng=RND_STATE;const pickOwn=aiPickStruct(E,own,plan);
  const free=G.sys[12];for(const k of ['derin_goz','maden_ist','bilim_ist','platform','tersane_h','tic_ist','role','karakol'])free.built[k]=E.id;
  const pickFree=aiPickStruct(E,free,plan);return {pickOwn,pickFree,rng:RND_STATE===rng,supOwn:isSupplyNode(E,own),visOwn:nativeSensorVision(E).has(own.id)};})()`);
 assert.equal(o.supOwn,true);assert.equal(o.visOwn,true);
 assert.equal(o.pickOwn,null,'AI kendi sisteminde işlevsiz Sensör Dizisi seçiyor');
 assert.equal(o.pickFree,'sensor');assert.equal(o.rng,true);
 return o;
});

test('S3 · yetkisiz bilgi yok: sensörlü sahipsiz sistem görünmez; ayna alanı ve Save8 değişmez',()=>{
 const h=mk();
 const o=J(h,`(()=>{G.sys[13].built.sensor=E.id;G._structAt=-1;recalcMods(E);deserialize(serialize());const s1=serialize();deserialize(s1);const s2=serialize();
  const keys=Object.keys(STRUCTS.sensor).sort();return {vis13:nativeSensorVision(G.emps[0]).has(13),same:s1===s2,keys};})()`);
 assert.equal(o.vis13,false);assert.equal(o.same,true);assert.deepEqual(o.keys,['c','d','ay','ico','n','on','sp'].sort());
 return o;
});

end();
