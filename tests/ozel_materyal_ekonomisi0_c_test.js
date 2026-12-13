'use strict';
/* ÖZEL-MATERYAL-EKONOMİSİ.0 — C kapısı (madde 9–12): AI yatak değerlendirmesi, araştırma önceliği, gerçek yatırım (koloni /
   yörünge / yık-yerine-koy) ve kullanım + ithalat. Yalnız AI'ın bildiği (taranmış) yataklar; kapalı ayar ve V2 olmayan galaksi eski yol.
   STARS_ROOT=<K0 kökü> ile K0 negatif kontrolü koşar. */
const assert=require('node:assert/strict'),path=require('node:path');
const {fresh}=require('./helpers/dispatch-fixture');
const {strategicCorridor}=require('./helpers/stratejik-kaynak-pilot.cjs');
const {test,end}=require('./helpers/95e-fixture').harness();
const root=process.env.STARS_ROOT?path.resolve(process.env.STARS_ROOT):path.resolve(__dirname,'..');
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')'));
const mk=()=>{const h=fresh(0,root);h.run(`G.cfg.strategic=true;STRATEGIC_V2_WORLDS.set(G.sys,true);
  var A=G.emps[1];A.ai=true;A.techs={};A.crisis=null;A.shortage=false;A.aiStrategy=null;A.colonies=[];A.aiTalk={};
  Object.assign(A.res,{min:5000,ala:2000,ene:3000,yiy:3000,ara:0,etk:500,tuk:500});A.inc={ene:30,min:20,ala:6,yiy:8,ara:40,etk:2,tuk:2};
  for(const k of STRATEGIC_IDS)A.res[k]=0;
  function site(id,key,t,who=[A.id]){const s=G.sys[id],p=s.planets[0];s.owner=-1;s.surv=who.slice();s.seen=who.slice();s.cr=0;s.built={};s.work=[];
   for(const q of s.planets){delete q.strategic;q.owner=-1;q.col=null;}p.strategic=key;p.t=t;delete p.hab;delete p.shattered;
   /* yatak konumları oyunda yalnız galaksi üretiminde yazılır; fikstür sonradan yazdığı için AI yatak dizini sıfırlanır */
   if(typeof AI_DEPOSIT_INDEX!=='undefined')AI_DEPOSIT_INDEX.delete(G.sys);return {s,p};}
  function colony(s,p,e=A){territoryOwnerSet(p,e.id);p.col=JSON.parse(JSON.stringify(template));p.col.b={santral:1};p.col.pop=30;p.col.q=[];p.col.e=e.id;
   if(s.owner<0)territoryOwnerSet(s,e.id);e.colonies.push({s:s.id,p:p.i});}`);return h;};

test('C1 · madde 10: araştırma — kendi kolonisindeki yatak çıkarma, yörünge Aether, eldeki stok uygulama; kapalı / eski galaksi yok',()=>{
 const h=mk();
 h.run(`var n={};var q=site(20,'qcr','alp');q.s.surv=[];n.noneHidden=aiStrategicResearch(A,'muh');q.s.surv=[A.id];n.none=aiStrategicResearch(A,'muh');colony(q.s,q.p);n.colonyExtract=aiStrategicResearch(A,'muh');
  A.techs.m_robot=true;var g=site(21,'aet','gaz');n.aetOrbit=aiStrategicResearch(A,'muh');
  g.s.surv=[];n.aetUnknown=aiStrategicResearch(A,'muh');g.s.surv=[A.id];
  G.sys[21].owner=0;n.aetForeign=aiStrategicResearch(A,'muh');G.sys[21].owner=-1;
  A.techs.f_reaktor=true;A.res.qcr=2;n.apply=aiStrategicResearch(A,'fiz');A.res.qcr=0;n.applyNoStock=aiStrategicResearch(A,'fiz');
  G.cfg.strategic=false;n.closed=aiStrategicResearch(A,'muh');G.cfg.strategic=true;
  STRATEGIC_V2_WORLDS.set(G.sys,false);n.legacyApply=(A.res.qcr=2,aiStrategicResearch(A,'fiz'));n.legacyPre=aiStrategicPrerequisite(A,'fiz');n.legacyV2=aiStrategicV2Research(A,'fiz');A.res.qcr=0;STRATEGIC_V2_WORLDS.set(G.sys,true);
  delete A.techs.m_robot;n.human=(G.emps[0].colonies.length,aiStrategicResearch(G.emps[0],'muh'));`);
 const n=J(h,'n');console.log('C1 '+JSON.stringify(n));
 /* ÇIKARIM-TERRAFORM.0 A7: sınıf kilidi kalktı — kolonisiz ama taranmış kolonileştirilebilir yatak yörünge yoluyla çıkarma
    araştırmasını açar; taranmamış yatak açmaz. */
 assert.notEqual(n.noneHidden,'m_robot');assert.equal(n.none,'m_robot');assert.equal(n.colonyExtract,'m_robot');assert.equal(n.aetOrbit,'m_aether');
 assert.notEqual(n.aetUnknown,'m_aether');assert.notEqual(n.aetForeign,'m_aether');
 assert.equal(n.apply,'f_sensor');assert.notEqual(n.applyNoStock,'f_sensor');assert.equal(n.closed,null);assert.equal(n.legacyV2,null);assert.equal(n.legacyApply,n.legacyPre,'eski galaksi: yalnız eski pilot önkoşul yolu');assert.equal(n.human,null);
});

