'use strict';
/* STRATEJİK-TALEP.1 — AI araştırma önkoşul zinciri, meşru tedarikçi bilgisi ve fiziksel teslim → özel üretim.
   Fikstür: pilotun 19 sistemlik koridoru (tests/helpers/stratejik-kaynak-pilot.cjs); alıcı gerçek AI devlet 3, satıcı AI devlet 1.
   Sayılar araştırma gelirini (inc.ara) ve teknolojileri açıkça kurar; seçim motorun kendi autoResearch / syncResearchPlan yolundan.
   T1  önkoşul sırası: hazır olmayan uygulama seçilmez; rota halkaları dal dal ve sırayla, açılınca uygulama
   T2  bilgi (canlı tedarikçi) yok ya da araştırma geliri zinciri karşılamıyor → plan yok, klasik araştırma
   T8  kriz / savaş odağı → plan yok; Nulllit için Zırhlı zinciri yalnız gelir ufku içindeyse
   STARS_ROOT=<p0 kökü> ile eski pilot kaynağı koşar (negatif kontrol: T1 / T1b FAIL beklenir).
   T1b uzun klasik araştırma dalı tutarken gerekçeli stratejik halka araya girer, eski ilerleme bankada kalır ve geri döner
   C1–C5 satıcı ilanı (Commerce.aiStrategicAnnounce): bilgi kanalı, kapılar, bugünkü ilişki denetimi, çift sayım yok, gizlilik */
const assert=require('node:assert/strict'),path=require('node:path');
const {fresh}=require('./helpers/dispatch-fixture');
const {harness}=require('./helpers/95e-fixture');
const {test,end}=harness();
const J=(h,x)=>JSON.parse(h.run(`JSON.stringify(${x})`));
const {strategicCorridor}=require('./helpers/stratejik-kaynak-pilot.cjs');
const ROOT=process.env.STARS_ROOT?path.resolve(process.env.STARS_ROOT):path.resolve(__dirname,'..');   /* STARS_ROOT=<P0 kökü>: negatif kontrol */

/* Aether üreticisi satıcı (canlı görünür, iki tarafta liman), alıcı AI'da f_reaktor var, f_sensor ve f_aether yok. */
function aetherWorld(){
  const h=fresh(0,ROOT);
  h.run(strategicCorridor.replace('buyer=G.emps[0]','buyer=G.emps[3]'));
  h.run(`mine.t='gaz';mine.hab=true;mine.strategic='aet';delete mine.col.b.nullit_ocagi;mine.col.b.aether_ayirici=1;
    seller.techs.m_aether=true;seller.res.aet=6;
    for(const e of [seller,buyer]){e.inc.ene=20;e.inc.ara=400;e.crisis=null;e.shortage=false;e.rq={};e.rp={fiz:0,top:0,muh:0};e.res.ara=0;
      e.res.ene=Math.max(e.res.ene,400);e.res.min=Math.max(e.res.min,600);e.res.etk=Math.max(e.res.etk,300);e.aiStrategy=null;}
    buyer.techs.f_reaktor=true;delete buyer.techs.f_sensor;delete buyer.techs.f_aether;
    var scout=newFleet(buyer,0,[{c:'bil'}]);   /* alıcının kendi gemisi: canlı sensör görüşü (meşru) */
    var hide=()=>{G.fleets=G.fleets.filter(f=>f!==scout);}, show=()=>{if(!G.fleets.includes(scout))G.fleets.push(scout);};
    var pick=b=>{buyer.rq[b]=null;autoResearch(buyer,b);return buyer.rq[b];};
    var finish=b=>{const id=buyer.rq[b];buyer.rp[b]=techCost(buyer,id);buyer.res.ara=0;researchTick(buyer);return id;};`);
  return h;
}

