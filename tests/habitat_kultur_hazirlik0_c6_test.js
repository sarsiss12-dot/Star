'use strict';
/* HABITAT-KÜLTÜR-HAZIRLIK.0 C6 — AI röle ağı (iki uç planı, spam yok) ve yıldız kapısı çifti (Dyson her zaman önce değil).
   Fixture zinciri 0–1–2–3–4–5 E'nin (x=i*1000); üretken yapılar önceden kurulu (aiPickStruct'ın ilk öncelikleri dolu).
   C6-1 tek filonun geçtiği sistem / trafiksiz hat: röle yok (K0: rotadaki her sisteme röle → negatif kontrol)
   C6-2 iki filonun ortak hattı: ilk uç yalnız iki röle bütçesiyle; karşı uç röleli / gelmekte → tamamlar (tek filoda bile)
   C6-3 gerçek iki inşaat: AI seçimi → startStruct → structTick; sonra gerçek filo geçişi röleli bacakta ≈1/1,4 süre
   C6-4 kapı: iki uç planı varken Dyson'dan önce; enerji acilse Dyson; uzak ikinci uç yoksa / kapılar kapalıysa kapı yok
   C6-5 tek kalan kendi kapısının çifti zenginlik eşiği olmadan tamamlanır; yakın (<5 sıçrama) uç seçilmez; RNG / Save8 seçimle değişmez
   STARS_ROOT=<K0> negatif kontrol. */
const assert=require('node:assert/strict'),path=require('node:path');
const {fresh}=require('./helpers/dispatch-fixture');
const H=require('./helpers/95e-fixture').harness(),end=H.end;
const test=(n,f)=>H.test(n,()=>{const r=f();if(r!==undefined)console.log('  ↳ '+n.split(' ')[0]+' '+JSON.stringify(r));});
const root=process.env.STARS_ROOT?path.resolve(process.env.STARS_ROOT):path.resolve(__dirname,'..');
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')'));
const mk=()=>{const h=fresh(0,root);h.run(`
  G.fleets=[];E.ai=true;E.mods.spdMul=0;E.inc.ara=200;E.inc.ene=200;E.megaWill=false;
  for(let i=0;i<6;i++){G.sys[i].x=i*1000;G.sys[i].y=0;}
  for(const s of G.sys){delete s.nebulaS;delete s.radiation;s.cr=0;if(s.owner===E.id)Object.assign(s.built,{bilim_ist:E.id,maden_ist:E.id,tic_ist:E.id,sensor:E.id,derin_goz:E.id,tersane_h:E.id});}
  var pick=id=>{G._structAt=-1;E.structs=structBonus(E);return aiPickStruct(E,G.sys[id]);};
  var go=(from,path)=>{const f=newFleet(E,from,[{c:'kor'}],'T');f.path=path.slice();return f;};
  var done=()=>{for(const s of G.sys)for(const w of s.work||[])w.left=0;structTick(.01);G._structAt=-1;E.structs=structBonus(E);E.mods.spdMul=0;/* tamamlanma recalcMods'u çağırır */};`);return h;};

test('C6-1 · tek filonun rotası / trafiksiz hat: röle seçilmez (spam yok)',()=>{
 const h=mk();
 const o=J(h,`(()=>{const idle=[1,2,3].map(pick);go(0,[1,2,3,4]);const one=[1,2,3].map(pick);return {idle,one};})()`);
 assert.deepEqual(o.idle,[null,null,null]);assert.ok(o.one.every(k=>k!=='role'),'tek filo trafiği röle açmaz');
 return o;
});

test('C6-2 · iki filonun ortak hattı: ilk uç iki röle bütçesiyle; karşı uç röleli / kuyrukta → tamamlar',()=>{
 const h=mk();
 const o=J(h,`(()=>{go(0,[1,2,3]);go(3,[2,1]);const first=pick(1);
   const keep={min:E.res.min,ala:E.res.ala};const c=structCost(E,'role');E.res.min=c.min*2;E.res.ala=c.ala*2;const poor=pick(1);
   G.sys[2].built.role=E.id;const completes=pick(1);E.res.min=keep.min;E.res.ala=keep.ala;delete G.sys[2].built.role;
   G.construction=G.construction||{queues:{}};G.construction.queues=G.construction.queues||{};G.construction.queues[999]=[{id:1,fleet:999,empire:E.id,system:2,key:'role',state:'queued'}];
   const queued=pick(1);delete G.construction.queues[999];
   G.fleets=[];go(0,[1,2]);G.sys[2].built.role=E.id;const single=pick(1);const far=pick(4);
   return {first,poor,completes,queued,single,far};})()`);
 assert.equal(o.first,'role');assert.notEqual(o.poor,'role','iki röle bütçesi yoksa ilk uç yok');
 assert.equal(o.completes,'role');assert.equal(o.queued,'role','kuyruktaki karşı uç');assert.equal(o.single,'role','tamamlama tek filoda');
 assert.notEqual(o.far,'role','trafiksiz sistem');
 return o;
});

