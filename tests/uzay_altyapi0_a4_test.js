'use strict';
/* UZAY-ALTYAPI.0 A4 — yedi özel materyal × iki yol (kolonileştirilebilir → koloni tesisi, kolonileştirilemez → yörünge tesisi) = 14 hücre.
   Her hücre: yatak, doğru / yanlış sınıf, araştırma, sahiplik, ödeme, kuyruk, bakım (enerji / Biyomadde yiyecek), abluka, devir,
   parçalanma, yıkma (koloni tesisi), iki gemi / iki tesis çakışması, kesirli stok, aylık tek verim, kapalı ayar, yabancı / tekrar emir.
   Eski geçerli ters yol (Aether habitat + ayırıcı, alpin Kuantum Madeni, habitatlı Nulllit ocağı, kolonileştirilebilir Nötroniyum platformu)
   üretmeye devam eder. Yeni yapıların hiçbiri doğal yatak dağılımında yer almaz (tablo). STARS_ROOT=<K0> negatif kontrol. */
const assert=require('node:assert/strict'),path=require('node:path');
const {fresh}=require('./helpers/dispatch-fixture');
const {runtime}=require('./helpers/runtime');
const H=require('./helpers/95e-fixture').harness(),end=H.end;
const test=(n,f)=>H.test(n,()=>{const r=f();if(r!==undefined)console.log('  ↳ '+n.split(' ')[0]+' '+JSON.stringify(r));});
const root=process.env.STARS_ROOT?path.resolve(process.env.STARS_ROOT):path.resolve(__dirname,'..');
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')'));
const mk=()=>{const h=fresh(0,root);h.run(`G.cfg.strategic=true;STRATEGIC_V2_WORLDS.set(G.sys,true);
  function site(id,key,t){const s=G.sys[id],p=s.planets[0];s.owner=-1;s.surv=[E.id];s.seen=[E.id];s.cr=0;s.built={};s.work=[];
   for(const q of s.planets)delete q.strategic;p.strategic=key;p.t=t;p.owner=-1;p.col=null;delete p.hab;delete p.shattered;return {s,p};}
  function colony(s,p,e=E){territoryOwnerSet(p,e.id);p.col=JSON.parse(JSON.stringify(template));p.col.b={};p.col.pop=30;p.col.q=[];p.col.e=e.id;
   if(s.owner<0)territoryOwnerSet(s,e.id);e.colonies.push({s:s.id,p:p.i});}
  function ship(id,e=E){return newFleet(e,id,[{c:'ins'}]);}
  function month(e=E){G._structAt=-1;strategicExtraction(e);}
  for(const r of ['min','ala','ene','yiy'])E.res[r]=O.res[r]=50000;`);return h;};
const HAB={nul:'col',aet:'col',qcr:'alp',neu:'col',nan:'mak',exp:'col',bio:'oky'},DEAD={nul:'cor',aet:'gaz',qcr:'buz',neu:'ast',nan:'cor',exp:'gaz',bio:'cor'};
const NEW={nul:'nul_platformu',neu:'notron_isleme',nan:'nano_madeni',exp:'plazma_ayirici',bio:'biyomadde_istasyonu'};
const KEYS=['nul','aet','qcr','neu','nan','exp','bio'];

