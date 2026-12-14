'use strict';
/* ÖZEL-MATERYAL-EKONOMİSİ.0 — B kapısı (madde 5–8, 37, 38): koloni yolu ve yörünge verimi / bakımı, tek aktif üretim tekrarları,
   sahiplik yaşam döngüsü, çok alıcılı özel materyal ayırması ve proje ↔ ihracat yarışı, Save8 N/R/R2.
   STARS_ROOT=<K0 kökü> ile K0 negatif kontrolü koşar (ayırma ve yeni yollar K0'da yok → beklenen FAIL). */
const assert=require('node:assert/strict'),path=require('node:path');
const {fresh}=require('./helpers/dispatch-fixture');
const {LEGACY_HABITAT}=require('./helpers/hk0-legacy-habitat');   /* HABITAT-KÜLTÜR-HAZIRLIK.0 D7: eski kayıttaki habitat fikstürü */
const {runtime}=require('./helpers/runtime');
const {strategicCorridor}=require('./helpers/stratejik-kaynak-pilot.cjs');
const {test,end}=require('./helpers/95e-fixture').harness();
const root=process.env.STARS_ROOT?path.resolve(process.env.STARS_ROOT):path.resolve(__dirname,'..');
const J=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')'));
const r9=x=>Math.round(x*1e9)/1e9;
const mk=()=>{const h=fresh(0,root);h.run(`${LEGACY_HABITAT};G.cfg.strategic=true;STRATEGIC_V2_WORLDS.set(G.sys,true);
  function site(id,key,t){const s=G.sys[id],p=s.planets[0];s.owner=-1;s.surv=[E.id,O.id];s.seen=[E.id,O.id];s.cr=0;s.built={};s.work=[];
   for(const q of s.planets)delete q.strategic;p.strategic=key;p.t=t;p.owner=-1;p.col=null;delete p.hab;delete p.shattered;return {s,p};}
  function colony(s,p,e=E){territoryOwnerSet(p,e.id);p.col=JSON.parse(JSON.stringify(template));p.col.b={};p.col.pop=30;p.col.q=[];p.col.e=e.id;
   if(s.owner<0)territoryOwnerSet(s,e.id);e.colonies.push({s:s.id,p:p.i});}
  function ship(id,e=E){return newFleet(e,id,[{c:'ins'}]);}
  function month(e=E){G._structAt=-1;strategicExtraction(e);}
  for(const x of [E,O])Object.assign(x.res,{min:9000,ala:3000,ene:3000,yiy:3000});`);return h;};
/* İki alıcılı koridor: satıcı 1 (sistem 0), alıcı 0 (sistem 18), ikinci alıcı 3 (sistem 13, limanlı koloni). */
const corridor2=strategicCorridor+`
  var buyer2=G.emps[3];buyer2.colonies=[];buyer2.war={};buyer2.embargo={};buyer2.contact={};buyer2.pact={};buyer2.portTransit={};buyer2.intel={};buyer2.aiTalk={};
  (function(){const s=G.sys[13],pl=s.planets[0];s.owner=pl.owner=buyer2.id;pl.t='oky';pl.col=JSON.parse(JSON.stringify(template));
   pl.col.pop=30;pl.col.b={tersane:1,liman:1,santral:2};pl.col.q=[];pl.col.e=buyer2.id;buyer2.colonies=[{s:13,p:0}];buyer2.home=13;
   s.seen=[...new Set([...s.seen,buyer2.id])];s.surv=s.seen.slice();for(const x of G.sys.slice(0,19))if(!x.seen.includes(buyer2.id)){x.seen.push(buyer2.id);x.surv.push(buyer2.id);}
   buyer2.contact[seller.id]=buyer2.pact[seller.id]=seller.contact[buyer2.id]=seller.pact[buyer2.id]=true;buyer2.contact[relayOwner.id]=relayOwner.contact[buyer2.id]=true;
   buyer2.intel[seller.id]=seller.intel[buyer2.id]=3;buyer2.rel[seller.id]=seller.rel[buyer2.id]=85;buyer2.techs.t_lojistik=true;})();
  seller.intel[buyer2.id]=3;seller.rel[buyer2.id]=85;
  var gift=(o,r,v,t)=>Commerce.sendGift(seller,o,r,v,{source:0,target:t});`;

