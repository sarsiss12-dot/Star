'use strict';
/* ÇIKARIM-TERRAFORM.0 C16 — fetihte / devirde uzay yapısı sahipliği.
   #116 YAPI-DENETİMİ bulgu 5: territoryOwnerSet yalnız deposit / material yapıları devrediyordu; normal maden / bilim / gözlemevi,
   Dyson geliri, röle hızı ve "kendi uzay yapısı ileri üs" ikmali sistemi kaybeden kurucuya akıyordu.
   C16-1 barış devri (savaşsız captureSystem): gelir / Dyson / röle yeni sahibe; eski kurucu ikmal noktası saymaz; röle hızı aynı anda
   C16-2 gerçek fetih (savaş): aynı devir; HABITAT-KÜLTÜR-HAZIRLIK.0 A2'den beri savunma / tersane de yeni sahibe geçer (kimlik çarpanı
         kalktı); yörünge savunma değeri değişmez
   C16-3 geri alma: yapılar ilk sahibe döner, çift sayım yok
   C16-4 süren inşaat: sistem yabancılaşınca normal yapı da yazılmaz (özel materyal modeli), bedel geri gelmez, kurucu bilgilendirilir
   C16-5 eski kayıt: yabancı sistemde eski kurucu değeri (göç yok) → kayıt baytı aynı, gelir / ikmal eski kurucuya akmaz
   C16-6 sahipsiz sistem (değişmeyen kural): kurucunun yapısı geliri ve ikmali sürer; RNG çekilmez
   STARS_ROOT=<K0> negatif kontrol. */
const assert=require('node:assert/strict'),path=require('node:path');
const {fresh}=require('./helpers/dispatch-fixture');
const H=require('./helpers/95e-fixture').harness(),end=H.end;
const test=(n,f)=>H.test(n,()=>{const r=f();if(r!==undefined)console.log('  ↳ '+n.split(' ')[0]+' '+JSON.stringify(r));});
const root=process.env.STARS_ROOT?path.resolve(process.env.STARS_ROOT):path.resolve(__dirname,'..');
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')'));
const KEYS=['maden_ist','bilim_ist','derin_goz','role','sensor','tic_ist','platform','tersane_h','dyson'];
const mk=()=>{const h=fresh(0,root);h.run(`
  var X=G.sys[5];X.star.ozel=false;X.planets.forEach(p=>{p.col=null;p.owner=-1;});
  for(const k of ${JSON.stringify(KEYS)})X.built[k]=E.id;G._structAt=-1;
  function sb(e){G._structAt=-1;const b=structBonus(e);return {min:+b.min.toFixed(3),ara:+b.ara.toFixed(3),ene:+b.ene.toFixed(3),role:b.role,dyson:b.dyson,sensor:b.sensor};}
  function snap(){return {E:sb(E),O:sb(O),supE:isSupplyNode(E,X),supO:isSupplyNode(O,X),built:{...X.built},roleE:(E.structs||{}).role||0,roleO:(O.structs||{}).role||0,
    defE:orbitDefenseAlive(X,E.id),defO:orbitDefenseAlive(X,O.id)};}
  E.structs=structBonus(E);O.structs=structBonus(O);`);return h;};

test('C16-1 · barış devri: gelir / Dyson / röle yeni sahibe; eski kurucu ikmal noktası saymaz; röle hızı hemen',()=>{
 const h=mk();
 const o=J(h,`(()=>{const a=snap();const rng=RND_STATE;captureSystem(X,O.id,'cession');const b=snap();return {a,b,rng:RND_STATE===rng};})()`);
 assert.equal(o.a.E.role,1);assert.ok(o.a.E.min>0&&o.a.E.ara>0&&o.a.E.dyson===1);assert.equal(o.a.supE,true);
 assert.equal(o.b.E.min,0);assert.equal(o.b.E.ara,0);assert.equal(o.b.E.dyson,0);assert.equal(o.b.E.role,0);assert.equal(o.b.E.sensor,0);
 assert.deepEqual({min:o.b.O.min,ara:o.b.O.ara,ene:o.b.O.ene,role:o.b.O.role,dyson:o.b.O.dyson},{min:o.a.E.min,ara:o.a.E.ara,ene:o.a.E.ene,role:1,dyson:1});
 assert.equal(o.b.supE,false,'eski kurucu yabancı sistemde ikmal noktası');assert.equal(o.b.supO,true);
 assert.equal(o.b.roleE,0,'eski kurucunun röle hızı sürüyor');assert.equal(o.b.roleO,1);
 for(const k of ['maden_ist','bilim_ist','derin_goz','role','sensor','tic_ist','dyson'])assert.equal(o.b.built[k],1,k);
 assert.equal(o.rng,true);
 return {E:o.b.E,O:o.b.O,built:o.b.built};
});

