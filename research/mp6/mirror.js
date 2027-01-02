'use strict';
/* STARS MP.6 — misafirin gerçek STARS arayüzü için "ayna dünya" (host tarafı, saf).
   Misafir gerçek oyun sayfasını ve gerçek arayüz kodunu (map.js / ui.js / main.js) yükler; dünyayı motorun kendi
   deserialize()'ıyla kurar ama SİMÜLASYON YÜRÜTMEZ. Bu dosya host'ta her misafir için o misafirin görmeye yetkili
   olduğu dünyanın Save8 biçimli bir kopyasını üretir:
   - BEYAZ LİSTE: yalnız aşağıda adı geçen alanlar yazılır; host'un günlüğü, gelen kutusu, haberler, ekonomi geçmişi,
     AI planları, tohum ve RNG durumu, başka devletlerin kaynak/teknoloji/koloni ayrıntısı HİÇ yazılmaz.
   - GÖRÜNÜRLÜK: MP.2 viewFor kuralı (explorationContext): sistem konumu kamuya açık; ad/yıldız bilinende; gezegen
     türleri taranmışta; sahiplik ve yabancı filo görünende; koloni ayrıntısı yalnız kendi kolonisinde.
   - YENİDEN NUMARALANDIRMA: tek oyunculu arayüz ve motor ~330 yerde "oyuncu = devlet 0" varsayar. Aynada misafirin
     devleti 0, host'un devleti misafirin numarasıdır (yalnız bu iki kimlik yer değiştirir: π = (0 me)).
   G'ye yazmaz, RNG çekmez; çıktı yalnız JSON. Ayrıntı: MULTIPLAYER-MP6-MIMARI.md. */
