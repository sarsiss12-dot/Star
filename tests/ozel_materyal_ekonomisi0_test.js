'use strict';
/* ÖZEL-MATERYAL-EKONOMİSİ.0 — A kapısı (madde 1–4): yatak başına üretim yolu, habitatsız Aether yörünge toplayıcısı,
   kolonileştirilebilir Kuantum yatağında koloni ocağı, tek yatak — tek aktif üretim, eski tesis ve araştırma kapısı.
   STARS_ROOT=<K0 kökü> ile K0 negatif kontrolü koşar (yeni yollar K0'da yok → beklenen FAIL). */
const assert=require('node:assert/strict'),path=require('node:path');
const {fresh}=require('./helpers/dispatch-fixture');
const {LEGACY_HABITAT}=require('./helpers/hk0-legacy-habitat');   /* HABITAT-KÜLTÜR-HAZIRLIK.0 D7: eski kayıttaki habitat fikstürü */
const {runtime}=require('./helpers/runtime');
const {test,end}=require('./helpers/95e-fixture').harness();
const root=process.env.STARS_ROOT?path.resolve(process.env.STARS_ROOT):path.resolve(__dirname,'..');
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')'));
const mk=()=>{const h=fresh(0,root);h.run(`${LEGACY_HABITAT};G.cfg.strategic=true;STRATEGIC_V2_WORLDS.set(G.sys,true);
  function site(id,key,t){const s=G.sys[id],p=s.planets[0];s.owner=-1;s.surv=[E.id];s.seen=[E.id];s.cr=0;s.built={};s.work=[];
   for(const q of s.planets)delete q.strategic;p.strategic=key;p.t=t;p.owner=-1;p.col=null;delete p.hab;delete p.shattered;return {s,p};}
  function colony(s,p,e=E){territoryOwnerSet(p,e.id);p.col=JSON.parse(JSON.stringify(template));p.col.b={};p.col.pop=30;p.col.q=[];p.col.e=e.id;
   if(s.owner<0)territoryOwnerSet(s,e.id);e.colonies.push({s:s.id,p:p.i});}
  function ship(id,e=E){return newFleet(e,id,[{c:'ins'}]);}
  function month(e=E){G._structAt=-1;strategicExtraction(e);}`);return h;};

test('A1 · yedi tür × gezegen sınıfı yol matrisi ve doğal galakside her yatağın üretim yolu (100/11, 500/404)',()=>{
 const h=mk();
 const m=J(h,`(()=>{const out={};for(const k of STRATEGIC_IDS){out[k]={};
   const types=STRATEGIC[k].sites?STRATEGIC[k].sites.flat():(k==='nul'?HAB_TYPES:['gaz','bzd',...DEAD_TYPES]);
   for(const t of types){const p={strategic:k,t};const w=strategicDepositPath(p);out[k][t]=w?w.kind+':'+w.key:null;}}return out;})()`);
 for(const [k,row] of Object.entries(m))for(const [t,way] of Object.entries(row)){
  const hab=['col','kur','sav','oky','tro','sul','tun','kut','alp','gay','mak'].includes(t);
  assert(way,`${k}/${t} yolsuz`);
  assert.equal(way.split(':')[0],hab?'colony':'orbit',`${k}/${t} → ${way}`);
 }
 assert.equal(m.aet.gaz,'orbit:aether_toplayici');assert.equal(m.qcr.alp,'colony:kuantum_ocagi');assert.equal(m.qcr.buz,'orbit:kuantum_madeni');
 const natural=[];
 for(const [size,seed,ai] of [['ulu',11,9],['s500',404,16]]){
  const g=runtime({root});g.sb.config={size,aiCount:ai,seed,strategic:true};
  natural.push(JSON.parse(g.run(`setupGame({...CFG,...config});JSON.stringify((()=>{const r={};for(const s of G.sys)for(const p of s.planets)if(p.strategic){
    const w=strategicDepositPath(p);(r[p.strategic]||=[]).push(w?w.kind:'yok');}return {size:'${size}',r};})())`)));
 }
 for(const n of natural)for(const [k,list] of Object.entries(n.r))assert(!list.includes('yok'),n.size+' '+k);
 console.log('A1 '+JSON.stringify({matrix:m,natural}));
});