test('T1 · Aether: hazır olmayan uygulama seçilmez; önce f_sensor, açılınca f_aether, sonra klasik araştırma',()=>{
  const h=aetherWorld();
  const r=J(h,`(()=>{const seen=aiStrategicSuppliers(buyer,'aet').map(e=>e.id);const ready=researchReady(buyer,'f_aether');
    const first=pick('fiz');const done1=finish('fiz');const second=buyer.rq.fiz;const done2=finish('fiz');const third=buyer.rq.fiz;
    return {seen,ready,first,done1,second,done2,third,ap:!!buyer.techs.f_aether,thirdStrategic:!!(third&&TECHS[third].strategic)};})()`);
  assert.deepEqual(r.seen,[1],'satıcı canlı görülüyor '+JSON.stringify(r));
  assert.equal(r.ready,false);
  assert.equal(r.first,'f_sensor','önkoşul önce '+JSON.stringify(r));
  assert.equal(r.second,'f_aether','açılınca uygulama');
  assert.equal(r.ap,true);
  assert.equal(r.thirdStrategic,false,'zincir bitince klasik araştırma');});

test('T1 · Nulllit: Zırhlı zinciri gelir ufku içindeyse rota sırasıyla izlenir, uygulama hazır olmadan asla rq olmaz',()=>{
  const h=fresh(0,ROOT);
  h.run(strategicCorridor.replace('buyer=G.emps[0]','buyer=G.emps[3]'));
  h.run(`for(const e of [seller,buyer]){e.inc.ene=20;e.crisis=null;e.shortage=false;e.rq={};e.rp={fiz:0,top:0,muh:0};e.res.ara=0;
      e.res.ene=400;e.res.min=600;e.res.etk=300;e.aiStrategy=null;}
    seller.techs.m_nullit=true;seller.res.nul=8;
    for(const k of ['m_zirhli','m_kruvazor','m_zirh2','f_kalkan1','f_hiperkalkan'])delete buyer.techs[k];
    for(const k of researchRoute(buyer,'f_hiperkalkan').order)if(!['m_zirhli','m_kruvazor','m_zirh2','f_kalkan1','f_hiperkalkan'].includes(k))buyer.techs[k]=true;
    newFleet(buyer,0,[{c:'bil'}]);buyer.inc.ara=2000;var trail=[],illegal=0;
    for(let i=0;i<12&&!buyer.techs.f_hiperkalkan;i++){
      for(const b of ['muh','fiz']){buyer.rq[b]=null;autoResearch(buyer,b);const id=buyer.rq[b];
        if(id==='f_hiperkalkan'&&!researchReady(buyer,'f_hiperkalkan'))illegal++;
        if(id&&researchRoute(buyer,'f_hiperkalkan').order.includes(id)){trail.push(id);buyer.techs[id]=true;}}}`);
  const r=J(h,`({trail,illegal,done:!!buyer.techs.f_hiperkalkan,route:researchRoute(G.emps[1],'f_hiperkalkan').ok})`);
  assert.equal(r.illegal,0);
  assert.equal(r.done,true,'zincir tamamlandı '+JSON.stringify(r));
  assert.ok(r.trail.indexOf('m_zirhli')>r.trail.indexOf('m_kruvazor')&&r.trail.indexOf('m_zirhli')>r.trail.indexOf('m_zirh2'),'bağımlılık sırası '+JSON.stringify(r.trail));
  assert.ok(r.trail.indexOf('f_hiperkalkan')>r.trail.indexOf('m_zirhli')&&r.trail.indexOf('f_hiperkalkan')>r.trail.indexOf('f_kalkan1'));
  assert.equal(r.trail.at(-1),'f_hiperkalkan');});

test('T2 · tedarikçi canlı görülmüyor ya da araştırma geliri zinciri karşılamıyor → plan yok, klasik araştırma sürer',()=>{
  const h=aetherWorld();
  const r=J(h,`(()=>{
    hide();const hidden=aiStrategicSuppliers(buyer,'aet').length;const a=pick('fiz');
    show();buyer.inc.ara=10;const b=pick('fiz');
    buyer.inc.ara=400;const c=pick('fiz');
    return {hidden,a,aStrat:a==='f_sensor'||!!(a&&TECHS[a].strategic),b,bStrat:b==='f_sensor'||!!(b&&TECHS[b].strategic),c};})()`);
  assert.equal(r.hidden,0);
  assert.equal(r.aStrat,false,'bilgi yokken plan yok '+JSON.stringify(r));
  assert.equal(r.bStrat,false,'gelir ufku dışında plan yok');
  assert.equal(r.c,'f_sensor','aynı AI, koşul sağlanınca planı kurar');});