test('B1 · madde 5–7: her tür doğru yolda üretir; yanlış teknoloji / enerji / yiyecek eksiği üretimi durdurur',()=>{
 const h=mk();
 h.run(`var rows={};E.techs.t_habitat=true;
  /* koloni yolu: nul (okyanus), nan (makine), bio (okyanus), qcr (alpin) */
  var id=2;for(const [k,t] of [['nul','oky'],['nan','mak'],['bio','oky'],['qcr','alp']]){
   const x=site(id++,k,t);colony(x.s,x.p);x.p.col.b[STRATEGIC[k].mine]=1;
   const tech=STRATEGIC[k].extract;E.techs[tech]=false;E.res[k]=0;month();const off=E.res[k];
   E.techs[tech]=true;const yiy=E.res.yiy;month();rows[k]={path:strategicDepositPath(x.p).kind,off,on:E.res[k],staff:colonyStaffing(x.p.col),food:yiy-E.res.yiy};
   delete x.p.col.b[STRATEGIC[k].mine];}
  /* bio yiyecek eksiği */
  var bx=site(id++,'bio','oky');colony(bx.s,bx.p);bx.p.col.b.biyomadde_tesisi=1;E.res.yiy=1;E.res.bio=0;month();rows.bioNoFood=E.res.bio;E.res.yiy=3000;delete bx.p.col.b.biyomadde_tesisi;
  /* yörünge yolu: qcr buz, neu asteroit, exp gaz, aet gaz */
  for(const [k,t] of [['qcr','buz'],['neu','ast'],['exp','gaz'],['aet','gaz']]){
   const x=site(id++,k,t),key=STRATEGIC[k].orbit;x.s.built[key]=E.id;const tech=STRUCTS[key].tech;
   E.techs[tech]=false;E.res[k]=0;month();const off=E.res[k];E.techs[tech]=true;
   E.res.ene=STRATEGIC[k].energy-1;month();const poor=E.res[k];
   E.res.ene=3000;month();rows[k+'O']={path:strategicDepositPath(x.p).kind,off,poor,on:E.res[k],ene:3000-E.res.ene};delete x.s.built[key];}
  /* negatif enerjide koloni madeni de durur */
  var nx=site(id++,'nul','oky');colony(nx.s,nx.p);nx.p.col.b.nullit_ocagi=1;E.res.ene=-1;E.res.nul=0;month();rows.nulNegEne=E.res.nul;`);
 const n=J(h,'rows');console.log('B1 '+JSON.stringify(n));
 for(const k of ['nul','nan','bio','qcr']){
  assert.equal(n[k].path,'colony',k);assert.equal(n[k].off,0,k+' teknoloji yokken');
  assert.equal(n[k].on,r9(({nul:1,nan:1,bio:1.5,qcr:.75})[k]*n[k].staff),k+' verim');
 }
 assert.equal(n.bio.food,2*n.bio.staff);assert.equal(n.bioNoFood,0);assert.equal(n.nulNegEne,0);
 for(const [k,rate,ene] of [['qcr',.75,5],['neu',.5,8],['exp',1.25,7],['aet',1.25,7]]){
  const o=n[k+'O'];assert.equal(o.path,'orbit',k);assert.equal(o.off,0,k+' teknoloji');assert.equal(o.poor,0,k+' enerji eksiği');
  assert.equal(o.on,rate,k+' verim');assert.equal(o.ene,ene,k+' bakım');
 }
});

