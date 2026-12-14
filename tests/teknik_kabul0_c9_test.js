'use strict';
/* TEKNİK-KABUL.0 C9 — AI yıldız kapısı çifti planı (aiGatePlan) koloni sahipliğini col.e alanından okuyordu; oyunda koloni nesnesinde
   böyle bir alan yok (sahip p.owner). Doğal 500/16 kampanyasında aiGatePlan 5177/5177 çağrıda "uzak uç yok" döndü: AI hiç yeni kapı
   çifti başlatmadı. #118 C6 fikstürü kolonilere elle {e:…} yazdığı için hata maskeleniyordu.
   Burada koloniler motorun kendi doColonize yoluyla kurulur (col.e yok).
   C9-1 doColonize koloni nesnesine e alanı yazmaz (veri modeli)
   C9-2 zengin AI, ≥5 sıçrama uzakta kendi kolonisi → kapı çifti planı (K0: null)
   C9-3 eşikler korunur: uzak uç <5 sıçrama / zengin değil / kapılar kapalı → plan yok
   C9-4 merkez koşulu: kolonisiz, tersanesiz, başkent olmayan sistem merkez olamaz; kolonili sistem olabilir (K0: null)
   C9-5 plan seçimi RNG / Save8 değiştirmez
   C9-6 (C9b) aday sıralaması: tek kalmış kapının çifti Dyson adaylarının altında kalmaz (doğal 500/123: AI 5 çifti yerine Dyson)
   STARS_ROOT=<K0> negatif kontrol (C9-2, C9-3 son adımı, C9-4 ve C9-6 düşer). */
const assert=require('node:assert/strict'),path=require('node:path');
const {fresh}=require('./helpers/dispatch-fixture');
const H=require('./helpers/95e-fixture').harness(),end=H.end;
const test=(n,f)=>H.test(n,()=>{const r=f();if(r!==undefined)console.log('  ↳ '+n.split(' ')[0]+' '+JSON.stringify(r));});
const root=process.env.STARS_ROOT?path.resolve(process.env.STARS_ROOT):path.resolve(__dirname,'..');
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')'));
/* 0–1–…–9 zinciri E'nin; başkent 0 (fikstür şablonu); uzak koloniler doColonize ile */
const mk=()=>{const h=fresh(0,root);h.run(`
  G.fleets=[];E.ai=true;G.cfg.gates=true;
  for(let i=5;i<9;i++)link(i,i+1);
  for(const s of G.sys){delete s.nebulaS;delete s.radiation;}
  var colonize=id=>{const s=G.sys[id];const pl=s.planets[0];pl.col=null;doColonize(E,s,pl);return pl;};
  var rich=()=>{const c=structCost(E,'kapi');for(const r in c)E.res[r]=Math.max(E.res[r]||0,c[r]*3);};
  var poor=()=>{const c=structCost(E,'kapi');for(const r in c)E.res[r]=Math.floor(c[r]*1.5);};
  var plan=id=>{G._structAt=-1;return aiGatePlan(E,G.sys[id],null);};`);return h;};

test('C9-1 · doColonize koloni nesnesine e alanı yazmaz; sahip p.owner',()=>{
 const h=mk();
 const o=J(h,`(()=>{const pl=colonize(7);return {hasE:'e' in pl.col,owner:pl.owner,me:E.id,keys:Object.keys(pl.col).sort()};})()`);
 assert.equal(o.hasE,false,'col.e yok');assert.equal(o.owner,o.me,'sahip p.owner');
 return {hasE:o.hasE,owner:o.owner};
});

test('C9-2 · zengin AI, 7 sıçrama uzakta kendi kolonisi → başkentte kapı çifti planı',()=>{
 const h=mk();
 const o=J(h,`(()=>{colonize(7);rich();const p=plan(0);return {p,hops:aiHopsFrom(0).get(7)};})()`);
 assert.equal(o.hops,7);
 assert.ok(o.p,'plan var (K0: col.e okunduğu için null)');
 assert.equal(o.p.partner,7);assert.equal(o.p.completes,false);assert.equal(o.p.hops,7);
 return o;
});

