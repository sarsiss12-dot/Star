'use strict';

const assert=require('node:assert/strict');
const {runtime}=require('./helpers/runtime');
const {fresh}=require('./helpers/dispatch-fixture');
const {harness}=require('./helpers/95e-fixture');
const {test,end}=harness();
const J=(h,expression)=>JSON.parse(h.run(`JSON.stringify(${expression})`));
const {strategicCorridor}=require('./helpers/stratejik-kaynak-pilot.cjs');

test('K1 · yatak, lüks, harita ve RNG aynı tohumda kararlı, eski kayıtta yatak yok',()=>{
  const h=runtime();
  h.run(`function generate(size,ai,seed,strategic){setupGame({...CFG,size,aiCount:ai,seed,strategic});}
    function classic(){return {rng:RND_STATE,map:G.sys.map(s=>[s.x,s.y,s.lanes,s.planets.map(p=>p.lux)]),homes:G.emps.map(e=>e.home)};}
    function deposits(){return G.sys.flatMap(s=>s.planets.filter(p=>p.strategic).map(p=>[s.id,p.i,p.strategic,p.owner]));}`);
  for(const [size,ai,seed,count] of [['ulu',9,11,2],['ulu',9,404,2],['s500',16,404,11]]){
    h.run(`generate('${size}',${ai},${seed},false)`);
    const baseline=J(h,'classic()');
    assert.deepEqual(J(h,'deposits()'),[]);
    h.run(`generate('${size}',${ai},${seed},true)`);
    const first=J(h,'deposits()');
    assert.deepEqual(J(h,'classic()'),baseline);
    assert.equal(first.filter(p=>p[2]==='nul').length,count);
    assert.equal(first.filter(p=>p[2]==='aet').length,count);
    assert.equal(new Set(first.filter(p=>p[2]==='nul'||p[2]==='aet').map(p=>p[0])).size,count*2);
    assert.equal(new Set(first.map(p=>p[0])).size,first.length);
    assert(first.every(p=>p[3]===-1));
    h.run(`generate('${size}',${ai},${seed},true); var save=serialize(); if(!deserialize(save))throw Error('Yatak kaydı açılmadı');`);
    assert.deepEqual(J(h,'deposits()'),first);
  }
});

function miningWorld(){
  const h=fresh();
  h.run(`G.cfg.strategic=true;
    var home=G.sys[0], deposit=home.planets[0];
    territoryOwnerSet(deposit,E.id);deposit.strategic='nul';deposit.col.pop=35;deposit.col.q=[];delete E.techs.m_nullit;
    EconomyLedger.start();`);
  return h;
}

test('K2/K3 · tarama, araştırma, doğru yatak ve gerçek tesis ödemesi ayrı kapılar',()=>{
  const h=miningWorld();
  h.run('home.surv=[];home.seen=[1];');
  assert.equal(h.run('strategicDepositKnown(O,home,deposit)'),false);
  h.run('home.surv.push(O.id)');
  assert.equal(h.run('strategicDepositKnown(O,home,deposit)'),true);
  assert.equal(h.run(`queueBuilding(E,home,deposit,'nullit_ocagi')`),false);
  h.run(`E.techs.m_nullit=true;var before=E.res.min;var savedKey=deposit.strategic;delete deposit.strategic;`);
  assert.equal(h.run(`queueBuilding(E,home,deposit,'nullit_ocagi')`),false);
  assert(h.run('E.res.min===before'));
  h.run(`deposit.strategic=savedKey;var oldAlloy=E.res.ala;`);
  assert(h.run(`queueBuilding(E,home,deposit,'nullit_ocagi')`));
  assert(h.run('E.res.min===before-180&&E.res.ala===oldAlloy-30'));
  assert.equal(h.run(`queueBuilding(E,home,deposit,'nullit_ocagi')`),false);
  assert(h.run('E.res.min===before-180&&deposit.col.q.length===1'));
});

