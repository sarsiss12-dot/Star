'use strict';
/* ÇIKARIM-TERRAFORM.0 A5–A7 — yaşam döngüsü, yöntem değişimi, AI aynı serbest kurallarla.
   A5: yaşanabilirlik düşer / yükselir, normal terraform kademesi tamamlanır, sistem fethedilir / geri alınır, parçalanmış dünya Gaia ile
       canlanır: gerçek yatağın yörünge tesisi yalnız bu nedenle pasifleşmez / yıkılmaz, yatak silinmez / yaratılmaz.
   A6: koloni → yörünge yöntem değişimi mevcut bina yıkımıyla (tek hurda iadesi, kilit yıkım bitince kalkar). Yörünge → koloni için
       mevcut gönüllü söküm yolu yok (rapor: engel / öneri); yörünge tesisi durdukça koloni tesisi reddedilir.
   A7: AI kendi kolonisinde kurulabilir koloni tesisini yeğler; kolonisiz kolonileştirilebilir (%20) yatakta yörünge seçer; kilitli
       yatakta ikinci tesis yok; yörünge tesisli yatak koloni sırasında öne alınmaz. STARS_ROOT=<K0> negatif kontrol. */
const assert=require('node:assert/strict'),path=require('node:path');
const {fresh}=require('./helpers/dispatch-fixture');
const H=require('./helpers/95e-fixture').harness(),end=H.end;
const test=(n,f)=>H.test(n,()=>{const r=f();if(r!==undefined)console.log('  ↳ '+n.split(' ')[0]+' '+JSON.stringify(r));});
const root=process.env.STARS_ROOT?path.resolve(process.env.STARS_ROOT):path.resolve(__dirname,'..');
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')'));
const mk=()=>{const h=fresh(0,root);h.run(`G.cfg.strategic=true;STRATEGIC_V2_WORLDS.set(G.sys,true);
  var A=G.emps[1];A.ai=true;A.techs={};A.crisis=null;A.shortage=false;A.aiStrategy=null;A.colonies=[];A.aiTalk={};
  Object.assign(A.res,{min:5000,ala:2000,ene:3000,yiy:3000,ara:0,etk:500,tuk:500});A.inc={ene:30,min:20,ala:6,yiy:8,ara:40,etk:2,tuk:2};
  for(const k of STRATEGIC_IDS)A.res[k]=0;
  function site(id,key,t,who=[E.id,A.id]){const s=G.sys[id],p=s.planets[0];s.owner=-1;s.surv=who.slice();s.seen=who.slice();s.cr=0;s.built={};s.work=[];
   for(const q of s.planets){delete q.strategic;}p.strategic=key;p.t=t;p.owner=-1;p.col=null;delete p.hab;delete p.shattered;delete p.terra;
   if(typeof AI_DEPOSIT_INDEX!=='undefined')AI_DEPOSIT_INDEX.delete(G.sys);return {s,p};}
  function colony(s,p,e=E){territoryOwnerSet(p,e.id);p.col=JSON.parse(JSON.stringify(template));p.col.b={santral:1};p.col.pop=30;p.col.q=[];p.col.e=e.id;
   if(s.owner<0)territoryOwnerSet(s,e.id);e.colonies.push({s:s.id,p:p.i});}
  function ship(id,e=E){return newFleet(e,id,[{c:'ins'}]);}
  function month(e=E){G._structAt=-1;strategicExtraction(e);}
  function habTo(e,pl,v){e.mods.habFlat=(e.mods.habFlat||0)+v-habOf(e,pl);return habOf(e,pl);}
  for(const r of ['min','ala','ene','yiy'])E.res[r]=O.res[r]=50000;`);return h;};

test('A5-1 · yaşanabilirlik %20 → %80 → %20 ve koloni kurulması: kolonileştirilebilir dünyadaki yörünge platformu her ay aynı üretir; koloni tesisi kilitli',()=>{
 const h=mk();
 const n=J(h,`(()=>{const o={v:[]};E.techs.m_nullit=true;const a=site(6,'nul','col');a.s.built.nul_platformu=E.id;
  for(const v of [20,80,20]){habTo(E,a.p,v);E.res.nul=0;month();o.v.push(E.res.nul);}
  habTo(E,a.p,80);o.can=canColonize(E,a.s,a.p);colony(a.s,a.p);E.res.nul=0;month();o.afterColony=E.res.nul;o.built=a.s.built.nul_platformu;
  o.mine=strategicBuildingIssue(E,a.p,'nullit_ocagi');habTo(E,a.p,10);E.res.nul=0;month();o.lowAfterColony=E.res.nul;E.mods.habFlat=0;return o;})()`);
 assert.deepEqual(n.v,[1,1,1]);assert.equal(n.can,true);assert.equal(n.afterColony,1);assert.equal(n.built,0);assert.match(n.mine,/Nulllit Çıkarma Platformu zaten kurulu/);assert.equal(n.lowAfterColony,1);
 return n;
});

