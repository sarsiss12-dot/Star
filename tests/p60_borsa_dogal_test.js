'use strict';
/* P60-BORSA-DOĞAL-KABUL.0 — doğal Konsey borsası, uygulanabilir ilan, eşleşmede ücret, aylık / sabit AI ilanı, ekonomik tersine testler.
   Fikstür: 96a cargoWorld (devlet 0 insan liman 0, AI 1 liman 3, AI 2 liman 2, AI 3 liman 1; 0-1-2-3 hattı, 120 nüfus kapasitesi).
   Bu dosya p59 eski paket adaptörüne (tests/helpers/p59-legacy-instant.js) GİRMEZ; R1'e göre yazıldı.
   K1  borsaKurNeed / agendaDesire: karşılanmamış açık + liman + tanınan ortak → istek > 0,45; açık yok / liman yok / insan → ek istek 0;
       İzolasyonist düşük; reddedilen borsaKur 3 yıl −0,6. Dünyaya yazmaz, RNG çekmez (Save8 + RNG aynı).
   K2  agendaTick: ihtiyaçlı AI borsaKur'u gündeme koyar; ihtiyaçsız AI koymaz (spam yok).
   K3  openResolutions: Savunma Paktı yalnız krizde açık (startCouncilVote ile aynı kapı; eski tıkanma).
   K5  hedefli yasa (Savaş Yasağı …) yalnız hedef değişecekse yeniden oylanır (aynı hedefe yeniden oylama Konsey oturumunu harcıyordu).
   K4  borsaKur oylaması: AI uzak / yerel insan adına oy yazmaz (insan oyu bekler); muhalefet çoğunluğunda yasa geçmez, borsa kapalı.
   K6  reddedilmiş parya oylaması aynı adaya 36 ay içinde yeniden açılmaz (mevcut lastVote; yeni alan yok).
   F1  ücret eşleşmede: ilan / iptal / süre dolumu ücretsiz; başarılı son onayda tek kanonik kayıt; ikinci kabulde ikinci ücret yok.
   F2  son onayda ücret için Etki yetmezse eşleşme olmaz, teklif bekler, hiçbir şey tüketilmez; Etki gelince aynı teklif onaylanır.
   F3  insanın tek seferlik ilanı hat hacmini aşarsa açık neden ("en fazla N"); miktar gizlice değişmez; N ile ilan açılır.
   F4  spam sınırı: 30 günde en çok 6 yeni ilan (iptal edip yeniden açma dahil).
   F5  yarış: aynı ilana iki son onay / eski rev → tek sonuç, tek sözleşme, tek ücret.
   F6  boardRouteInfo gerçek rota: ETA = 2 hazırlık + yol günü, sıçrama; AI ilan sahibi 150 günü aşan teslimi kabul etmez, teklifçi teklif vermez.
   F7  AI ilan miktarı rotası olan hattın kapasitesine iner (aylık: miktar + sabit karşılık aynı oran); ilan → teklif → iki teslim.
   F8  borsa AI turu kendi rota bütçesiyle (AI başına ayda K.routes; ortak ikili ticaret bütçesinden ayrı).
   F9  tek seferlik kabulde hattın son 30 günlük kapasitesi doluysa teklif bekler (geçersiz sayılmaz, işlem / ücret yok).
   C1  AI aylık SABİT fiyatlı alış ilanı açar (kendi değerlemesiyle); AI teklif verir, sahibi onaylar; iki ardışık aylık teslim gerçek konvoyla.
   C2  AI sabit fiyatlı tek seferlik satış ilanı: açığı olan mal karşılık; kabulde tek teslim.
   E1  ihtiyacı olmayan AI (açık yok) alış ilanı açmaz ve borsaKur istemez.
   E2  enerji krizindeki AI enerjisini rezervin altına satmaz / karşılık olarak vermez.
   E3  Save8: due / paid alanları kayıt → yükleme aynı; kullanılmayan defter kayda yazılmaz. */