test('K4 · 12 ay çıkarma, kapalı tesis, enerji bakımı, devralan ve Save8',()=>{
  const h=miningWorld();
  h.run(`E.techs.m_nullit=true;
    var baseline=empireIncome(E,false).ene;
    if(!queueBuilding(E,home,deposit,'nullit_ocagi'))throw Error('Sipariş yok');
    colonyBuildTick(400);`);
  assert(h.run('deposit.col.b.nullit_ocagi===1&&empireIncome(E,false).ene<baseline'));
  assert.equal(h.run('E.res.nul||0'),0);
  h.run('for(let i=0;i<12;i++){G.day+=30;economyTick(false);EconomyLedger.closeMonth();}');
  assert.equal(h.run('E.res.nul'),12);
  assert(h.run('EconomyLedger.view(E).events.some(x=>x.kind==="production"&&x.changes.nul===1)'));
  h.run(`var saved=serialize(),rng=RND_STATE;
    if(!deserialize(saved))throw Error('Save8: '+JSON.stringify(saveLoadReject()));
    E=G.emps[0];O=G.emps[1];home=G.sys[0];deposit=home.planets[0];`);
  assert(h.run('E.res.nul===12&&RND_STATE===rng&&deposit.strategic==="nul"'));
  h.run('territoryOwnerSet(deposit,O.id);E.colonies=[];O.colonies=[{s:0,p:0}];strategicExtraction(E);strategicExtraction(O);');
  assert(h.run('E.res.nul===12&&!O.res.nul'));
  h.run('O.techs.m_nullit=true;strategicExtraction(O);');
  assert(h.run('O.res.nul===1&&E.res.nul===12'));
  h.run('delete deposit.col.b.nullit_ocagi;strategicExtraction(O)');
  assert.equal(h.run('O.res.nul'),1);
  assert.equal(h.run(`(()=>{const bad=JSON.parse(serialize());bad.emps[0].res.nul=-1;return deserialize(JSON.stringify(bad));})()`),false);
});

test('K5 · iki tasarım ayrı araştırma ve stok ister, sipariş / iptal / teslim tek ödemeli',()=>{
  const h=miningWorld();
  h.run('delete E.techs.f_hiperkalkan;delete E.techs.f_aether;E.techs.m_zirhli=true;');
  assert.equal(h.run('queueShip(E,home,"hzir")'),false);
  assert.equal(h.run('queueBuilding(E,home,deposit,"aether_reaktor")'),false);
  h.run('E.techs.f_hiperkalkan=E.techs.f_aether=true;var before=E.res.ala;');
  assert.equal(h.run('queueShip(E,home,"hzir")'),false);
  assert.equal(h.run('queueBuilding(E,home,deposit,"aether_reaktor")'),false);
  assert(h.run('E.res.ala===before&&canBuildShip(E,"zir")'));
  h.run(`E.res.nul=4;E.res.aet=3;var cost=shipCost(E,'hzir').ala;
    if(!queueShip(E,home,'hzir')||!queueBuilding(E,home,deposit,'aether_reaktor'))throw Error('Ücretli emir');`);
  assert(h.run('!E.res.nul&&!E.res.aet&&E.res.ala===before-cost-45'));
  h.run(`var job=home.queue[0];if(!cancelShipOrders(E,home,[job]).ok)throw Error('İade');
    if(!queueShip(E,home,'hzir'))throw Error('Tekrar emir');
    G.day+=.5;dailyTick(200);colonyBuildTick(200);`);
  assert(h.run('deposit.col.b.aether_reaktor===1&&E.res.aet===0&&E.res.nul===0'));
  assert(h.run('SHIPS.hzir.sh>SHIPS.zir.sh&&G.fleets.some(f=>f.e===E.id&&f.ships.some(s=>s.c==="hzir"&&s.h>0))'));
});