test('B2 · madde 6: tek aktif üretim — iki gemi, iki devlet, aynı ay çift tik, yıkım + yeniden kurma, kesirli stok',()=>{
 const h=mk();
 h.run(`E.techs.m_aether=O.techs.m_aether=E.techs.t_habitat=E.techs.m_robot=true;var n={};var x=site(6,'aet','gaz');
  n.a=startStruct(E,x.s,'aether_toplayici',ship(6));n.b=startStruct(E,x.s,'aether_toplayici',ship(6));
  n.other=startStruct(O,x.s,'aether_toplayici',ship(6,O));n.otherWhy=strategicStructureIssue(O,x.s,'aether_toplayici');
  n.work=x.s.work.length;structTick(400);n.otherBuilt=strategicStructureIssue(O,x.s,'aether_toplayici');n.otherAfter=startStruct(O,x.s,'aether_toplayici',ship(6,O));
  /* aynı ay tekrar (yükleme / misafir yeniden kurulum = economyTick(true)) üretmez; ay geçişi bir kez üretir */
  E.res.aet=.4;economyTick(true);economyTick(true);n.sameMonth=E.res.aet;monthTick();n.oneMonth=E.res.aet;
  /* habitat + ayırıcı: yıkım sürerken toplayıcı yasak, yıkım bitince yatak boşalır ve toplayıcı kurulabilir */
  var y=site(7,'aet','bzd');legacyHabitat(E,y.s,y.p);y.p.col.b.aether_ayirici=1;n.blocked=strategicStructureIssue(E,y.s,'aether_toplayici');
  n.dem=queueDemolish(E,y.s,y.p,'aether_ayirici');n.during=strategicStructureIssue(E,y.s,'aether_toplayici');colonyBuildTick(400);
  n.after=strategicStructureIssue(E,y.s,'aether_toplayici');n.rebuild=startStruct(E,y.s,'aether_toplayici',ship(7));structTick(400);
  n.sepAgain=strategicBuildingIssue(E,y.p,'aether_ayirici');E.res.aet=.25;month();n.frac=E.res.aet;`);
 const n=J(h,'n');console.log('B2 '+JSON.stringify(n));
 assert.equal(n.a,true);assert.equal(n.b,false);assert.equal(n.other,false);assert.match(n.otherWhy,/inşa ediliyor/);assert.equal(n.work,1);
 assert.match(n.otherBuilt,/zaten kurulu/);assert.equal(n.otherAfter,false);
 assert.equal(n.sameMonth,.4);assert(Math.abs(n.oneMonth-(.4+1.25))<1e-9,'tek aylık çıkarma: '+n.oneMonth);
 /* ÇIKARIM-TERRAFORM.0: kilit metni 'zaten kurulu — tek yatak, tek çıkarma tesisi' (pasif kurulu tesis de kilit tutar) */
 assert.match(n.blocked,/Aether Ayırıcısı zaten kurulu — tek yatak/);assert.equal(n.dem,true);assert.match(n.during,/Aether Ayırıcısı zaten kurulu — tek yatak/);
 assert.equal(n.after,null);assert.equal(n.rebuild,true);assert.match(n.sepAgain,/Yörünge Toplayıcısı/);
 assert.equal(n.frac,r9(.25+1.25+1.25));
});

test('B3 · madde 8: sahiplik — iş sürerken fetih, gemi kaybı, abluka, parçalanma, bağımsızlık / geri alma, eski stok',()=>{
 const h=mk();
 h.run(`E.techs.m_aether=true;O.techs.m_aether=false;var n={},log=[];say=(m)=>log.push(m);
  /* iş sürerken yatak sistemi yabancı toprak olur → yapı yazılmaz, bedel iade edilmez, sahibe bildirim */
  var a=site(5,'aet','gaz');var min0=E.res.min,cost=structCost(E,'aether_toplayici').min;startStruct(E,a.s,'aether_toplayici',ship(5));territoryOwnerSet(a.s,O.id);structTick(400);
  n.conquest={built:a.s.built.aether_toplayici??null,paid:min0-E.res.min-cost,note:log.some(m=>/tamamlanamadı.*yabancı toprak/.test(m))};
  /* gemi iş başladıktan sonra kaybolur → iş sürer, tamamlanır */
  var b=site(6,'aet','gaz');var f=ship(6);startStruct(E,b.s,'aether_toplayici',f);G.fleets=G.fleets.filter(x=>x!==f);structTick(400);n.shipLost=b.s.built.aether_toplayici;
  /* abluka: üretim durur, kalkınca sürer */
  E.res.aet=0;b.s.cr=3;month();n.siege=E.res.aet;b.s.cr=0;month();n.lifted=E.res.aet;
  /* sahipli sisteme dönüşüm: sistem E'nin olunca tesis E'de kalır; O'ya geçince O'ya devredilir, O teknoloji olmadan üretmez */
  territoryOwnerSet(b.s,E.id);n.ownE=b.s.built.aether_toplayici;var stockE=E.res.aet;
  territoryOwnerSet(b.s,O.id);n.ownO=b.s.built.aether_toplayici;O.res.aet=0;month(O);n.oNoTech=O.res.aet;month(E);n.eAfterLoss=E.res.aet;n.oldStock=stockE;
  O.techs.m_aether=true;month(O);n.oTech=O.res.aet;
  /* geri alma: yeniden E'ye */
  territoryOwnerSet(b.s,E.id);n.back=b.s.built.aether_toplayici;month(E);n.eBack=E.res.aet;
  /* parçalanan yatak üretmez ve yeni yapı yazılmaz */
  b.p.shattered=true;var before=E.res.aet;month(E);n.shattered=E.res.aet-before;
  var c=site(7,'aet','gaz');startStruct(E,c.s,'aether_toplayici',ship(7));c.p.shattered=true;structTick(400);n.shatteredWork=c.s.built.aether_toplayici??null;
  n.shatterNote=log.some(m=>/yatağı kalmadı/.test(m));`);
 const n=J(h,'n');console.log('B3 '+JSON.stringify(n));
 assert.deepEqual(n.conquest,{built:null,paid:0,note:true});
 assert.equal(n.shipLost,0);assert.equal(n.siege,0);assert.equal(n.lifted,1.25);
 assert.equal(n.ownE,0);assert.equal(n.ownO,1);assert.equal(n.oNoTech,0);assert.equal(n.eAfterLoss,n.oldStock);assert.equal(n.oTech,1.25);
 assert.equal(n.back,0);assert.equal(n.eBack,n.oldStock+1.25);assert.equal(n.shattered,0);assert.equal(n.shatteredWork,null);assert.equal(n.shatterNote,true);
});