test('A4-0 · her materyalde iki yol tanımlı; yol yalnız gezegen sınıfından; beş yeni yapı tablolarda, sıra sona eklendi',()=>{
 const h=mk();
 const r=J(h,`(()=>{const out={};for(const k of STRATEGIC_IDS){const m=STRATEGIC[k];out[k]={mine:m.mine,orbit:m.orbit,energy:m.energy,
   colony:strategicDepositPath({strategic:k,t:'${'col'}'}),dead:strategicDepositPath({strategic:k,t:'cor'}),
   mineHabOnly:!!BUILDINGS[m.mine]?.habOnly,orbitTech:STRUCTS[m.orbit]?.tech,mineTech:BUILDINGS[m.mine]?.tech,extract:m.extract};}
   return {out,structTail:Object.keys(STRUCTS).filter(k=>k!=='yorunge_kalkani'&&k!=='montaj_iskelesi').slice(-3)   /* kalkan SAVUNMA-BORSA-V1'de, iskele KÜLTÜR-V3-ÇEKİRDEK'te sona eklendi; materyal sırası aynı */,buildTail:Object.keys(BUILDINGS).slice(-2)};})()`);
 for(const k of KEYS){const x=r.out[k];
  assert.ok(BUILDINGS_HAS(h,x.mine),k+' koloni tesisi yok');assert.ok(x.orbit&&x.energy>0,k+' yörünge tesisi yok');
  assert.deepEqual(x.colony,{kind:'colony',key:x.mine});assert.deepEqual(x.dead,{kind:'orbit',key:x.orbit});
  assert.equal(x.mineHabOnly,k!=='aet','koloni tesisi sınıf kapısı ('+k+')');assert.equal(x.orbitTech,x.extract);assert.equal(x.mineTech,x.extract);}
 assert.deepEqual(r.structTail,['nul_platformu','nano_madeni','biyomadde_istasyonu']);assert.deepEqual(r.buildTail,['notron_isleme','plazma_ayirici']);
 return r.out;
});
function BUILDINGS_HAS(h,k){return J(h,`!!BUILDINGS[${JSON.stringify(k)}]`);}