test('K6 · 18 sıçrama ve altı açık ayak, yakıt ve fiziksel teslimat kayıttan tek kez',()=>{
  const h=fresh();h.run(strategicCorridor);
  h.run(`seller.techs.m_nullit=true;buyer.techs.m_zirhli=buyer.techs.f_hiperkalkan=true;
    for(let i=0;i<4;i++){G.day+=30;economyTick(false);EconomyLedger.closeMonth();}
    var paidOffer={from:seller.id,to:buyer.id,give:[{t:'cargo',r:'nul',v:4}],want:[]};`);
  assert(h.run('seller.res.nul===4&&!buyer.res.nul'));
  assert.equal(h.run(`dealQuote({...paidOffer,give:[{t:'res',r:'nul',v:4}]}).ok`),false);
  assert.equal(h.run('Commerce.route(seller,buyer,0,18)'),null);
  h.run(`delete buyer.techs.t_lojistik;`);
  assert.equal(h.run('dealQuote(paidOffer).ok'),false);
  h.run('buyer.techs.t_lojistik=true;var oldEnergy=seller.res.ene;');
  assert(h.run('dealQuote(paidOffer).ok'),h.run('JSON.stringify(dealQuote(paidOffer).reasons)'));
  assert(h.run('executeDeal(paidOffer)'));
  assert(h.run('seller.res.nul===4&&!buyer.res.nul&&seller.res.ene===oldEnergy'));
  h.run(`sailHalf(21);var cargo=G.commerce.convoys[0];var saved=serialize();`);
  assert(h.run('cargo.route.length===19&&cargo.fuel===48&&seller.res.ene===oldEnergy-48&&!seller.res.nul&&!buyer.res.nul'));
  h.run(`sailHalf(180);var receipt=G.commerce.convoys[0].receipt;var done=JSON.stringify(G.commerce);var rng=RND_STATE;`);
  assert(h.run('buyer.res.nul===4&&receipt===1'));
  h.run(`if(!deserialize(saved))throw Error(JSON.stringify(saveLoadReject()));seller=G.emps[1];buyer=G.emps[0];sailHalf(180);`);
  assert(h.run('buyer.res.nul===4&&RND_STATE===rng&&JSON.stringify(G.commerce)===done'));
  h.run(`var resultSave=serialize();if(!deserialize(saved))throw Error('İkinci devam');seller=G.emps[1];buyer=G.emps[0];sailHalf(180);`);
  assert(h.run('serialize()===resultSave&&RND_STATE===rng'));
  assert(h.run('queueShip(buyer,G.sys[18],"hzir")'));
  assert(h.run('buyer.res.nul===0&&G.sys[18].queue[0].paid.nul===4'));
  console.log('KANIT '+h.run('JSON.stringify({hops:cargo.route.length-1,fuel:cargo.fuel,receipt,elapsed:G.commerce.convoys[0].finished-G.commerce.convoys[0].started})'));
});

test('K7 · iptal edilen yabancı ikmal hakkı ve savaş yükü durdurur, geri alma bütçeyi korur',()=>{
  const h=fresh();h.run(strategicCorridor);
  h.run(`seller.techs.m_nullit=true;for(let i=0;i<4;i++)strategicExtraction(seller);
    var cargoOffer={from:seller.id,to:buyer.id,give:[{t:'cargo',r:'nul',v:4}],want:[{t:'res',r:'etk',v:12}]};
    var pre=serialize();G._dealFailInject=where=>{if(where==='after:items')throw Error('test');};`);
  assert.equal(h.run('executeDeal(cargoOffer)'),false);
  h.run('delete G._dealFailInject;');
  assert(h.run('serialize()===pre'));
  assert(h.run('executeDeal(cargoOffer)'));
  h.run('delete G.emps[2].portTransit[seller.id];sailHalf(30)');
  assert(h.run('G.commerce.convoys[0].status==="blocked"&&!buyer.res.nul&&!seller.res.nul'));
  h.run('G.emps[2].portTransit[seller.id]=10000;buyer.war[seller.id]=seller.war[buyer.id]=true;sailHalf(365)');
  assert(h.run('G.commerce.convoys[0].status==="destroyed"&&G.commerce.convoys[0].lost===4&&!buyer.res.nul'));
});