test('B4 · madde 37: iki alıcı aynı stoğa — ikinci imza ayrılmış stokla reddedilir; bekleyen teklif ayırmaz; sıra korunur',()=>{
 const h=fresh(0,root);h.run(corridor2);
 h.run(`seller.res.qcr=5;buyer.res.qcr=buyer2.res.qcr=0;var n={};
  n.offerOnly=dealQuote({from:1,to:0,give:[{t:'cargo',r:'qcr',v:3,source:0,target:18}],want:[]}).ok;n.heldAfterQuote=Commerce.committed(seller,'qcr');
  n.g1=gift(buyer,'qcr',3,18);n.held=Commerce.committed(seller,'qcr');n.text=strategicStockText(seller,'qcr');
  n.g2=gift(buyer2,'qcr',3,13);n.g2small=gift(buyer2,'qcr',2,13);n.held2=Commerce.committed(seller,'qcr');
  n.g3=gift(buyer2,'qcr',1,13);
  n.contracts=G.commerce.contracts.filter(c=>c.legs.some(l=>l.r==='qcr')).map(c=>({id:c.id,to:c.legs[0].to,v:c.legs[0].v}));
  sailHalf(400);n.after={seller:seller.res.qcr,b1:buyer.res.qcr,b2:buyer2.res.qcr,held:Commerce.committed(seller,'qcr')};
  n.statuses=G.commerce.contracts.map(c=>c.status);`);
 const n=J(h,'n');console.log('B4 '+JSON.stringify(n));
 assert.equal(n.offerOnly,true);assert.equal(n.heldAfterQuote,0,'bekleyen teklif ayırma yapmaz');
 assert.equal(n.g1.ok,true);assert.equal(n.held,3);assert.match(n.text,/ayrılmış 3 · kullanılabilir 2/);
 assert.equal(n.g2.ok,false);assert.match(n.g2.why,/imzalı sevkiyata ayrılmış|yeterli/);
 assert.equal(n.g2small.ok,true);assert.equal(n.held2,5);assert.equal(n.g3.ok,false);
 assert.deepEqual(n.after,{seller:0,b1:3,b2:2,held:0});assert(!n.statuses.includes('blocked'),'imzalı sevkiyat engellenmedi');
});