test('C16-2 · gerçek fetih (savaş): aynı devir; savunma / tersane yeni sahibe (A2), yörünge savunması değişmez',()=>{
 const h=mk();
 const o=J(h,`(()=>{E.war[O.id]=1;O.war[E.id]=1;const defE0=orbitDefenseAlive(X,E.id);captureSystem(X,O.id,'conquest');const b=snap();return {defE0,b};})()`);
 assert.equal(o.b.E.min,0);assert.equal(o.b.E.role,0);assert.equal(o.b.O.role,1);assert.ok(o.b.O.min>0);
 assert.equal(o.b.built.platform,1);assert.equal(o.b.built.tersane_h,1);
 assert.equal(o.b.defO,o.defE0,'yörünge savunması değişti');
 return {defE0:o.defE0,defO:o.b.defO,built:o.b.built};
});

test('C16-3 · geri alma: yapılar ilk sahibe döner, çift sayım yok',()=>{
 const h=mk();
 const o=J(h,`(()=>{const a=snap();captureSystem(X,O.id,'cession');captureSystem(X,E.id,'cession');const b=snap();return {a,b};})()`);
 assert.deepEqual(o.b.E,o.a.E);assert.deepEqual(o.b.O,o.a.O);assert.equal(o.b.supE,true);assert.deepEqual(o.b.built,o.a.built);
 return o.b.E;
});

test('C16-4 · süren inşaat: sistem yabancılaşınca normal yapı yazılmaz; bedel geri gelmez; kurucu bilgilendirilir',()=>{
 const h=mk();
 const o=J(h,`(()=>{const Z=G.sys[7];Z.built={};Z.planets.forEach(p=>{p.col=null;p.owner=-1;});const ok=startStruct(E,Z,'role');const min=E.res.min;
  captureSystem(Z,O.id,'cession');for(let i=0;i<400&&Z.work&&Z.work.length;i++)structTick(1);
  return {ok,built:{...Z.built},refund:E.res.min-min,note:G.log.filter(x=>/tamamlanamadı/.test(x.m)).map(x=>x.m),inc:sb(E).min};})()`);
 assert.equal(o.ok,true);assert.deepEqual(o.built,{},'yabancı sistemde eski kurucu adına yapı yazıldı');assert.equal(o.refund,0);
 assert.equal(o.note.length,1);assert.match(o.note[0],/artık yabancı toprak/);
 return o.note[0];
});

test('C16-5 · eski kayıt: yabancı sistemde eski kurucu değeri korunur (göç yok, kayıt baytı aynı) ama gelir / ikmal akmaz',()=>{
 const h=mk();
 const o=J(h,`(()=>{X.owner=O.id;G._structAt=-1;deserialize(serialize());const s=serialize();deserialize(s);X=G.sys[5];E=G.emps[0];O=G.emps[1];const s2=serialize();const b=snap();
  return {same:s===s2,built:b.built,E:b.E,supE:b.supE};})()`);
 assert.equal(o.same,true);assert.equal(o.built.maden_ist,0);
 assert.equal(o.E.min,0,'eski kayıtta yabancı sistemdeki yapı geliri eski kurucuya akıyor');assert.equal(o.E.role,0);assert.equal(o.supE,false);
 return o.E;
});

test('C16-6 · sahipsiz sistem (değişmeyen kural): kurucunun yapısı geliri ve ikmali sürer',()=>{
 const h=mk();
 const o=J(h,`(()=>{const a=snap();territoryOwnerSet(X,-1);const b=snap();return {a,b};})()`);
 assert.deepEqual(o.b.E,o.a.E);assert.equal(o.b.supE,true);assert.deepEqual(o.b.built,o.a.built);
 return o.b.E;
});

end();