test('K8/K9 · iki gerçek AI araştırır, sıfırdan çıkarır, satın alır ve reaktör üretir',()=>{
  const h=fresh();
  h.run(strategicCorridor.replace('buyer=G.emps[0]','buyer=G.emps[3]'));
  h.run(`mine.t='gaz';mine.hab=true;mine.strategic='aet';delete mine.col.b.nullit_ocagi;
    delete seller.techs.m_aether;delete buyer.techs.f_aether;
    seller.techs.m_robot=buyer.techs.f_sensor=true;
    for(const e of [seller,buyer]){e.inc.ene=20;e.crisis=null;e.shortage=false;e.rq={};e.rp={fiz:0,top:0,muh:0};e.res.ara=0;}
    var legacy=Commerce.aiStrategicTrade(buyer,{routes:96});
    autoResearch(seller,'muh');var chosen=seller.rq.muh;
    seller.rp.muh=techCost(seller,chosen)-1;seller.res.ara=3;researchTick(seller);`);
  assert(h.run('!legacy&&chosen==="m_aether"&&seller.techs.m_aether&&!(seller.res.aet||buyer.res.aet)'));
  h.run('aiTurn(seller);');
  assert(h.run('mine.col.q.some(q=>q.key==="aether_ayirici")'));
  h.run(`for(let i=0;i<6;i++){G.day+=30;colonyBuildTick(30);}
    for(let i=0;i<4;i++){G.day+=30;economyTick(false);EconomyLedger.closeMonth();}
    G.sys[0].anom=false;G.sys[0].surv=G.sys[0].surv.filter(id=>id!==buyer.id);
    var blind=aiStrategicSuppliers(buyer,'aet').length;
    var scout=newFleet(buyer,0,[{c:'bil'}]);doSurvey(scout,G.sys[0]);
    autoResearch(buyer,'fiz');var intended=buyer.rq.fiz;
    buyer.rp.fiz=techCost(buyer,intended)-1;buyer.res.ara=3;researchTick(buyer);`);
  assert(h.run('blind===0&&intended==="f_aether"&&buyer.techs.f_aether&&seller.res.aet>=3&&!buyer.res.aet'),
    h.run('JSON.stringify({blind,intended,eligible:aiStrategicEconomyReady(buyer),buyerIncome:buyer.inc,buyerTech:buyer.techs.f_aether,sellerStock:seller.res.aet,mine:mine.col.b,seen:G.sys[0].surv,visible:aiView(buyer).ctx.visible.has(0),gate:Commerce.pairGate(seller,buyer)})'));
  assert(h.run('canBuildShip(buyer,"kor")'));
  h.run(`var bank=buyer.res.etk;buyer.res.etk=159;var tooCostly=Commerce.aiStrategicTrade(buyer,{routes:96});buyer.res.etk=bank;
    /* TİCARET-ACİL-EKSİKLER.0 (bilinçli güncelleme): akıştaki aiTurn satıcı ile aktarma sahibi arasında karşılıklı ticaret paktı kurar; pakt artık ticari transit hakkı verdiğinden 'izin yok → rota yok' yoklamasında pakt da geçici askıya alınır. */
    var pactKeep=[relayOwner.pact[seller.id],seller.pact[relayOwner.id]];delete relayOwner.pact[seller.id];delete seller.pact[relayOwner.id];Commerce.memoReset?.();
    delete relayOwner.portTransit[seller.id];var noRoute=Commerce.aiStrategicTrade(buyer,{routes:96});
    if(pactKeep[0])relayOwner.pact[seller.id]=pactKeep[0];if(pactKeep[1])seller.pact[relayOwner.id]=pactKeep[1];Commerce.memoReset?.();
    relayOwner.portTransit[seller.id]=12000;delete buyer.aiTalk['strategic:'+seller.id+':aet'];
    G.commerce.aiAt={};Commerce.aiTick();`);
  assert(h.run('!tooCostly&&!noRoute&&!buyer.res.aet'));
  assert(h.run('G.commerce.convoys.some(v=>v.r==="aet"&&v.to===buyer.id&&v.loaded===3)'),
    h.run('JSON.stringify({need:aiStrategicNeed(buyer,"aet"),suppliers:aiStrategicSuppliers(buyer,"aet").map(e=>e.id),balances:[buyer.res,seller.res],eligible:aiStrategicEconomyReady(buyer),talk:buyer.aiTalk})'));
  h.run(`sailHalf(196);var acquired=buyer.res.aet;aiTurn(buyer);colonyBuildTick(400);`);
  assert(h.run('acquired===3&&buyer.res.aet===0&&G.sys[18].planets[0].col.b.aether_reaktor===1'));
  console.log('AI KANIT '+h.run('JSON.stringify({seller:seller.id,buyer:buyer.id,stock:seller.res.aet,received:acquired,receipt:G.commerce.convoys.find(v=>v.r==="aet").receipt,reactor:G.sys[18].planets[0].col.b.aether_reaktor})'));
});