test('B5 · madde 37: karşılıklı son onay (anlık Etki + kargo) atomik; sıfır / negatif / NaN / kesirli / 13 ve anlık borsa reddi',()=>{
 const h=fresh(0,root);h.run(corridor2);
 h.run(`seller.res.nan=4;buyer.res.etk=buyer2.res.etk=500;var n={};
  const deal=(o,t,v)=>({from:1,to:o.id,give:[{t:'cargo',r:'nan',v,source:0,target:t}],want:[{t:'res',r:'etk',v:20}]});
  n.q1=dealQuote(deal(buyer,18,3)).ok;n.q2=dealQuote(deal(buyer2,13,3)).ok;
  n.x1=executeDeal(deal(buyer,18,3));n.after1=seller.res.nan;n.x2=executeDeal(deal(buyer2,13,3));n.after2=seller.res.nan;
  n.etk=[buyer.res.etk,buyer2.res.etk];
  n.bad=[0,-1,NaN,1.5,13,Infinity].map(v=>Commerce.sendGift(seller,buyer,'nan',v,{source:0,target:18}).ok);
  n.market=typeof marketTrade==='function'?marketTrade(seller,'nan',1,'sell'):null;
  n.marketRes=seller.res.nan;`);
 const n=J(h,'n');console.log('B5 '+JSON.stringify(n));
 assert.equal(n.q1,true);assert.equal(n.q2,true);assert.equal(n.x1,true);assert.equal(n.after1,1);
 assert.equal(n.x2,false);assert.equal(n.after2,1);assert.deepEqual(n.etk,[480,500]);
 assert.deepEqual(n.bad,[false,false,false,false,false,false]);assert.equal(n.marketRes,1);
});

test('B6 · madde 38: proje ↔ ihracat — imzalı sevkiyat stoğu proje ödemesinden korunur, sevkten sonra serbest, iptal iadesi',()=>{
 const h=fresh(0,root);h.run(strategicCorridor);
 h.run(`seller.res.qcr=5;Object.assign(seller.res,{min:5000,ala:2000,ene:2000});seller.techs.f_sensor=true;var n={};var col=G.sys[0].planets[0];col.col.pop=40;
  n.free=buildingOrderCost(seller,col,'kuantum_lab')!==null;
  n.gift=Commerce.sendGift(seller,buyer,'qcr',3,{source:0,target:18}).ok;n.held=Commerce.committed(seller,'qcr');
  n.project=queueBuilding(seller,G.sys[0],col,'kuantum_lab');n.projectWhy=missingStock(seller,buildingCost(seller,'kuantum_lab'));n.stock=seller.res.qcr;
  sailHalf(80);n.loaded=G.commerce.convoys.some(v=>v.r==='qcr'&&v.loaded===3);n.heldAfter=Commerce.committed(seller,'qcr');n.stockAfter=seller.res.qcr;
  seller.res.qcr=3;n.project2=queueBuilding(seller,G.sys[0],col,'kuantum_lab');n.paid=seller.res.qcr;
  var idx=col.col.q.findIndex(w=>w.key==='kuantum_lab');n.cancel=cancelBuild(seller,G.sys[0],col,idx);n.refund=seller.res.qcr;
  sailHalf(400);n.delivered=buyer.res.qcr;`);
 const n=J(h,'n');console.log('B6 '+JSON.stringify(n));
 assert.equal(n.free,true);assert.equal(n.gift,true);assert.equal(n.held,3);
 assert.equal(n.project,false,'ayrılmış stokla proje başlamaz');assert.equal(n.projectWhy,'qcr');assert.equal(n.stock,5);
 assert.equal(n.loaded,true);assert.equal(n.heldAfter,0);assert.equal(n.stockAfter,2);
 assert.equal(n.project2,true);assert.equal(n.paid,0);
 assert.equal(n.cancel,true);assert.equal(n.refund,3);
 assert.equal(n.delivered,3);
});