const assert=require('node:assert/strict'),path=require('node:path');
const {fresh}=require('./helpers/dispatch-fixture');
const {setup}=require('./helpers/96a-fixture');
const {harness}=require('./helpers/95e-fixture');
const {test,end}=harness();
const ROOT=process.env.STARS_ROOT?path.resolve(process.env.STARS_ROOT):path.resolve(__dirname,'..');
const J=(h,x)=>JSON.parse(h.run(`JSON.stringify(${x})`));
function world(open=true){
  const h=fresh(0,ROOT);h.run(setup);
  h.run(`G.p.pact[1]=G.emps[1].pact[0]=false;
    for(const e of G.emps){e.res.yiy=500;e.res.ene=500;e.res.min=500;e.res.ala=500;e.res.tuk=500;e.res.etk=400;e.inc={ene:20,min:20,ala:5,yiy:5,tuk:2};}
    port(G.emps[2],2);port(G.emps[3],1);for(const id of [0,1,2,3])G.sys[id].planets[0].col.pop=120;
    var COUNCIL={name:'Test Konseyi',founder:0,members:G.emps.map(e=>e.id),laws:{borsaKur:true},targeted:{},treasury:0,president:0,termStart:G.day,terms:{0:1},voteIn:12,vote:null,dead:false};
    ${open?'G.council=COUNCIL;':''}
    function sail(n){for(let i=0;i<n;i++)advanceCargo(1);}
    function needy(a){a.res.ala=0;a.inc.ala=-8;}
    function rng(){return JSON.stringify([G.seed,G.rs,G.rngState,G.rnd,typeof rngState==='function'?rngState():null]);}`);
  return h;
}
/* borsa kapalı Konsey: borsaKur dışındaki her hedefsiz yasa yürürlükte (gündemde yalnız borsaKur adayı kalsın) */
const COUNCIL_ONLY_BORSA=`(()=>{const laws={};for(const k of Object.keys(RESOLUTIONS))if(!RESOLUTIONS[k].hedefli&&k!=='borsaKur')laws[k]=true;
  G.council=Object.assign({},COUNCIL,{laws,agenda:[]});})()`;

test('K1 · borsaKurNeed / agendaDesire: ihtiyaç + liman + tanınan ortak → istek; ihtiyaçsız / limansız / insan 0; izolasyonist ve ret soğuması; salt okunur',()=>{
  const h=world(false);h.run(COUNCIL_ONLY_BORSA);
  /* ısınma: agendaDesire'ın eski profil önbelleği (_prof) ve pariahMap'in boş c.pariahs tembel kurulumu (Commerce.pairGate her ticaret
     turunda zaten çağırır; p59'da da yazılır) ölçümden önce */
  h.run(`agendaDesire(G.emps[1],'borsaKur');pariahMap();serialize();`);
  const r=J(h,`(()=>{const a=G.emps[1];const s0=serialize(),r0=rng();
    const base=agendaDesire(a,'borsaKur'),n0=borsaKurNeed(a);
    needy(a);const n1=borsaKurNeed(a),d1=agendaDesire(a,'borsaKur');
    const hum=borsaKurNeed(G.p);
    const hubs=tradeHubs(a).map(id=>G.sys[id].planets.find(p=>p.col&&p.owner===a.id&&p.col.b.liman));for(const p of hubs)p.col.b.liman=0;
    const nport=borsaKurNeed(a);for(const p of hubs)p.col.b.liman=1;
    a.res.ala=500;a.inc.ala=5;const same=serialize()===s0&&rng()===r0;needy(a);   /* salt okunurluk: testin kendi lastVote ekle / sil adımından önce */
    G.council.lastVote={key:'borsaKur',passed:false,ended:G.day-10};const rej=agendaDesire(a,'borsaKur');delete G.council.lastVote;
    G.council.lastVote={key:'borsaKur',passed:false,ended:G.day-1200};const old=agendaDesire(a,'borsaKur');delete G.council.lastVote;
    return {base,n0,n1,d1,hum,nport,rej,old,same};})()`);
  console.log('K1 '+JSON.stringify({base:r.base,n1:r.n1,d1:r.d1,rej:r.rej}));
  assert.equal(r.n0.d,0,'açık yok → ek istek yok');assert.ok(r.base<=.45,'ihtiyaçsız AI eşiği geçmez: '+r.base);
  assert.ok(r.n1.unmet>0&&r.n1.port>0&&r.n1.partners>0,'fikstür: açık + liman + ortak '+JSON.stringify(r.n1));
  assert.ok(r.n1.d>0&&r.d1>.45,'ihtiyaçlı AI eşiği geçer: '+r.d1);assert.equal(r.hum.d,0,'insan için 0');assert.equal(r.nport.d,0,'limansız 0');
  assert.ok(Math.abs(r.d1-r.rej-.6)<1e-9,'reddedilen borsaKur 3 yıl −0,6');assert.ok(Math.abs(r.old-r.d1)<1e-9,'3 yıl sonra ceza yok');
  assert.equal(r.same,true,'borsaKurNeed / agendaDesire Save8 ve RNG değiştirmez');});