test('K6 · 500 sistemde 30 sıçrama; bir eksik istasyon gerçek inşa bedeliyle kapanır',()=>{
  const h=fresh();
  h.run(`setupGame({...CFG,seed:23,size:'s500',aiCount:16});G.autoSave=false;
    template=JSON.parse(JSON.stringify(G.sys.flatMap(s=>s.planets).find(p=>p.col).col));`);
  h.run(strategicCorridor.replaceAll('18','30'));
  h.run(`seller.techs.m_nullit=true;seller.res.min=2000;seller.res.ala=1000;seller.res.ene=2000;
    delete G.sys[3].built.tic_ist;seller.techs.t_lojistik=buyer.techs.t_lojistik=true;
    for(let n=0;n<4;n++)strategicExtraction(seller);
    var shipment={from:seller.id,to:buyer.id,give:[{t:'cargo',r:'nul',v:4}],want:[]};`);
  assert.equal(h.run('dealQuote(shipment).ok'),false);
  h.run(`var builder=newFleet(seller,3,[{c:'ins'}]);var cost=structCost(seller,'tic_ist');
    var stocked=[seller.res.min,seller.res.ala];
    var contracted=startStruct(seller,G.sys[3],'tic_ist',builder);`);
  assert(h.run('contracted&&seller.res.min===stocked[0]-cost.min&&seller.res.ala===stocked[1]-cost.ala'));
  h.run('structTick(360)');
  assert(h.run('dealQuote(shipment).ok&&executeDeal(shipment)'),h.run('JSON.stringify(dealQuote(shipment).reasons)'));
  h.run('sailHalf(340)');
  assert(h.run('buyer.res.nul===4&&G.commerce.convoys[0].route.length===31&&G.commerce.convoys[0].fuel===72'));
  console.log('500 KANIT '+h.run('JSON.stringify({systems:G.sys.length,station:cost,hops:30,fuel:72,elapsed:G.commerce.convoys[0].finished-G.commerce.convoys[0].started})'));
});

test('K7 · ambargo ve gerçek korsan yağması stratejik stoku çoğaltmaz',()=>{
  const h=fresh();h.run(strategicCorridor);
  h.run(`seller.techs.m_nullit=true;for(let n=0;n<4;n++)strategicExtraction(seller);
    var shipment={from:seller.id,to:buyer.id,give:[{t:'cargo',r:'nul',v:4}],want:[]};
    seller.embargo[buyer.id]=true;`);
  assert.equal(h.run('executeDeal(shipment)'),false);
  assert(h.run('seller.res.nul===4&&!buyer.res.nul'));
  h.run(`delete seller.embargo[buyer.id];if(!executeDeal(shipment))throw Error('Geçerli yük');
    sailHalf(24);var active=G.commerce.convoys[0];G.cfg.pirates=true;
    var corsair=G.emps[4];corsair.wild=true;
    var pirate=newFleet(corsair,active.at,[{c:'muh'},{c:'muh'}]);var hit=Commerce.attack(active,pirate);`);
  assert(h.run('hit&&active.status==="raided"&&active.amount===0&&active.lost===4&&!seller.res.nul&&!buyer.res.nul&&corsair.res.nul===1.6'));
  assert.equal(h.run('Commerce.finish(active,"delivered","tekrar")'),false);
});

end();
