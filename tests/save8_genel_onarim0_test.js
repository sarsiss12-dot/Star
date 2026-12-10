'use strict';
/* SAVE8-GENEL-ONARIM.0 — kesintisiz oyun (N) ile kaydet → yükle → devam (R) ve iki kez yükle (R2) eşdeğerliği.
   Çalışma zamanı değişiklikleri: main.js loadKeepCapture / loadKeepRestore (Save8 v8'de ZATEN olan uygulanmış ekonomi ve önbellek
   damgaları doğrulanırsa yükleme sonunda kayıttaki değere döner), updateVision(mark) / rebuildDerivedStateAfterLoad(…, viewOnly)
   (yükleme keşif alanlarına yazmaz), runRecovery yalnız eksik _reach'i kurar; news.js restore alan sırası = yayın sırası;
   ui.js UI.refresh ve map.js View.draw güç / baskı damgalarını geri koyar; map.js seçili filo çizim önbelleği enumerable değil.
   A1  N / R / R2: orta / 6 AI, 3 tohum, ay ortası kayıt; 75 gün her yarım gün Save8 SHA + RNG birebir; kaydedilmeyen _reach ilk ay sonu yenilemesinden sonra birebir
   A2  yükle → kaydet bayt bayt aynı (ay sonu + ay ortası, ulu / 9); ikinci yük de aynı
   A3  ay ortasında lüks / pakt değişse bile yükleme uygulanmış lüksü ve modları erken düşürmez (devlet ekonomisi N ile aynı kalır)
   A4  bozuk / düşmanca ekonomi alanı (NaN, sınır dışı, bilinmeyen lüks, geçersiz devlet, gelecek damga) → o devlet eski yeniden hesap yolu
   A5  misafir aynası (mpVisible) eski yolda: loadKeepCapture null
   A6  sunum yolları (UI.refresh sistem paneli, View.draw seçili filo lojistik katmanı, runRecovery) Save8 / RNG / _reach'e yazmaz
   A8  sonradan değişen devlet rengi (arma.primary) ve mizaç damgası (_persAt) yükle → kaydet bayt eşit, görünüm aynı
   A7  Kapı B negatif kontrol (BLOKE kanıtı): ay ortası motorun setFocus'u (Garnizon) — kaydedilmeyen _reach yüzünden R'de claimOf /
       canEnter N'den farklı. Bu fark bu fazda KAPANMADI (Save8'de alan yok; yeni alan kullanıcı kararı); test farkın VARLIĞINI sabitler. */
const assert=require('assert/strict'),crypto=require('crypto'),path=require('path'),{runtime}=require('./helpers/runtime');
const ROOT=process.env.STARS_ROOT?path.resolve(process.env.STARS_ROOT):path.resolve(__dirname,'..');let pass=0,fail=0;
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const STEP=`(function(){const m=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();if(Math.floor(G.day/30)>m)monthTick();})()`;
function fresh(seed,size,ai){const h=runtime({root:ROOT});h.run(`resetSetupNaming();setupGame({...CFG,seed:${seed},size:'${size}',aiCount:${ai}});G.autoSave=false;`);return h;}
function load(raw){const h=runtime({root:ROOT});h.sb.S=raw;assert.equal(h.run('deserialize(S)'),true,'yükleme');h.run('G.autoSave=false;delete globalThis.S');return h;}
const steps=(h,days)=>{for(let i=0;i<days*2;i++)h.run(STEP);};
const reach=h=>h.run('G.sys.map(s=>s._reach).join(",")');
const st=h=>[sha(h.run('serialize()')),h.run('RND_STATE'),reach(h)];
function test(name,fn){try{fn();pass++;console.log('PASS '+name);}catch(e){fail++;console.log('FAIL '+name+'\n'+String(e&&e.stack||e).slice(0,1400));}}

