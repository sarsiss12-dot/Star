'use strict';
/* TEKNİK-KABUL.0 A1 — Save8 yeniden yükleme eşdeğerliği.
   Kök 1 (olgun 404/ulu ay 12): tehdit puanı recalcMods girdisidir (threatMods); kriz sonu çözülme, gerekçesiz savaş, eşik altına erime
   vb. puanı değiştirip mods / cap'i yenilemiyordu. Kayıt bu arada alınınca yükleme (loadKeepModsMatch toleransı aşılır) taze mods / inc
   kurar; kesintisiz oyun bayat değerle sürer → N ≠ R. Artık değişen yol recalcMods çağırır (threatModsSync); yükle → kaydet baytı aynı.
   Kök 2 (404/ulu yeni oyun ay 43–46): fedRestoreAgenda doğrulanan gündem kaydını sabit anahtar sırasıyla yeniden kuruyordu; anlamsal
   aynı, bayt farklı. Artık kayıttaki sıra korunur. STARS_ROOT=<K0> negatif kontrol (A1-1…A1-4 düşer). */
const assert=require('node:assert/strict'),path=require('node:path');
const {fresh}=require('./helpers/dispatch-fixture');const {runtime}=require('./helpers/runtime');
const H=require('./helpers/95e-fixture').harness(),end=H.end;
const test=(n,f)=>H.test(n,()=>{const r=f();if(r!==undefined)console.log('  ↳ '+n.split(' ')[0]+' '+JSON.stringify(r));});
const root=process.env.STARS_ROOT?path.resolve(process.env.STARS_ROOT):path.resolve(__dirname,'..');
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')'));
/* yükle → kaydet: ilk farklı devlet alanları */
const roundTrip=h=>{const s=h.run('serialize()');const h2=runtime({root});h2.sb.S=s;assert.equal(h2.run('deserialize(S)'),true);const s2=h2.run('serialize()');
 if(s===s2)return [];const a=JSON.parse(s),b=JSON.parse(s2),o=[];a.emps.forEach((e,i)=>{for(const k of Object.keys(e))if(JSON.stringify(e[k])!==JSON.stringify(b.emps[i][k]))o.push(i+'.'+k);});
 for(const k of Object.keys(a))if(k!=='emps'&&JSON.stringify(a[k])!==JSON.stringify(b[k]))o.push(k);return o.slice(0,8);};
/* fikstür devlet 0'ı recalcMods'suz değiştirir: bir kez yükleyip kanonik dünyadan başla */
const mk=()=>{const h0=fresh(0,root);h0.run('G.autoSave=false;G.speed=0;');const h=runtime({root});h.sb.S=h0.run('serialize()');assert.equal(h.run('deserialize(S)'),true);h.run('G.autoSave=false;G.speed=0;');assert.deepEqual(roundTrip(h),[],'taban dünya yükle → kaydet eşit');return h;};
const stale=(h,id)=>h.run(`(()=>{const e=G.emps[${id}],m=JSON.stringify(e.mods);const c=Object.assign(Object.create(Object.getPrototypeOf(e)),e);recalcMods(c);return m!==JSON.stringify(c.mods);})()`);

test('A1-1 · kriz sonu tehdit çözülmesi mods\'u yeniler; yükle → kaydet eşit',()=>{
 const h=mk();h.run(`var A=G.emps[1];A.threatFrozen=53;delete A.threat;recalcMods(A);`);
 assert.equal(h.run('typeof crisisActive==="function"&&crisisActive()'),false);
 h.run('crisisDiplomacyTick()');
 const r={threat:h.run('A.threat'),stale:stale(h,1),diff:roundTrip(h)};
 assert.deepEqual(r.diff,[]);assert.equal(r.threat,26.5);assert.equal(r.stale,false);return r;
});

test('A1-2 · gerekçesiz savaş (+34 tehdit) mods\'u hemen yeniler; yükle → kaydet eşit',()=>{
 const h=mk();h.run(`var A=G.emps[1],B=G.emps[2];delete A.threat;recalcMods(A);`);
 assert.equal(h.run('warHadCause(A,B)'),false);
 h.run('judgeCasusBelli(A,B)');
 const r={threat:h.run('A.threat'),stale:stale(h,1),diff:roundTrip(h)};
 assert.deepEqual(r.diff,[]);assert.equal(r.threat,34);assert.equal(r.stale,false);return r;
});

test('A1-3 · erime 20 eşiğinin altına inince mods yenilenir; eşik üstü küçük erime eskisi gibi ay başını bekler',()=>{
 const h=mk();h.run(`var A=G.emps[1];A.war={};A.threat=20.3;recalcMods(A);threatTick();`);
 const below={threat:h.run('A.threat'),stale:stale(h,1),diff:roundTrip(h)};
 assert.deepEqual(below.diff,[]);assert.ok(below.threat<20);assert.equal(below.stale,false);
 h.run(`A.threat=60;recalcMods(A);threatTick();`);
 const above={threat:h.run('A.threat'),stale:stale(h,1),diff:roundTrip(h)};
 assert.equal(above.threat,59.45);assert.equal(above.stale,true,'eşik üstü erime recalcMods çağırmaz (davranış K0 ile aynı)');
 assert.deepEqual(above.diff,[],'küçük bayatlık yüklemede korunur (loadKeep toleransı)');
 return {below,above};
});

test('A1-4 · federasyon gündemi kaydı yüklemede anahtar sırasını korur',()=>{
 const h=mk();
 const r=J(h,`(()=>{const opts={kind:'joinWar',target:2,sponsor:1};
  const row={id:1,by:1,kind:'motion',law:'motion',options:opts,key:fedAgendaKey('motion','motion',opts),created:10,expires:100,status:'resolved',defenseFront:1,vote:'v1',why:'w',updated:20};
  const f={agenda:{v:1,next:3,items:[],history:[row],emergencyStreak:1}};const before=JSON.stringify(f.agenda);fedRestoreAgenda(f);
  return {before,after:JSON.stringify(f.agenda),keys:Object.keys(f.agenda.history[0]),optKeys:Object.keys(f.agenda.history[0].options)};})()`);
 assert.equal(r.after,r.before);return {keys:r.keys.join(','),opt:r.optKeys.join(',')};
});

test('A1-5 · doğrulama korunur: geçersiz gündem satırı yine düşer, eksik streak eklenmez',()=>{
 const h=mk();
 const r=J(h,`(()=>{const f={agenda:{v:1,next:5,items:[{id:2,by:99,kind:'motion',options:{},created:1,expires:2}],history:[]}};fedRestoreAgenda(f);return f.agenda;})()`);
 assert.deepEqual(r,{v:1,next:5,items:[],history:[]});return r;
});

end();