test('T8 · kriz, kıtlık ve savaş odağında plan yok; Nulllit zinciri düşük gelirde reddedilir, bilim sürer',()=>{
  const h=aetherWorld();
  const r=J(h,`(()=>{const out={};
    buyer.crisis='enerji';out.crisis=pick('fiz');buyer.crisis=null;
    buyer.shortage=true;out.shortage=pick('fiz');buyer.shortage=false;
    buyer.aiStrategy={goal:'war'};out.war=pick('fiz');buyer.aiStrategy=null;
    out.ok=pick('fiz');
    seller.techs.m_nullit=true;seller.res.nul=8;mine.strategic='nul';mine.col.b={...mine.col.b,nullit_ocagi:1};delete mine.col.b.aether_ayirici;
    for(const k of ['m_zirhli','m_kruvazor','m_zirh2','f_kalkan1','f_hiperkalkan'])delete buyer.techs[k];
    buyer.inc.ara=60;out.nulPoor={fiz:pick('fiz'),muh:pick('muh')};
    out.science=!!(out.nulPoor.fiz||out.nulPoor.muh);
    return out;})()`);
  for(const k of ['crisis','shortage','war'])assert.notEqual(r[k],'f_sensor',k+' '+JSON.stringify(r));
  assert.equal(r.ok,'f_sensor');
  assert.ok(!['m_kruvazor','m_zirh2','m_zirhli','f_kalkan1'].includes(r.nulPoor.muh)&&!['f_kalkan1'].includes(r.nulPoor.fiz),'düşük gelirde Zırhlı zinciri yok '+JSON.stringify(r));
  assert.equal(r.science,true,'klasik araştırma sürer');});

test('T1b · uzun klasik araştırma dalı tutarken gerekçeli halka araya girer, ilerleme bankada kalır ve sonra geri döner',()=>{
  const h=aetherWorld();
  const r=J(h,`(()=>{const classic=availTechs(buyer,'fiz').filter(id=>!TECHS[id].strategic&&id!=='f_sensor').sort((a,b)=>techCost(buyer,b)-techCost(buyer,a))[0];
    hide();
    setResearchCurrent(buyer,'fiz',classic);buyer.rp.fiz=500;syncResearchPlan(buyer);const held=buyer.rq.fiz;
    show();syncResearchPlan(buyer);const refocus=buyer.rq.fiz,bank=researchState(buyer).bank[classic];
    finish('fiz');finish('fiz');const after=buyer.rq.fiz,progress=buyer.rp.fiz;
    return {classic,held,refocus,bank,after,progress,ap:!!buyer.techs.f_aether};})()`);
  assert.equal(r.held,r.classic,'bilgi yokken klasik sürer');
  assert.equal(r.refocus,'f_sensor','tedarikçi görülünce halka araya girer '+JSON.stringify(r));
  assert.equal(r.bank,500,'eski ilerleme bankada');
  assert.equal(r.ap,true);
  assert.equal(r.after,r.classic,'zincirden sonra klasik araştırmaya döner');
  assert.ok(r.progress>=500,'banka geri geldi');});

/* ---- Faz C: satıcının meşru ticari ilanı (Commerce.aiStrategicAnnounce) ---- */
/* Satıcı canlı görülmüyor (alıcının gözcüsü yok) ve yatağı taranmadı; alıcı sistemi / limanı geçmişten tanıyor. Bilgi kanalı yalnız ilan. */
function ilanWorld(){
  const h=aetherWorld();
  h.run(`hide();G.sys[0].surv=G.sys[0].surv.filter(id=>id!==buyer.id);`);
  return h;
}

test('C1 · ilan: görülmeyen satıcı ilanla tedarikçi olur, alıcı önkoşulu planlar; kayıtta stok / tesis yok',()=>{
  const h=ilanWorld();
  const r=J(h,`(()=>{const before=aiStrategicSuppliers(buyer,'aet').length,plan0=pick('fiz');
    const told=Commerce.aiStrategicAnnounce(seller);const after=aiStrategicSuppliers(buyer,'aet').map(e=>e.id),plan1=pick('fiz');
    const rec=Object.entries(buyer.aiTalk).filter(([k])=>k.startsWith('strategic-ilan:'));
    return {before,plan0,told,after,plan1,rec,again:Commerce.aiStrategicAnnounce(seller)};})()`);
  assert.equal(r.before,0,'ilan yokken tedarikçi bilinmiyor');
  assert.notEqual(r.plan0,'f_sensor','ilan yokken plan yok');
  assert.ok(r.told>=1,JSON.stringify(r));
  assert.deepEqual(r.after,[1]);
  assert.equal(r.plan1,'f_sensor','ilan sonrası önkoşul planı');
  assert.equal(r.rec.length,1);
  assert.equal(r.rec[0][0],'strategic-ilan:1:aet');
  assert.deepEqual(Object.keys(r.rec[0][1]),['until'],'yalnız geçerlilik süresi; miktar / tesis / üretim yok');
  assert.equal(r.again,0,'satıcı 90 gün içinde yeniden duyurmaz');});