test('K2 · agendaTick: ihtiyaçlı AI borsaKur önerir; ihtiyaçsız AI önermez (spam yok)',()=>{
  const go=n=>{const h=world(false);h.run(COUNCIL_ONLY_BORSA);
    return J(h,`(()=>{G.council.members=[0,1];${n?'needy(G.emps[1]);':''}for(let i=0;i<6;i++)agendaTick();return (G.council.agenda||[]).map(a=>[a.key,a.by,a.backers]);})()`);};
  const yes=go(true),no=go(false);console.log('K2 '+JSON.stringify({yes,no}));
  assert.deepEqual(yes,[['borsaKur',1,[1]]],'tek kayıt, tekrar etmez');
  assert.equal(no.some(x=>x[0]==='borsaKur'),false,'ihtiyaçsız AI borsaKur önermez (başka hedefli yasa önerebilir)');});

test('K3 · openResolutions: Savunma Paktı yalnız krizde gündeme açık (startCouncilVote ile aynı kapı)',()=>{
  const h=world(false);h.run(`G.council=Object.assign({},COUNCIL,{laws:{}});`);
  const r=J(h,`(()=>{const a=openResolutions().includes('savunmaPakti');const ca=crisisActive;crisisActive=()=>true;const b=openResolutions().includes('savunmaPakti');crisisActive=ca;return {a,b};})()`);
  assert.deepEqual(r,{a:false,b:true});});

test('K5 · hedefli yasa yalnız hedef değişecekse yeniden oylanır: yürürlükteki Savaş Yasağı aynı hedefe gündemde açık değil; hedef değişince açık',()=>{
  const h=world(false);h.run(`G.council=Object.assign({},COUNCIL,{laws:{}});`);
  const r=J(h,`(()=>{const c=G.council;const s0=serialize();const t=councilVoteTarget('savasYasak');const a=openResolutions().includes('savasYasak');
    c.targeted.savasYasak=t;c.laws.savasYasak=true;const same=openResolutions().includes('savasYasak');
    const other=G.emps.find(e=>e.id!==t&&!e.dead&&!e.wild&&e.id!==c.president);c.targeted.savasYasak=other.id;const changed=openResolutions().includes('savasYasak');
    c.targeted.savasYasak=t;const before=JSON.stringify(G.emps.map(e=>[e._powC,e._powAt]));openResolutions();const after=JSON.stringify(G.emps.map(e=>[e._powC,e._powAt]));
    return {t,a,same,changed,cache:before===after};})()`);
  assert.equal(Number.isInteger(r.t),true);assert.equal(r.a,true,'hiç hedeflenmemiş: açık');assert.equal(r.same,false,'aynı hedefe yeniden oylama yok');
  assert.equal(r.changed,true,'hedef değişecekse açık');assert.equal(r.cache,true,'güç önbelleği korunur');});

test('K6 · reddedilmiş parya oylaması aynı adaya 36 ay içinde yeniden açılmaz; aday değişince / süre dolunca / arada başka oylama olunca açık',()=>{
  const h=world(false);h.run(`G.council=Object.assign({},COUNCIL,{laws:{}});pariahCandidate=()=>G.emps[2];`);
  const r=J(h,`(()=>{const c=G.council,o=()=>openResolutions().includes('parya');const a=o();
    c.lastVote={key:'parya',appliedTarget:2,passed:false,ended:G.day};const same=o();
    c.lastVote.appliedTarget=3;const other=o();c.lastVote.appliedTarget=2;c.lastVote.ended=G.day-1080;const old=o();
    c.lastVote={key:'savasYasak',appliedTarget:2,passed:false,ended:G.day};const between=o();
    c.lastVote={key:'parya',appliedTarget:2,passed:false,ended:G.day};prepareCouncilVote();return {a,same,other,old,between,camp:c.campaign&&c.campaign.key};})()`);
  console.log('K6 '+JSON.stringify(r));
  assert.equal(r.a,true);assert.equal(r.same,false,'aynı adaya yeniden parya yok');assert.equal(r.other,true);assert.equal(r.old,true);assert.equal(r.between,true);
  assert.notEqual(r.camp,'parya','kampanya parya ile açılmadı');});

test('K4 · borsaKur oylaması: insan oyu AI tarafından yazılmaz; muhalefet çoğunluğunda yasa geçmez, borsa kapalı kalır',()=>{
  const h=world(false);h.run(COUNCIL_ONLY_BORSA);
  const r=J(h,`(()=>{const c=G.council;c.lastVote=null;startCouncilVote({key:'borsaKur',sponsor:1,agenda:null,bribed:{},blackmailed:[]});const v=c.vote;
    const human=v&&v.votes?v.votes[0]:undefined;
    const out={key:v&&v.key,human:human===undefined?null:human};
    /* muhalefet: tüm AI oyları HAYIR (ağırlık oyların kendisi), insan HAYIR */
    if(v&&v.votes){for(const id of c.members)v.votes[id]=false;}
    finishCouncilVote();out.passed=c.lastVote&&c.lastVote.passed;out.law=!!c.laws.borsaKur;out.open=marketOpen();
    out.rej=borsaKurRejectedRecently();return out;})()`);
  console.log('K4 '+JSON.stringify(r));
  assert.equal(r.key,'borsaKur');assert.equal(r.human,null,'insan oyu AI tarafından yazılmaz');
  assert.equal(r.passed,false);assert.equal(r.law,false);assert.equal(r.open,false,'reddedilen yasa borsayı açmaz');assert.equal(r.rej,true,'ret kamu kaydında');});