test('B7 · madde 38: ayrılmış Nulllit ile aynı tikte gemi siparişi reddi; #112 normal kargo paket bölmesi (100+50) ve tek teslim korunur',()=>{
 const h=fresh(0,root);h.run(strategicCorridor);
 h.run(`seller.res.nul=6;for(const t of ['f_hiperkalkan','m_zirhli','f_kalkan1','m_govde1','m_govde2'])seller.techs[t]=true;Object.assign(seller.res,{min:9000,ala:5000,ene:5000});var n={};n.access=shipBuildAccess(seller,'hzir');n.canShip0=canBuildShip(seller,'hzir');
  n.gift=Commerce.sendGift(seller,buyer,'nul',4,{source:0,target:18}).ok;n.canShip=canBuildShip(seller,'hzir');
  n.queue=typeof queueShip==='function'?queueShip(seller,G.sys[0],'hzir'):null;n.nul=seller.res.nul;
  /* #112: normal mal düzenli sözleşmede 100'lük paketlere bölünür (150 → 100+50), özel materyal ve tek seferlik tek paket */
  n.packets=[Commerce.packets({r:'min',v:150},false),Commerce.packets({r:'min',v:150},true),Commerce.packets({r:'qcr',v:12},false)];
  sailHalf(400);n.got={nul:buyer.res.nul,deliveries:G.commerce.stats[1].deliveries};
  n.convoys=G.commerce.convoys.map(v=>({r:v.r,loaded:v.loaded,st:v.status}));`);
 const n=J(h,'n');console.log('B7 '+JSON.stringify(n));
 assert.equal(n.access.ok,true);assert.equal(n.canShip0,true,'ön koşul: ayırma yokken gemi yapılabilir');assert.equal(n.gift,true);assert.equal(n.canShip,false);if(n.queue!==null)assert.equal(n.queue,false);assert.equal(n.nul,6);
 assert.deepEqual(n.got,{nul:4,deliveries:1});assert.deepEqual(n.packets,[2,1,1]);
 assert.deepEqual(n.convoys.map(v=>v.r+':'+v.loaded+':'+v.st),['nul:4:delivered']);
});

test('B8 · Save8 N/R/R2: yolda ayrılmış hediye + yarım yörünge işi; iki bağımsız devam aynı stok / RNG / tek teslim',()=>{
 const h=fresh(0,root);h.run(strategicCorridor);
 h.run(`seller.res.exp=5;seller.techs.f_reaktor=true;Object.assign(seller.res,{min:5000,ala:2000,ene:2000});
  var gx=G.sys[3];for(const q of gx.planets)delete q.strategic;gx.planets[0].strategic='exp';gx.planets[0].t='gaz';gx.planets[0].owner=-1;gx.planets[0].col=null;gx.owner=-1;gx.surv=[seller.id];
  STRATEGIC_V2_WORLDS.set(G.sys,true);newFleet(seller,3,[{c:'ins'}]);
  if(!startStruct(seller,gx,'plazma_toplayici',G.fleets.find(f=>f.e===seller.id&&f.sys===3)))throw Error('yapı');
  if(!Commerce.sendGift(seller,buyer,'exp',3,{source:0,target:18}).ok)throw Error('hediye');EconomyLedger.start();`);
 const saved=h.run('serialize()'),rng=h.run('RND_STATE');
 const get=x=>J(x,`({rng:RND_STATE,held:Commerce.committed(G.emps[1],'exp'),from:G.emps[1].res.exp,to:G.p.res.exp,work:G.sys[3].work.length,built:G.sys[3].built.plazma_toplayici??null,stats:G.commerce.stats[1]||null})`);
 const before=get(h);assert.equal(before.held,3);assert.equal(before.work,1);
 const step=`for(let i=0;i<800;i++){G.day+=.5;Commerce.tick(.5);structTick(.5);}G._structAt=-1;strategicExtraction(G.emps[1]);`;
 h.run(step);const expected=get(h);
 for(let i=0;i<2;i++){
  const B=runtime({root});B.sb.S=saved;assert(B.run('deserialize(S)'),JSON.stringify(J(B,'saveLoadReject()')));
  assert.equal(B.run('RND_STATE'),rng);assert.deepEqual(get(B),before);
  B.run(step);assert.deepEqual(get(B),expected);
 }
 console.log('B8 '+JSON.stringify({before,expected}));
 assert.equal(expected.to,3);assert.equal(expected.held,0);assert.equal(expected.built,1);assert.equal(expected.from,r9(5-3+1.25));
});