test('A2 · Aether gaz devinde habitatsız yörünge toplayıcısı: tarama, araştırma, tek ödeme, aylık stok ve enerji',()=>{
 const h=mk();
 h.run(`var {s,p}=site(6,'aet','gaz');E.techs.m_aether=false;var f=ship(6);var notes={};
  notes.noTech=strategicStructureIssue(E,s,'aether_toplayici');E.techs.m_aether=true;
  s.surv=[];notes.unknown=strategicStructureIssue(E,s,'aether_toplayici');s.surv=[E.id];
  G.cfg.strategic=false;notes.off=strategicStructureIssue(E,s,'aether_toplayici');G.cfg.strategic=true;
  s.owner=O.id;notes.foreign=strategicStructureIssue(E,s,'aether_toplayici');s.owner=-1;
  s.cr=5;notes.siege=strategicStructureIssue(E,s,'aether_toplayici');s.cr=0;
  notes.habitat=canHabitat(E,s,p)&&false;
  var min0=E.res.min,ala0=E.res.ala,cost=structCost(E,'aether_toplayici');
  notes.ok=startStruct(E,s,'aether_toplayici',f);notes.paid=[min0-E.res.min,ala0-E.res.ala];
  notes.again=strategicStructureIssue(E,s,'aether_toplayici');notes.second=startStruct(E,s,'aether_toplayici',ship(6));
  notes.paidOnce=[min0-E.res.min,ala0-E.res.ala];
  E.res.aet=0;month();notes.before=E.res.aet;
  structTick(400);notes.built=s.built.aether_toplayici;notes.after=strategicStructureIssue(E,s,'aether_toplayici');
  var ene=E.res.ene;month();notes.month1={aet:E.res.aet,ene:ene-E.res.ene};month();notes.month2=E.res.aet;
  notes.hab=!!p.hab;notes.col=!!p.col;notes.cost=cost;`);
 const n=J(h,'notes');
 assert.match(n.noTech,/Egzotik Akışkan/);assert.match(n.unknown,/taranmış/);assert.match(n.off,/kapalı/);assert.match(n.foreign,/kendi veya sahipsiz/);assert.match(n.siege,/abluka/);
 assert.equal(n.ok,true);assert.deepEqual(n.paid,[n.cost.min,n.cost.ala]);assert.match(n.again,/inşa ediliyor/);assert.equal(n.second,false);assert.deepEqual(n.paidOnce,n.paid);
 assert.equal(n.before,0);assert.equal(n.built,0);assert.match(n.after,/zaten kurulu/);
 assert.deepEqual(n.month1,{aet:1.25,ene:7});assert.equal(n.month2,2.5);assert.equal(n.hab,false);assert.equal(n.col,false);
 console.log('A2 '+JSON.stringify(n));
});