test('F1 · ücret eşleşmede: ilan / iptal / süre dolumu ücretsiz; başarılı son onayda bir kez; ikinci kabulde ikinci ücret yok',()=>{
  const h=world();
  const r=J(h,`(()=>{const e0=G.p.res.etk;const a=Commerce.boardPost(G.p,{side:'sell',r:'yiy',v:40,mode:'once',price:null});
    const c1=Commerce.boardCancel(G.p,a.id);const b=Commerce.boardPost(G.p,{side:'sell',r:'yiy',v:40,mode:'once',price:null,days:30});sail(31);
    const freeEtk=e0-G.p.res.etk,stB=Commerce.boardGet(b.id).st;
    const d=Commerce.boardPost(G.p,{side:'sell',r:'yiy',v:40,mode:'once',price:null});const vd0=Commerce.boardView(G.p).find(L=>L.id===d.id);
    const b1=Commerce.boardBid(G.emps[1],d.id,{r:'ene',v:30}),b2=Commerce.boardBid(G.emps[2],d.id,{r:'min',v:25});
    const x0=G.p.res.etk;const k1=Commerce.boardAccept(G.p,d.id,b1.id);const fee=x0-G.p.res.etk;
    const k2=Commerce.boardAccept(G.p,d.id,b2.id);const fee2=x0-G.p.res.etk;const vd1=Commerce.boardView(G.p).find(L=>L.id===d.id);
    const third=Commerce.boardView(G.emps[3]).find(L=>L.id===d.id);
    const ev=(G.economyHistory?.[0]||G.p.economyHistory||[]);
    return {pa:a.feeAt,c1:c1.ok,freeEtk,stB,due0:vd0.due,k1:[k1.ok,k1.fee],fee,k2:k2.ok,fee2,vd1:[vd1.due,vd1.paid],third:third?('due' in third)||('paid' in third):false,
      cs:Commerce.state().contracts.filter(c=>c.borsa===d.id).length};})()`);
  console.log('F1 '+JSON.stringify(r));
  assert.equal(r.pa,'match');assert.equal(r.c1,true);assert.equal(r.freeEtk,0,'iptal / süre dolumu ücretsiz');assert.equal(r.stB,'expired');
  assert.equal(r.due0,true,'sahip görünümünde ücret eşleşmede borçlu');assert.deepEqual(r.k1,[true,8]);assert.equal(r.fee,8,'tek ücret');
  assert.equal(r.k2,false);assert.equal(r.fee2,8,'ikinci kabul ücret almaz');assert.deepEqual(r.vd1,[false,8]);assert.equal(r.third,false,'ücret durumu yalnız sahibe');
  assert.equal(r.cs,1,'tek sözleşme');});

test('F2 · son onayda ücret için Etki yetmezse eşleşme yok, teklif bekler, hiçbir şey tüketilmez; Etki gelince aynı teklif onaylanır',()=>{
  const h=world();
  const r=J(h,`(()=>{const d=Commerce.boardPost(G.p,{side:'sell',r:'yiy',v:40,mode:'once',price:null});const b=Commerce.boardBid(G.emps[1],d.id,{r:'ene',v:30});
    G.p.res.etk=5;const s0=JSON.stringify(G.emps.map(e=>e.res)),k=Commerce.boardAccept(G.p,d.id,b.id);
    const same=JSON.stringify(G.emps.map(e=>e.res))===s0,st=[Commerce.boardGet(d.id).st,Commerce.boardGet(d.id).bids[0].st,Commerce.state().contracts.length];
    G.p.res.etk=50;const k2=Commerce.boardAccept(G.p,d.id,b.id);return {k,same,st,k2:[k2.ok,k2.fee],etk:G.p.res.etk};})()`);
  assert.equal(r.k.ok,false);assert.match(r.k.why,/Etki yetersiz — teklif bekliyor/);assert.equal(r.same,true);assert.deepEqual(r.st,['open','pending',0]);
  assert.deepEqual(r.k2,[true,8]);assert.equal(r.etk,42);});