test('C2 · ilan kapıları: fazla yok, uygulama teknolojisi varken kendi siparişini ayırır, ticaret anlaşmasız / limansız / liman tanınmıyor / insan alıcıya yok',()=>{
  const h=ilanWorld();
  const r=J(h,`(()=>{const out={};const clear=()=>{for(const e of G.emps)for(const k of Object.keys(e.aiTalk||{}))if(k.startsWith('strategic-ilan'))delete e.aiTalk[k];};
    seller.res.aet=2;out.low=Commerce.aiStrategicAnnounce(seller);clear();
    seller.res.aet=5;seller.techs.f_aether=true;out.keep=Commerce.aiStrategicAnnounce(seller);clear();
    seller.res.aet=6;out.keepOk=Commerce.aiStrategicAnnounce(seller);clear();delete seller.techs.f_aether;
    delete seller.pact[buyer.id];out.noPact=Commerce.aiStrategicAnnounce(seller);clear();seller.pact[buyer.id]=true;
    const port=G.sys[18].planets[0].col.b.liman;delete G.sys[18].planets[0].col.b.liman;out.noPort=Commerce.aiStrategicAnnounce(seller);clear();G.sys[18].planets[0].col.b.liman=port;
    const seen=G.sys[0].seen.slice();G.sys[0].seen=seen.filter(id=>id!==buyer.id);out.unknownPort=Commerce.aiStrategicAnnounce(seller);clear();G.sys[0].seen=seen;
    buyer.ai=false;out.human=Commerce.aiStrategicAnnounce(seller);out.humanRec=Object.keys(buyer.aiTalk).filter(k=>k.startsWith('strategic-ilan:')).length;clear();buyer.ai=true;
    seller.crisis='enerji';out.crisis=Commerce.aiStrategicAnnounce(seller);seller.crisis=null;clear();
    out.ok=Commerce.aiStrategicAnnounce(seller);
    return out;})()`);
  assert.equal(r.low,0,'sipariş altı stok duyurulmaz '+JSON.stringify(r));
  assert.equal(r.keep,0,'kendi siparişi ayrılınca fazla yok');
  assert.ok(r.keepOk>=1,'iki sipariş varsa duyurur');
  assert.equal(r.noPact,0,'ticaret anlaşması yok');
  assert.equal(r.noPort,0,'alıcıda liman yok');
  assert.equal(r.unknownPort,0,'alıcı satıcının limanını tanımıyor');
  assert.equal(r.human,0);assert.equal(r.humanRec,0,'insana ilan kaydı yazılmaz');
  assert.equal(r.crisis,0,'satıcı krizde');
  assert.ok(r.ok>=1,'pozitif kontrol');});

test('C3 · ilan sonrası ilişki bugün yeniden denetlenir: savaş / ambargo / anlaşma kaybı / süre sonu tedarikçiyi düşürür',()=>{
  const h=ilanWorld();
  const r=J(h,`(()=>{Commerce.aiStrategicAnnounce(seller);const n=()=>aiStrategicSuppliers(buyer,'aet').length,out={base:n()};
    buyer.war[seller.id]=seller.war[buyer.id]=true;out.war=n();delete buyer.war[seller.id];delete seller.war[buyer.id];
    buyer.embargo[seller.id]=true;out.embargo=n();delete buyer.embargo[seller.id];
    delete buyer.pact[seller.id];out.pact=n();buyer.pact[seller.id]=true;
    seller.dead=true;out.dead=n();seller.dead=false;
    out.back=n();const d=G.day;G.day=d+181;out.expired=n();G.day=d;
    out.nul=aiStrategicSuppliers(buyer,'nul').length;
    return out;})()`);
  assert.equal(r.base,1,JSON.stringify(r));
  for(const k of ['war','embargo','pact','dead','expired'])assert.equal(r[k],0,k+' '+JSON.stringify(r));
  assert.equal(r.back,1);
  assert.equal(r.nul,0,'ilan yalnız duyurulan malzeme için');});