test('C9-3 · eşikler aynı: uzak uç <5 sıçrama / zengin değil / kapılar kapalı → plan yok',()=>{
 const h=mk();
 const o=J(h,`(()=>{colonize(4);rich();const near=plan(0);
   colonize(8);poor();const notRich=plan(0);rich();
   G.cfg.gates=false;const off=plan(0);G.cfg.gates=true;const on=plan(0);
   return {near,notRich,off,on:on&&on.partner};})()`);
 assert.equal(o.near,null,'4 sıçrama < AI_GATE_MIN_HOPS');
 assert.equal(o.notRich,null,'2,04× bedel yok');
 assert.equal(o.off,null,'kapılar kapalı');
 assert.equal(o.on,8,'koşullar sağlanınca en uzak kendi kolonisi');
 return o;
});

test('C9-4 · merkez: kolonisiz/tersanesiz sistem merkez değil; kolonili sistem merkez (karşı uç başkent değil, kolonili)',()=>{
 const h=mk();
 const o=J(h,`(()=>{rich();colonize(9);const bare=plan(3);colonize(3);G.sys[0].planets[0].col=null;G.sys[0].planets[0].owner=-1;
   const hub=plan(9);return {bare,hub};})()`);
 assert.equal(o.bare,null,'3 kolonisiz, uzak uç 9: merkez değil');
 assert.ok(o.hub,'9 kolonili merkez (K0: null)');assert.equal(o.hub.partner,3);
 return o;
});

test('C9-5 · plan seçimi RNG / Save8 değiştirmez',()=>{
 const h=mk();
 const o=J(h,`(()=>{colonize(7);rich();const r0=RND_STATE,s0=serialize();const p=plan(0);plan(7);plan(3);
   return {rng:RND_STATE===r0,save:serialize()===s0,p:!!p};})()`);
 assert.equal(o.rng,true);assert.equal(o.save,true);
 return o;
});

test('C9-6 · tek kalmış kapı + Dyson uygun sistemler, enerji acil değil: inşaat adayı çifti tamamlar (Dyson değil); arama RNG / Save8 değiştirmez',()=>{
 const h=mk();
 const o=J(h,`(()=>{E.megaWill=true;for(const k of Object.keys(TECHS))E.techs[k]=1;recalcMods(E);
   for(let i=0;i<10;i++)Object.assign(G.sys[i].built,{bilim_ist:E.id,maden_ist:E.id,tic_ist:E.id,sensor:E.id,derin_goz:E.id,tersane_h:E.id});
   colonize(7);G.sys[0].built.kapi=E.id;E.inc.ene=500;E.res.ene=1e6;G._structAt=-1;E.structs=structBonus(E);const plan=aiEconomyPlan(E);
   const picks=[0,3,6].map(i=>aiPickStruct(E,G.sys[i],plan));const f=newFleet(E,0,[{c:'ins'}]);
   const r0=RND_STATE,s0=serialize();const c=aiConstructionCandidate(E,f);
   return {urg:plan.rows.ene.urgency,picks,cand:c&&{sy:c.sy.id,key:c.key,hops:aiHopsFrom(0).get(c.sy.id)},rng:RND_STATE===r0,save:serialize()===s0};})()`);
 assert.equal(o.urg,0,'enerji acil değil');
 assert.deepEqual(o.picks,['dyson','dyson','kapi'],'aiPickStruct: yakın sistemde Dyson, ≥5 sıçramada çift tamamlama');
 assert.ok(o.cand,'aday var');assert.equal(o.cand.key,'kapi','sıralama çifti tamamlar (K0 / C9b öncesi: Dyson)');
 assert.ok(o.cand.hops>=5,'uzak uç ≥5 sıçrama');
 assert.equal(o.rng,true);assert.equal(o.save,true);
 return o;
});

end();