const control=process.env.STARS_CONTROL_ROOT;
if(!control||process.env.STARS_ROOT)console.log('NOT RUN B9 · eski kayıt uyumu (STARS_CONTROL_ROOT=<K0 kökü> gerekir)');
else test('B9 · K0 (#114) kaydı adayda açılır: habitatlı Aether ve sözleşmeler aynen; ayırma yalnız yeni imzalarla',()=>{
 const A=fresh(0,path.resolve(control));A.run(strategicCorridor);
 A.run(`seller.res.nul=5;if(!Commerce.sendGift(seller,buyer,'nul',3,{source:0,target:18}).ok)throw Error('hediye');sailHalf(4);`);
 const saved=A.run('serialize()'),rng=A.run('RND_STATE');A.run('sailHalf(400)');const exp=J(A,'[G.emps[1].res.nul,G.p.res.nul,RND_STATE]');
 const B=runtime({root});B.sb.S=saved;assert(B.run('deserialize(S)'));assert.equal(B.run('RND_STATE'),rng);
 assert.equal(B.run("Commerce.committed(G.emps[1],'nul')"),3);B.run('for(let i=0;i<400;i++){G.day+=.5;Commerce.tick(.5);}');
 assert.deepEqual(J(B,'[G.emps[1].res.nul,G.p.res.nul,RND_STATE]'),exp);
});

if(process.env.STARS_ROOT)console.log('NOT RUN B10 · MP yardımcısı STARS_ROOT desteklemiyor');
else test('B10 · MP host: misafir hediyesi geçersiz miktar / ayrılmış stokla reddedilir; aynı cid tekrarı ikinci kez yazmaz; anlık borsa yok',()=>{
 const {world,cmd}=require('./helpers/beta-fed-found0-mp-world.cjs');
 const h=world();
 h.run(`G.cfg.strategic=true;var e=G.emps[1],o=G.emps[2];e.res.qcr=4;
  for(const x of [e,o]){const c=x.colonies[0],pl=G.sys[c.s].planets[c.p];pl.col.b.liman=1;}
  var a=G.sys[e.colonies[0].s],b=G.sys[o.colonies[0].s];if(!a.lanes.includes(b.id)){a.lanes.push(b.id);b.lanes.push(a.id);}
  for(const s of [a,b])for(const x of [e,o]){if(!s.seen.includes(x.id))s.seen.push(x.id);if(!(s.surv||=[]).includes(x.id))s.surv.push(x.id);}
  (e.pact||={})[o.id]=(o.pact||={})[e.id]=true;e.rel[o.id]=o.rel[e.id]=85;var before=serialize(),rng=RND_STATE;`);
 const bad=[0,-2,13,1.5].map(v=>cmd(h,'B',{kind:'gift',target:2,r:'qcr',v})||{});
 for(const r of bad)assert.notEqual(r.status,'ok',JSON.stringify(r));
 assert.equal(h.run('serialize()'),h.run('before'));assert.equal(h.run('RND_STATE'),h.run('rng'));
 const market=cmd(h,'B',{kind:'market',r:'qcr',v:1,side:'sell'})||{};assert.notEqual(market.status,'ok');
 const ok=cmd(h,'B',{kind:'gift',target:2,r:'qcr',v:3});assert.equal(ok.status,'ok',JSON.stringify(ok));
 const held=h.run("Commerce.committed(e,'qcr')"),count=()=>h.run("G.commerce.contracts.filter(c=>c.legs.some(l=>l.r==='qcr')).length");
 /* aynı cid'in yeniden gönderimi (kopma sonrası) yeni sözleşme açmaz */
 h.sb.message=JSON.stringify({v:1,type:'cmd',seq:99,cid:ok.cid,cmd:{kind:'gift',target:2,r:'qcr',v:3}});const n0=h.sb.out.length;h.run(`MP.onMessage('B',message)`);
 const replay=h.sb.out.slice(n0).map(([to,t])=>({to,...JSON.parse(t)})).find(m=>m.to==='B'&&m.type==='result')||{};
 const second=cmd(h,'B',{kind:'gift',target:2,r:'qcr',v:3});const small=cmd(h,'B',{kind:'gift',target:2,r:'qcr',v:1});
 const out={bad:bad.map(r=>r.status+':'+(r.code||'')),market:market.status,held,count:count(),replay:replay.status||null,second:[second.status,(second.detail||[]).join(' ')],small:small.status,stock:h.run('e.res.qcr'),held2:h.run("Commerce.committed(e,'qcr')")};
 console.log('B10 '+JSON.stringify(out));
 assert.equal(held,3);assert.equal(out.count,2);assert.notEqual(out.second[0],'ok');assert.match(out.second[1],/yeterli|ayrılmış/);
 assert.equal(out.small,'ok');assert.equal(out.stock,4);assert.equal(out.held2,4);
});
end();