test('A5-2 · normal terraform kademesi (aylık gerçek yol) tamamlanınca yörünge tesisi ve yatak aynen; otomatik dönüşüm yok',()=>{
 const h=mk();
 const n=J(h,`(()=>{const o={};E.techs.m_robot=true;const a=site(6,'qcr','alp');colony(a.s,a.p);a.s.built.kuantum_madeni=E.id;
  const h0=habOf(E,a.p);a.p.terraJob={left:30,tot:30};E.res.qcr=0;G._structAt=-1;monthTick();
  o.terra=a.p.terra||0;o.dh=habOf(E,a.p)-h0;o.qcr=E.res.qcr;o.built=a.s.built.kuantum_madeni;o.strategic=a.p.strategic;o.mine=a.p.col.b.kuantum_ocagi||0;return o;})()`);
 assert.equal(n.terra,1);assert.equal(n.dh,12);assert.ok(n.qcr>=.75,'yörünge üretimi sürer: '+n.qcr);assert.equal(n.built,0);assert.equal(n.strategic,'qcr');assert.equal(n.mine,0);
 return n;
});

test('A5-3 · fetih ve geri alma: yatak tesisi yeni sistem sahibine geçer (tek devir), eski sahip üretmez, yatak ve stok korunur',()=>{
 const h=mk();
 const n=J(h,`(()=>{const o={};E.techs.m_nullit=O.techs.m_nullit=true;const a=site(6,'nul','col');territoryOwnerSet(a.s,E.id);a.s.built.nul_platformu=E.id;
  E.res.nul=5;O.res.nul=0;captureSystem(a.s,O.id);o.owner1=a.s.built.nul_platformu;E.res.nul=5;month(E);month(O);o.e1=E.res.nul;o.o1=O.res.nul;
  captureSystem(a.s,E.id);o.owner2=a.s.built.nul_platformu;month(E);month(O);o.e2=E.res.nul;o.o2=O.res.nul;o.strategic=a.p.strategic;
  o.deposits=G.sys.reduce((n,s)=>n+s.planets.filter(p=>p.strategic).length,0);return o;})()`);
 assert.equal(n.owner1,1);assert.equal(n.e1,5);assert.equal(n.o1,1);assert.equal(n.owner2,0);assert.equal(n.e2,6);assert.equal(n.o2,1);assert.equal(n.strategic,'nul');
 return n;
});

test('A5-4 · Gaia canlanması: parçalanmış yatak dünyası canlanınca yatak aynen (silinmez / yaratılmaz), mevcut yörünge tesisi üretime döner',()=>{
 const h=mk();
 const n=J(h,`(()=>{const o={};E.techs.m_nullit=true;const a=site(6,'nul','cor');a.s.built.nul_platformu=E.id;a.p.shattered=true;
  const d0=G.sys.reduce((n,s)=>n+s.planets.filter(p=>p.strategic).length,0);E.res.nul=0;month();o.shattered=E.res.nul;
  a.p.terraform={by:E.id,left:1,total:60,sleeper:false,wakeAt:0};terraformTick();o.t=a.p.t;o.strategic=a.p.strategic;o.dep=G.sys.reduce((n,s)=>n+s.planets.filter(p=>p.strategic).length,0)-d0;
  E.res.nul=0;month();o.revived=E.res.nul;o.built=a.s.built.nul_platformu;o.mine=strategicBuildingIssue(E,a.p,'nullit_ocagi');return o;})()`);
 assert.equal(n.shattered,0);assert.equal(n.t,'gay');assert.equal(n.strategic,'nul');assert.equal(n.dep,0);assert.equal(n.revived,1);assert.equal(n.built,0);
 assert.match(n.mine,/zaten kurulu/);
 return n;
});