test('C2 · madde 9: koloni hedefi — bilinen, işlenebilir ve kullanımı planlı yatak +8; bilinmeyen / yörünge yolu / makine biyoloji 0',()=>{
 const h=mk();
 h.run(`var n={};A.techs.m_robot=true;var x=site(22,'nan','mak'),y=site(23,'qcr','buz'),z=site(24,'bio','oky');
  n.planned=aiDepositColonyBonus(A,x.s,x.p);A.techs.m_robot=false;A.techs.t_tarim=false;n.noExtractRoute=(A.techs.m_robot=false,aiDepositColonyBonus(A,x.s,x.p));A.techs.m_robot=true;
  x.s.surv=[];n.unknown=aiDepositColonyBonus(A,x.s,x.p);x.s.surv=[A.id];
  n.orbitPath=aiDepositColonyBonus(A,y.s,y.p);var race=A.race;A.race=Object.keys(RACES).find(k=>RACES[k].bio==='makine')||race;A.techs.t_tarim=true;n.makineBio=aiDepositColonyBonus(A,z.s,z.p);A.race=race;
  n.human=aiDepositColonyBonus(G.emps[0],x.s,x.p);G.cfg.strategic=false;n.closed=aiDepositColonyBonus(A,x.s,x.p);G.cfg.strategic=true;
  var t=colonizeTargets(A).find(t=>t.s===22),base=habOf(A,x.p);n.target=t?t.h-base:null;`);
 const n=J(h,'n');console.log('C2 '+JSON.stringify(n));
 assert.equal(n.planned,8);assert.equal(n.unknown,0);assert.equal(n.orbitPath,0);assert.equal(n.makineBio,0);assert.equal(n.human,0);assert.equal(n.closed,0);
 if(n.target!==null)assert.equal(n.target,8);
});

test('C3 · madde 11: yörünge yatırımı planlı kullanımla (uygulama sırada), bakım geliri ve yabancı iddia kapısı',()=>{
 const h=mk();
 h.run(`var n={};A.techs.f_reaktor=true;var g=site(25,'exp','gaz');var plan=aiEconomyPlan(A);
  n.pick=aiPickStruct(A,g.s,plan);
  A.inc.ene=8;n.lowEnergy=aiPickStruct(A,g.s,aiEconomyPlan(A));A.inc.ene=30;
  G.sys[25].owner=0;n.foreign=aiPickStruct(A,g.s,aiEconomyPlan(A));G.sys[25].owner=-1;
  A.res.exp=6;n.stocked=aiPickStruct(A,g.s,aiEconomyPlan(A));A.res.exp=0;
  delete A.techs.f_reaktor;n.noTech=aiPickStruct(A,g.s,aiEconomyPlan(A));`);
 const n=J(h,'n');console.log('C3 '+JSON.stringify(n));
 assert.equal(n.pick,'plazma_toplayici');for(const k of ['lowEnergy','foreign','stocked','noTech'])assert.notEqual(n[k],'plazma_toplayici',k);
});