test('C6-3 · gerçek iki inşaat ve gerçek geçiş: röleli bacak süresi ≈ 1/1,4',()=>{
 const h=mk();
 const o=J(h,`(()=>{const d=(a,b)=>{const f=newFleet(E,a,[{c:'kor'}],'D');f.path=[];orderMove(f,b);let t=0;while(f.sys!==b&&t<4000){stepFleets(.25);t+=.25;}G.fleets.splice(G.fleets.indexOf(f),1);return t;};
   const before=d(1,2);go(0,[1,2,3]);go(3,[2,1]);
   const k1=pick(1);const s1=startStruct(E,G.sys[1],k1);done();const k2=pick(2);const s2=startStruct(E,G.sys[2],k2);done();
   G.fleets=G.fleets.filter(f=>f.name!=='T');const after=d(1,2),next=d(2,3);
   return {before,k1,s1,k2,s2,after,next,built:[G.sys[1].built.role,G.sys[2].built.role]};})()`);
 assert.equal(o.k1,'role');assert.ok(o.s1);assert.equal(o.k2,'role');assert.ok(o.s2);assert.deepEqual(o.built,[0,0]);
 assert.ok(Math.abs(o.after/o.before-1/1.4)<.05,'röleli bacak');assert.equal(o.next,o.before,'rölesiz bacak');
 return o;
});

test('C6-4 · kapı çifti: plan varken Dyson önce değil; enerji acil → Dyson; uzak uç yok / kapılar kapalı → kapı yok',()=>{
 const h=mk();
 const o=J(h,`(()=>{E.megaWill=true;for(const k of Object.keys(TECHS).slice(0,14))E.techs[k]=1;
   const col=G.sys[0].planets[0].col;const tpl=JSON.parse(JSON.stringify(col));
   const p5=G.sys[5].planets[0];const own5=p5.owner;p5.col=JSON.parse(JSON.stringify(tpl));p5.owner=E.id;E.colonies.push({s:5,p:0});   /* TEKNİK-KABUL.0 C9: gerçek koloni biçimi (sahip p.owner; col.e alanı oyunda yok) */
   const home=pick(0);const plan=aiEconomyPlan(E);const keep=plan.rows.ene.urgency;
   const real=aiEconomyPlan;aiEconomyPlan=e=>{const p=real(e);p.rows.ene.urgency=3;return p;};const urgent=pick(0);aiEconomyPlan=real;
   p5.col=null;p5.owner=own5;E.colonies=E.colonies.filter(c=>c.s!==5);const noFar=pick(0);
   p5.col=JSON.parse(JSON.stringify(tpl));p5.owner=E.id;E.colonies.push({s:5,p:0});G.cfg.gates=false;const off=pick(0);G.cfg.gates=true;
   return {home,urgent,noFar,off,keep};})()`);
 assert.equal(o.home,'kapi','başkentte iki uç planı');assert.equal(o.urgent,'dyson','enerji acil');
 assert.notEqual(o.noFar,'kapi','uzak ikinci uç yok');assert.notEqual(o.off,'kapi','kapılar kapalı');
 return o;
});

test('C6-5 · tek kalan kapının çifti zenginlik eşiği olmadan; yakın uç değil; seçim RNG / Save8 değiştirmez',()=>{
 const h=mk();
 const o=J(h,`(()=>{E.megaWill=false;E.res.min=1000;E.res.ala=400;G.sys[0].built.kapi=E.id;
   pick(5);pick(3);const r0=RND_STATE,s0=serialize();const far=pick(5),near=pick(3);const r1=RND_STATE,s1=serialize();
   G.sys[5].built.kapi=E.id;const third=pick(4);
   return {far,near,third,rng:r0===r1,save:s0===s1};})()`);
 assert.equal(o.far,'kapi');assert.notEqual(o.near,'kapi','<5 sıçrama');assert.notEqual(o.third,'kapi','çift tamam, zengin değil');
 assert.ok(o.rng);assert.ok(o.save);return o;
});

end();
