'use strict';
/* TEKNİK-KABUL.0 A3 — galaktik kriz doğuşunda Save8 yeniden yükleme eşdeğerliği.
   Bulgu (doğal 100/9 tohum 123, nihai aday kontrol noktası ay 180 → gün 5520): kriz devleti ay başı crisisTick içinde doğar.
   (1) Yükleme normalizeDiplomaticBindings her canlı savaş çiftinde endTreatiesForWar çalıştırır (ally / pact = false); doğuş bunu
   yazmıyordu. (2) "ortak tehdit" fraksiyon +14'ü economyTick'ten sonra gelir; mods bir ay bayat kalıyordu (A1 tehdit sınıfı), tolerans
   aşılınca yükleme taze değer kurar. (3) Kriz devletinin türetilmiş ekonomisi (savaşlı mods, gelir, lüks, araştırma kaydı) yüklemede
   economyTick(true) / restoreResearch ile kurulur, doğuşta kurulmuyordu. Üçü de K0'da (3bd83503) aynı; K0 negatif kontrol
   STARS_ROOT=<K0 / önceki aday> ile A3-1 ve A3-2 düşer. Yeni RNG çekimi yok (A3-3). */
const assert=require('node:assert/strict'),path=require('node:path');
const {fresh}=require('./helpers/dispatch-fixture');const {runtime}=require('./helpers/runtime');
const H=require('./helpers/95e-fixture').harness(),end=H.end;
const test=(n,f)=>H.test(n,()=>{const r=f();if(r!==undefined)console.log('  ↳ '+n.split(' ')[0]+' '+JSON.stringify(r));});
const root=process.env.STARS_ROOT?path.resolve(process.env.STARS_ROOT):path.resolve(__dirname,'..');
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')'));
const roundTrip=h=>{const s=h.run('serialize()');const h2=runtime({root});h2.sb.S=s;assert.equal(h2.run('deserialize(S)'),true);const s2=h2.run('serialize()');
 if(s===s2)return [];const a=JSON.parse(s),b=JSON.parse(s2),o=[];a.emps.forEach((e,i)=>{for(const k of Object.keys(e))if(JSON.stringify(e[k])!==JSON.stringify((b.emps[i]||{})[k]))o.push(i+'.'+k);});
 for(const k of Object.keys(a))if(k!=='emps'&&JSON.stringify(a[k])!==JSON.stringify(b[k]))o.push(k);return o.slice(0,12);};
const mk=()=>{const h0=fresh(0,root);h0.run('G.autoSave=false;G.speed=0;');const h=runtime({root});h.sb.S=h0.run('serialize()');assert.equal(h.run('deserialize(S)'),true);h.run('G.autoSave=false;G.speed=0;');assert.deepEqual(roundTrip(h),[],'taban dünya yükle → kaydet eşit');return h;};
/* Kriz ay başında doğar: önce pakt / ittifak kur, sonra aşama 0'dan zamanı gelmiş kriz */
const spawn=h=>{h.run(`G.cfg.crisis='normal';G.cfg.crisisPower='normal';
 const L=G.emps.filter(e=>!e.dead&&!e.wild);for(let i=0;i+1<L.length;i+=2){const a=L[i],b=L[i+1];a.pact=a.pact||{};b.pact=b.pact||{};a.pact[b.id]=b.pact[a.id]=true;}
 for(const e of L)recalcMods(e);
 G.crisis={stage:0,at:2210,atMonth:1,age:0,warned:true};delete G.crisisId;crisisTick();`);
 assert.equal(h.run('typeof G.crisisId==="number"&&!!G.emps[G.crisisId]&&G.emps[G.crisisId].crisisSide===true'),true,'kriz devleti doğdu');};
const stale=(h,id)=>h.run(`(()=>{const e=G.emps[${id}],m=JSON.stringify(e.mods);const c=Object.assign(Object.create(Object.getPrototypeOf(e)),e);recalcMods(c);return m!==JSON.stringify(c.mods);})()`);

test('A3-1 · kriz doğuşu: canlı her devletle ally / pact kapanışı yazılır, kriz devleti türetilmiş ekonomisiyle doğar; yükle → kaydet eşit',()=>{
 const h=mk();spawn(h);
 const r=J(h,`(()=>{const c=G.emps[G.crisisId];const live=G.emps.filter(o=>o.id!==c.id&&!o.dead);
  return {crisis:c.id,allyClosed:live.every(o=>o.ally[c.id]===false&&c.ally[o.id]===false),
   pactClosed:live.filter(o=>o.pact).every(o=>o.pact[c.id]===false),research:!!c.research,trade:!!c.trade,luxury:!!c.luxury,incEtk:c.inc.etk};})()`);
 const diff=roundTrip(h);
 assert.equal(r.allyClosed,true);assert.equal(r.pactClosed,true);assert.equal(r.research,true);assert.equal(r.trade,true);assert.equal(r.luxury,true);
 assert.equal(stale(h,r.crisis),false,'kriz devletinin mods\'u savaş durumuyla güncel');
 assert.deepEqual(diff,[]);return {...r,diff};
});

test('A3-2 · "ortak tehdit" fraksiyon +14 sonrası her devletin mods\'u güncel (A1 tehdit sınıfı)',()=>{
 const h=mk();spawn(h);
 const ids=J(h,`G.emps.filter(e=>!e.dead&&!e.wild&&e.factions&&e.factions.length).map(e=>e.id)`);
 assert.ok(ids.length>=2,'fraksiyonlu devlet var');
 const log=J(h,`G.emps.filter(e=>!e.dead&&!e.wild&&e.factions&&e.factions.length).map(e=>e.factions[0].log[0].t)`);
 assert.ok(log.every(t=>t==='ortak tehdit'));
 const st=ids.filter(id=>stale(h,id));assert.deepEqual(st,[]);
 assert.deepEqual(roundTrip(h),[]);return {ids:ids.length,stale:st};
});

test('A3-3 · eklenen kurulum adımları RNG çekmez',()=>{
 const h=mk();spawn(h);
 const r=J(h,`(()=>{const c=G.emps[G.crisisId];const r0=RND_STATE;
  for(const o of G.emps)if(o.id!==c.id&&!o.dead)endTreatiesForWar(c,o);
  researchState(c);recalcMods(c);c.inc=empireIncome(c);refreshLuxury(c);for(const e of G.emps)threatModsSync(e);
  return {same:r0===RND_STATE};})()`);
 assert.equal(r.same,true);return r;
});

test('A3-4 · var olan kriz devleti yeniden kurulmaz (ensureCrisisEmpire mevcut kimliği döndürür)',()=>{
 const h=mk();spawn(h);
 const r=J(h,`(()=>{const n=G.emps.length,id=G.crisisId,s=JSON.stringify(G.emps[id].ally);const c=ensureCrisisEmpire();return {same:c.id===id&&G.emps.length===n,ally:JSON.stringify(c.ally)===s};})()`);
 assert.deepEqual(r,{same:true,ally:true});return r;
});

end();