test('A3 · Kuantum: kolonileştirilebilir alpin yatakta yörünge reddi + koloni ocağı; buzulda koloni ocağı reddi (habitat dahil)',()=>{
 const h=mk();
 h.run(`E.techs.m_robot=true;var a=site(6,'qcr','alp'),b=site(7,'qcr','buz'),n={};
  n.orbitHab=strategicStructureIssue(E,a.s,'kuantum_madeni');colony(a.s,a.p);
  n.queued=queueBuilding(E,a.s,a.p,'kuantum_ocagi');n.orbitWhileQueued=strategicStructureIssue(E,a.s,'kuantum_madeni');
  colonyBuildTick(600);n.mine=a.p.col.b.kuantum_ocagi;E.res.qcr=0;month();n.yield=E.res.qcr;n.staff=colonyStaffing(a.p.col);
  b.s.owner=E.id;b.p.hab=true;colony(b.s,b.p);n.buzMine=strategicBuildingIssue(E,b.p,'kuantum_ocagi');n.buzQueue=queueBuilding(E,b.s,b.p,'kuantum_ocagi');
  n.buzOrbit=strategicStructureIssue(E,b.s,'kuantum_madeni');`);
 const n=J(h,'n');
 /* ÇIKARIM-TERRAFORM.0: sınıf kilidi kullanıcı kararıyla kalktı — kolonileştirilebilir dünyada yörünge açık (null), koloni
    ocağı kuyruktayken yatak kilidiyle red. */
 assert.equal(n.orbitHab,null);assert.equal(n.queued,true);assert.match(n.orbitWhileQueued,/Kuantum Kristali Ocağı inşa ediliyor — tek yatak, tek çıkarma tesisi/);
 assert.equal(n.mine,1);assert.equal(n.yield,Math.round(.75*n.staff*1e9)/1e9);assert(n.yield>0);
 assert.match(n.buzMine,/Kolonileştirilemeyen/);assert.equal(n.buzQueue,false);assert.equal(n.buzOrbit,null);
 console.log('A3 '+JSON.stringify(n));
});

test('A4 · tek yatak — tek aktif üretim: habitat+ayırıcı ile toplayıcı karşılıklı ret, eski çift kayıtta tek verim',()=>{
 const h=mk();
 h.run(`E.techs.m_aether=E.techs.t_habitat=true;var x=site(6,'aet','gaz'),n={};
  n.habitat=legacyHabitat(E,x.s,x.p);n.sep=queueBuilding(E,x.s,x.p,'aether_ayirici');n.orbitQueued=strategicStructureIssue(E,x.s,'aether_toplayici');
  colonyBuildTick(600);n.orbitBuilt=strategicStructureIssue(E,x.s,'aether_toplayici');
  /* eski/çakışmalı kayıt: aynı yatakta ayırıcı + toplayıcı birlikte */
  x.s.built.aether_toplayici=E.id;G._structAt=-1;E.res.aet=0;var ene=E.res.ene;month();n.legacy={aet:E.res.aet,staff:colonyStaffing(x.p.col),ene:ene-E.res.ene,sites:strategicOrbitalSites(E)};
  /* toplayıcı önce: koloni ayırıcısı reddedilir (aynı devlet) */
  var y=site(7,'aet','bzd');var f=ship(7);n.orbit=startStruct(E,y.s,'aether_toplayici',f);structTick(400);
  y.s.owner=E.id;n.habitat2=legacyHabitat(E,y.s,y.p);n.sepBlocked=strategicBuildingIssue(E,y.p,'aether_ayirici');n.sepQueue=queueBuilding(E,y.s,y.p,'aether_ayirici');
  E.res.aet=0;G._structAt=-1;month();n.only=E.res.aet;`);
 const n=J(h,'n');
 assert.equal(n.habitat,true);assert.equal(n.sep,true);assert.match(n.orbitQueued,/inşa ediliyor/);assert.match(n.orbitBuilt,/Aether Ayırıcısı zaten kurulu — tek yatak, tek çıkarma tesisi/);
 assert.deepEqual(n.legacy.sites,[]);assert.equal(n.legacy.aet,Math.round(1.25*n.legacy.staff*1e9)/1e9);
 assert.equal(n.orbit,true);assert.equal(n.habitat2,true);assert.match(n.sepBlocked,/Yörünge Toplayıcısı/);assert.equal(n.sepQueue,false);assert.equal(n.only,n.legacy.aet+1.25);
 console.log('A4 '+JSON.stringify(n));
});