for(const k of KEYS){
 test('A4-'+k+' koloni yolu · '+HAB[k]+': araştırma, yörünge reddi, tek ödeme, kuyruk, aylık tek verim (kesirli), yiyecek, abluka, yıkma, kapalı ayar',()=>{
  const h=mk();h.sb.k=k;h.sb.t=HAB[k];
  h.run(`var M=STRATEGIC[k],n={};delete E.techs[M.extract];var a=site(6,k,t);colony(a.s,a.p);
   n.noTech=buildingOrderCost(E,a.p,M.mine)===null;E.techs[M.extract]=true;
   n.orbitReject=strategicStructureIssue(E,a.s,M.orbit);
   var cost=buildingCost(E,M.mine),r0={...E.res};n.q=queueBuilding(E,a.s,a.p,M.mine);n.paid=Object.keys(cost).every(x=>Math.abs(r0[x]-E.res[x]-cost[x])<1e-9);
   n.q2=queueBuilding(E,a.s,a.p,M.mine);n.orbitQueued=strategicStructureIssue(E,a.s,M.orbit);
   E.res[k]=0;month();n.beforeBuilt=E.res[k];colonyBuildTick(900);n.built=a.p.col.b[M.mine];
   a.p.col.pop=Math.max(.5,colonyUsed(a.p.col)*.6);var staff=colonyStaffing(a.p.col),y0=E.res.yiy;month();n.yield=E.res[k];n.expect=M.rate*staff;n.food=y0-E.res.yiy;n.staff=staff;
   a.s.cr=4;month();n.siege=E.res[k];a.s.cr=0;
   G.cfg.strategic=false;n.offQueue=buildingOrderCost(E,a.p,M.mine)===null;G.cfg.strategic=true;
   n.demolish=queueDemolish(E,a.s,a.p,M.mine);colonyBuildTick(900);var v=E.res[k];month();n.afterDemolish=E.res[k]-v;n.orbitFree=strategicStructureIssue(E,a.s,M.orbit);`);
  const n=J(h,'n');
  /* ÇIKARIM-TERRAFORM.0: sınıf kilidi kalktı — kolonili, çıkarıcısız yatakta yörünge de açık; koloni tesisi kuyruğa girince
     yatak kilidi, yıkım bitince yeniden açık (koloni → yörünge yöntem değişimi). */
  assert.equal(n.noTech,true);assert.equal(n.orbitReject,null);
  assert.equal(n.q,true);assert.equal(n.paid,true);assert.equal(n.q2,false);assert.match(n.orbitQueued,/inşa ediliyor — tek yatak, tek çıkarma tesisi/);
  assert.equal(n.beforeBuilt,0);assert.equal(n.built,1);
  assert.ok(Math.abs(n.yield-n.expect)<1e-9,'verim '+n.yield+' ≠ '+n.expect);assert.ok(n.staff>0&&n.staff<1,'kesirli işgücü sınaması');
  assert.ok(Math.abs(n.food-(k==='bio'?2*n.staff:0))<1e-6||k!=='bio','Biyomadde yiyeceği');
  assert.equal(n.siege,n.yield,'ablukada üretim');assert.equal(n.offQueue,true);
  assert.equal(n.demolish!==false,true);assert.equal(n.afterDemolish,0);assert.equal(n.orbitFree,null);
  return {yield:+n.yield.toFixed(4),staff:+n.staff.toFixed(3),food:+n.food.toFixed(3)};
 });
 test('A4-'+k+' yörünge yolu · '+DEAD[k]+': araştırma / tarama / sahiplik / abluka / kapalı gerekçesi, tek ödeme, iki gemi, aylık verim + bakım, parçalanma, devir',()=>{
  const h=mk();h.sb.k=k;h.sb.t=DEAD[k];
  h.run(`var M=STRATEGIC[k],S=STRUCTS[M.orbit],n={};delete E.techs[S.tech];var x=site(6,k,t);
   n.noTech=strategicStructureIssue(E,x.s,M.orbit);E.techs[S.tech]=true;
   x.s.surv=[];n.unknown=strategicStructureIssue(E,x.s,M.orbit);x.s.surv=[E.id];
   x.s.owner=O.id;n.foreign=strategicStructureIssue(E,x.s,M.orbit);x.s.owner=-1;
   x.s.cr=5;n.siege=strategicStructureIssue(E,x.s,M.orbit);x.s.cr=0;
   G.cfg.strategic=false;n.off=strategicStructureIssue(E,x.s,M.orbit);G.cfg.strategic=true;
   n.info=strategicStructInfo(E,M.orbit);
   var cost=structCost(E,M.orbit),r0={...E.res};n.ok=startStruct(E,x.s,M.orbit,ship(6));n.paid=Object.keys(cost).every(r=>Math.abs(r0[r]-E.res[r]-cost[r])<1e-9);
   n.second=startStruct(E,x.s,M.orbit,ship(6));n.again=strategicStructureIssue(E,x.s,M.orbit);
   E.res[k]=0;month();n.before=E.res[k];structTick(900);n.built=x.s.built[M.orbit];
   var e0=E.res.ene,y0=E.res.yiy;month();n.m1={v:E.res[k],ene:e0-E.res.ene,yiy:y0-E.res.yiy};month();n.m2=E.res[k];
   if(M.food){E.res.yiy=1;var v=E.res[k];month();n.hungry=E.res[k]-v;E.res.yiy=50000;}
   E.res.ene=M.energy-1;var w=E.res[k];month();n.noEnergy=E.res[k]-w;E.res.ene=50000;
   x.s.cr=3;G._structAt=-1;var c0=E.res[k];month();n.blockade=E.res[k]-c0;x.s.cr=0;
   x.p.shattered=true;var s0=E.res[k];month();n.shattered=E.res[k]-s0;delete x.p.shattered;
   territoryOwnerSet(x.s,O.id);n.transferOwner=x.s.built[M.orbit];O.techs[S.tech]=true;O.res[k]=0;var e1=E.res[k];month(E);month(O);n.transfer={E:E.res[k]-e1,O:O.res[k]};
   n.mineWrongClass=null;`);
  const n=J(h,'n'),rate=J(h,'M.rate'),energy=J(h,'M.energy'),food=J(h,'M.food||0');
  assert.match(n.noTech,/Gereken araştırma/);assert.match(n.unknown,/taranmış/);assert.match(n.foreign,/kendi veya sahipsiz/);assert.match(n.siege,/abluka/);assert.match(n.off,/kapalı/);
  assert.match(n.info,/Süre \d+ gün/);assert.match(n.info,/Bakım \d+ enerji/);assert.match(n.info,/Bedel \d+ Mineral/);if(food)assert.match(n.info,/yiyecek/);
  assert.equal(n.ok,true);assert.equal(n.paid,true);assert.equal(n.second,false);assert.match(n.again,/inşa ediliyor/);
  assert.equal(n.before,0);assert.equal(n.built,0);
  assert.deepEqual(n.m1,{v:rate,ene:energy,yiy:food});assert.equal(n.m2,2*rate);
  if(food)assert.equal(n.hungry,0,'yiyeceksiz Biyomadde üretimi');assert.equal(n.noEnergy,0);assert.equal(n.blockade,0);assert.equal(n.shattered,0);
  assert.equal(n.transferOwner,1);assert.deepEqual(n.transfer,{E:0,O:rate});
  return {rate,energy,food};
 });
 test('A4-'+k+' yanlış sınıf · koloni tesisi kolonileştirilemez dünyada (habitat) '+(k==='aet'?'İSTİSNA (Aether habitat yolu korunur)':'reddedilir')+'; çift tesis tek verim',()=>{
  const h=mk();h.sb.k=k;h.sb.t=DEAD[k];
  h.run(`var M=STRATEGIC[k],n={};E.techs[M.extract]=E.techs.t_habitat=true;var x=site(7,k,t);x.s.owner=E.id;x.p.hab=true;colony(x.s,x.p);
   n.issue=strategicBuildingIssue(E,x.p,M.mine);n.q=queueBuilding(E,x.s,x.p,M.mine);
   /* eski / çakışmalı kayıt: ters yol koloni tesisi + yörünge tesisi aynı yatakta → tek aktif üretim (koloni tesisi) */
   x.p.col.q=[];x.p.col.b[M.mine]=1;x.s.built[M.orbit]=E.id;E.res[k]=0;var y=E.res.yiy;month();n.legacy={v:E.res[k],staff:colonyStaffing(x.p.col),sites:strategicOrbitalSites(E)};`);
  const n=J(h,'n'),rate=J(h,'M.rate');
  if(k==='aet'){assert.equal(n.issue,null);assert.equal(n.q,true);}
  else{assert.match(n.issue,/Kolonileştirilemeyen/);assert.equal(n.q,false);}
  assert.deepEqual(n.legacy.sites,[]);assert.ok(Math.abs(n.legacy.v-rate*n.legacy.staff)<1e-9,'eski ters yol koloni tesisi üretmeli');
  return {issue:n.issue,legacy:+n.legacy.v.toFixed(4)};
 });
}