test('A6 · yöntem değişimi: koloni tesisi yıkımı (tek hurda iadesi) kilidi kaldırır, yörünge kurulur ve tek üretim; yörünge tesisi durdukça koloni tesisi reddedilir',()=>{
 const h=mk();
 const n=J(h,`(()=>{const o={};E.techs.m_robot=true;const a=site(6,'nan','mak');colony(a.s,a.p);a.p.col.b.nano_isleme=1;
  o.before=strategicStructureIssue(E,a.s,'nano_madeni');const m0=E.res.min,ref=demolishRefund('nano_isleme');
  o.dem=queueDemolish(E,a.s,a.p,'nano_isleme');o.during=strategicStructureIssue(E,a.s,'nano_madeni');colonyBuildTick(999);colonyBuildTick(999);
  o.refund=E.res.min-m0;o.ref=ref.min;o.after=strategicStructureIssue(E,a.s,'nano_madeni');o.start=startStruct(E,a.s,'nano_madeni',ship(6));structTick(400);
  E.res.nan=0;month();o.nan=E.res.nan;o.back=strategicBuildingIssue(E,a.p,'nano_isleme');o.backQ=queueBuilding(E,a.s,a.p,'nano_isleme');return o;})()`);
 assert.match(n.before,/zaten kurulu/);assert.equal(n.dem,true);assert.match(n.during,/zaten kurulu/);assert.equal(n.refund,n.ref,'tek hurda iadesi');
 assert.equal(n.after,null);assert.equal(n.start,true);assert.equal(n.nan,1);assert.match(n.back,/Nanomateryal Yörünge Madeni zaten kurulu/);assert.equal(n.backQ,false);
 return n;
});

test('A7-1 · AI: kendi kolonisinde kurulabilir koloni tesisi yeğlenir (yörünge adayı yok), kolonisiz %20 kolonileştirilebilir yatakta yörünge seçilir',()=>{
 const h=mk();
 const n=J(h,`(()=>{const o={};const M=STRATEGIC.nan;A.techs.m_robot=A.techs.m_dokum=true;
  const c=site(25,'nan','mak');colony(c.s,c.p,A);c.p.col.pop=30;o.orbitSite=aiStrategicOrbitSite(A,'nan')?.s?.id??null;o.pickOwn=aiPickStruct(A,c.s,aiEconomyPlan(A));
  aiStrategicBuild(A);o.queued=(c.p.col.q||[]).filter(x=>x.key===M.mine).length;
  A.colonies=[];c.p.owner=-1;c.p.col=null;c.s.owner=-1;delete c.p.strategic;const g=site(26,'nan','mak');habTo(A,g.p,20);o.can=canColonize(A,g.s,g.p);
  o.orbitSite2=aiStrategicOrbitSite(A,'nan')?.s?.id??null;o.pick=aiPickStruct(A,g.s,aiEconomyPlan(A));A.mods.habFlat=0;return o;})()`);
 assert.equal(n.orbitSite,null);assert.notEqual(n.pickOwn,'nano_madeni');assert.equal(n.queued,1);
 assert.equal(n.can,false);assert.equal(n.orbitSite2,26);assert.equal(n.pick,'nano_madeni');
 return n;
});

test('A7-2 · AI: yörünge görevi / tesisi olan yatakta ikinci tesis yok, koloni tesisi kuyruklanmaz; yörünge tesisli yatak koloni sırasında öne alınmaz',()=>{
 const h=mk();
 const n=J(h,`(()=>{const o={};const M=STRATEGIC.nan;A.techs.m_robot=A.techs.m_dokum=true;
  const g=site(26,'nan','mak');const f=ship(26,A);o.enq=RemoteConstruction.enqueue(f,26,'nano_madeni').ok;o.inUse=aiMaterialOrbitInUse(A,'nan');
  o.pick=aiPickStruct(A,g.s,aiEconomyPlan(A));colony(g.s,g.p,A);aiStrategicBuild(A);o.queued=(g.p.col.q||[]).length;
  const x=site(27,'nan','mak');o.bonusFree=aiDepositColonyBonus(A,x.s,x.p);x.s.built.nano_madeni=O.id;o.bonusOrbit=aiDepositColonyBonus(A,x.s,x.p);return o;})()`);
 assert.equal(n.enq,true);assert.equal(n.inUse,true);assert.notEqual(n.pick,'nano_madeni');assert.equal(n.queued,0);
 assert.equal(n.bonusFree,8);assert.equal(n.bonusOrbit,0);
 return n;
});
end();