test('A5 · eski geçerli tesis korunur: alpin yataktaki eski Kuantum Madeni ve habitatlı Aether üretmeye devam eder',()=>{
 const h=mk();
 h.run(`E.techs.m_robot=E.techs.m_aether=E.techs.t_habitat=true;var a=site(6,'qcr','alp');a.s.built.kuantum_madeni=E.id;
  var x=site(7,'aet','gaz');legacyHabitat(E,x.s,x.p);x.p.col.b.aether_ayirici=1;
  E.res.qcr=E.res.aet=0;month();var n={qcr:E.res.qcr,aet:E.res.aet,staff:colonyStaffing(x.p.col),built:a.s.built.kuantum_madeni,card:strategicDepositPath(a.p)};`);
 const n=J(h,'n');
 assert.equal(n.qcr,.75);assert.equal(n.built,0);assert.equal(n.aet,Math.round(1.25*n.staff*1e9)/1e9);assert.equal(n.card.kind,'colony');
 console.log('A5 '+JSON.stringify(n));
});

test('A6 · araştırma ve sahiplik: yeni sahibe geçen toplayıcı teknoloji olmadan üretmez; yabancı toprağa düşen iş yazılmaz',()=>{
 const h=mk();
 h.run(`E.techs.m_aether=true;O.techs.m_aether=false;var x=site(6,'aet','gaz'),n={};startStruct(E,x.s,'aether_toplayici',ship(6));structTick(400);
  territoryOwnerSet(x.s,O.id);O.res.aet=0;E.res.aet=0;month(E);month(O);n.noTech=[E.res.aet,O.res.aet];
  x.s.built.aether_toplayici=O.id;G._structAt=-1;month(O);n.newOwnerNoTech=O.res.aet;O.techs.m_aether=true;month(O);n.newOwnerTech=O.res.aet;
  var y=site(7,'aet','bzd');startStruct(E,y.s,'aether_toplayici',ship(7));territoryOwnerSet(y.s,O.id);structTick(400);n.foreignDone=y.s.built.aether_toplayici;`);
 const n=J(h,'n');
 assert.deepEqual(n.noTech,[0,0]);assert.equal(n.newOwnerNoTech,0);assert.equal(n.newOwnerTech,1.25);assert.equal(n.foreignDone,undefined);
 console.log('A6 '+JSON.stringify(n));
});

