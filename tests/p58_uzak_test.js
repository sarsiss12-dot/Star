'use strict';
/* P58-UZAK-TİCARET.0 KAPI B — kontrollü uzak AI stratejik ticaret (B-K1, kısmi).
   500 sistem / 16 AI (seed 23) içinde 24 sıçramalık koridor; satıcı AI 1, alıcı AI 4 (AI 3 seed 23'te yalıtımcı: herkesle diplomasi kapalı), ikisi de sıfır stratejik stok.
   FİKSTÜR ÖNKOŞULU (AI kararı DEĞİL, açıkça): koridordaki Ticaret İstasyonları / ara liman, iki tarafta t_lojistik, ticaret
   anlaşması, temas, satıcının gıda stoğu ve U1'de alıcının santralleri (Hiperkalkan bakımı 83,5 enerji/ay) (ekonomi krizinde stratejik AI hiç çalışmaz). AI KARARLARI: satıcı çıkarma araştırmasını seçer (autoResearch), ocağı sıraya alır (aiTurn), stok üretir
   (economyTick), ilan eder (Commerce.aiTick); alıcı önkoşul zincirini (aiStrategicPrerequisite) ve uygulamayı seçer, alım
   (aiStrategicTrade, near=2 önizleme), 24 sıçramalık fiziksel konvoy, tek makbuz, Hiperkalkan Zırhlısı siparişi (aiTurn).
   U1 bu zincir; U3 bakım geliri yetmeyen alıcı yine satın alır ama gemi siparişi vermez (BULGU, ürün değişmedi); U2 30 sıçrama (152,5 gün > 150) AI önizlemesinde reddedilir, ödeme ve stok aynı (sınır değiştirilmedi). */
const assert=require('node:assert/strict'),path=require('node:path');
const {fresh}=require('./helpers/dispatch-fixture');
const {harness}=require('./helpers/95e-fixture');
const {test,end}=harness();
const {strategicCorridor}=require('./helpers/stratejik-kaynak-pilot.cjs');
const ROOT=process.env.STARS_ROOT?path.resolve(process.env.STARS_ROOT):path.resolve(__dirname,'..');
const J=(h,x)=>JSON.parse(h.run(`JSON.stringify(${x})`));
function corridor(hops){
  const h=fresh(0,ROOT);
  h.run(`setupGame({...CFG,seed:23,size:'s500',aiCount:16});G.autoSave=false;
    template=JSON.parse(JSON.stringify(G.sys.flatMap(s=>s.planets).find(p=>p.col).col));`);
  h.run(strategicCorridor.replaceAll('18',String(hops)).replace('buyer=G.emps[0]','buyer=G.emps[4]'));
  h.run(`delete seller.techs.m_nullit;seller.techs.m_robot=true;delete mine.col.b.nullit_ocagi;
    for(const k of ['m_zirhli','f_hiperkalkan'])delete buyer.techs[k];
    for(const k of researchRoute(buyer,'f_hiperkalkan').order)if(!['m_zirhli','f_hiperkalkan'].includes(k))buyer.techs[k]=true;
    for(const e of [seller,buyer]){e.inc.ene=120;e.inc.ara=900;e.crisis=null;e.shortage=false;e.rq={};e.rp={fiz:0,top:0,muh:0};e.res.ara=0;e.aiStrategy=null;
      e.res.ene=Math.max(e.res.ene,2000);e.res.min=Math.max(e.res.min,2000);e.res.etk=Math.max(e.res.etk,400);e.res.ala=Math.max(e.res.ala,900);}
    G.sys[0].surv=G.sys[0].surv.filter(id=>id!==buyer.id);   /* alıcı yatağı taramadı */
    var buyerCol=G.sys[buyer.home].planets[0].col;
    var step=(e,b)=>{e.rq[b]=null;autoResearch(e,b);const id=e.rq[b];if(id){e.rp[b]=techCost(e,id);e.res.ara=0;researchTick(e);}return id;};`);
  return h;
}