test('C4 · madde 12: fazla stok kullanımı — dolu kolonide güvenli yık-yerine-koy, proje gerçek ödemeyle; ayrılmış stokla tamamlanmaz',()=>{
 const h=mk();
 h.run(`var n={};A.techs.f_reaktor=A.techs.f_sensor=true;A.res.exp=7;var c=site(26,'nan','kur');colony(c.s,c.p);
  c.p.col.b={santral:2,maden:3,ciftlik:2,lab:2,fabrika:1};c.p.col.q=[];
  var slots=colonySlots(c.p.col,A,c.p);while(colonyUsed(c.p.col)<slots)c.p.col.b.maden=(c.p.col.b.maden||0)+1;
  n.full=colonyUsed(c.p.col)>=slots;aiStrategicBuild(A);n.job=c.p.col.q.map(w=>({key:w.key,dem:!!w.dem,rep:w.replacement?.key||null}));
  var stock0=A.res.exp;for(let i=0;i<30&&c.p.col.q.some(w=>w.dem);i++)colonyBuildTick(10);
  n.after=c.p.col.q.map(w=>w.key);n.paid=stock0-A.res.exp;`);
 const n=J(h,'n');console.log('C4 '+JSON.stringify(n));
 assert.equal(n.full,true);assert.equal(n.job.length,1);assert.equal(n.job[0].dem,true);assert.equal(n.job[0].rep,'plazma_hucresi');
 assert.deepEqual(n.after,['plazma_hucresi']);assert.equal(n.paid,3);
});

test('C5 · madde 12: düşük alaşımlı alıcı ilanlı tedarikçiden kademeli ithalat imzalar; uygulama araştırması yoksa almaz; konvoy teslim',()=>{
 const h=fresh(0,root);
 h.run(strategicCorridor.replace('buyer=G.emps[0]','buyer=G.emps[3]').replace("mine.strategic='nul'","mine.strategic='nan'"));
 h.run(`STRATEGIC_V2_WORLDS.set(G.sys,true);var n={};
  for(const e of [seller,buyer]){Object.assign(e.techs,{m_robot:true,m_dokum:true,t_lojistik:true});e.res.etk=600;e.res.ene=500;e.res.min=900;e.res.ala=220;e.inc={ene:25,min:10,ala:2,yiy:5,ara:30};e.crisis=null;e.shortage=false;e.aiStrategy=null;e.ai=true;}
  seller.res.nan=9;buyer.res.nan=0;buyer.res.ala=70;Commerce.aiStrategicAnnounce(seller);
  delete buyer.techs.m_dokum;n.noApply=Commerce.aiStrategicTrade(buyer,{routes:96});buyer.techs.m_dokum=true;
  n.signed=Commerce.aiStrategicTrade(buyer,{routes:96});n.again=Commerce.aiStrategicTrade(buyer,{routes:96});
  n.held=Commerce.committed(seller,'nan');n.sellerAfterSign=seller.res.nan;for(let i=0;i<400;i++){G.day+=.5;Commerce.tick(.5);}n.got=buyer.res.nan;
  aiStrategicBuild(buyer);n.lowAlloyBuild=G.sys[18].planets[0].col.q.map(w=>w.key);buyer.res.ala=400;aiStrategicBuild(buyer);n.build=G.sys[18].planets[0].col.q.map(w=>w.key);`);
 const n=J(h,'n');console.log('C5 '+JSON.stringify(n));
 assert.equal(n.noApply,false);assert.equal(n.signed,true);assert.equal(n.again,false);assert.equal(n.held,0,'karma (Etki + kargo) son onayda hemen yüklenir');assert.equal(n.sellerAfterSign,6);assert.equal(n.got,3);
 assert(!n.lowAlloyBuild.includes('nano_dokum'),'alaşım eşiği altında bina kurulmaz');assert(n.build.includes('nano_dokum'));
});
end();