test('A4-eski · kolonileştirilebilir yataktaki eski yörünge tesisi (koloni tesisi yokken) üretmeye devam eder; yeni emir reddedilir',()=>{
 const h=mk();
 const n=J(h,`(()=>{const out={};for(const k of ${JSON.stringify(KEYS)}){const M=STRATEGIC[k],S=STRUCTS[M.orbit];E.techs[S.tech]=true;const a=site(6,k,'${'col'}');
   a.s.built[M.orbit]=E.id;E.res[k]=0;const e0=E.res.ene;month();out[k]={v:E.res[k],issue:strategicStructureIssue(E,a.s,M.orbit)};a.s.built={};}return out;})()`);
 for(const k of KEYS){assert.equal(n[k].v,J(h,`STRATEGIC.${k}.rate`),k+' eski yörünge tesisi üretmiyor');assert.match(n[k].issue,/Kolonileştirilebilir dünya|zaten kurulu/);}
 return Object.fromEntries(KEYS.map(k=>[k,n[k].v]));
});

test('A4-doğal · yeni beş yapının yolu doğal yatak dağılımında hiç yok (100/9 ve 500/16, seed 11/404/123) — doğal kanıt değil, fikstür kanıtı',()=>{
 const table={};
 for(const [size,ai] of [['ulu',9],['s500',16]])for(const seed of [11,404,123]){
  const g=runtime({root});g.sb.config={size,aiCount:ai,seed,strategic:true};
  const r=JSON.parse(g.run(`setupGame({...CFG,...config});JSON.stringify((()=>{const r={};for(const s of G.sys)for(const p of s.planets)if(p.strategic){
    const w=strategicDepositPath(p);r[w.key]=(r[w.key]||0)+1;}return r;})())`));
  for(const key of Object.keys(r))table[key]=(table[key]||0)+r[key];
 }
 for(const key of Object.values(NEW))assert.equal(table[key]||0,0,key+' doğal dağılımda çıktı (tablo güncellenmeli)');
 return table;
});
test('A4-eski galaksi · V2 olmayan (pilot) galakside kolonileştirilemez dünyadaki Nulllit yatağı eskisi gibi koloni ocağıyla; yörünge platformu reddi',()=>{
 const h=mk();
 const n=J(h,`(()=>{STRATEGIC_V2_WORLDS.set(G.sys,false);E.techs.m_nullit=true;const a=site(6,'nul','vol');colony(a.s,a.p);
  const n={path:strategicDepositPath(a.p),issue:strategicBuildingIssue(E,a.p,'nullit_ocagi'),orbit:strategicStructureIssue(E,a.s,'nul_platformu'),q:queueBuilding(E,a.s,a.p,'nullit_ocagi')};
  STRATEGIC_V2_WORLDS.set(G.sys,true);n.v2=strategicDepositPath(a.p);return n;})()`);
 assert.deepEqual(n.path,{kind:'colony',key:'nullit_ocagi'});assert.equal(n.issue,null);assert.equal(n.q,true);/* ÇIKARIM-TERRAFORM.0 A1: pilot kayıttaki gerçek Nulllit yatağına yörünge yolu açık */assert.equal(n.orbit,null);
 assert.deepEqual(n.v2,{kind:'orbit',key:'nul_platformu'});
 return n;
});
test('A4-kayıt · yeni yapılar Save8 v8 turunda korunur (yörünge 3 + koloni 2), yüklemeden sonra aynı aylık verim; anahtar doğrulaması reddetmez',()=>{
 const h=mk();
 h.run(`var n={};for(const k of STRATEGIC_IDS){const M=STRATEGIC[k];E.techs[M.extract]=true;}
  var o1=site(6,'nul','cor'),o2=site(7,'nan','cor'),o3=site(8,'bio','cor');o1.s.built.nul_platformu=E.id;o2.s.built.nano_madeni=E.id;o3.s.built.biyomadde_istasyonu=E.id;
  var c1=site(9,'neu','col');colony(c1.s,c1.p);c1.p.col.b.notron_isleme=1;var c2=site(10,'exp','col');colony(c2.s,c2.p);c2.p.col.b.plazma_ayirici=1;
  for(const k of STRATEGIC_IDS)E.res[k]=0;month();n.before=STRATEGIC_IDS.map(k=>+E.res[k].toFixed(6));
  for(const k of STRATEGIC_IDS)E.res[k]=0;/* eski fikstür kaydı V2 yatağı olmadan başlamıştı: defter V2 anahtarlarıyla yeniden açılır (gerçek V2 oyunu baştan böyle) */EconomyLedger.start();var s0=serialize();n.ok=deserialize(s0);E=G.emps[0];var s1=serialize();n.ok2=deserialize(s1);E=G.emps[0];n.same=serialize()===s1;
  month(E);n.after=STRATEGIC_IDS.map(k=>+E.res[k].toFixed(6));n.keys=[G.sys[6].built.nul_platformu,G.sys[7].built.nano_madeni,G.sys[8].built.biyomadde_istasyonu,G.sys[9].planets[0].col.b.notron_isleme,G.sys[10].planets[0].col.b.plazma_ayirici];`);
 const n=J(h,'n');assert.notEqual(n.ok,false);assert.notEqual(n.ok2,false);assert.equal(n.same,true,'R2: yüklenen kayıt ikinci turda birebir');assert.deepEqual(n.keys,[0,0,0,1,1]);assert.deepEqual(n.after,n.before);
 assert.ok(n.before.filter(v=>v>0).length===5,'beş yeni yapı üretmeli '+JSON.stringify(n.before));
 return n;
});
end();