test('U1 · 24 sıçrama: sıfır stoktan AI çıkarma, ilan, önkoşul araştırması, alım, fiziksel konvoy, tek makbuz ve Hiperkalkan Zırhlısı',()=>{
  const h=corridor(24);
  h.run(`buyerCol.b.santral=8;var log={};log.sellerTech=step(seller,'muh');aiTurn(seller);log.mineQueued=mine.col.q.some(q=>q.key==='nullit_ocagi');
    for(let i=0;i<8;i++){G.day+=30;colonyBuildTick(30);}
    for(let i=0;i<10&&(seller.res.nul||0)<8;i++){G.day+=30;for(const e of [seller,buyer])e.res.yiy=Math.max(e.res.yiy,3000);economyTick(false);EconomyLedger.closeMonth();}
    log.sellerStock=seller.res.nul;buyer.inc.ara=900;
    log.dbg={ready:aiStrategicEconomyReady(seller),inc:seller.inc.ene,ene:seller.res.ene,min:seller.res.min,crisis:seller.crisis,short:seller.shortage,hubs:tradeHubs(seller).length,bh:tradeHubs(buyer).length,gate:Commerce.pairGate(seller,buyer),ident:tradeHubs(seller).map(id=>Commerce.identifiedPort(buyer,G.sys[id],seller))};
    G.commerce.aiAt={};Commerce.aiTick();log.ilan=Object.keys(buyer.aiTalk).filter(k=>k.startsWith('strategic-ilan:'));
    log.chain=[];for(let i=0;i<4&&!buyer.techs.f_hiperkalkan;i++){const a=step(buyer,'muh'),b=step(buyer,'fiz');log.chain.push(a,b);}
    log.apply=!!buyer.techs.f_hiperkalkan;
    var etk0=buyer.res.etk,nul0=seller.res.nul;G.commerce.aiAt={};Commerce.aiTick();
    var conv=G.commerce.convoys.find(v=>v.r==='nul'&&v.to===buyer.id);log.loaded=conv?conv.loaded:null;log.hops=conv?conv.route.length-1:null;
    log.paid=etk0-buyer.res.etk;log.sellerDrop=nul0-seller.res.nul;log.buyerBefore=buyer.res.nul||0;
    var d0=G.day;sailHalf(340);log.days=conv&&conv.finished!=null?Math.round(conv.finished-conv.started):null;log.got=buyer.res.nul||0;log.receipt=conv&&conv.receipt;
    var ships0=G.fleets.filter(f=>f.e===buyer.id).reduce((n,f)=>n+f.ships.filter(s=>s.c==='hzir').length,0);
    log.b={ready:aiStrategicEconomyReady(buyer),ala:Math.round(buyer.res.ala),incEne:+(buyer.inc.ene||0).toFixed(1),up:SHIPS.hzir.up,use:fleetUsage(buyer),cap:buyer.cap,yard:buyer.colonies.map(c=>G.sys[c.s]).filter(s=>s.owner===buyer.id&&hasYard(s)).map(s=>s.queue.length)};
    aiTurn(buyer);log.queued=G.sys.some(s=>s.queue.some(q=>q.e===buyer.id&&q.c==='hzir'||q.c==='hzir'&&q.owner===buyer.id))||G.sys.some(s=>JSON.stringify(s.queue).includes('hzir'));
    log.left=buyer.res.nul||0;`);
  const L=J(h,'log');console.log('U1 '+JSON.stringify(L));
  assert.equal(L.sellerTech,'m_nullit','satıcı çıkarma araştırmasını seçer');assert.equal(L.mineQueued,true);
  assert.ok(L.sellerStock>=8,'satıcı sıfırdan stok üretir '+JSON.stringify(L));
  assert.deepEqual(L.ilan,['strategic-ilan:1:nul'],'ilan');
  assert.ok(L.chain.includes('m_zirhli')&&L.apply,'alıcı önkoşul zincirini ve uygulamayı araştırır '+JSON.stringify(L.chain));
  assert.equal(L.loaded,4,'gerçek yükleme');assert.equal(L.hops,24,'24 sıçrama');assert.equal(L.paid,80,'tek ödeme');
  assert.equal(L.sellerDrop,4,'satıcı stoğu bir kez düşer');assert.equal(L.buyerBefore,0,'teslimden önce alıcıya geçmez');
  assert.equal(L.got,4,'tek teslim');assert.ok(L.receipt,'makbuz');
  assert.equal(L.queued,true,'Hiperkalkan Zırhlısı siparişi');assert.equal(L.left,0,'malzeme siparişte bir kez tüketilir');});

test('U2 · 30 sıçrama (152,5 gün) AI önizlemesinde reddedilir; ödeme, stok ve konvoy yok',()=>{
  const h=corridor(30);
  h.run(`seller.techs.m_nullit=true;seller.res.nul=8;mine.col.b.nullit_ocagi=1;buyer.techs.m_zirhli=buyer.techs.f_hiperkalkan=true;
    G.sys[0].surv.push(buyer.id);newFleet(buyer,0,[{c:'bil'}]);var etk0=buyer.res.etk,ok=Commerce.aiStrategicTrade(buyer,{routes:96});`);
  const r=J(h,`({ok,paid:etk0-buyer.res.etk,nul:seller.res.nul,conv:G.commerce.convoys.length,sup:aiStrategicSuppliers(buyer,'nul').map(e=>e.id)})`);
  assert.deepEqual(r.sup,[1],'tedarikçi biliniyor '+JSON.stringify(r));
  assert.equal(r.ok,false);assert.equal(r.paid,0);assert.equal(r.nul,8);assert.equal(r.conv,0);});

test('U3 · BULGU: enerji geliri Hiperkalkan bakımına yetmeyen alıcı da satın alır; malzeme stokta kalır, gemi siparişi yok',()=>{
  const h=corridor(24);
  h.run(`seller.techs.m_nullit=true;seller.res.nul=8;mine.col.b.nullit_ocagi=1;buyer.techs.m_zirhli=buyer.techs.f_hiperkalkan=true;
    G.sys[0].surv.push(buyer.id);newFleet(buyer,0,[{c:'bil'}]);buyer.inc.ene=40;var etk0=buyer.res.etk,ok=Commerce.aiStrategicTrade(buyer,{routes:96});
    sailHalf(300);var got=buyer.res.nul||0;buyer.inc.ene=40;aiTurn(buyer);`);
  const r=J(h,`({ok,paid:etk0-buyer.res.etk,got,left:buyer.res.nul||0,queued:G.sys.some(s=>JSON.stringify(s.queue).includes('hzir'))})`);
  console.log('U3 '+JSON.stringify(r));
  assert.equal(r.ok,true,'alım yapılır (mevcut kural)');assert.equal(r.paid,80);assert.equal(r.got,4);
  assert.equal(r.queued,false,'bakım geliri yetmediği için gemi siparişi yok');assert.equal(r.left,4,'malzeme stokta kalır, kaybolmaz');});

end();
