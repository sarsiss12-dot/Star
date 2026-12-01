'use strict';
/* STRATEJİK-TALEP.1 — AI araştırma önkoşul zinciri, meşru tedarikçi bilgisi ve fiziksel teslim → özel üretim.
   Fikstür: pilotun 19 sistemlik koridoru (tests/helpers/stratejik-kaynak-pilot.cjs); alıcı gerçek AI devlet 3, satıcı AI devlet 1.
   Sayılar araştırma gelirini (inc.ara) ve teknolojileri açıkça kurar; seçim motorun kendi autoResearch / syncResearchPlan yolundan.
   T1  önkoşul sırası: hazır olmayan uygulama seçilmez; rota halkaları dal dal ve sırayla, açılınca uygulama
   T2  bilgi (canlı tedarikçi) yok ya da araştırma geliri zinciri karşılamıyor → plan yok, klasik araştırma
   T8  kriz / savaş odağı → plan yok; Nulllit için Zırhlı zinciri yalnız gelir ufku içindeyse
   STARS_ROOT=<p0 kökü> ile eski pilot kaynağı koşar (negatif kontrol: T1 / T1b FAIL beklenir).
   T1b uzun klasik araştırma dalı tutarken gerekçeli stratejik halka araya girer, eski ilerleme bankada kalır ve geri döner */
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

end();