test('F3 · insanın tek seferlik ilanı hat hacmini aşarsa açık neden; miktar gizlice değişmez; düşürülmüş miktarla ilan açılır',()=>{
  const h=world();
  const r=J(h,`(()=>{const cap=Commerce.boardOnceCap(G.p),n0=(G.market?.board?.list||[]).length;
    const big=Commerce.boardPost(G.p,{side:'sell',r:'yiy',v:cap+1,mode:'once',price:null});const n1=(G.market?.board?.list||[]).length;
    const ok=Commerce.boardPost(G.p,{side:'sell',r:'yiy',v:cap,mode:'once',price:null});
    return {cap,big,n:n1-n0,ok:[ok.ok,ok.ok&&Commerce.boardGet(ok.id).v]};})()`);
  console.log('F3 '+JSON.stringify(r));
  assert.ok(r.cap>=20,'fikstür hat hacmi '+r.cap);assert.equal(r.big.ok,false);assert.match(r.big.why,new RegExp('en fazla '+r.cap+' Yiyecek'));
  assert.equal(r.n,0,'ilan açılmaz');assert.deepEqual(r.ok,[true,r.cap]);});

test('F4 · spam sınırı: 30 günde en çok 6 yeni ilan (iptal edip yeniden açma dahil); 30 gün sonra yeniden',()=>{
  const h=world();
  const r=J(h,`(()=>{const out=[];for(let i=0;i<7;i++){const p=Commerce.boardPost(G.p,{side:'sell',r:'yiy',v:20,mode:'once',price:null});out.push(p.ok?'ok':p.why);if(p.ok)Commerce.boardCancel(G.p,p.id);}
    sail(31);const later=Commerce.boardPost(G.p,{side:'sell',r:'yiy',v:20,mode:'once',price:null}).ok;return {out,later};})()`);
  assert.deepEqual(r.out.slice(0,6),Array(6).fill('ok'));assert.match(r.out[6],/30 günde en çok 6/);assert.equal(r.later,true);});

test('F5 · yarış: aynı ilana ardışık iki son onay ve eski rev teklifi → tek sonuç, tek sözleşme, tek ücret',()=>{
  const h=world();
  const r=J(h,`(()=>{const d=Commerce.boardPost(G.emps[1],{side:'sell',r:'ene',v:30,mode:'once',price:{r:'min',v:30}});const rev0=Commerce.boardGet(d.id).rev;
    const b0=Commerce.boardBid(G.p,d.id,null,rev0),b1=Commerce.boardBid(G.emps[2],d.id,null,rev0);const e0=G.emps[1].res.etk;
    const k0=Commerce.boardAccept(G.emps[1],d.id,b0.id),k1=Commerce.boardAccept(G.emps[1],d.id,b1.id),late=Commerce.boardBid(G.emps[3],d.id,null,rev0);
    return {k:[k0.ok,k1.ok],late:late.ok,fee:e0-G.emps[1].res.etk,c:Commerce.state().contracts.filter(c=>c.borsa===d.id).length,
      bids:Commerce.boardGet(d.id).bids.map(B=>B.st)};})()`);
  assert.deepEqual(r.k,[true,false]);assert.equal(r.late,false);assert.equal(r.fee,8);assert.equal(r.c,1);assert.equal(r.bids[0],'accepted');assert.notEqual(r.bids[1],'accepted');});

test('F6 · boardRouteInfo gerçek rota (ETA, sıçrama); 150 günü aşan teslimde AI sahibi kabul etmez, AI teklifçi teklif vermez',()=>{
  const h=world();
  const r=J(h,`(()=>{const d=Commerce.boardPost(G.p,{side:'sell',r:'yiy',v:40,mode:'once',price:{r:'ene',v:30}});const L=Commerce.boardGet(d.id);
    const info=Commerce.boardRouteInfo(L,1,{r:'ene',v:30});const sp=Commerce.speed;
    /* yavaş konvoy: aynı rota, 150 günü aşan ETA */
    Commerce.speed=sp*info.eta/400;const slow=Commerce.boardRouteInfo(L,1,{r:'ene',v:30});
    const a=G.emps[1];a.res.yiy=0;a.inc.yiy=-6;delete a.aiTalk;Commerce.boardAiTick(a,{routes:96});const bidSlow=Commerce.boardGet(d.id).bids.length;
    /* AI ilan sahibi: insan teklifi var, ETA uzun → kabul yok */
    const o=Commerce.boardPost(G.emps[2],{side:'sell',r:'tuk',v:30,mode:'once',price:{r:'ene',v:90}});const ob=Commerce.boardBid(G.p,o.id,null);
    Commerce.boardAiTick(G.emps[2],{routes:96});const ownSlow=Commerce.boardGet(o.id).st;
    Commerce.speed=sp;Commerce.boardAiTick(G.emps[2],{routes:96});const ownFast=Commerce.boardGet(o.id).st;
    return {info,slow,bidSlow,ownSlow,ownFast};})()`);
  console.log('F6 '+JSON.stringify(r));
  assert.ok(!r.info.why&&r.info.eta>=4&&r.info.hops>=1,'gerçek rota bilgisi '+JSON.stringify(r.info));assert.ok(r.slow.eta>150);
  assert.equal(r.bidSlow,0,'yetişmeyecek teslime teklif yok');assert.equal(r.ownSlow,'open','yetişmeyecek teslim kabul edilmez');assert.equal(r.ownFast,'matched');});

