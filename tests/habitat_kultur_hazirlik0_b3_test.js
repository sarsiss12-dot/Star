'use strict';
/* HABITAT-KÜLTÜR-HAZIRLIK.0 B3 — AI normal (koloni) terraformu. Gaia yolu ayrı ve aynen.
   B3-1 uygun AI kendi kolonisinde gerçek işi başlatır: tek bedel, iş günü, aylık tick, kademe +1 (+12 yaşanabilirlik), RNG çekilmez
   B3-2 erteleme / ret: araştırma yok, savaş, kriz, eksi enerji, rezerv, iş sürüyor, en üst kademe, yüksek yaşanabilirlik, düşük nüfus
   B3-3 kapasite kazancı büyük olan koloni seçilir; ayda tek iş; insan devlet AI kararına girmez
   B3-4 Gaia AI yolu (ölü dünya) aynen: m_gaia + eşik ile Gaia işi; normal iş ona engel değil
   B3-5 Save8: sürmekte AI işi kayıt / yüklemeden sonra aynı ilerler. STARS_ROOT=<K0> negatif kontrol. */
const assert=require('node:assert/strict'),path=require('node:path');
const {fresh}=require('./helpers/dispatch-fixture');
const H=require('./helpers/95e-fixture').harness(),end=H.end;
const test=(n,f)=>H.test(n,()=>{const r=f();if(r!==undefined)console.log('  ↳ '+n.split(' ')[0]+' '+JSON.stringify(r));});
const root=process.env.STARS_ROOT?path.resolve(process.env.STARS_ROOT):path.resolve(__dirname,'..');
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')'));
const mk=()=>{const h=fresh(0,root);h.run(`var A=G.emps[1];A.ai=true;A.dead=false;A.crisis=null;A.shortage=false;A.war={};A.colonies=[];A.techs={t_terra1:true};
  Object.assign(A.res,{min:5000,ala:4000,ene:5000,yiy:3000});A.inc={ene:30,min:20,ala:6,yiy:8,ara:40,etk:2,tuk:2};
  function col(id,sz,habT,pop){const s=G.sys[id],p=s.planets[0];s.owner=-1;for(const q of s.planets){q.col=null;q.owner=-1;}p.t='col';p.sz=sz;delete p.terra;p.terraJob=null;delete p.hab;delete p.shattered;
   territoryOwnerSet(s,A.id);territoryOwnerSet(p,A.id);p.col=JSON.parse(JSON.stringify(template));p.col.b={santral:1};p.col.q=[];p.col.e=A.id;A.colonies.push({s:s.id,p:p.i});
   A.mods.habFlat=(A.mods.habFlat||0)+habT-habOf(A,p);const cap=Math.max(4,Math.round(sz*habOf(A,p)/100*1.5)+3);p.col.pop=pop===undefined?cap:pop;return {s,p,cap};}
  function mon(){A.war={};for(const c of A.colonies){const p=G.sys[c.s].planets[c.p];if(p.terraJob){p.terraJob.left-=30;if(p.terraJob.left<=0){p.terraJob=null;p.terra=(p.terra||0)+1;}}}}`);return h;};

test('B3-1 · uygun AI gerçek normal terraform işini başlatır: tek bedel, 14 ay, kademe +1 / +12 yaşanabilirlik, RNG yok',()=>{
 const h=mk();
 const n=J(h,`(()=>{const c=col(40,6,50);const h0=habOf(A,c.p);const r0={min:A.res.min,ene:A.res.ene},rng=RND_STATE;const t=aiColonyTerraformTick(A);
  const job={...c.p.terraJob};const paid={min:r0.min-A.res.min,ene:r0.ene-A.res.ene};const again=aiColonyTerraformTick(A);const paid2={min:r0.min-A.res.min};
  const rngSame=RND_STATE===rng;let m=0;while(!(c.p.terra>=1)&&m<40){monthTick();m++;}
  const tk=c.p.terra;const withT=habOf(A,c.p);delete c.p.terra;const noT=habOf(A,c.p);c.p.terra=tk;
  return {t,job,paid,again:again.why,paid2,rngSame,months:m,terra:c.p.terra||0,dh:withT-noT};})()`);
 assert.equal(n.t.ok,true);assert.deepEqual(n.job,{left:420,tot:420});assert.deepEqual(n.paid,{min:420,ene:260});assert.equal(n.again,'iş sürüyor');assert.equal(n.paid2.min,420);
 assert.equal(n.rngSame,true);assert.equal(n.months,14);assert.equal(n.terra,1);assert.equal(n.dh,12);
 return n;
});