test('A1 N / R / R2 kilit adım: orta / 6 AI, 3 tohum, ay 8 + 15,5 gün kayıt, 75 gün her yarım gün Save8 + RNG, ay sonundan sonra _reach',()=>{
  for(const seed of [11,23,42]){const N=fresh(seed,'orta',6);steps(N,8*30+15.5);const raw=N.run('serialize()');
    const R=load(raw),R1=R.run('serialize()'),R2=load(R1);assert.equal(R1,raw,'seed '+seed+' yükle → kaydet');
    const edge=(Math.floor(N.run('G.day')/30)+1)*30;
    for(let i=0;i<150;i++){N.run(STEP);R.run(STEP);R2.run(STEP);const a=st(N),b=st(R),c=st(R2),d=N.run('G.day');
      /* Save8 + RNG her yarım gün; kaydedilmeyen _reach (Kapı B, BLOKE) yalnız ilk ay sonu yenilemesinden sonra karşılaştırılır. */
      const k=d>edge?3:2;assert.deepEqual(b.slice(0,k),a.slice(0,k),'seed '+seed+' R gün '+d);assert.deepEqual(c.slice(0,k),a.slice(0,k),'seed '+seed+' R2 gün '+d);}}
});
test('A2 yükle → kaydet bayt bayt aynı (ulu / 9, ay 24 sonu ve +12,5 gün; ikinci yük)',()=>{
  const N=fresh(11,'ulu',9);steps(N,24*30);for(const extra of [0,12.5]){steps(N,extra);const raw=N.run('serialize()');
    const R=load(raw),r1=R.run('serialize()');assert.equal(r1,raw,'+'+extra+' gün ilk yük');assert.equal(load(r1).run('serialize()'),raw,'+'+extra+' gün ikinci yük');
    assert.equal(R.run('RND_STATE'),N.run('RND_STATE'),'RNG');}
});
test('A3 ay ortası ambargo: yükleme uygulanmış lüks / mod / gelir / ticaret ağını erken düşürmez (N ile aynı); ilk ay sonu ikisi de günceller',()=>{
  const N=fresh(22,'orta',6);steps(N,10*30);
  // ay ortasında iki devlet arasında motorun kendi ambargo yolu (siyasi kapı hemen güncel, uygulanmış lüks ay sonunda)
  const pair=JSON.parse(N.run(`JSON.stringify((()=>{for(const a of G.emps)for(const b of G.emps)if(a!==b&&!a.dead&&!b.dead&&!a.wild&&!b.wild&&a.pact&&a.pact[b.id]&&!a.war[b.id])return [a.id,b.id];return null;})())`));
  steps(N,12);if(pair)N.run(`setEmbargo(G.emps[${pair[0]}],G.emps[${pair[1]}],true)`);
  const raw=N.run('serialize()'),R=load(raw);
  const eco=h=>h.run('JSON.stringify(G.emps.map(e=>[e.inc,e.mods,e.luxury,e.trade&&e.trade.mul,e.fleetUp,e._prof]))');
  assert.equal(eco(R),eco(N),'yüklemeden hemen sonra uygulanmış ekonomi N ile aynı');
  assert.equal(R.run('serialize()'),raw);
  for(let i=0;i<40;i++){N.run(STEP);R.run(STEP);}assert.equal(eco(R),eco(N),'ay sınırından sonra da aynı');assert.equal(R.run('serialize()'),N.run('serialize()'));
  console.log('  ambargo çifti '+JSON.stringify(pair));
});
test('A4 bozuk / düşmanca ekonomi alanı → yalnız o devlet eski yeniden hesap yolu; dünya yüklenir, değerler sonlu',()=>{
  const N=fresh(11,'orta',6);steps(N,5*30+7);const base=JSON.parse(N.run('serialize()'));
  const cases=[['mods.eneMul NaN',e=>{e.mods.eneMul=null;}],['mods.shMul 1e9',e=>{e.mods.shMul=1e9;}],['bilinmeyen lüks',e=>{e.luxury={sahte:true};}],
    ['luxImport geçersiz devlet',e=>{e.luxImport={[Object.keys(LUX)[0]]:99};}],['trade.mul sınır dışı',e=>{e.trade.mul=7;}],['gelecek _powAt',e=>{e._powAt=base.day+5;}],
    ['inc eksik',e=>{delete e.inc.ene;}],['_prof bozuk',e=>{e._prof={war:'x'};}]];
  const LUX=JSON.parse(N.run('JSON.stringify(LUXURY)'));
  for(const [name,mut] of cases){const d=JSON.parse(JSON.stringify(base));mut(d.emps[1]);const R=load(JSON.stringify(d));
    const v=JSON.parse(R.run('JSON.stringify({keep:loadKeepCapture({}).length,m:G.emps[1].mods,inc:G.emps[1].inc,lux:G.emps[1].luxury,tm:G.emps[1].trade.mul})'));
    assert(Object.values(v.m).every(Number.isFinite),name+': modlar sonlu');assert(Math.abs(v.m.shMul)<5&&Math.abs(v.m.eneMul)<5,name+': mod makul');
    assert(Object.values(v.inc).every(Number.isFinite),name+': gelir sonlu');assert(Object.keys(v.lux).every(k=>LUX[k]),name+': lüks katalogda');
    assert(v.tm>=0&&v.tm<=2,name+': ağ çarpanı');
    const ref=load(JSON.stringify(base));assert.equal(R.run('JSON.stringify(G.emps[2].mods)'),ref.run('JSON.stringify(G.emps[2].mods)'),name+': başka devlet korunur');}
});
test('A5 misafir aynası (mpVisible) eski yeniden hesap yolunda kalır',()=>{
  const N=fresh(11,'orta',6);assert.equal(N.run('loadKeepCapture({mpVisible:[]})'),null);assert.equal(N.run('Array.isArray(loadKeepCapture({}))'),true);
});
test('A6 sunum yolları (UI.refresh sistem / filo, View.draw seçili filo + lojistik, runRecovery) Save8 / RNG / _reach yazmaz',()=>{
  const h=fresh(11,'ulu',9);steps(h,40);h.run('G.speed=0;G.day+=1;Commerce.tick(1);');
  const snap=()=>h.run('serialize()')+'|'+h.run('RND_STATE')+'|'+reach(h);
  for(const [name,code] of [['refresh sistem',`UI.cur='sistem';View.selSys=G.sys[G.p.home];UI.refresh();`],['refresh filo',`UI.cur='filo';UI.refresh();`],
    ['runRecovery',`runRecovery('visible',0);`],['draw lojistik',`View.sel=G.fleets.find(f=>f.e===0&&f.ships.length&&f.sys>=0)||null;LOGI_ON=true;View.draw(performance.now());View.draw(performance.now()+16);`]]){
    const a=snap();h.run(code);assert.equal(snap(),a,name);}
  assert.equal(h.run('View.sel?Object.keys(View.sel).includes("_logiAt"):false'),false,'çizim önbelleği filo anahtarlarında yok');
  assert.equal(h.run('View.sel?View.sel._logiAt===G.day:true'),true,'çizim önbelleği yine çalışır');
});
test('A8 sonradan değişen devlet rengi (ayrılıkçı / ardıl deseni) ve mizaç önbelleği damgası yükle → kaydet bayt eşit; görünüm aynı',()=>{
  const N=fresh(23,'orta',6);steps(N,40);
  /* shiftColor ile makeEmpire sonrası renk değişimi: kayıtlı arma.primary eski renkte kalır (kesintisiz oyundaki biçim). */
  N.run("G.emps[3].col='#123456';G.emps[2]._persAt=Math.max(0,(G.memAge||0)-1);");
  const raw=N.run('serialize()'),R=load(raw);assert.equal(R.run('serialize()'),raw,'yükle → kaydet');
  assert.equal(R.run('G.emps[3].emblem.primary'),N.run('G.emps[3].emblem.primary'),'kayıtlı arma korunur');
  assert.equal(R.run('JSON.stringify(stateEmblem(G.emps[3]))'),N.run('JSON.stringify(stateEmblem(G.emps[3]))'),'çizilen arma aynı (primary = col)');
  assert.equal(R.run('stateEmblem(G.emps[3]).primary'),'#123456');
  assert.equal(R.run('G.emps[2]._persAt'),N.run('G.emps[2]._persAt'),'mizaç damgası');assert.equal(R.run('personaKey(G.emps[2])'),N.run('personaKey(G.emps[2])'));
  /* Geçersiz arma alanı eskisi gibi normalize edilir */
  N.run("G.emps[4].emblem={v:1,shape:'yok',symbol:'star',pattern:'plain',primary:'#ffffff',secondary:'#000000',federation:false};");
  const R2=load(N.run('serialize()'));assert.notEqual(R2.run('G.emps[4].emblem.shape'),'yok','geçersiz şekil normalize');
});
test('A7 Kapı B negatif kontrol: ay ortası Garnizon odağı → R claimOf / canEnter N\'den farklı (_reach kaydedilmiyor; BLOKE)',()=>{
  let found=null;
  for(const seed of [11,123,42]){const N=fresh(seed,'ulu',9);steps(N,120*30+10.5);
    const pick=JSON.parse(N.run(String.raw`JSON.stringify((()=>{const stale=G.sys.map(s=>s._reach);
      const keep=G.emps.map(x=>[x,['_powAt','_powC','_pressAt','_press'].map(k=>Object.getOwnPropertyDescriptor(x,k))]);let f=null;
      for(const e of G.emps){if(f||e.dead||!e.ai||e.wild||e.crisisSide)continue;for(const c of e.colonies){const sys=G.sys[c.s],pl=sys.planets[c.p];
        if(!pl.col||pl.col.f==='garnizon'||(pl.col.fcd||0)>0||hasCivic(e,'oneparty')&&pl.col.fSet)continue;const f0=pl.col.f;pl.col.f='garnizon';const r1=borderReach(sys);pl.col.f=f0;
        for(const u of G.sys){if(u.owner>=0)continue;const d=Math.hypot(u.x-sys.x,u.y-sys.y);if(!(d>stale[sys.id]&&d<=r1))continue;
          const b0=claimOf(u);sys._reach=r1;const b1=claimOf(u);sys._reach=stale[sys.id];if(b0!==b1){f=[e.id,sys.id,c.p,u.id];break;}}if(f)break;}}
      for(const [x,ds] of keep)['_powAt','_powC','_pressAt','_press'].forEach((k,i)=>{if(ds[i])Object.defineProperty(x,k,ds[i]);else delete x[k];});return f;})())`));
    if(!pick)continue;assert.equal(N.run(`setFocus(G.emps[${pick[0]}],G.sys[${pick[1]}],G.sys[${pick[1]}].planets[${pick[2]}],'garnizon')`),true);
    const raw=N.run('serialize()'),R=load(raw);assert.equal(R.run('serialize()'),raw,'Save8 aynı (fark yalnız kaydedilmeyen _reach)');
    const look=h=>h.run(`JSON.stringify([claimOf(G.sys[${pick[3]}]),G.emps.filter(e=>!e.dead&&!e.wild&&!e.crisisSide).map(e=>canEnter(e,G.sys[${pick[3]}])?1:0).join('')])`);
    found={seed,pick,N:look(N),R:look(R)};break;}
  assert(found,'kontrollü aday bulundu');assert.notEqual(found.R,found.N,'kaydedilmeyen _reach: R sahiplik / giriş N\'den farklı (BLOKE kanıtı)');
  console.log('  '+JSON.stringify(found));
});
console.log(`GEÇEN: ${pass} KALAN: ${fail}`);if(fail)process.exitCode=1;