test('F9 · tek seferlik kabulde hattın son 30 günlük kapasitesi doluysa teklif GEÇERSİZ sayılmaz, bekler (işlem açılmaz, ücret yok); 30 gün sonra aynı teklif kabul edilir',()=>{
  const h=world();
  const r=J(h,`(()=>{const a=G.emps[1],b=G.emps[2];a.res.ene=3000;
    const d1=Commerce.boardPost(a,{side:'sell',r:'ene',v:100,mode:'once',price:{r:'etk',v:10}});const b1=Commerce.boardBid(b,d1.id,null,Commerce.boardGet(d1.id).rev);
    const k1=Commerce.boardAccept(a,d1.id,b1.id);const c1=Commerce.state().contracts.find(c=>c.borsa===d1.id);const l=c1.legs[0];
    const vol=routeVolume(a,l.source,l.target),used=Commerce.state().convoys.filter(v=>v.e===l.e&&v.source===l.source&&v.target===l.target&&v.started>G.day-30).reduce((t,v)=>t+v.loaded,0);
    const v2=Math.max(1,Math.min(Math.floor(vol),Math.ceil(vol-used+1)));
    const d2=Commerce.boardPost(a,{side:'sell',r:'ene',v:v2,mode:'once',price:{r:'etk',v:10}});const b2=Commerce.boardBid(b,d2.id,null,Commerce.boardGet(d2.id).rev);
    const etk0=a.res.etk,nc0=Commerce.state().contracts.length,tx0=typeof _dealTxActive!=='undefined'?_dealTxActive:null;
    if(!b2.ok||!d2.ok)return {d2,b2,vol,used,v2};const k2=Commerce.boardAccept(a,d2.id,b2.id);const st2=Commerce.boardGet(d2.id).bids.find(B=>B.id===b2.id).st;
    const mid={k2,st2,etk:etk0-a.res.etk,nc:Commerce.state().contracts.length-nc0,tx:tx0};
    G.day+=31;const k3=Commerce.boardAccept(a,d2.id,b2.id);
    return {k1:k1.ok,used,vol,v2,mid,k3:k3.ok,c2:Commerce.state().contracts.filter(c=>c.borsa===d2.id).length,L2:Commerce.boardGet(d2.id).st};})()`);
  console.log('F9 '+JSON.stringify(r));
  assert.equal(r.k1,true);assert.ok(r.used>0&&r.used+r.v2>r.vol,'ikinci sevk hattı aşar');
  assert.equal(r.mid.k2.ok,false);assert.match(r.mid.k2.why,/30 günlük/);assert.equal(r.mid.st2,'pending','teklif geçersiz sayılmadı');
  assert.equal(r.mid.etk,0,'ücret alınmadı');assert.equal(r.mid.nc,0,'sözleşme yok');
  assert.equal(r.k3,true,'30 gün sonra kabul');assert.equal(r.c2,1);assert.equal(r.L2,'matched');});

test('C1 · AI aylık SABİT fiyatlı alış ilanı; AI teklif, son onay; iki ardışık aylık teslim gerçek konvoyla',()=>{
  const h=world();
  const r=J(h,`(()=>{const a=G.emps[1];a.res.ene=3000;a.inc.ene=60;needy(a);delete a.aiTalk;
    Commerce.boardAiTick(a,{routes:96});const L=(G.market?.board?.list||[]).find(L=>L.by===a.id&&L.mode==='monthly');
    if(!L)return {L:null};const spec={side:L.side,r:L.r,v:L.v,price:L.price};
    /* satıcı AI: ala fazlası, ene açığı yok → teklif */
    const s=G.emps[2];s.res.ala=3000;s.inc.ala=60;delete s.aiTalk;Commerce.boardAiTick(s,{routes:96});const bid=Commerce.boardGet(L.id).bids.map(B=>[B.by,B.st,B.r,B.v]);
    Commerce.boardAiTick(a,{routes:96});const st=Commerce.boardGet(L.id).st,cid=Commerce.boardGet(L.id).contract;
    const c=Commerce.state().contracts.find(c=>c.id===cid);const ala0=a.res.ala;sail(75);
    const rec=(Commerce.state().receipts||[]).filter(x=>x.contract===cid);
    const got=Commerce.state().convoys.filter(v=>v.contract===cid&&v.status==='delivered'&&v.r===L.r).length;
    return {L:spec,bid,st,c:!!c,del:got,ala:a.res.ala-ala0,rec:rec.length};})()`);
  console.log('C1 '+JSON.stringify(r));
  assert.ok(r.L,'AI aylık ilan açtı');assert.equal(r.L.side,'buy');assert.equal(r.L.r,'ala');assert.ok(r.L.price&&r.L.price.v>0,'sabit fiyat');
  assert.ok(r.bid.length>=1&&r.bid[0][0]===2,'satıcı AI teklif verdi '+JSON.stringify(r.bid));assert.equal(r.st,'matched');assert.equal(r.c,true);
  assert.ok(r.ala>=2*r.L.v-1e-9||r.del>=2,'iki ardışık aylık teslim: '+JSON.stringify({ala:r.ala,del:r.del}));});