test('A7 · uzaktan inşaat önizlemesi süre/araştırma/verim/bakım gösterir; gerçek gemi kuyruğu varışta bir kez öder',()=>{
 const h=mk();
 h.run(`E.techs.m_aether=true;var x=site(5,'aet','gaz'),f=ship(0),n={};
  n.q=RemoteConstruction.gate(f,5,'aether_toplayici');n.days=Math.round(8*30/(1+(E.mods.buildMul||0)));E.techs.m_aether=false;n.lock=RemoteConstruction.gate(f,5,'aether_toplayici');E.techs.m_aether=true;
  var min0=E.res.min;n.cost=structCost(E,'aether_toplayici').min;n.enq=RemoteConstruction.enqueue(f,5,'aether_toplayici').ok;n.dup=RemoteConstruction.enqueue(ship(0),5,'aether_toplayici');n.unpaid=min0-E.res.min;
  for(let i=0;i<40&&!x.s.work?.length&&!x.s.built.aether_toplayici;i++){RemoteConstruction.tick?.(1);stepFleets(10);dailyTick(.5);}
  n.started=!!x.s.work?.length;n.paid=min0-E.res.min;structTick(400);n.built=x.s.built.aether_toplayici;n.paidOnce=min0-E.res.min;`);
 const n=J(h,'n');
 assert.equal(n.q.ok,true);assert(n.q.info.includes('Süre '+n.days+' gün'));assert.match(n.q.info,/Egzotik Akışkan Mühendisliği ✓/);assert.match(n.q.info,/1\.25 Aether Gazı\/ay/);assert.match(n.q.info,/7 enerji\/ay/);
 assert.equal(n.lock.ok,false);assert.match(n.lock.info,/\(eksik\)/);
 assert.equal(n.enq,true);assert.equal(n.dup.ok,false);assert.equal(n.unpaid,0);
 assert.equal(n.started,true);assert.equal(n.paid,n.cost);assert.equal(n.built,0);assert.equal(n.paidOnce,n.cost);
 console.log('A7 '+JSON.stringify(n));
});
/* MP dünya yardımcısı yalnız bu çalışma ağacını yükler: STARS_ROOT (K0) koşusunda A8 NOT RUN (PASS sayılmaz). */
if(process.env.STARS_ROOT)console.log('NOT RUN A8 · MP yardımcısı STARS_ROOT desteklemiyor');
else test('A8 · MP host: misafir önizlemesi bilgi satırı, salt okuma; yatak binası kilit gerekçesi; yabancı aktör reddi',()=>{
 const {world,cmd}=require('./helpers/beta-fed-found0-mp-world.cjs');
 const h=world();
 h.run(`${LEGACY_HABITAT};G.cfg.strategic=true;STRATEGIC_V2_WORLDS.set(G.sys,true);var e=G.emps[1];e.techs.m_aether=e.techs.t_habitat=e.techs.m_robot=true;Object.assign(e.res,{min:5000,ala:2000,ene:3000});
  var s=G.sys.find(s=>s.owner<0&&claimOf(s)<0&&s.id!==e.home);for(const q of s.planets)delete q.strategic;var p=s.planets[0];p.strategic='aet';p.t='gaz';p.owner=-1;p.col=null;
  s.surv=[...new Set([...(s.surv||[]),e.id])];if(!s.seen.includes(e.id))s.seen.push(e.id);s.cr=0;s.built={};s.work=[];
  var f=newFleet(e,s.id,[{c:'ins'}],'Usta'),fid=f.id,sid=s.id;
  var b=G.sys.find(x=>x.owner<0&&claimOf(x)<0&&x.id!==sid&&x.id!==e.home);for(const q of b.planets)delete q.strategic;var bp=b.planets[0];bp.strategic='qcr';bp.t='buz';bp.owner=-1;bp.col=null;b.surv=[e.id];
  legacyHabitat(e,b,bp);var bid=b.id;
  for(const x of G.emps){x._powAt=x._pressAt=-1;delete x._powC;delete x._press;}var before=serialize(),rng=RND_STATE;`);
 const q=cmd(h,'B',{kind:'remoteQuote',fleet:h.run('fid'),sys:h.run('sid'),key:'aether_toplayici'});
 assert.equal(q.status,'ok');assert.equal(q.extra.ok,true);assert.match(q.extra.info,/1\.25 Aether Gazı\/ay · Bakım 7 enerji\/ay/);
 assert.equal(h.run('serialize()'),h.run('before'));assert.equal(h.run('RND_STATE'),h.run('rng'));
 const foreign=cmd(h,'C',{kind:'remoteQuote',fleet:h.run('fid'),sys:h.run('sid'),key:'aether_toplayici'});assert.notEqual(foreign.status,'ok');
 const lock=cmd(h,'B',{kind:'build',sys:h.run('bid'),planet:h.run('bp.i'),key:'kuantum_ocagi'});
 assert.notEqual(lock.status,'ok');assert.match(JSON.stringify(lock),/Kolonileştirilemeyen dünya/);
 const ok=cmd(h,'B',{kind:'remoteBuild',fleet:h.run('fid'),sys:h.run('sid'),key:'aether_toplayici'});assert.equal(ok.status,'ok');
 const dup=cmd(h,'B',{kind:'remoteBuild',fleet:h.run('fid'),sys:h.run('sid'),key:'aether_toplayici'});assert.notEqual(dup.status,'ok');
 console.log('A8 '+JSON.stringify({q:q.extra,lock:lock.status,dup:dup.status}));
});
end();