test('B3-2 · erteleme / ret nedenleri: araştırma, savaş, kriz, eksi enerji, rezerv, iş sürüyor, üst kademe, yüksek yaşanabilirlik, düşük nüfus',()=>{
 const h=mk();
 const n=J(h,`(()=>{const o={};const why=()=>aiColonyTerraformPick(A).why;let c=col(40,6,50);
  A.techs={};o.tech=why();A.techs.t_terra1=true;
  A.war={2:1};o.war=why();A.war={};
  A.shortage=true;o.crisis=why();A.shortage=false;
  A.inc.ene=-5;o.ene=why();A.inc.ene=30;
  A.res.min=900;o.reserve=why();A.res.min=5000;
  c.p.terra=1;o.max=why();delete c.p.terra;
  A.mods.habFlat+=90-habOf(A,c.p);o.high=why();A.mods.habFlat+=50-habOf(A,c.p);
  c.p.col.pop=2;o.lowPop=why();c.p.col.pop=99;
  c.p.terraJob={left:30,tot:420};o.job=why();c.p.terraJob=null;
  o.ok=why();return o;})()`);
 assert.equal(n.tech,'araştırma yok');assert.equal(n.war,'savaş');assert.equal(n.crisis,'kriz');assert.equal(n.ene,'eksi enerji');
 assert.equal(n.reserve,'uygun koloni yok');assert.equal(n.max,'uygun koloni yok');assert.equal(n.high,'uygun koloni yok');assert.equal(n.lowPop,'uygun koloni yok');
 assert.equal(n.job,'iş sürüyor');assert.match(n.ok,/kapasite \+/);
 return n;
});

test('B3-3 · seçim: kapasite kazancı büyük koloni; ayda tek iş; insan devlet (0) AI kararına girmez',()=>{
 const h=mk();
 const n=J(h,`(()=>{const small=col(40,3,50),big=col(41,9,50);const t=aiColonyTerraformTick(A);const jobs=[small.p.terraJob?1:0,big.p.terraJob?1:0];
  const human=aiColonyTerraformPick(G.emps[0]).why;return {t,jobs,human};})()`);
 assert.equal(n.t.ok,true);assert.equal(n.t.sys,41);assert.deepEqual(n.jobs,[0,1]);assert.equal(n.human,'ai-dışı');
 return n;
});

test('B3-4 · Gaia AI yolu aynen: ölü dünyada m_gaia + eşik → Gaia işi; aynı turda normal iş de (ayrı mekanizma)',()=>{
 const h=mk();
 const n=J(h,`(()=>{const c=col(40,6,50);const d=G.sys[42];for(const q of d.planets){q.col=null;q.owner=-1;}territoryOwnerSet(d,A.id);const dp=d.planets[0];dp.shattered=true;dp.devoured=0;delete dp.terraform;
  A.techs.m_gaia=true;Object.assign(A.res,{min:9000,ala:9000,ene:9000});aiTerraformTick();return {gaia:!!dp.terraform&&dp.terraform.by===A.id,normal:!!c.p.terraJob};})()`);
 assert.equal(n.gaia,true);assert.equal(n.normal,true);
 return n;
});

test('B3-5 · Save8: AI normal işi kayıt / yükleme sonrası aynı ilerler',()=>{
 const h=mk();
 const n=J(h,`(()=>{const c=col(40,6,50);aiColonyTerraformTick(A);monthTick();deserialize(serialize());const s=serialize();deserialize(s);const p=G.sys[40].planets[0];return {job:p.terraJob,again:serialize()===s};})()`);
 assert.deepEqual(n.job,{left:390,tot:420});assert.equal(n.again,true);
 return n;
});

end();