test('C4 · çift sayım yok: hem canlı görülen hem ilanlı satıcı tek tedarikçi; aiStrategicTrade tek sözleşme',()=>{
  const h=aetherWorld();
  const r=J(h,`(()=>{Commerce.aiStrategicAnnounce(seller);const ids=aiStrategicSuppliers(buyer,'aet').map(e=>e.id);
    buyer.techs.f_sensor=buyer.techs.f_aether=true;buyer.res.etk=400;
    const budget={routes:96};const first=Commerce.aiStrategicTrade(buyer,budget);const second=Commerce.aiStrategicTrade(buyer,{routes:96});
    const st=Commerce.state();
    return {ids,first,second,legs:st.contracts.filter(c=>c.legs.some(l=>l.to===buyer.id&&l.r==='aet')).length};})()`);
  assert.deepEqual(r.ids,[1]);
  assert.equal(r.first,true,'ilanlı satıcıyla gerçek sözleşme '+JSON.stringify(r));
  assert.equal(r.second,false,'aynı malzeme için ikinci sözleşme yok '+JSON.stringify(r));
  assert.equal(r.legs,1,JSON.stringify(r));});

test('C5 · gizlilik: ilan aiTalk içinde; misafir aynası aiTalk ayıklar (STRIP_ME), satıcı stoğu alıcı kaydına girmez',()=>{
  const fs=require('node:fs');
  const src=fs.readFileSync(path.join(ROOT,'research/mp6/mirror.js'),'utf8');
  assert.match(src,/STRIP_ME=\[[^\]]*'aiTalk'/,'aiTalk misafir aynasından ayıklanır');
  const h=ilanWorld();
  const r=J(h,`(()=>{seller.res.aet=11;Commerce.aiStrategicAnnounce(seller);const a=JSON.stringify(buyer.aiTalk);
    for(const k of Object.keys(buyer.aiTalk))delete buyer.aiTalk[k];seller.aiTalk={};seller.res.aet=6;Commerce.aiStrategicAnnounce(seller);
    return {same:a===JSON.stringify(buyer.aiTalk),has11:a.includes('11')};})()`);
  assert.equal(r.same,true,'kayıt stok miktarından bağımsız');
  assert.equal(r.has11,false);});

/* ---- T6: 150 gün sınırı — karar ETA'sı ile gerçek varış ayrı ölçülür (sınır DEĞİŞTİRİLMEDİ) ---- */
test('T6 · 149 / 149,5 / 150 / 151 / 152,5 gün: karar ETA, kabul ve gerçek varış günü',()=>{
  const rows=[];
  for(const gap of [145,145.5,146,147,148.5]){
    const h=fresh(0,ROOT);
    h.run(strategicCorridor.replace('buyer=G.emps[0]','buyer=G.emps[3]'));
    h.run(`for(let i=0;i<=18;i++)G.sys[i].x=1000+${gap}*i;
      mine.t='gaz';mine.hab=true;mine.strategic='aet';delete mine.col.b.nullit_ocagi;mine.col.b.aether_ayirici=1;
      seller.techs.m_aether=true;seller.res.aet=6;
      for(const e of [seller,buyer]){e.inc.ene=20;e.crisis=null;e.shortage=false;e.res.ene=Math.max(e.res.ene,400);e.res.min=Math.max(e.res.min,600);e.res.etk=400;e.aiStrategy=null;}
      buyer.techs.f_reaktor=buyer.techs.f_sensor=buyer.techs.f_aether=true;newFleet(buyer,0,[{c:'bil'}]);
      var path=[...Array(19).keys()];
      var eta=path.slice(1).reduce((sum,id,i)=>sum+Math.max(1,dist(G.sys[path[i]],G.sys[id])/Commerce.speed),2*Commerce.prepareDays);
      var etk0=buyer.res.etk,ok=Commerce.aiStrategicTrade(buyer,{routes:96}),d0=G.day,arr=null;
      for(let i=0;i<480&&arr===null;i++){G.day+=.5;Commerce.tick(.5);if(buyer.res.aet>=3)arr=G.day-d0;}`);
    rows.push(J(h,`({gap:${gap},eta,ok,arr,paid:etk0-buyer.res.etk,aet:buyer.res.aet||0,sellerAet:seller.res.aet})`));
  }
  console.log('T6 '+JSON.stringify(rows));
  const [a,b,c,d,e]=rows;
  assert.ok(Math.abs(a.eta-149)<1e-9&&Math.abs(b.eta-149.5)<1e-9&&Math.abs(c.eta-150)<1e-9&&Math.abs(d.eta-151)<1e-9&&Math.abs(e.eta-152.5)<1e-9);
  for(const r of [a,b]){assert.equal(r.ok,true,JSON.stringify(r));assert.equal(r.aet,3);assert.equal(r.paid,60,'Etki bir kez');
    assert.ok(r.arr<r.eta&&r.eta-r.arr<=2,'gerçek varış karar ETA\'sından en çok 2 gün önce '+JSON.stringify(r));}
  /* 150 gün: kayan nokta toplamı 150,000…03 → mevcut "eta>150" kuralı reddeder (bulgu; kural değiştirilmedi). */
  for(const r of [c,d,e]){assert.equal(r.ok,false,JSON.stringify(r));assert.equal(r.aet,0);assert.equal(r.paid,0);assert.equal(r.sellerAet,6,'stok kopyası / kaybı yok');}});