(function(root){
const J=x=>x===undefined?undefined:JSON.parse(JSON.stringify(x));
const EMP_MAPS=['rel','war','ally','contact','nap','pact','embargo','envoy','exh','giftAt','intel','intelP','mem','smuggle','spy','spynet','visionFrom','shareVis','warPend',
  /* MP.6.2: devlet kimliğiyle anahtarlı diğer haritalar (MP.6'da yeniden numaralandırılmıyordu: host'la savaş başka devlete görünürdü) */
  'internalVassalWarnings','peaceAt','passage','portTransit','warCause','warSince','warStart','wg','warDefense','coldWar','lastOffer','offerRefused','proxyWar','tradeFlow','routeIntel','fleetIntel','fakeTo','responses','lastSwap'];
/* kabukta misafirle ikili kamu durumları (savaş başlangıcı, savunma tarafı, barış, geçiş, soğuk savaş, ambargo) */
const SHELL_PAIR=['warSince','warStart','warDefense','peaceAt','passage','portTransit','coldWar','embargo'];
const STRIP_ME=['oathLog','aiIntel','aiStrategy','aiShipPlan','aiTalk','aiLastOp','_aiSpyNext','_prof','_trCache','_trSig','_press','_pressAt','_powC','_powAt','_trAt','_persAt'];
const UNKNOWN_COL='#7d90ad';
const EH_EVENTS=40;
const SOZ_OPEN=512,SOZ_DONE=64,SOZ_SHARED=128,sozKey=r=>r.by+':'+r.u,sozOrder=(a,b)=>a.by-b.by||a.u-b.u;
/* devlet 0 satırı ile sözleşme listesi ayrı farklanır: yoğun teklif trafiğinde her gün yalnız değişen satır gider */
function sozDiff(a,b){const S=JSON.stringify,am=new Map((a||[]).map(r=>[sozKey(r),S(r)])),up=b.filter(r=>am.get(sozKey(r))!==S(r)),bm=new Set(b.map(sozKey)),rm=[...am.keys()].filter(k=>!bm.has(k));return !a||up.length||rm.length?{up,rm}:null;}
function sozApply(a,d){const m=new Map((a||[]).map(r=>[sozKey(r),r]));for(const k of d.rm)m.delete(k);for(const r of d.up)m.set(sozKey(r),r);return [...m.values()].sort(sozOrder);}

function build(meId,o={}){
  const N=G.emps.length,me=G.emps[meId];
  const pi=id=>id===meId?0:id===0?meId:id;                       // tek yer değiştirme: π = π⁻¹
  const piN=id=>Number.isInteger(id)&&id>=0&&id<N?pi(id):id;
  const remapKeys=m=>{if(!m||typeof m!=='object')return m;const r={};for(const [k,v] of Object.entries(m)){const n=+k;r[/^\d+$/.test(k)&&n<N?pi(n):k]=J(v);}return r;};
  const ctx=humanVisionContext(me),known=ctx.known,visible=ctx.visible,knowledge=humanMapKnowledge(me,ctx);
  const contacted=id=>id===meId||!!(me.contact&&me.contact[id]);
  const knownWar=new Set(knownWarPairs(me).map(p=>p.a+':'+p.b));
  /* ---- sistemler ---- */
  const sys=G.sys.map(s=>{
    const k=known.has(s.id),v=visible.has(s.id),surv=s.surv.includes(meId),mine=s.owner===meId;
    const ownRing=!mine&&s.owner<0&&s.built?.tersane_h===meId;
    const orders=mine||ownRing?s.queue?.filter(q=>q.e===meId):[];
    const x={i:s.id,x:s.x,y:s.y,n:k?s.name:'',st:k?Math.max(0,STARS.indexOf(s.star)):0,p:[],
      l:s.lanes.filter(n=>k||known.has(n)),o:v||mine||ownRing?piN(s.owner):k?piN(knowledge.owners[s.id]??-1):-1,sv:surv?[0]:[],se:k?[0]:[],q:(orders||[]).map(x=>x&&Number.isInteger(x.e)?{...J(x),e:piN(x.e),...(x.e===meId?{_mpOrderToken:shipOrderToken(x)}:{})}:J(x)),
      an:surv?!!s.anom:false,ak:surv?s.anomK:'sinyal',d:v||mine?(s.def||0):0,pu:k?!!s.pulsar:false,nb:k?!!s.nebulaS:false};   // gizli alanlar motorun varsayılan biçiminde
    if(surv||mine)x.p=s.planets.map(p=>{
      const q={i:p.i,t:p.t,dep:p.dep,sz:p.sz,seed:p.seed,name:p.name,owner:-1};if(p.lux)q.lux=p.lux;   /* MP-TECHLUX.0: lüks mal kaynağı gezegen türüyle aynı kural (taranmış / kendi); misafir luxOwn'unu bundan hesaplar */
      if(p.strategic&&strategicDepositKnown(me,s,p))q.strategic=p.strategic;
      /* ÇIKARIM-TERRAFORM.0: ölü dünya (taranmış / kendi), terraform kademesi ve iş (görünür / kendi). Gaia uyuyan kraliçe riski (sleeper,
         wakeAt, woke, sleeperFleet, sabotajAy) hiç gitmez; normal iş yalnız sahibine. */
      if(p.shattered){q.shattered=true;if(p.devoured!==undefined)q.devoured=true;}
      if(v||mine){if(p.hab)q.hab=p.hab;   /* KÜLTÜR-V3-ÇEKİRDEK: habitat yuva sınırı misafirde de host gibi (görünür / kendi) */
        if(Number.isInteger(p.terra)&&p.terra>0)q.terra=p.terra;
        if(p.terraform&&Number.isInteger(p.terraform.by))q.terraform={by:piN(p.terraform.by),left:+p.terraform.left||0,total:+p.terraform.total||1};
        if(p.terraJob&&p.owner===meId)q.terraJob={left:+p.terraJob.left||0,tot:+p.terraJob.tot||1};}
      if(v||mine){q.owner=piN(p.owner);if(p.col){
        if(p.owner===meId){for(const k of ['martial_law','recent_conquest'])if(Number.isFinite(p[k]))q[k]=p[k];q.col=J(p.col);if(q.col.crisisPolicy)q.col.crisisPolicy.owner=piN(q.col.crisisPolicy.owner);if(q.col.internalWarning)q.col.internalWarning.owner=piN(q.col.internalWarning.owner);delete q.col.inciteBy;if(q.col.unrest)delete q.col.unrest.by;if(Number.isInteger(q.col.secessionNotice))q.col.secessionNotice=piN(q.col.secessionNotice);if(q.col.conflictNotice&&Number.isInteger(q.col.conflictNotice.owner))q.col.conflictNotice.owner=piN(q.col.conflictNotice.owner);}
        else q.col={...(me.war[p.owner]&&G.fleets.some(f=>f.e===meId&&f.sys===s.id&&!f.mv)?{siege:p.col.siege||0,...(p.col.truce!==undefined?{truce:p.col.truce,truceAge:p.col.truceAge||0}:{}),...((p.col.reinforced||0)>0?{reinforced:p.col.reinforced}:{})}:{}),...(typeof siegeEndView==='function'?siegeEndView(meId,s,p):{}),pop:Math.round(p.col.pop||0),stab:0,grow:0,b:v&&p.col.b?.liman>0?{liman:p.col.b.liman}:{},cap:p.col.cap||0,name:p.col.name||p.name,f:null,fcd:0,shield:p.col.shield||0,
          garrisonBase:p.col.garrisonBase||0,garrison:p.col.garrison||0,auto:false,hist:{peace:0,own:0,flips:0,sieges:0,crises:0},q:[]};}}
      return q;});
    if(mine){x.b=J(s.built);x.w=J(s.work);if(Array.isArray(x.w))for(const w of x.w)if(w&&Number.isInteger(w.e))w.e=piN(w.e);
      if(s.neutron)x.nd=J(s.neutron);
      if(s.orbitalShieldOn)x.es=true;
      if(s.defensePlan)x.dp=J(s.defensePlan);
      x.ry=s.rally&&Object.hasOwn(s.rally,meId)?{0:J(s.rally[meId])}:{};x.lb=J(s.loopBuild);x.yl=J(s.yardLock);if(s.cOff)x.co=J(s.cOff);}   /* KÜLTÜR-V3-AĞAÇLAR (SM1): kendi sisteminde duran tesis */
    else if(v&&s.built){
      x.b=J(s.built);
      for(const key of Object.keys(x.b)){
        const ore=STRUCTS[key]?.deposit;
        if(ore&&!s.planets.some(p=>p.strategic===ore&&strategicDepositKnown(me,s,p)))delete x.b[key];
      }
    }                                       // görünen yabancı uzay yapıları haritada görünür
    if(s.cOff&&!mine){const c={};for(const k in s.cOff)if(s.built?.[k]===meId)c[k]=s.cOff[k];if(Object.keys(c).length)x.co=c;}
    if(ownRing){
      x.b={...x.b,tersane_h:meId};
      x.ry=s.rally&&Object.hasOwn(s.rally,meId)?{0:J(s.rally[meId])}:{};x.lb=J(s.loopBuild);x.yl=J(s.yardLock);
    }
    if(x.b)for(const k of Object.keys(x.b))x.b[k]=piN(x.b[k]); // same ID space as system owner and construction work
    if(v&&!mine){
      const defense=orbitalDefenseObservation(s,me,true);
      if(defense)x.di=defense;
    }
    return x;});
  /* ---- devletler ---- */
  const shell=e=>{
    const c=contacted(e.id),r={};for(const k of Object.keys(e.res))if(!G.cfg.strategic||!isStrategicResource(k))r[k]=0;
    const cols=e.colonies.filter(c=>visible.has(c.s)&&G.sys[c.s].surv.includes(meId)).map(c=>({s:c.s,p:c.p}));   // gezegeni aynada olan koloniler
    const s={id:pi(e.id),race:c?e.race:'insan',name:c?e.name:'Bilinmeyen devlet',ai:true,col:c?e.col:UNKNOWN_COL,traits:c?J(e.traits):[],
      res:r,inc:{},techs:{},rq:{},rp:{},colonies:cols,mods:{},cap:0,dead:!!e.dead,rel:{},war:{},ally:{},nap:{},pact:{},contact:{},
      home:c&&known.has(e.home)?e.home:me.home,assim:0,agr:0,exp:0,extra:{},ethics:c?J(e.ethics):{mil:0,aut:0,mat:0,ahl:0},civics:c?J(e.civics):[],
      origin:c?e.origin:'standart',sigil:c?e.sigil:'simetrik',monoRes:e.monoRes,emblem:c?J(e.emblem):undefined,look:c?e.look:'humanoid',physio:c?e.physio:'humanoid',
      portraitVariant:c?e.portraitVariant:0,mizac:c?e.mizac:undefined,research:{targets:[]},factions:null,unity:0,structs:{min:0,ene:0,ara:0,role:0,sensor:0,gate:[],dyson:0},
      trade:{links:[],n:0,cap:0,cut:0,foreign:0,vol:0,trips:0,raided:0,ham:0,mul:0},spy:{},envoy:{},mem:{},intel:{},intelP:{},exh:{}};
    /* ilişkileri: misafirle olan gerçek ilişkiler + temaslı devletler arası kamu savaş/ittifak (haritadaki çizgiler) */
    if(c){s.contact[0]=true;s.rel[0]=Math.round((e.rel&&e.rel[meId])||0);if(e.war&&e.war[meId])s.war[0]=J(e.war[meId]);if(e.ally&&e.ally[meId])s.ally[0]=true;
      if(e.nap&&e.nap[meId])s.nap[0]=J(e.nap[meId]);if(e.pact&&e.pact[meId])s.pact[0]=J(e.pact[meId]);
      for(const k of SHELL_PAIR)if(e[k]&&e[k][meId]!==undefined&&e[k][meId]!==null){s[k]=s[k]||{};s[k][0]=J(e[k][meId]);}
      /* üçüncü taraf savaşları motorun bilgi kuralıyla (knownWarPairs: temas + taraf ya da istihbarat ≥3); MP.6 temaslı her savaşı veriyordu */
      for(const o2 of G.emps)if(o2!==e&&o2!==me&&contacted(o2.id)){if(e.war&&e.war[o2.id]&&knownWar.has(Math.min(e.id,o2.id)+':'+Math.max(e.id,o2.id)))s.war[pi(o2.id)]=J(e.war[o2.id]);if(e.ally&&e.ally[o2.id]&&knownAllianceBond(me,e,o2))s.ally[pi(o2.id)]=true;}   // ittifak bağı da motorun bilgi kuralıyla
      if(e.overlord!=null&&contacted(e.overlord)){s.overlord=pi(e.overlord);s.vassalType=e.vassalType;}}
    return s;};
  /* MP.6.1: vasallık kayıtları (sözleşme / müzakere) — kimlik alanları yeniden numaralandırılır (restoreVassalContracts
     c.sub===sub.id, q.lord/from/to/history.by denetler). Yalnız misafirin TARAF olduğu kayıtlar aynaya girer. */
  const vasC=c=>c&&{...J(c),sub:piN(c.sub),lord:piN(c.lord)};
  const vasQ=q=>{if(!q)return q;const x=J(q);for(const k of ['sub','lord','from','to'])x[k]=piN(x[k]);
    x.history=(x.history||[]).map(h=>({...h,by:piN(h.by)}));x.paid=remapKeys(x.paid||{});
    if(x.disclosedWars)x.disclosedWars=Object.fromEntries(Object.entries(x.disclosedWars).map(([id,fr])=>[String(piN(+id)),(fr||[]).map(piN)]));return x;};
  const party=q=>!!q&&(q.lord===meId||q.sub===meId);
  let soz=null;const mine=J(me);const risk=internalRiskSummary(me);if(risk.ownVassal)mine.mpInternalSelf=J(risk.ownVassal);if(risk.subjects.length)mine.mpInternalSubjects=risk.subjects.map(v=>({...v,id:piN(v.id)}));for(const k of STRIP_ME)delete mine[k];
  mine.mapHabitats=knowledge.habitats;mine.mapOwners=Object.fromEntries(Object.entries(knowledge.owners).map(([id,owner])=>[id,piN(owner)]));
  mine.id=0;mine.ai=false;for(const k of EMP_MAPS)if(mine[k])mine[k]=remapKeys(mine[k]);
  if(mine.luxGrant&&typeof mine.luxGrant==='object')mine.luxGrant=Object.fromEntries(Object.entries(mine.luxGrant).map(([k,g])=>[k,piN(g)]));   /* MP-TECHLUX.0: kendisine verilen lüks erişimleri (veren kimliği π) */
  if(me.luxGrant&&typeof me.luxGrant==='object'&&typeof luxGrantStatus==='function')mine.mpLuxGrant=Object.fromEntries(Object.keys(me.luxGrant).map(k=>{const s=luxGrantStatus(me,k);return [k,s.ok?{ok:true}:{ok:false,code:s.code}];}));   /* MP-DIPLO5 NF-2b: hakkın durumunu host hesaplar (misafir verenin kolonilerini bilmez); yalnız durum kodu */
  /* KÜLTÜR-V3-KALİTE.1A: Konsey kuruluş kararı host'tan; başka devletin ilişki / etik / stok verisi gitmez */
  if(!councilExists()){const q=councilGate(me);mine.mpCouncil={...q,cand:q.cand.map(c=>({...c,id:piN(c.id)}))};}
  if(typeof spynetPoolView==='function'){const pv=spynetPoolView(me);if(pv&&Object.keys(pv).length)mine.mpPooled=Object.fromEntries(Object.entries(pv).map(([t,l])=>[piN(+t),l]));}   /* MP-DIPLO5 NF-3: havuz düzeyi (host hesaplar; yalnız temaslı hedef, ortak kimliği yok) */
  /* TİCARET-ACİL-EKSİKLER.0: ticaret penceresinin ortak stok / aylık net görünümü — host kanonik yetkiyle (Commerce.econView0: karşılıklı pakt ya da
     istihbarat ≥3) yalnız hakkı olan temaslı ortak için hesaplar; yetkisiz devlet için hiç alan yok (misafir '?' gösterir). Pakt bozulunca sonraki
     aynada kayıt düşer. Yabancı kabuğun res / inc alanları AYNEN sıfır / boş kalır (görünürlük beyaz listesi değişmedi). */
  delete mine.mpEcon;
  if(typeof Commerce!=='undefined'&&typeof Commerce.econView0==='function'){const ev={};for(const o of G.emps){if(o===me||o.dead||!contacted(o.id))continue;const d=Commerce.econView0(me,o);if(d&&d.level&&d.level!=='self')ev[pi(o.id)]=d;}if(Object.keys(ev).length)mine.mpEcon=ev;}
  delete mine.mpTradePorts;
  if(typeof Commerce!=='undefined'){
   const ports=Commerce.portSelectionView(me,visible);
   if(Object.keys(ports).length)mine.mpTradePorts=Object.fromEntries(Object.entries(ports).map(([id,p])=>[pi(+id),p]));
  }
  if(Array.isArray(mine.spynetLog))mine.spynetLog=mine.spynetLog.filter(r=>r&&Number.isInteger(r.o)).map(r=>({o:piN(r.o),d:r.d,why:String(r.why||'')}));   /* MP-DIPLO5 NF-3: biten ağlar (π) */
  if(Array.isArray(mine.luxGrantLog))mine.luxGrantLog=mine.luxGrantLog.filter(r=>r&&typeof r==='object').map(r=>({k:String(r.k),g:Number.isInteger(r.g)&&r.g>=0?piN(r.g):-1,d:r.d,why:String(r.why||'')}));   /* MP-DIPLO5 NF-2b: biten haklar (veren π) */
  if(Array.isArray(mine.warPledges))mine.warPledges=mine.warPledges.filter(p=>p&&Number.isInteger(p.to)&&Number.isInteger(p.target)).map(p=>({...p,to:piN(p.to),target:piN(p.target)}));   /* MP-WARON.0: kendi verdiği savaş sözleri */
  if(Array.isArray(mine.tribute))mine.tribute=mine.tribute.filter(t=>t&&Number.isInteger(t.to)).map(t=>({...t,to:piN(t.to)}));   /* MP-DEAL-SYS.0: kendi haraç yükümlülükleri (alıcı kimliği π) */
  /* MP.6.4 gizlilik: mağdur kaydında fail yalnız BİLİNİYORSA (yakalandı / soruşturmayla çözüldü) gider; tespit edilmemiş
     operasyonun faili ve sahte kanıtın gerçek yerleştiricisi (framed: "gerçeği yalnız biz biliriz") misafire gitmez. */
  for(const k of ['hitLog'])if(Array.isArray(mine[k]))for(const h of mine[k]){if(!h)continue;delete h.framed;if(!h.known)delete h.by;else if(Number.isInteger(h.by))h.by=piN(h.by);}
  if(Array.isArray(mine.whisperLog))for(const w of mine.whisperLog)if(w){for(const k of ['a','b'])if(Number.isInteger(w[k]))w[k]=piN(w[k]);}
  if(Array.isArray(mine.opLog))for(const h of mine.opLog)if(h&&Number.isInteger(h.o))h.o=piN(h.o);
  if(Array.isArray(mine.culture?.ops))for(const w of mine.culture.ops){if(Number.isInteger(w.e))w.e=piN(w.e);if(Number.isInteger(w.vic))w.vic=piN(w.vic);if(w.t==='sirket'&&w.prod){w.prod.host=piN(w.prod.host);if(w.prod.last)w.prod.last.host=piN(w.prod.last.host);}if(w.t==='sirket'&&w.sv?.z)w.sv.z.e=piN(w.sv.z.e);if(Array.isArray(w.p)&&cultureJobWho(w))w.p=w.p.map(piN);if(w.t==='role')w.r=w.r.map(([d,e,n])=>[d,e>=0&&contacted(e)?piN(e):-1,n]);}   /* KÜLTÜR-V3-AĞAÇLAR: örtülü ağ hedefi, masanın imzacıları (π) */
  if(Array.isArray(mine.culture?.rc))for(const r of mine.culture.rc)r.p=r.p.map(piN);   /* KÜLTÜR-V3-KALİTE.2A: kendi makbuzları (imzacılar π) */
  /* KÜLTÜR-V3-AĞAÇLAR-3: yalnız bu oyuncunun imzacısı / ev sahibi / yetkili alıcısı olduğu kayıtlar ve tanıdığı devletlerin açık sözleşmeleri */
  if(typeof cultureOn==='function'&&cultureOn()&&cultureHas(me,'BB0'))mine.mpCultureD=cultureWarpUnit(me);
  if(typeof culturePortalPreps==='function'){const l=culturePortalPreps();if(l.length)mine.mpPortalPrep=J(l);}   /* BB4: süren hazırlıkların iki ucu ve kalan günü herkese açık; açan devlet gitmez */
  if(typeof cultureOn==='function'&&cultureOn())for(const [key,list] of [['mpCultureHosted',cultureHosted(me)],['mpCultureShared',cultureShared(me).slice(-SOZ_SHARED)],['mpCultureTrail',cultureHas(me,'SM2')?cultureTrails(me):[]],['mpCulturePublic',cultureHas(me,'D1')?culturePublic(me):[]]])
    if(list.length)mine[key]=list.map(r=>{const x={...r};for(const k of ['by','a','b'])if(Number.isInteger(x[k]))x[k]=piN(x[k]);return x;});
  /* KÜLTÜR-V3-KALİTE.3: toprağındaki yabancı şirketler (izin şartlarıyla) ve gördüğü sistemdeki tesisler (şartsız); satır mutlak gün taşır, her gün değişmez */
  if(typeof cultureFirmRows==='function'){
   const l=cultureFirmRows(me,sid=>ctx.visible.has(sid));if(l.length)mine.mpFirms=l.map(r=>({...r,by:piN(r.by)}));
   const own=cultureFirms(me).filter(w=>w.st===2).map(w=>[w.u,cultureFirmStatus(me,w)]);
   if(own.length)mine.mpFirmStatus=Object.fromEntries(own);
   /* KALİTE.4B: sevkiyat kapısı ve liman rotaları host'ta hesaplanır (yalnız kendi tesisi için); misafir rota aramaz */
   const ships=cultureOps(me,'sirket').filter(cultureFirmShips);
   if(ships.length){mine.mpFirmShip=Object.fromEntries(ships.map(w=>{const q=cultureFirmShipState(me,w);return [w.u,[q.k,q.why,q.wait]];}));
    mine.mpFirmPorts=Object.fromEntries([...new Set(ships.map(w=>w.s))].map(s=>[s,cultureFirmPorts(me,s)]));}
  }
  if(cultureOn()&&GalacticBank.owners().length){
   const loanRow=l=>({...J(l),borrower:piN(l.borrower),sign:[piN(l.sign[0]),...l.sign.slice(1)],
    ...(l.changes?{changes:l.changes.map(c=>({...c,sign:[piN(c.sign[0]),...c.sign.slice(1)]}))}:{})});
   const own=bankState(me);
   if(own){
    const {seen,...account}=own;
    mine.mpBank={...J(account),loans:own.loans.map(loanRow),why:GalacticBank.status(me,own)};
    mine.culture.ops=mine.culture.ops.filter(w=>w.t!=='banka');if(!mine.culture.ops.length)delete mine.culture.ops;
   }
   for(const w of mine.culture?.ops||[])if(w.t==='banka_kredi'||w.t==='banka_duzenle')w.bank=piN(w.bank);
   const rows=GalacticBank.directory(me),debt=GalacticBank.debts(me);
   if(rows.length)mine.mpBanks=rows.map(r=>({...J(r),by:piN(r.by)}));
   if(debt.length)mine.mpBankDebts=debt.map(r=>({by:piN(r.by),loan:loanRow(r.loan)}));
   const applications=cultureContacts(me).flatMap(o=>cultureOps(o,'banka_kredi').filter(w=>w.p.includes(meId)).map(w=>
    ({by:piN(o.id),u:w.u,direction:w.direction,r:w.r,n:w.n,pay:w.pay,rate:w.rate,plan:w.plan,port:w.port,rev:w.rev||0})));
   if(applications.length)mine.mpBankApplications=applications;
  }
  /* KÜLTÜR-V3-KALİTE.2B: imzacısı olduğu sözleşmeler (öteki imzacıların kimliği / kararı girmez). Ağ sınırı: süresi en yakın SOZ_OPEN açık + en yeni
     SOZ_DONE kapanmış satır; kalanların sayısı mpSozN. Yanıt yetkisi host'ta öneri numarasıyla bulunur, bu listeye bağlı değildir. Her zaman son alan (fark ayrı gider). */
  if(typeof cultureOn==='function'&&cultureOn()){const l=cultureDeals(me),open=l.filter(r=>!r.s).sort((a,b)=>a.end-b.end||a.by-b.by||a.u-b.u),done=l.filter(r=>r.s).sort((a,b)=>b.d-a.d||a.by-b.by||a.u-b.u);
    if(open.length>SOZ_OPEN)mine.mpSozN=open.length-SOZ_OPEN;soz=[...open.slice(0,SOZ_OPEN),...done.slice(0,SOZ_DONE)].map(r=>{const {left,...x}=r;x.by=piN(x.by);return x;}).sort(sozOrder);}
  if(mine.overlord!=null)mine.overlord=piN(mine.overlord);
  if(mine.vassalContract)mine.vassalContract=vasC(mine.vassalContract);
  if(mine.vassalTalk)mine.vassalTalk=vasQ(mine.vassalTalk);
  if(Array.isArray(mine.vassalTalkHistory))mine.vassalTalkHistory=mine.vassalTalkHistory.filter(party).map(vasQ);
  if(soz)mine.mpSoz=soz;
  const emps=new Array(N);
  for(const e of G.emps){if(e===me){emps[0]=mine;continue;}const s=shell(e);
    /* misafirin vasalı (ya da senyörü): sözleşme ve misafirin taraf olduğu müzakere — gerçek STARS vasallık penceresi ve gelen kutusu */
    if(e.overlord===meId){s.overlord=0;s.vassalType=e.vassalType;if(e.vassalContract)s.vassalContract=vasC(e.vassalContract);}
    if(party(e.vassalTalk))s.vassalTalk=vasQ(e.vassalTalk);
    {const g=e.luxGrant&&Object.entries(e.luxGrant).filter(([,v])=>v===meId);if(g&&g.length)s.luxGrant=Object.fromEntries(g.map(([k])=>[k,0]));}   /* MP-TECHLUX.0: misafirin verdiği lüks erişimleri (yalnız veren olduğu kayıtlar) */
    {const inc=Array.isArray(e.warPledges)?e.warPledges.filter(p=>p&&p.to===meId&&Number.isInteger(p.target)):[];if(inc.length)s.warPledges=inc.map(p=>({...J(p),to:0,target:piN(p.target)}));}   /* MP-WARON.0: misafire verilen savaş sözleri (hedef ve üçüncü taraflar görmez) */
    {const inc=Array.isArray(e.tribute)?e.tribute.filter(t=>t&&t.to===meId):[];if(inc.length)s.tribute=inc.map(t=>({...J(t),to:0}));}   /* MP-DEAL-SYS.0: misafire ödenen haraç (yalnız alıcı olduğu kayıtlar) */
    emps[pi(e.id)]=s;}
  /* ---- filolar ---- */
  const fl=[];
  for(const f of G.fleets){
    if(f.e===meId){const c=J(f);c.e=0;if(c.mv){c.mv.from=c.mv.from;c.mv.to=c.mv.to;}fl.push(c);continue;}
    if(!f.ships.length||!cultureDetects(me,f))continue;   /* SH0: algılanmayan sessiz filo hiç gönderilmez */
    const warp=f.mv?.warp?cultureWarpNear(f):-1;   /* BB0: hat dışı filo yalnız o an en yakın sistemi görene, o sistemin konumuyla görünür; uçlar gitmez */
    const at=f.sys>=0?f.sys:warp>=0?warp:(f.mv&&visible.has(f.mv.from)?f.mv.from:f.mv?f.mv.to:-1);
    if(at<0||!visible.has(at))continue;
    const s=G.sys[at],moving=f.mv&&warp<0&&visible.has(f.mv.from)&&visible.has(f.mv.to);
    fl.push({id:f.id,e:pi(f.e),sys:moving||warp>=0?-1:at,x:moving?f.x:s.x,y:moving?f.y:s.y,ships:f.ships.map(x=>({c:x.c,h:Number.isFinite(x.h)?Math.max(0,Math.min(1,x.h)):1})),path:[],mv:moving?{from:f.mv.from,to:f.mv.to,t:f.mv.t}:warp>=0?{from:warp,to:warp,t:0}:null,ord:null,name:contacted(f.e)?f.name:'Bilinmeyen filo',
      /* MP-SYNC-FED.1: görünür sistemde ÇATIŞAN yabancı filo misafir haritasında da çatışmada (kırmızı halka + can çubuğu, host ile aynı); yolda / görünmeyende 0 */
      stance:'savunma',combat:!moving&&warp<0&&f.combat?2:0,surv:0,auto:false,repairing:0,supply:1});
  }
  /* ---- federasyonlar: kamu kabuğu (üyelik haritada görünür). MP.6.1: ÜYE misafire kendi federasyonunun oylaması,
     davetleri ve son oy sonucu (gerçek STARS federasyon penceresi ve gelen kutusu); davet edilen misafire yalnız KENDİ daveti;
     başvuran misafire yalnız kendi başvuru sonucu. AI değerlendirmeleri (assessments/reasons), hazine ve ortak savaş kararları girmez. ---- */
  const vote=v=>v&&{id:v.id,kind:v.kind,law:v.law,motion:v.motion,type:v.type,field:v.field,value:v.value,repeal:!!v.repeal,opened:v.opened,expires:v.expires,
    ...(v.defenseFront?{defenseFront:v.defenseFront}:{}),...(v.externalWar?{externalWar:true}:{}),proposer:piN(v.proposer),target:piN(v.target),sponsor:piN(v.sponsor),yes:(v.yes||[]).map(piN),no:(v.no||[]).map(piN),...(Array.isArray(v.eligible)?{eligible:v.eligible.map(piN)}:{}),
    ...(v.ballotSnapshot?{ballotSnapshot:{mode:v.ballotSnapshot.mode,modern:!!v.ballotSnapshot.modern,source:v.ballotSnapshot.source,weights:remapKeys(v.ballotSnapshot.weights||{})}}:{})};
  const agendaRow=r=>({...J(r),by:piN(r.by),options:{...J(r.options),...(Number.isInteger(r.options.target)?{target:piN(r.options.target)}:{}),...(Number.isInteger(r.options.sponsor)?{sponsor:piN(r.options.sponsor)}:{}),...(Number.isInteger(r.options.applicant)?{applicant:piN(r.options.applicant)}:{})}});
  const inv=x=>x&&{expires:x.expires,by:piN(x.by),terms:x.terms,...(x.admission==='vote'?{admission:'vote'}:{})};
  const feds=(G.feds||[]).filter(f=>f.members.some(m=>m===meId||contacted(m))||(f.invites&&f.invites[meId])).map(f=>{
    const member=f.members.includes(meId),invites={},adm={};
    if(member)for(const [id,x] of Object.entries(f.invites||{}))invites[piN(+id)]=inv(x);else if(f.invites&&f.invites[meId])invites[0]=inv(f.invites[meId]);
    for(const [tok,row] of Object.entries(f.admissionResults||{}))if(row&&row.target===meId)adm[tok]={...J(row),target:0,...(Number.isInteger(row.by)?{by:piN(row.by)}:{})};
    const lv=member&&f.lastVote?{id:f.lastVote.id,law:f.lastVote.law,kind:f.lastVote.kind,passed:!!f.lastVote.passed,day:f.lastVote.day,why:f.lastVote.why,rule:f.lastVote.rule,
      yes:Array.isArray(f.lastVote.yes)?f.lastVote.yes.map(piN):f.lastVote.yes,no:Array.isArray(f.lastVote.no)?f.lastVote.no.map(piN):f.lastVote.no,abstain:Array.isArray(f.lastVote.abstain)?f.lastVote.abstain.map(piN):f.lastVote.abstain}:null;
    return {id:f.id,name:f.name,type:f.type,charter:J(f.charter),leader:piN(f.leader),founder:piN(f.founder),members:f.members.map(piN),laws:J(f.laws)||{},fund:member?{ala:+(f.fund&&f.fund.ala)||0,ene:+(f.fund&&f.fund.ene)||0}:{ala:0,ene:0},treasury:0,...(member&&typeof fedFleetLedger==='function'?{fundView:fundView(f)}:{}),
      founded:f.founded,typeSince:f.typeSince,dutySince:{defense:0,offense:0},invites,decisions:member?decs(f.decisions):{},dutyConsent:{},cohesion:f.cohesion,nextVote:f.nextVote,politicsVersion:f.politicsVersion,
      ...(f.agenda&&(member||f.agenda.items.some(r=>r.by===meId)||f.agenda.history.some(r=>r.by===meId))?{agenda:{v:1,next:f.agenda.next,...(f.agenda.emergencyStreak!==undefined?{emergencyStreak:f.agenda.emergencyStreak}:{}),items:fedAgendaOrder(f).filter(r=>member||r.by===meId).map(r=>({...agendaRow(r),position:fedAgendaOrder(f).indexOf(r)+1})),history:f.agenda.history.filter(r=>member||r.by===meId).map(agendaRow)}}:{}),
      vote:member?vote(f.vote)||null:null,lastVote:lv,...(Object.keys(adm).length?{admissionResults:adm}:{})};});
  /* BETA-FED-FLEET.0: üyeye kendi federasyonunun GERÇEK fonu ve host'un hesapladığı donanma defteri (gemi / kuyruk / sınır / tahmini bakım /
     aylık sipariş hakkı). Üye olmayana gitmez; katkı kaydı (f.contrib) ve siparişlerin tersane konumları hiç gitmez. */
  function fundView(f){const L=fedFleetLedger(f);return {ships:L.ships,fleets:L.fleets,queued:L.queued,cap:L.cap,upkeep:{ene:L.upkeep.ene,ala:L.upkeep.ala},monthUsed:!!L.monthUsed,reserveMonths:L.reserveMonths,orders:(L.orders||[]).map(o=>({cls:o.cls,left:o.left,cost:o.cost}))};}
  /* MP.6.4: federasyonun kabul edilmiş savaş kararları üyeye (gerçek STARS "uygula" düğmesi); kimlikler numaralandırılır */
  function decs(d){const o={};for(const [k,x] of Object.entries(d||{})){if(!x)continue;o[k]={...J(x),...(x.externalWar?{externalWar:true}:{}),sponsor:piN(x.sponsor),target:piN(x.target),by:piN(x.by),approved:(x.approved||[]).map(piN),...(Array.isArray(x.joined)?{joined:x.joined.map(piN)}:{}),...(Array.isArray(x.blocked)?{blocked:x.blocked.map(b=>({...b,id:piN(b.id)}))}:{})};}return o;}
  /* ---- kök ---- */
  const cfg={...J(G.cfg),seed:o.cosmeticSeed|0,name:me.name,race:me.race,look:me.look,physio:me.physio,sigil:me.sigil,ethics:J(me.ethics),civics:J(me.civics),
    origin:me.origin,monoRes:me.monoRes,mizac:me.mizac,traits:J(me.traits),color:me.col,portraitVariant:me.portraitVariant||0};
  /* MP.6.1: ekonomi geçmişi — yalnız misafirin KENDİ satırı (devlet 0 olarak); başka devletlerin defteri girmez */
  const EH=G.economyHistory,row=EH&&EH.empires&&EH.empires[meId];
  const economyHistory=row?{v:EH.v,started:EH.started,lastClosed:EH.lastClosed,next:EH.next,empires:{0:{...J(row),events:J(row.events.slice(-Math.max(EH_EVENTS,row.events.filter(x=>x.day>G.day-30).length))).map(x=>{if(x.link?.soz)x.link.soz[0]=piN(x.link.soz[0]);return x;})}}}:undefined;   // son EH_EVENTS olay (boyut); SAHA-MATERYAL-KABUL2: 30 günlük özet (resourceSummary) host ile aynı kalsın diye son 30 günün hepsi (≤192)
  /* MP.6.4: oyuncuya özel haberler (host'ta o oyuncunun bakışıyla süzülmüş; host'un haber listesi girmez) — motorun Save8 haber biçimi */
  const nw=Array.isArray(o.news)?o.news.map(r=>{
    const row={...J(r),empires:(r.empires||[]).map(x=>({id:pi(x.id),name:x.name}))};
    const id=+(/^war-(?:front|end):(\d+)$/.exec(r.key||'')?.[1]||0),f=id&&(G.warLedger?.fronts||[]).find(x=>x.id===id);
    const report=f&&warNewsReport(me,f.id);
    if(report)row.warStatus={...report,sponsor:piN(report.sponsor),sides:report.sides.map(pi),actor:piN(report.actor),parties:report.parties.map(x=>({...x,id:pi(x.id)})),participants:report.participants.map(x=>({...x,id:pi(x.id)})),openingParticipants:report.openingParticipants.map(x=>({...x,id:pi(x.id)})),activeParticipants:report.activeParticipants.map(x=>({...x,id:pi(x.id)})),goals:report.goals.map(x=>({...x,by:pi(x.by)})),fronts:report.fronts.map(x=>({...x,sides:x.sides.map(pi)})),progress:report.progress.map(x=>({...x,from:pi(x.from),to:pi(x.to)}))};
    return row;
  }):[];
  const news={v:1,next:nw.reduce((n,r)=>Math.max(n,r.id+1),1),hiddenNext:1,records:nw,hidden:[]};
  /* MP.7.3: Galaktik Konsey — kamu kurumu (tek oyunculuda oyuncu üyeliği ve oylamayı görür); kimlikler π ile. Kampanya rüşvetinin yönü /
     gücü ve şantajın yönü gitmez (yalnız "bu üyeye teklif yapıldı" kilidi, motorun kendi düğme kuralı için); temassız devletin konuşması gitmez. */
  const cc=G.council,council=!cc||cc.dead?null:(()=>{const m=a=>(a||[]).filter(Number.isInteger).map(piN),cv=cc.vote,cp=cc.campaign;
    return {name:cc.name,founder:piN(cc.founder),members:m(cc.members),laws:J(cc.laws||{}),targeted:Object.fromEntries(Object.entries(cc.targeted||{}).map(([k,v])=>[k,piN(v)])),
      treasury:cc.treasury||0,president:piN(cc.president),...(cc.permanent!==undefined&&cc.permanent!==null?{permanent:piN(cc.permanent)}:{}),terms:remapKeys(cc.terms||{}),
      termAge:cc.termAge|0,voteIn:cc.voteIn,dead:false,byConvention:!!cc.byConvention,...(Number.isFinite(cc.born)?{born:cc.born}:{}),firstLaw:cc.firstLaw||null,pariahs:remapKeys(cc.pariahs||{}),
      agenda:(cc.agenda||[]).map(a=>({key:a.key,backers:m(a.backers),age:a.age|0,target:piN(a.target),by:piN(a.by)})),
      vote:cv?{key:cv.key,...(Number.isFinite(cv.opened)?{opened:cv.opened}:{}),target:piN(cv.target),yes:m(cv.yes),no:m(cv.no),speeches:(cv.speeches||[]).filter(x=>contacted(x.id)).map(x=>({...J(x),id:piN(x.id)})),done:!!cv.done,age:cv.age|0,sponsor:piN(cv.sponsor)}:null,
      lastVote:cc.lastVote?{key:cc.lastVote.key,target:piN(cc.lastVote.target),appliedTarget:piN(cc.lastVote.appliedTarget),opened:cc.lastVote.opened,ended:cc.lastVote.ended,yes:m(cc.lastVote.yes),no:m(cc.lastVote.no),passed:!!cc.lastVote.passed,expired:!!cc.lastVote.expired,weight:J(cc.lastVote.weight),eventKey:cc.lastVote.eventKey}:null,
      campaign:cp?{key:cp.key,sponsor:piN(cp.sponsor),left:cp.left,bribed:Object.fromEntries(Object.keys(cp.bribed||{}).map(k=>[pi(+k),1])),
        blackmailed:(cp.blackmailed||[]).map(b=>({id:piN(b&&b.id!==undefined?b.id:b),yon:0})),agenda:null,target:piN(cp.target),...(cp.hedefId!==undefined?{hedefId:piN(cp.hedefId)}:{}),byPlayer:cp.sponsor===meId}:null};})();
  /* Konsey çağrısı: kurucu kendi çağrısının bütün yanıtlarını, davetli yalnız kendi yanıtını görür */
  const cncCalls=(G.cncCalls||[]).filter(c=>c.by===meId||councilCallLive(c)&&c.ans[meId]!==undefined).map(c=>({by:c.by<0?-1:piN(c.by),at:c.at,until:c.until,ans:c.by===meId?remapKeys(c.ans):{0:c.ans[meId]},...(c.x?{x:1}:{}),...(c.n?{n:c.n}:{})}));
  const construction=RemoteConstruction.empty(),tasks=Object.values(G.construction?.queues||{}).flat().filter(t=>t.empire===meId),pool=(G.construction?.pool||[]).filter(t=>t.empire===meId),history=(G.construction?.history||[]).filter(t=>t.empire===meId).slice(-128);
  for(const t of tasks)(construction.queues[t.fleet]||(construction.queues[t.fleet]=[])).push({...J(t),empire:0});if(pool.length)construction.pool=pool.map(t=>({...J(t),empire:0}));construction.history=history.map(t=>({...J(t),empire:0}));construction.next=Math.max(0,...tasks.map(t=>t.id),...pool.map(t=>t.id),...history.map(t=>t.id))+1;
  const commerce=Commerce.empty(),personal=G.commerce?.contracts.filter(c=>(c.a===meId||c.b===meId)&&c.legs.every(l=>known.has(l.source)&&known.has(l.target)))||[];
  const ids=new Set(personal.map(c=>c.id));
  for(const c of personal)commerce.contracts.push({...J(c),...(c.imt?{imt:[piN(c.imt[0]),c.imt[1]]}:{}),signature:'',a:piN(c.a),b:piN(c.b),legs:c.legs.map(l=>({...J(l),e:piN(l.e),to:piN(l.to)}))});
  for(const v of G.commerce?.convoys||[])if(v.firma?v.e===meId:(v.kredi?v.e===meId||v.to===meId:ids.has(v.contract))&&v.route.every(id=>known.has(id))){
    commerce.convoys.push({...J(v),e:piN(v.e),to:piN(v.to),...(v.kredi?{kredi:[piN(v.kredi[0]),...v.kredi.slice(1)]}:{}),attackers:[],history:[]});
  }
  commerce.nextContract=Math.max(0,...ids)+1;
  commerce.nextConvoy=Math.max(0,...commerce.convoys.map(v=>v.id))+1;
  if(G.commerce?.stats[meId])commerce.stats[0]=J(G.commerce.stats[meId]);
  /* TİCARET-SON-EKSİKLER.0: çok taraflı transit talepleri yalnız TARAF olana (talep eden, liman sahibi, taşıyıcı); kimlikler π ile.
     AI talebinin düzenli sözleşme şartları (iki AI'nın miktarları) gitmez, yalnız "sözleşme de imzalanacak" bilgisi (trade:1). */
  const tx=(G.commerce?.transit||[]).filter(t=>t.by===meId||Commerce.transitParties(t).includes(meId));
  if(tx.length){commerce.transit=tx.map(t=>{const x={id:t.id,by:piN(t.by),a:piN(t.a),b:piN(t.b),source:t.source,target:t.target,born:t.born,until:t.until,st:t.st,why:t.why,
    legs:t.legs.map(l=>({o:piN(l.o),c:piN(l.c),pay:l.pay,...(l.s!==undefined&&known.has(l.s)?{s:l.s}:{}),...(l.skip?{skip:1}:{})})),votes:Object.fromEntries(Object.entries(t.votes).map(([k,v])=>[String(piN(+k)),v]))};
    if(t.done!==undefined)x.done=t.done;if(t.term)x.term=t.term;if(t.renew)x.renew={end:t.renew.end};if(t.terms)x.trade=1;return x;});commerce.nextTransit=Math.max(...tx.map(t=>t.id))+1;}
  const battles=[];
  for(const s of G.sys){
    const ownDamage=s.owner===meId?validOrbitDamage(s,s.orbitDamage):null;
    if(!known.has(s.id)||!s.battleReport&&!s._battleExchanges&&s.orbitHeld!==meId&&!ownDamage)continue;
    const r=validBattleReport(battleReportSource(s,meId));
    const other=r&&(r.a===meId?r.b:r.a);
    const rec={i:s.id};
    if(r&&contacted(other)){
      rec.br={...r,a:piN(r.a),b:piN(r.b),winner:r.winner===null?null:piN(r.winner)};
      if(!r.done&&s.cr>0)rec.cr=s.cr;
    }
    if(s.orbitHeld===meId&&visible.has(s.id))rec.oh=0;
    if(ownDamage)rec.od=ownDamage;
    if(rec.br||rec.oh===0||rec.od)battles.push(rec);
  }
  return {v:8,...(G.portals?.length?{portals:J(G.portals)}:{}),commerce,fleetJournal:(cleanFleetJournal(G.fleetJournal)||[]).filter(r=>r.owner===meId).slice(-32).map(r=>({...r,owner:0,wars:r.wars.map(piN)})),construction,mpVisible:[...visible],cfg,day:G.day,year:G.year,month:G.month,seed:o.cosmeticSeed|0,rs:1,log:J(o.log||[]),news,...(economyHistory?{economyHistory}:{}),...(battles.length?{simulation:{systems:battles}}:{}),W:G.W,H:G.H,
    world:{...(cncCalls.length?{cncCalls}:{}),...(G.fedFounding?.proposals.some(p=>p.members.includes(meId))?{fedFounding:{v:1,next:Math.max(...G.fedFounding.proposals.filter(p=>p.members.includes(meId)).map(p=>p.id))+1,proposals:G.fedFounding.proposals.filter(p=>p.members.includes(meId)).map(p=>({...fedFoundProjectEdits(p,meId,piN),id:p.id,type:p.type,ballot:p.ballot,opened:p.opened,expires:p.expires,status:p.status,...(Number.isFinite(p.finished)?{finished:p.finished}:{}),...(Number.isInteger(p.fid)?{fid:p.fid}:{}),...(p.why?{why:p.by===meId?String(p.why).slice(0,600):'Kurucu veya ortakların kuruluş koşulları değişti'}:{}),by:piN(p.by),members:p.members.map(piN),replies:Object.fromEntries(Object.entries(p.replies).map(([id,r])=>[piN(+id),{...r,terms:r.terms===fedFoundTerms(p)?fedFoundTerms({...p,members:p.members.map(piN)}):'',why:+id===meId||p.by===meId?r.why:'Karar kaydedildi'}]))}))}}:{}),memAge:G.memAge,cncAge:G.cncAge,council,feds,fedUid:G.fedUid,friction:{},rebelAlliance:null,megaWatch:[],sandbox:false},
    sys,emps,fl,nf:G.nextFleet};
}
/* MP.6.1 ekonomi geçmişi farkı: olay ve ay listeleri yalnız sona eklenir, en eskiler baştan düşer → {drop, add};
   satırın diğer alanları ve üst alanlar bütün. Tam liste yalnız bu düzen bozulursa gider. */
function seqDiff(a,b,key){const S=JSON.stringify,first=b.length?b[0][key]:null,i=first===null?a.length:a.findIndex(x=>x[key]===first);
  if(i<0)return {all:b};const keep=a.slice(i);if(S(keep)!==S(b.slice(0,keep.length)))return {all:b};
  return i||b.length>keep.length?{drop:i,add:b.slice(keep.length)}:null;}
const seqApply=(a,d)=>d.all?d.all:a.slice(d.drop).concat(d.add);
function ehDiff(a,b){const S=JSON.stringify,ra=a.empires[0],rb=b.empires[0];if(!ra||!rb)return S(a)===S(b)?null:{all:b};
  const d={};for(const k of ['v','started','lastClosed','next'])if(a[k]!==b[k])(d.top=d.top||{})[k]=b[k];
  for(const k of Object.keys(rb))if(k!=='events'&&k!=='months'&&S(ra[k])!==S(rb[k]))(d.row=d.row||{})[k]=rb[k];
  const ev=seqDiff(ra.events,rb.events,'id'),mo=seqDiff(ra.months,rb.months,'start');if(ev)d.ev=ev;if(mo)d.mo=mo;
  return Object.keys(d).length?d:null;}
function ehApply(m,d){if(d.all){m.economyHistory=d.all;return;}const x=m.economyHistory,r=x.empires[0];Object.assign(x,d.top||{});Object.assign(r,d.row||{});
  if(d.ev)r.events=seqApply(r.events,d.ev);if(d.mo)r.months=seqApply(r.months,d.mo);}
/* ayna farkı: üst alanlar bütün, sys/emps sıra, fl kimlik ile */
function diff(a,b){
  const ops={};const S=JSON.stringify;
  for(const k of Object.keys(b)){
    if(k==='sys'||k==='emps'){const up={};b[k].forEach((x,i)=>{if(k==='emps'&&!i&&x.mpSoz){const {mpSoz:n,...p}=x,{mpSoz:o,...q}=a[k][0]||{},d=sozDiff(o,n);if(S(p)!==S(q))up[0]=p;if(d)ops.soz=d;}else if(S(x)!==S(a[k][i]))up[i]=x;});if(Object.keys(up).length)(ops.idx=ops.idx||{})[k]=up;}
    else if(k==='fl'){const am=new Map(a.fl.map(f=>[f.id,S(f)])),up=[],bm=new Set();for(const f of b.fl){bm.add(f.id);if(am.get(f.id)!==S(f))up.push(f);}
      const rm=a.fl.filter(f=>!bm.has(f.id)).map(f=>f.id);if(up.length||rm.length)ops.fl={up,rm,order:b.fl.map(f=>f.id)};}
    else if(k==='economyHistory'&&a[k]&&b[k]){const d=ehDiff(a[k],b[k]);if(d)ops.eh=d;}
    else if(S(a[k])!==S(b[k]))(ops.set=ops.set||{})[k]=b[k];
  }
  if(a.simulation&&!b.simulation)(ops.set=ops.set||{}).simulation=null;
  return ops;
}
function apply(m,ops){
  for(const [k,v] of Object.entries(ops.set||{}))m[k]=v;
  if(ops.eh)ehApply(m,ops.eh);
  for(const [k,up] of Object.entries(ops.idx||{}))for(const [i,x] of Object.entries(up)){const s=k==='emps'&&i==='0'&&m[k][0]?.mpSoz;m[k][+i]=s?{...x,mpSoz:s}:x;}
  if(ops.soz){const {mpSoz:o,...x}=m.emps[0];m.emps[0]={...x,mpSoz:sozApply(o,ops.soz)};}
  if(ops.fl){const by=new Map(m.fl.map(f=>[f.id,f]));for(const f of ops.fl.up)by.set(f.id,f);for(const id of ops.fl.rm)by.delete(id);m.fl=ops.fl.order.map(id=>by.get(id)).filter(Boolean);}
  return m;
}
root.StarsMirror={build,diff,apply};
})(typeof globalThis!=='undefined'?globalThis:this);