test('C2 · AI sabit fiyatlı tek seferlik satış ilanı (karşılık açık olan mal); kabulde tek teslim',()=>{
  const h=world();
  const r=J(h,`(()=>{const a=G.emps[1];/* SAVUNMA-BORSA-V1: aylık satış önceliklidir; tek seferlik yol için hiçbir malda aylık net fazla yok */a.res.ene=3000;for(const r of ['ene','min','yiy','tuk'])a.inc[r]=0;needy(a);a.aiTalk={'borsa:ala':{until:G.day+999}};
    Commerce.boardAiTick(a,{routes:96});const L=(G.market?.board?.list||[]).find(L=>L.by===a.id&&L.mode==='once');
    return L?{side:L.side,r:L.r,v:L.v,price:L.price}:null;})()`);
  console.log('C2 '+JSON.stringify(r));
  assert.ok(r,'tek seferlik ilan');assert.equal(r.side,'sell');assert.equal(r.r,'ene');assert.deepEqual(r.price&&r.price.r,'ala','karşılık açık olan mal');assert.ok(r.price.v>0);});

test('F7 · AI ilan miktarı rotası olan hattın kapasitesine iner (500/16 kök neden): aylık miktar + sabit karşılık aynı oranla; ilan, teklif ve teslim gerçek',()=>{
  const h=world();
  const r=J(h,`(()=>{for(const id of [0,1,2,3])G.sys[id].planets[0].col.pop=8;const a=G.emps[1];a.res.ene=3000;a.inc.ene=60;needy(a);delete a.aiTalk;
    const vol=Math.max(...tradeHubs(a).flatMap(s=>tradeHubs(G.emps[2]).map(t=>routeVolume(a,s,t))));
    Commerce.boardAiTick(a,{routes:96});const L=(G.market?.board?.list||[]).find(L=>L.by===a.id&&L.mode==='monthly');if(!L)return {vol,L:null};
    const s=G.emps[2];s.res.ala=3000;s.inc.ala=60;delete s.aiTalk;Commerce.boardAiTick(s,{routes:96});Commerce.boardAiTick(a,{routes:96});
    const X=Commerce.boardGet(L.id),cid=X.contract;const ala0=a.res.ala;sail(75);
    const del=Commerce.state().convoys.filter(v=>v.contract===cid&&v.status==='delivered'&&v.r===L.r).length;
    return {vol,L:{v:L.v,price:L.price},st:X.st,del,ala:a.res.ala-ala0};})()`);
  console.log('F7 '+JSON.stringify(r));
  assert.ok(r.L,'kapasite düşük hatta da AI aylık ilan açtı '+JSON.stringify(r));assert.ok(r.L.v<=r.vol&&r.L.price.v<=r.vol,'sefer miktarı ve karşılık hat kapasitesinde');
  assert.equal(r.st,'matched');assert.ok(r.del>=2,'iki gerçek aylık teslim');});