/* ---- T9: sıfır stoktan gerçek AI kararlarıyla araştırma → ilan → satın alma → yükleme → varış → reaktör ---- */
test('T9 · uçtan uca: satıcı çıkarır ve ilan eder, alıcı zinciri araştırır, satın alır, kargo varır, Aether reaktörü kurulur',()=>{
  const h=fresh(0,ROOT);
  h.run(strategicCorridor.replace('buyer=G.emps[0]','buyer=G.emps[3]'));
  h.run(`mine.t='gaz';mine.hab=true;mine.strategic='aet';delete mine.col.b.nullit_ocagi;
    delete seller.techs.m_aether;seller.techs.m_robot=true;
    buyer.techs.f_reaktor=true;delete buyer.techs.f_sensor;delete buyer.techs.f_aether;
    for(const e of [seller,buyer]){e.inc.ene=20;e.inc.ara=400;e.crisis=null;e.shortage=false;e.rq={};e.rp={fiz:0,top:0,muh:0};e.res.ara=0;e.aiStrategy=null;
      e.res.ene=Math.max(e.res.ene,600);e.res.min=Math.max(e.res.min,900);e.res.etk=Math.max(e.res.etk,400);e.res.ala=Math.max(e.res.ala,400);}
    G.sys[0].surv=G.sys[0].surv.filter(id=>id!==buyer.id);   /* alıcı sistemi tanıyor ama yatağı taramadı ve canlı görmüyor */
    var log=[];var step=(e,b)=>{e.rq[b]=null;autoResearch(e,b);const id=e.rq[b];if(id){e.rp[b]=techCost(e,id);e.res.ara=0;researchTick(e);}return id;};
    log.push(['satici-muh',step(seller,'muh')]);
    aiTurn(seller);log.push(['tesis-sirada',mine.col.q.some(q=>q.key==='aether_ayirici')]);
    for(let i=0;i<6;i++){G.day+=30;colonyBuildTick(30);}
    for(let i=0;i<6&&(seller.res.aet||0)<6;i++){G.day+=30;economyTick(false);EconomyLedger.closeMonth();}
    log.push(['satici-stok',seller.res.aet]);
    log.push(['alici-ara-dusuk',(buyer.rq.fiz=null,autoResearch(buyer,'fiz'),buyer.rq.fiz)]);   /* fikstür kolonisi ~24 ara/ay: 36 ay ufku zinciri karşılamaz */
    buyer.inc.ara=400;buyer.rq.fiz=null;
    log.push(['ilan-oncesi-alici',step(buyer,'fiz')]);buyer.rq.fiz=null;buyer.techs.f_sensor=false;delete buyer.techs.f_sensor;
    G.commerce.aiAt={};Commerce.aiTick();
    log.push(['ilan',Object.keys(buyer.aiTalk).filter(k=>k.startsWith('strategic-ilan:'))]);
    log.push(['alici-1',step(buyer,'fiz')]);log.push(['alici-2',step(buyer,'fiz')]);
    G.commerce.aiAt={};Commerce.aiTick();
    var conv=G.commerce.convoys.find(v=>v.r==='aet'&&v.to===buyer.id);log.push(['konvoy',conv&&conv.loaded]);
    sailHalf(260);log.push(['varis',buyer.res.aet||0]);
    aiTurn(buyer);colonyBuildTick(400);
    log.push(['reaktor',G.sys[18].planets[0].col.b.aether_reaktor||0],['kalan',buyer.res.aet||0]);`);
  const L=Object.fromEntries(J(h,'log'));
  console.log('T9 '+JSON.stringify(L));
  assert.notEqual(L['alici-ara-dusuk'],'f_sensor','düşük araştırma gelirinde plan yok');
  assert.equal(L['satici-muh'],'m_aether');assert.equal(L['tesis-sirada'],true);assert.ok(L['satici-stok']>=6,JSON.stringify(L));
  assert.notEqual(L['ilan-oncesi-alici'],'f_sensor','ilan / görüş yokken plan yok');
  assert.deepEqual(L.ilan,['strategic-ilan:1:aet']);
  assert.equal(L['alici-1'],'f_sensor');assert.equal(L['alici-2'],'f_aether');
  assert.equal(L.konvoy,3,'gerçek yükleme');assert.equal(L.varis,3,'fiziksel varış');
  assert.equal(L.reaktor,1,'özel bina');assert.equal(L.kalan,0,'malzeme bir kez tüketildi');});