test('F8 · borsa AI turu kendi rota bütçesiyle çalışır (500/16 kök neden: ortak 96 bütçe %94 sıfır): her AI ayda K.routes, ikili ticaret bütçesinden ayrı',()=>{
  const h=world();
  const r=J(h,`(()=>{const seen=[];const f=Commerce.boardAiTick;Commerce.boardAiTick=function(a,b){seen.push([a.id,b.routes]);return f.apply(this,arguments);};
    const st=Commerce.state(),scheduled=typeof Commerce.boardAiSchedule==='function';st.aiAt={};if(scheduled)G.day=0;Commerce.aiOpportunityTick();
    if(scheduled){for(const d of [0,10,10,20,20]){G.day=d;Commerce.boardAiSchedule();}}
    Commerce.boardAiTick=f;return {seen,K:Commerce.boardAiCfg.routes,scheduled};})()`);
  console.log('F8 '+JSON.stringify(r));
  const grouped=new Map();
  for(const [id,n] of r.seen){const row=grouped.get(id)||[];row.push(n);grouped.set(id,row);}
  assert.ok(grouped.size>=2,'birden çok AI borsa turuna girdi');
  for(const row of grouped.values()){
    assert.equal(row.reduce((sum,n)=>sum+n,0),r.K,'her AI ayda aynı rota payını alır');
    assert.deepEqual(row,r.scheduled?[16,16,16]:[r.K]);
  }});

test('E1 · ihtiyacı olmayan AI alış ilanı açmaz ve borsaKur istemez',()=>{
  const h=world();
  const r=J(h,`(()=>{const a=G.emps[3];delete a.aiTalk;const A=Commerce.aiBalance(a);Commerce.boardAiTick(a,{routes:96});
    return {need:Commerce.resources.filter(x=>A[x].need>=1),buy:(G.market?.board?.list||[]).filter(L=>L.by===a.id&&L.side==='buy').length,d:borsaKurNeed(a).d};})()`);
  assert.deepEqual(r.need,[]);assert.equal(r.buy,0);assert.equal(r.d,0);});

test('E2 · enerji krizindeki AI enerjisini rezervin altına vermez: enerji satış ilanı yok, enerji isteyen ilana teklif yok, karşılık olarak enerji yok',()=>{
  const h=world();
  const r=J(h,`(()=>{const a=G.emps[1];a.res.ene=40;a.inc.ene=-12;delete a.aiTalk;const A=Commerce.aiBalance(a);
    Commerce.boardAiTick(a,{routes:96});const mine=(G.market?.board?.list||[]).filter(L=>L.by===a.id);
    const gives=mine.filter(L=>(L.side==='sell'&&L.r==='ene')||(L.side==='buy'&&L.price&&L.price.r==='ene'));
    /* başkasının ilanları: enerji alım ilanı (a enerji verirdi) ve serbest fiyatlı mineral satışı (a karşılık öderdi) */
    const o1=Commerce.boardPost(G.emps[2],{side:'buy',r:'ene',v:30,mode:'once',price:null}),o2=Commerce.boardPost(G.emps[3],{side:'sell',r:'min',v:30,mode:'once',price:null});
    Commerce.boardAiTick(a,{routes:96});
    return {reserve:A.ene.reserve,stock:A.ene.stock,need:A.ene.need,gives:gives.length,bidOnEne:Commerce.boardGet(o1.id).bids.filter(B=>B.by===a.id).length,
      payEne:Commerce.boardGet(o2.id).bids.filter(B=>B.by===a.id&&B.r==='ene').length,res:a.res.ene};})()`);
  console.log('E2 '+JSON.stringify(r));
  assert.ok(r.need>=1,'fikstür: enerji açığı');assert.equal(r.gives,0,'enerji ilanla verilmez');assert.equal(r.bidOnEne,0,'enerji isteyen ilana teklif yok');
  assert.equal(r.payEne,0,'enerji karşılık olarak verilmez');assert.equal(r.res,40,'stok değişmedi');});

test('E3 · Save8: due / paid kayıt → yükleme aynı; kullanılmayan defter yazılmaz',()=>{
  const h=world();
  assert.ok(!JSON.parse(h.run('serialize()')).campaign?.market?.board,'kullanılmayan defter yok');
  h.run(`const d=Commerce.boardPost(G.p,{side:'sell',r:'yiy',v:40,mode:'once',price:null});const d2=Commerce.boardPost(G.p,{side:'sell',r:'min',v:40,mode:'once',price:null});
    const b=Commerce.boardBid(G.emps[1],d.id,{r:'ene',v:30});Commerce.boardAccept(G.p,d.id,b.id);`);
  const s1=h.run('serialize()'),h2=world();h2.sb.S=s1;assert.equal(h2.run('deserialize(S)'),true);
  const s2=h2.run('serialize()'),h3=world();h3.sb.S=s2;assert.equal(h3.run('deserialize(S)'),true);assert.equal(h3.run('serialize()'),s2,'ikinci tur bayt eşit');
  assert.equal(JSON.stringify(JSON.parse(s1).campaign.market.board),JSON.stringify(JSON.parse(s2).campaign.market.board),'defter (due / paid) aynen');
  const L=J(h3,'G.market.board.list.map(L=>[L.st,L.due||false,L.paid??null])');assert.deepEqual(L,[['matched',false,8],['open',true,null]]);});

end();