/* ---- Faz D (P3): mineral ufku ve yakın liman çifti ---- */
test('D1 · ekonomik kapı: mineral stoğu düşük ama 6 aylık gelirle 320 karşılanıyorsa hazır; gelir yoksa değil; kriz / enerji aynen',()=>{
  const h=aetherWorld();
  const r=J(h,`(()=>{const out={};const t=(min,inc)=>{buyer.res.min=min;buyer.inc.min=inc;return aiStrategicEconomyReady(buyer);};
    out.rich=t(90,367);out.poor=t(90,10);out.neg=t(90,-50);out.stock=t(320,0);out.edge=t(20,50);out.edge2=t(19,50);
    buyer.res.min=90;buyer.inc.min=367;buyer.crisis='enerji';out.crisis=aiStrategicEconomyReady(buyer);buyer.crisis=null;
    buyer.res.ene=100;out.ene=aiStrategicEconomyReady(buyer);buyer.res.ene=400;
    buyer.inc.ene=-1;out.eneInc=aiStrategicEconomyReady(buyer);buyer.inc.ene=20;
    return out;})()`);
  assert.deepEqual(r,{rich:true,poor:false,neg:false,stock:true,edge:true,edge2:false,crisis:false,ene:false,eneInc:false});});

test('D2 · freightPlan near: verilmezse tüm liman çiftleri aynen; near=2 yalnız karşı tarafa en yakın çiftleri rotalar',()=>{
  const h=aetherWorld();
  const r=J(h,`(()=>{for(const id of [3,9,12]){const pl=G.sys[id].planets[0];pl.owner=seller.id;pl.col=JSON.parse(JSON.stringify(template));pl.col.pop=30;pl.col.b={liman:1};pl.col.q=[];pl.col.e=seller.id;seller.colonies.push({s:id,p:0});}
    const n={from:buyer.id,to:seller.id,give:[{t:'res',r:'etk',v:60}],want:[{t:'cargo',r:'aet',v:3}]};
    let calls=0;const R=Commerce.route;Commerce.route=function(){calls++;return R.apply(this,arguments);};
    const full=Commerce.freightPlan(n,{proposal:true}),fc=calls;calls=0;
    const near=Commerce.freightPlan(n,{proposal:true,near:2}),nc=calls;Commerce.route=R;
    return {hubs:tradeHubs(seller).length,full:full.legs&&full.legs[0].source,fc,near:near.legs&&near.legs[0].source,nc,ref:Commerce.strategicNear};})()`);
  assert.ok(r.hubs>=3,JSON.stringify(r));
  assert.ok(r.nc<r.fc,'daha az rota çağrısı '+JSON.stringify(r));
  assert.equal(r.near,r.full,'en yakın çift en iyi çifti kapsıyor');
  assert.equal(r.ref,2);});

end();
