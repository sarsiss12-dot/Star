'use strict';
/* STARS MP.6 / MP.6.1 — misafir telefonda GERÇEK STARS arayüzü.
   Bu sayfa tek oyunculu oyunla aynı index.html'dir (aynı 19 runtime dosyası, aynı harita/menü/panel kodu). Fark:
   - Dünya host'tan gelen "ayna dünya"dır (research/mp6/mirror.js): yetkiye göre süzülmüş, misafirin devleti 0 numaralı.
     Motorun kendi deserialize()'ı kurar. Misafir SİMÜLASYON YÜRÜTMEZ: yerel hız hep 0, tik yok.
   - Eylemler host'a gider. Üç yol:
     1. Motor eylem işlevleri (orderMove, queueBuilding, queueShip, queueDemolish, cancelBuild, setFocus, researchTarget,
        setResearchMode, federasyon ve vasallık işlevleri) MP komutuna çevrilir: gerçek STARS penceresi, onayı ve uyarıları
        olduğu gibi çalışır; dünyayı değiştiren son çağrı host'a gider.
     2. Dünyayı doğrudan değiştiren düğmeler (dur, duruş, böl/birleştir, otomatik keşif, kolonileştir, hız) UI.act
        kapısında MP komutuna çevrilir.
     3. Gerçek gelen kutusu (DiplomaticInbox) kararları MP komutuna çevrilir; MP.3 insan/AI teklifleri gerçek gelen kutusuna girer.
     Desteklenmeyen eylemler soluk görünür, dokununca açık uyarı verir. Yerelde kalan bir değişiklik bir sonraki aynada
     host'un gerçeğiyle ezilir; host'a yalnız MP komutu ulaşır ve host kendi kurallarıyla denetler.
   - MP.6.1: bir STARS penceresi açıkken gelen ayna bekletilir (tek oyunculu oyunda pencere açıkken dünya değişmez; onay
     pencereleri dünyanın kimliğini denetler). Pencere kapanınca uygulanır. Komutlar beklemeden gider.
   - Lobi ve bağlantı join.js'tedir (aynı modül); bu dosya oyun ekranını gerçek arayüzle değiştirir. */
(function(){
const doc=document;
/* MP.8.6 NEBULA PIXELS — guest-only, one bounded deterministic texture; fresh canvas per load. */
(()=>{
 const build=ART.nebula;let cached=null;
 ART.nebula=function(seed,w,h){
  const eligible=Number.isSafeInteger(seed)&&Number.isSafeInteger(w)&&Number.isSafeInteger(h)&&w>0&&h>0&&w*h<=65536;
  if(eligible&&cached&&cached.seed===seed&&cached.w===w&&cached.h===h){
   try{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.putImageData(cached.pixels,0,0);return c;}
   catch{cached=null;} // A fresh original build remains the fallback on canvas/context failure.
  }
  const c=build.apply(this,arguments);cached=null;
  if(eligible)try{cached={seed,w,h,pixels:c.getContext('2d').getImageData(0,0,w,h)};}catch{}
  return c;
 };
})();
/* END MP.8.6 NEBULA PIXELS */

/* join.js lobisi için katman (oyun başlayınca gizlenir) */
const ov=doc.createElement('div');ov.id='mp6App';ov.className='mp1-overlay mp6-join';ov.innerHTML='<div class="mp1-status">Yükleniyor…</div>';
(doc.body||doc.documentElement).appendChild(ov);

const S={swiped:new Set(),decWait:new Map(),warQuote:{},warOpts:{},pendingWar:null,counter:null,J:null,mirror:null,rev:0,timer:null,building:false,started:false,on:false,lastBuild:0,minGap:600,uiSent:false,seenResults:0,hostSpd:0,held:0,
  stats:{mirrors:0,deltas:0,bytes:0,builds:0,buildMs:[],resyncs:0,held:0,blocked:{},sent:{},speedMsgs:0},
  /* MP.7: oyun başlangıcı durum makinesi — her aşama yalnız gerçek olay olunca tamamlanır; eksik veri sınırlı geri çekilmeyle
     yeniden istenir (sonsuz bekleme ya da hızlı döngü yok); hata nedeni oyun verisi/jeton/oda anahtarı içermez */
  boot:{since:0,stage:null,tries:0,next:0,fails:0,err:'',failed:false,log:[]},
  /* MP-P0 eşitleme bekçisi: bağlantı açık görünürken dünya gelmiyor / uygulanmıyor durumunun algılanması ve güvenli kurtarma */
  sync:{note:'',why:'',since:0,asks:0,nextAsk:0,pulse:null,pulseAt:0,crash:0,lastErr:'',applyAt:0,recov:0,reconnects:0,log:[]},pend:new Map(),
  /* MP-P0-DESYNC1: "dünya güncel değil" durumu — alınan ayna motorca kurulamadı (doğrulama reddi / istisna). Son geçerli dünya ekranda kalır,
     dünyayı değiştiren yeni emirler engellenir, TAM ayna sınırlı sayıda istenir; aynı nedenle tekrar tekrar reddedilirse istek durur,
     oyuncuya neden + YENİDEN EŞİTLE + TANIYI KOPYALA gösterilir. Yalnız bu misafirin yetkili aynası istenir; host ve öteki misafirler etkilenmez. */
  desync:{on:false,since:0,reason:null,rejRev:0,rejFull:false,good:{rev:0,world:0,day:0,at:0},fulls:0,same:0,lastCode:'',asks:0,nextAsk:0,askAt:0,gaveUp:false,reconnected:false,manualAt:0,
    tryAt:0,total:0,episodes:0,recoveredAt:0,lastRecoveryMs:0,maxRecoveryMs:0},acks:[]};

/* Presentation-only interpolation: no prediction, no simulation writes, bounded to actual received positions. */
const motion={rows:new Map(),at:0,
 point(f,now=performance.now()){const r=this.rows.get(f.id);if(!r||!f.mv||f.combat||now-r.at>3500)return {x:f.x,y:f.y};const t=Math.max(0,Math.min(1,(now-r.at)/r.duration));return {x:r.x+(r.toX-r.x)*t,y:r.y+(r.toY-r.y)*t};},
 accept(fleets,reset=false,now=performance.now()){
  const gap=this.at?Math.max(100,Math.min(3000,now-this.at)):700,next=new Map();
  for(const f of fleets){if(!f.mv||f.combat)continue;const signature=f.e+':'+f.mv.from+':'+f.mv.to,old=this.rows.get(f.id),same=!reset&&old?.signature===signature;
   const p=same?this.point({...f,x:old.toX,y:old.toY},now):{x:f.x,y:f.y};next.set(f.id,{signature,x:p.x,y:p.y,toX:f.x,toY:f.y,at:now,duration:gap});
  }this.rows=next;this.at=now;
 },clear(){this.rows.clear();this.at=0;}
};
S.motion=motion;
const fleetPoint0=View.fleetPoint.bind(View);View.fleetPoint=function(f){if(!S.on)return fleetPoint0(f);if(!S.J?.ws||S.J.ws.readyState!==1||!S.J.hostOnline||S.hostSpd===0){motion.clear();return fleetPoint0(f);}return motion.point(f);};

const noticePrefs={namespace:null,keys:new Set(),ready:false,promise:null};
function loadNoticePrefs(){
 const join=S.J||window.MP1Join;
 const namespace=join?.saveId&&'mp:fed-results:'+join.saveId+':'+join.empireId;
 if(!namespace)return true;if(noticePrefs.namespace!==namespace){noticePrefs.namespace=namespace;S.resolvedChoices=new Set();S.swiped.clear();noticePrefs.ready=false;noticePrefs.promise=null;noticePrefs.keys=new Set();}
 if(noticePrefs.ready)return true;
 if(!noticePrefs.promise)noticePrefs.promise=(async()=>{try{const raw=await storeGet(namespace),keys=JSON.parse(raw||'[]');if(noticePrefs.namespace===namespace&&Array.isArray(keys))for(const k of keys.slice(-192))if(typeof k==='string')noticePrefs.keys.add(k);
   /* MP-FIELD-FIX.0: kaydırılarak kapatılan kartlar kayıt + devlet ad alanında kalıcı (sayfa yenilenince / Android arka plan dönüşünde / kayıttan yeni odada geri gelmez) */
   const sw=JSON.parse(await storeGet(swipedKey(namespace))||'[]');if(noticePrefs.namespace===namespace&&Array.isArray(sw))for(const k of sw.slice(-192))if(typeof k==='string')S.swiped.add(k);}catch{}finally{if(noticePrefs.namespace===namespace)noticePrefs.ready=true;}})();
 return false;
}
const swipedKey=ns=>ns.replace('mp:fed-results:','mp:swiped:');
function saveSwiped(){if(!noticePrefs.namespace)return;while(S.swiped.size>192)S.swiped.delete(S.swiped.values().next().value);Promise.resolve(storeSet(swipedKey(noticePrefs.namespace),JSON.stringify([...S.swiped]))).catch(()=>{});}
function restoreObservation(m){
 if(!m||!G.p)return;G.vis=new Set(m.mpVisible||[]);G._sensorVision=new Map();G._shareVisSet=null;
 G.p.mapHabitats=JSON.parse(JSON.stringify(m.emps?.[0]?.mapHabitats||{}));
}
  const resultSeen0=UI.fedResultSeen.bind(UI);UI.fedResultSeen=function(key){
    if(!S.on&&!S.building)return resultSeen0(key);const seen=noticePrefs.keys.has(key);noticePrefs.keys.add(key);if(noticePrefs.keys.size>192)noticePrefs.keys.delete(noticePrefs.keys.values().next().value);
    if(!seen&&noticePrefs.namespace)Promise.resolve(storeSet(noticePrefs.namespace,JSON.stringify([...noticePrefs.keys]))).catch(()=>{});return seen;
  };

/* ---- 1. eylem kapısı ---- */
/* Yalnız görünüm/gezinme (dünyayı değiştirmeyen) eylemler yerelde çalışır. MP.6.1: arşiv/gelen kutusu görünümleri, anlaşma,
   vasallık ve federasyon taslak ekranları da görünümdür (gönderim motor işlevinde MP komutuna çevrilir). */
const VIEW=new Set(['dealSupport','dealSupportPick','coalPick','coalPickAll','coalBulkAll','coalBulkPick','coalBulkSend','coalBulkBack','coalFedInvite','coalTerms','coalTermsDone','coalAmt','coalPassage','coalEdit','coalReply','coalWithdraw','coalSend','coalLaunch','coalSave','coalCancel','coalOthersFold','coalAlliesFold','warCenter','warCenterTab','warCenterDetail','warCenterAsk','warCenterAskAll','warCenterBulk','warCenterBulkPick','warCenterBulkAmt','warCenterBulkSend','warCenterBulkBack','warCenterAskFed','warCenterSupport','warCenterCompose','warCenterPeace','warPrepare','warPreparation','warPrepareInvite','warPrepareCompose','warPrepareLaunchAsk','warPrepareLaunch','warPrepareWithdraw','colonies','colonySelect','colonyMap','colonySort','colonyDetails','borderDiplo','noteOptions','noteChoice','activeWars','activeWarDiplo','noteQuick','noteSwipe','tab','full','cameraReset','cameraFocus','home','fit','topStatus','diploPane','globalPane','advClose','advShow','advNever','planetFold',
  'radarTog','fleetNamesToggle','grpTog','fedLinksToggle','allyLinksToggle','warLinksToggle','logiToggle','mapMode','bgTog','diploView','diploPick',
  'diploRelation','diploNav','diploFilter','bmPick','bmCancel','vsCurrent','vsInspect','vsType','vsEdit','vsBack','fleetFilter','fedTab','fedMember',
  'closeFed','closeDeal','closeMarket','closeDiplo','memTog','intelView','intelGroup','upInfo','crisInfo','selsys','selfleet','fleetQuickPin','fleetQuickSelect','route','fedPane',
  'scienceTab','scienceNode','scienceFocus','scienceFilter','scienceMode','scienceQueue','scienceRoute','scienceMove','scienceRemove','scienceZoom',
  'tech','build','sInfo','bInfo','showEv','minModal','restoreModal','openNote','instNote','instDecide','closem','marketPane','mktSel','mute','save','diagShow','opLogMenu',
  /* MP.6.1 — görünüm / taslak */
  'commercePortal','cargoPortalSet','dealPortal','giftPortal','commerce','commerceConvoys','commerceNew','commerceRareShow','commercePropose','commerceConvoy','commerceLocate','commercePort','convoyToggle','strategicMapToggle',   /* TİCARET-AĞI.0 (Codex) */
  'portPickStep','portPickDone','portPickCancel','portPickToggle','portPickForm','portPickFormAuto','portPickDeal','portPickDealAuto','portPickGift','portPickGiftAuto','hdOn','hdOff',   /* LİMAN-HARİTA-SEÇİM.0: harita liman seçimi yerel görünüm + taslak; karar host'ta */
  'commerceTransit','transitVote','transitCancel','transitAsk','transitRenewBatch','transitRenewAsk','transitExtend','commerceRevoke',   /* TİCARET-SON-EKSİKLER.0: Commerce.transit* / revokePortTransit sarmalayıcıları host komutuna iner */
  'cultureOpen','cultureTree','cultureNode','cultureAsk','cultureCancel','cultureBuy','cultureModule','cultureSurvey','cultureGroup','culturePick','cultureOp','cultureEdit','cultureEditOpen','cultureMore','sozRecord','portalPref','portalPick','portalPickCancel','portalReview','portalOpen','portalShow','portalAbort','portalGo',   /* KÜLTÜR-V3-ÇEKİRDEK: görünüm + sarmalanan motor çağrıları */
  'news','shipmentsNews','noteStashAll','bigEmblemsToggle','relayLinksToggle','dealHelp','dealHelpPick','dealCargoMode',   /* SAHA-ENTEGRE.0: büyük armalar yerel görünüm (kapı engelliyordu) */
  'newsContext','newsReturn','diplomaticInbox','newsDetail','newsEmpire','newsLocation','newsPin','newsUnread','newsPinned','newsReadAll','archiveMore','diplomaticRecord','defenseLayer','defensePage',
  'inboxEmpire','inboxReturn','inboxFederation','deal','dealAdd','dealRm','dealPledgeDays','dealDiscard','dealBack','peace','vsOpen','vsCancel','vsCounter','fedBallot',
  'fedVoteYes','fedVoteNo','fedVoteNow','fedFoundType','fedFoundSelect','fedFoundEdit','fedFoundEditStop','fedFoundUpdate','fedFoundStart','fedFoundReply','fedFoundCancel','fedFoundFinish',
  /* MP.6.1 — motor işlevi MP komutuna çevrilen gerçek düğmeler */
  'sendhere','ship','fedShip','focus','cancelBuild','demolish','foundFed','fedDipInvite','fedDipRequest','fedMotion','fedInviteAccept','fedInviteReject',
  'fedLawPropose','fedLawRepeal','fedAgendaWithdraw','fedLeave','vsSend','vsReply','dealSend',
  /* MP.6.2 — savaş ve ikili siyaset: gerçek pencere açılır, son çağrı MP komutuna iner */
  'war','ally','allyInvite','pact','dealPact','endAlliance','unpact','revokePortTransit','embargo','unembargo','gift',   /* MP-DEAL-SYS.0: allyInvite → UI.mpQuickOffer (offer) */
  'quickTreaty','quickTreatyCond',   /* MP-DIPLO5 NF-4: tek dokunuş Saldırmazlık / Ticaret / Geçiş → UI.mpQuickOffer; Şartlı Teklif… masa */
  /* BETA-WAR-GOALS.0 — hedef/tür seçimi ve müzakere taslağı görünümdür; önizleme host'un warQuote'u, son çağrı 'war' / 'offer' */
  'setwg','wgTarget','wgVtype','wgVwar','wgMore','wgPrev','wgAll','wgClear','wgMap','claimDone','claimCancel','dealVassal','dealPromise','dealFedPeace','fedWarOpen','fwTarget','fwGoal','fwPropose',
  /* MP.6.3 — ortak savaş paylaşımı penceresi (taslak/oy/uygula düğmeleri _hook; son çağrılar MP komutuna iner) */
  'shareOpen',
  /* MP.6.3 — federasyon kararları ve bağımsızlık desteği: motor işlevi MP komutuna iner */
  'fedExecute','fedGrant','supIndep',
  /* MP.6.4 — casusluk: ağ, standart operasyonlar (onay ekranı → host), özel operasyonlar; son çağrılar MP komutuna iner */
  'internalColonyGo','internalRisk','crisisManage','internalPolicyAsk','internalPolicyGo','spyTargetSet','intelCategory','spy','spySel','spyOpen','spyClear','ops','opDone','runop','opAsk','opGo','saboPick','saboCancel','saboGo','incite','deepInv','ffTarget','ffPatsy','ffGo','stealTech',
  /* MP.6.4 — Galaktik Borsa (seçim görünüm, TAKAS ET → 'market') */
  'mktTrade','instantSelect','instantStep','instantFlip','instantCommit',
  /* P59-BORSA-İLAN.0 — ilan panosu: sekme / form / ± görünüm; karar düğmeleri UI.boardDo sarmalayıcısıyla 'board' host komutuna iner */
  'mktTab','mktHome','mktStep','mktQuick','mktBidOpen','mktCtrOpen','mktPost','mktBid','mktCounter','mktAccept','mktReject','mktReply','mktWithdraw','mktCancel',
  /* MP.6.4 — kalan filo / koloni işlemleri (motor işlevi MP komutuna iner) */
  'fleetRecovery','fleetRecoveryDo','reinf','shipmentMenu','shipmentApply','shipmentRetryAll','shipCancel','shipCancelAll','shipCancelConfirm','rallySysSet','rallySysClear','rallySysCancel','terraform','terra','habitat','ldrAssign','ldrHire',
  /* MP.7.1 — Ekonomi Merkezi görünüm eylemleri (runtime economy-ui.js UI.act sarmalayıcısında; kaynak seçimi, süzgeç, kendi sistemine / filosuna git) */
  'ecoPick','ecoFilter','ecoSystem','ecoFleet',
  /* MP.7.1 — salt gezinme: karşı teklif kartında "Düzenlemeye dön", eski diplomasi bağlantıları (ilişki / istihbarat sayfası) */
  'ctrBack','dTab',
  /* MP.7.2 — görünüm / pencere (yerel): elçi penceresi, filo bileşimi penceresi, ortak destek hazırlığı ve haritadan hedef seçimi,
     tekil gemi nişangâhı, eski toplanma düğmesi (yalnız bilgi), savaş bildirimi duraklatma tercihi, savaş raporunu gizleme */
  'envoy','compositionEdit','jointPrepare','jointChooseTarget','aimSet','aimCancel','rallySet','warPauseToggle','dismissBattleReport','gobattle',
  /* MP.7.2 — motor işlevi MP komutuna çevrilen gerçek düğmeler */
  'envoyTask','envoyRecall','compositionSave','compositionAuto','build2','orbitalShield','defenseRepair','defensePlan','fleetDefensePick','fleetDefenseSave','fleetDefenseClose','fleetDefensePause','fleetDefenseCancel','jointRequest','jointCancel','fedWarRequest','ultimatum','patronage',
  /* MP.7.3 — Galaktik Konsey (pencere / tasarı seçimi yerel; son çağrılar motor işlevi sarmalayıcısıyla host komutuna) */
  'cncPane','cncInvite','cncInviteStop','cncReply','cncJoinNote','dipHub','dipHubTab','billPick','bill','billTarget','cncFound','cncJoin','cncLeave','veto','permanent','throneBuild','reform','bribe','blackmail',
  /* MP.7.3 — siyasi entrikalar ve yıkıcı savaş (fısıltı seçimi, Panoptikon hedef kipi, onay pencereleri yerel) */
  'bmGo','fundSep','panoptRetarget','revolt','revoltConfirm','whisperMenu','whisperPick','whisperBlame','whisperGo','devour','devourConfirm','colFire',
  /* HABITAT-KÜLTÜR-HAZIRLIK.0 A1 — söküm onay penceresi yerel; SÖK → dismantleOrbitalStruct sarmalayıcısı → structDismantle */
  'orbDismantle']);
/* MP.6.1 — UI.act kapısında doğrudan MP komutuna çevrilen düğmeler (tek oyunculu kodları dünyayı yerelde değiştirir) */
const sel=()=>View.sel&&View.sel.e===0&&G.fleets.includes(View.sel)?View.sel:null;
const ACT={
  remoteBuild:x=>{S.remoteFleet=+x;ArchiveUI.build(+x);},
  remoteConfirm:()=>{const token=UI._constructionToken,fleet=S.remoteFleet,sys=+doc.getElementById('remoteTarget')?.value,key=doc.getElementById('remoteStructure')?.value,b=doc.getElementById('remoteConfirm');const cid=send({kind:'remoteBuild',fleet,sys,key});if(!cid)return;if(b)b.disabled=true;waits[cid]=res=>{toast(res.status==='ok'?'Host onayladı; kaynaklar inşa başladığında kesilir.':'Host reddetti: '+why(res),res.status!=='ok');if(res.status==='ok'){if(UI._constructionToken===token)UI.closeModal();}else if(b?.isConnected&&UI._constructionToken===token)b.disabled=false;};},
  remoteCancel:x=>{const[fleet,id]=String(x).split(':').map(Number);send({kind:'remoteCancel',fleet,id});},
  /* BETA-RIVAL-BLOCS.0 — koloni panelinden otomatik inşaat gemisi: gemiyi host seçer ve doğrular */
  autoBuild:x=>{const[sys,key]=String(x).split(':');const cid=send({kind:'remoteAuto',sys:+sys,key,queue:false});if(!cid)return;waits[cid]=res=>{const ok=res.status==='ok';UI._autoBuildMsg=ok?null:{sid:+sys,key,why:why(res),canQueue:/kuyruğa ekle/.test(why(res))};toast(ok?'Host gemiyi atadı; kaynaklar inşa başladığında bir kez kesilir.':'Host reddetti: '+why(res),!ok);};},
  autoBuildQueue:x=>{const[sys,key]=String(x).split(':');const cid=send({kind:'remoteAuto',sys:+sys,key,queue:true});if(!cid)return;waits[cid]=res=>{const ok=res.status==='ok';UI._autoBuildMsg=null;toast(ok?'Host görevi meşgul geminin kuyruğuna ekledi.':'Host reddetti: '+why(res),!ok);};},
  spd:x=>send({kind:'speed',value:+x|0}),
  stop:()=>{const f=sel();return f&&send({kind:'stop',fleet:f.id});},
  stance:()=>{const f=sel();return f&&send({kind:'stance',fleet:f.id});},
  merge:()=>{const f=sel();if(f&&typeof hasShipment==='function'&&hasShipment(f)){toast('Önce sevkiyatı iptal et',true);return false;}return f&&send({kind:'merge',fleet:f.id});},   /* MP-FIELD-FIX.0: tek oyunculu mergeFleets ile aynı ön koşul (host kuralı aynı) */
  split:()=>{const f=sel();return f&&send({kind:'split',fleet:f.id});},
  splitOne:x=>{const f=sel();return f&&send({kind:'splitType',fleet:f.id,cls:String(x),all:false});},
  splitAll:x=>{const f=sel();return f&&send({kind:'splitType',fleet:f.id,cls:String(x),all:true});},
  autoex:x=>send({kind:'explore',fleet:+x}),
  autoAll:()=>send({kind:'exploreAll'}),
  /* MP teklifine karşı teklif kartı: kabul / ret = MP 'respond' (tek oyunculuda AI karşı teklifini yerelde uygular) */
  ctrYes:()=>S.counter?respond(true):blocked('ctrYes'),
  ctrNo:()=>S.counter?respond(false):blocked('ctrNo'),
  /* MP.6.2: savaş hedefi seçildi → önce host'un önizlemesi (warQuote, ilan edenin kendi bilgisiyle), sonra GERÇEK STARS önizleme
     penceresi bu veriyle açılır; ONAYLA → declareWar/setWarGoal sarmalayıcısı → 'war' komutu */
  wgGo:()=>{const s=UI._wgSel;if(!s)return;const id=s.id,key=s.key,opts=key==='fetih'?{targets:s.targets.slice()}:{vtype:s.vtype,war:s.war};   // BETA-WAR-GOALS.0
    const cid=send({kind:'warQuote',target:real(+id),goal:key,...opts});
    if(cid)waits[cid]=res=>{if(res.status!=='ok'){toast('Host reddetti: '+why(res),true);return;}S.warQuote[id+':'+key]=warLocal(res.extra);S.warOpts[id+':'+key]=opts;UI.warDeclarationPreview(+id,key,opts);};},
  commerceCancel:x=>send({kind:'cancelCargo',id:+x}),
  giftDo:x=>{const [id,r,v]=String(x).split(':');const P=UI.giftPortsFor?.(+id);const cid=send({kind:'gift',target:real(+id),r,v:+v,...(P?{source:P.source,port:P.target,...(P.dim?{dim:true}:{})}:{}),...(UI._giftPor===+id&&!P?.dim?{por:true}:{})});   /* LİMAN-HARİTA-SEÇİM.0: elle seçilen liman çifti host'ta denetlenir */
    if(cid)waits[cid]=res=>toast(res.status==='ok'?'Hediye gönderildi; host uyguladı.':'Host reddetti: '+why(res),res.status!=='ok');try{UI.closeModal();}catch{}},
  statuko:x=>{const cid=send({kind:'statusQuo',target:real(+x)});if(cid)waits[cid]=res=>toast(res.status==='ok'?'Statüko barışı: host uyguladı ya da teklif karşı oyuncuya gitti.':'Host reddetti: '+why(res),res.status!=='ok');},
  /* MP.6.4: motor işlevi olmayan tek oyunculu arayüz kuralları → host komutu (aynı kural, yalnız kendi nesnesi) */
  loopSet:x=>{const [s,c]=String(x).split(':');return send({kind:'loop',sys:+s,cls:String(c)});},
  loopOff:x=>send({kind:'loop',sys:+x,cls:null}),
  repairToggle:x=>send({kind:'repair',fleet:+x}),
  ldrUnassign:x=>send({kind:'leader',action:'unassign',leader:+x}),
  colonize:x=>{const [s,p]=String(x).split(':').map(Number),f=sel(),c={kind:'colonize',sys:s,planet:p};if(f&&fleetHasRole(f,'koloni'))c.fleet=f.id;return send(c);},
  /* MP.7.2: motor işlevi olmayan tek oyunculu düğmeler → host komutu (aynı işlem host'ta, yalnız kendi nesnesi) */
  /* MP-FIELD-FIX.0: çapa sevkiyatsız savaş filosu (host 'merge' kuralı sevkiyattaki filoyu reddeder: rules:shipment). Sistemdekiler sevkiyattaysa neden yerelde söylenir. */
  mergeArmed:x=>{const arm=G.fleets.filter(q=>q.e===0&&q.sys===+x&&q.ships.length&&isArmed(q)&&!q.federal),f=arm.find(q=>!(typeof hasShipment==='function'&&hasShipment(q)));
    if(!f)return toast(arm.length?'Bu sistemdeki savaş filoları sevkiyatta (takviye / toplanma rotasında); önce sevkiyatı iptal et.':'Birleşecek savaş filosu yok',true);return send({kind:'merge',fleet:f.id});},   // MP.6.1 'merge' (aynı gruptaki savaş filoları)
  dirTog:x=>{const [s,p]=String(x).split(':').map(Number);return send({kind:'colAuto',sys:s,planet:p});},
  /* BETA-P0.1: canonical ballot command; token = law + real target + opened (legacy allowed). */
  cncYes:x=>councilVote(true,x),cncNo:x=>councilVote(false,x),
  bombMode:x=>{const [f,m]=String(x).split(':');return send({kind:'bombMode',fleet:+f,mode:String(m)});}
};
function councilVote(yes,clickedToken){const c=G.council,v=c&&c.vote;if(!v||v.done)return toast('Açık konsey oylaması yok.',true);
  const token=councilVoteToken(v);
  if(clickedToken!==undefined&&clickedToken!==token)return toast('Oylama değişti; güncel oylamayı aç.',true);
  if(UI._councilPending?.token===token||UI._councilAck?.token===token)return toast('Oy gönderildi; host durumu bekleniyor.',false);
  const tok=councilVoteToken({...v,target:v.target===null||v.target===undefined?v.target:real(v.target)}),cid=send({kind:'councilVote',token:tok,yes:!!yes});
  const refresh=()=>{const pane=doc.getElementById('diploPane');if(pane?.classList.contains('show')&&pane._surfaceKey==='council')UI.openCouncil(true);};
  if(cid){UI._councilPending={token,gen:S.gen};waits[cid]=res=>{
    if(UI._councilPending?.token===token)UI._councilPending=null;
    const ok=res.status==='ok',text=ok?'Oy host tarafından kaydedildi ('+(yes?'EVET':'HAYIR')+').':'Host reddetti: '+why(res);
    if(ok)UI._councilAck={token,gen:S.gen};UI._councilMessage={token,text};toast(text,!ok);refresh();};refresh();}return cid;}
function respond(yes){const c=S.counter;const cid=send({kind:'respond',offer:c.offer,action:yes?'accept':'reject'});
  if(cid)waits[cid]=res=>toast(res.status==='ok'?(yes?'Teklif kabul edildi — host uyguladı.':'Teklif reddedildi.'):'Host reddetti: '+why(res),res.status!=='ok');
  S.counter=null;try{UI.dealCounter=null;UI.closeDiplo?UI.closeDiplo():doc.getElementById('diploPane').classList.remove('show');}catch{}}
const WHY={toTitle:'Odadan ayrılmak için telefonun geri tuşunu kullan.'};
function blocked(a){S.stats.blocked[a]=(S.stats.blocked[a]||0)+1;toast(WHY[a]||'Bu işlem çok oyunculu misafirde henüz yok (MP.6.1). Host yetkili komut sistemi bu eylemi desteklemiyor.',true);}
/* MP-FIELD-FIX.0: peş peşe gelen AYNI uyarı yeni satır açmaz; görünen satır "(×n)" sayacıyla yenilenir (ör. art arda reddedilen aynı komut). */
function toast(m,bad){try{const box=doc.getElementById('alerts'),old=box&&[...box.children].find(d=>d.dataset.mpMsg===m&&d.style.opacity!=='0');
  if(old){const n=(+old.dataset.mpN||1)+1;old.remove();UI.alert(m+' (×'+n+')',bad?'war':'');const d=box.lastElementChild;if(d){d.dataset.mpMsg=m;d.dataset.mpN=n;}return;}
  UI.alert(m,bad?'war':'');const d=box&&box.lastElementChild;if(d)d.dataset.mpMsg=m;}catch{}}
/* host'taki gerçek kimlik: aynada misafir 0, host'un devleti misafirin numarası (π = (0 me)) */
const real=id=>{const me=S.J?S.J.empireId:0;return id===0?me:id===me?0:id;};
const local=real;                                                     // π kendi tersi
const NOT_MP={ok:false,why:'Bu karar çok oyunculuda henüz desteklenmiyor (MP.6.2).'};
function gate(){
  /* desteklenmeyen kontroller görsel olarak da devre dışı: gerçek UI.act'in eylem listesinden misafirde izinli olmayanlar soluk gösterilir
     (dokununca açık uyarı). Liste arayüz kodundan okunur; yeni eylem eklenirse kendiliğinden kapsanır. */
  /* MP.7.1: runtime UI.act'i kendisi sarıyor (ekonomi arayüzü); String(UI.act) sarmalayıcıyı verdiğinden liste boş kalıyordu
     (düğmeler engelleniyor ama soluk gösterilmiyordu). Liste yine aynı kaynaktan, gerçek act gövdesinden (/ui.js) çıkarılır. */
  const fill=src=>{try{const all=new Set([...String(src).matchAll(/case '([A-Za-z0-9_]+)'/g)].map(m=>m[1]));S.unsupported=[...all].filter(a=>!VIEW.has(a)&&!ACT[a]).sort();
    const st=doc.getElementById('mp6Disabled')||doc.head.appendChild(Object.assign(doc.createElement('style'),{id:'mp6Disabled'}));
    st.textContent=S.unsupported.length?S.unsupported.map(a=>'[data-a="'+a+'"]').join(',')+'{opacity:.42!important;filter:grayscale(.7)}':'';}catch{}};
  if(/case '/.test(String(UI.act)))fill(UI.act);
  else fetch('ui.js').then(r=>r.text()).then(t=>{const i=t.indexOf('  act(a, x, el){');if(i<0)return;const j=t.slice(i+16).search(/\n  [A-Za-z_$][\w$]*\s*\(/);fill(t.slice(i,j<0?undefined:i+16+j));}).catch(()=>{});
  /* onay/seçim düğmeleri (_hook) kendi dinleyicisiyle çalışır; UI.act'te karşılığı yoktur (boş geçer). Adları arayüz kaynağından:
     yalnız izinli bir pencereden açılabilirler ve dünyayı değiştiren son çağrıları yukarıdaki MP sarmalayıcılarına iner. */
  S.hooks=new Set();for(const o of [UI,typeof ArchiveUI!=='undefined'?ArchiveUI:null].filter(Boolean))   // ArchiveUI sözcüksel const (window'da yok)
    for(const k of Object.keys(o))if(typeof o[k]==='function')for(const m of String(o[k]).matchAll(/_hook\('([A-Za-z0-9_]+)'/g))S.hooks.add(m[1]);
  const act=UI.act.bind(UI);
  UI.act=function(a,x,el){if(!S.on)return act(a,x,el);if(ACT[a]){ACT[a](x);return;}if(VIEW.has(a)||S.hooks.has(a))return act(a,x,el);return blocked(a);};
  const vision0=updateVision;updateVision=function(){if(!S.on&&!S.building)return vision0.apply(this,arguments);restoreObservation(S.mirror);};
  /* misafirde yerel zaman hep durur (tik yok); hız düğmeleri host'un GERÇEK ortak hızını gösterir */
  UI.setSpeed=function(){G.speed=0;paintSpeed();};
  /* motor eylemleri → MP komutu (yalnız misafirin kendi devleti: aynada 0) */
  const wrap=(name,fn)=>{const o=window[name];if(typeof o!=='function')return;window[name]=function(...a){if(!S.on||S.building)return o.apply(this,a);return fn(o,...a);};};
  const mine=e=>e&&e.id===0;
  /* TİCARET-AĞ.1: fiziksel kargo / sözleşme maddelerinin liman-rota-kapasite denetimi misafir aynasında eksik veriyle yapılamaz
     (yabancı limanların kapasitesi, izinler, hat bilgisi); yalnız bu Commerce gerekçesi yerelde engel sayılmaz, karar host'un
     dealQuote'unda (dipGate) verilir ve ret gerekçesi taslağa döner. Diğer bütün gerekçeler aynen engeller. */
  wrap('dealQuote',(o,offer,...rest)=>{const q=o(offer,...rest);if(q.ok||!offer)return q;const items=(offer.give||[]).concat(offer.want||[]);
    if(!items.some(i=>i&&(i.t==='cargo'||i.t==='freight')))return q;let why=null;try{why=Commerce.quote(q.norm||offer);}catch{}
    /* LİMAN-HARİTA-SEÇİM.0: karşı tarafın satırları ("Ad → …", wantFail) misafir aynasında bilinmez; aşağıdaki MP.7.1 sarmalayıcısı onları zaten
       gizleyip host'a bırakır. Burada da sayılmaz (önceden karşı taraftan kargo istenince rota gerekçesi yerelde kalıyor, TEKLİFİ SUN kapanıyordu). */
    const pre=offer.from===0&&G.emps[offer.to]?String(G.emps[offer.to].name)+' → ':null,other=r=>pre!==null&&String(r).startsWith(pre);
    if(!why||q.reasons.some(r=>r!==why&&!other(r))||q.giveFail.length||(pre===null&&q.wantFail.length))return q;return {...q,ok:true,reasons:[],...(pre!==null?{wantFail:[]}:{}),hostCheck:why};});
  wrap('orderMove',(o,f,target,append,automatic)=>{if(automatic||!f||f.e!==0)return false;if(S.aimCol===f.id+':'+(+target)){S.aimCol=null;return true;}return send({kind:'move',fleet:f.id,to:+target})!==null;});
  /* MP-P0: "tezgâha kondu / sıraya alındı" bildirimi eskiden emir GÖNDERİLİNCE çıkıyordu (host kabul etmeden). Artık motor işlevi
     false döner (yerel iyimser bildirim yok); bildirim host'un 'ok' yanıtıyla, ret gerçek nedeniyle gösterilir. */
  const acked=(cmd,okMsg)=>{const cid=send(cmd);if(cid)waits[cid]=res=>{if(res.status==='ok'){try{say(okMsg());}catch{}}else if(res.code!=='rules:same')toast(res.code==='command-unconfirmed'?why(res):'Host reddetti: '+why(res),true);};return false;};
  wrap('queueBuilding',(o,e,sys,pl,k)=>{if(!mine(e)||!sys||!pl)return false;return acked({kind:'build',sys:sys.id,planet:pl.i,key:String(k)},()=>((BUILDINGS[k]&&BUILDINGS[k].n)||'Bina')+' inşa sırasına alındı');});
  wrap('researchTarget',(o,e,id,action,position)=>{if(!mine(e))return {ok:false,why:'—'};const c={kind:'research',tech:String(id)};
    if(action&&action!=='toggle'){c.action=action;c.position=position|0;}return send(c)?{ok:true}:{ok:false,why:'Host bağlı değil'};});
  wrap('setResearchMode',(o,e,mode)=>{if(!mine(e))return false;return !!send({kind:'researchMode',mode:String(mode)});});
  /* MP-P0: misafirin oyun içi kaydı ayna dünyadır (kanonik galaksi değil). "Dosyaya kaydet" çalışır ama ne olduğu söylenir; "Cihaza kaydet"
     tek oyunculu kayıt yuvasının üzerine ayna yazmasın diye yapılmaz. Çok oyunculu oyunu yalnız host'un kaydı sürdürür. */
  wrap('downloadSave',(o,...a)=>{const ok=o(...a);toast('Bu dosya MİSAFİR görünümüdür; çok oyunculu oyunu sürdüremez. Devam için host kaydetmeli (ÇOK OYUNCULU → OYUNU KAYDET).',true);return ok;});
  wrap('saveGame',()=>{toast('Misafir görünümü cihaz kaydına yazılmaz (tek oyunculu kaydın korunur). Oyunu host kaydeder.',true);return Promise.resolve(false);});
  /* MP.6.1 — koloni / tersane */
  wrap('queueShip',(o,e,sys,cls,oto)=>{if(oto||!mine(e)||!sys)return false;return acked({kind:'ship',sys:sys.id,key:String(cls)},()=>((SHIPS[cls]&&SHIPS[cls].n)||'Gemi')+' tezgâha kondu');});
  /* HABITAT-KÜLTÜR-HAZIRLIK.0 A1: yörünge çıkarıcısı sökümü → dar host komutu structDismantle (host kararı; iyimser sonuç yok) */
  wrap('dismantleOrbitalStruct',(o,e,sys,key)=>{if(!mine(e)||!sys)return {ok:false,why:'—'};acked({kind:'structDismantle',sys:sys.id,key:String(key)},()=>((STRUCTS[key]&&STRUCTS[key].n)||'Tesis')+' söküldü');return {ok:true,pending:true};});
  wrap('setOrbitalShield',(o,e,sys,on)=>mine(e)&&!!sys&&!!hostSays({kind:'orbitalShield',sys:sys.id,on},()=>on?'Yörünge kalkanı açıldı.':'Yörünge kalkanı kapatıldı.'));
  wrap('setFleetDefense',(o,e,f,targets,action)=>mine(e)&&f?.e===0&&
    !!hostSays({kind:'fleetDefense',fleet:f.id,targets,action},()=>'Filo savunma görevi güncellendi.'));
  wrap('startDefenseRepair',(o,e,sys,key,id)=>mine(e)&&!!sys
    ? {ok:!!hostSays({kind:'defenseRepair',sys:sys.id,key,id},()=>'Yörünge onarımı başladı.')}
    : {ok:false,why:'Sistem yetkisi yok'});
  wrap('setDefensePlan',(o,e,sys,mode)=>mine(e)&&!!sys&&
    !!hostSays({kind:'defensePlan',sys:sys.id,mode},()=>'Savunma bakım planı güncellendi.'));
  wrap('queueDemolish',(o,e,sys,pl,k)=>{if(!mine(e)||!sys||!pl)return false;return send({kind:'demolish',sys:sys.id,planet:pl.i,key:String(k)})!==null;});
  wrap('cancelBuild',(o,e,sys,pl,idx)=>{if(!mine(e)||!sys||!pl)return false;return send({kind:'cancel',sys:sys.id,planet:pl.i,index:idx|0})!==null;});
  wrap('setFocus',(o,e,sys,pl,k)=>{if(!mine(e)||!sys||!pl)return false;return send({kind:'focus',sys:sys.id,planet:pl.i,key:String(k)})!==null;});
  /* MP.6.1 — federasyon ve vasallık: gerçek STARS pencereleri → MP.3.1 komutları (host motorun kendi işlevini çağırır) */
  const r=c=>send(c)?{ok:true}:{ok:false,why:'Host bağlı değil; karar gönderilmedi.'};
  wrap('fedFoundPropose',(o,e,type,ballot,members)=>mine(e)?r({kind:'fedFoundStart',type,ballot,members:members.map(real)}):NOT_MP);
  wrap('fedFoundReply',(o,e,id,accept,revision=0)=>mine(e)?r({kind:'fedFoundReply',id:+id,accept:!!accept,revision}):NOT_MP);
  wrap('fedFoundUpdate',(o,e,id,revision,type,ballot,members)=>mine(e)?r({kind:'fedFoundUpdate',id,revision,type,ballot,members:members.map(real)}):NOT_MP);
  wrap('fedFoundCancel',(o,e,id)=>mine(e)?r({kind:'fedFoundCancel',id:+id}):NOT_MP);
  wrap('fedFoundFinish',(o,e,id,revision=0)=>mine(e)?r({kind:'fedFoundFinish',id:+id,revision}):NOT_MP);
  const fp={q:new Map(),wait:new Set()};
  wrap('fedFoundQuote',(o,e,type,ballot,members)=>{if(!mine(e))return o(e,type,ballot,members);const k=JSON.stringify([type,ballot,members]),cached=fp.q.get(k);if(cached&&Date.now()-cached.at<1500)return cached.q;
    if(!fp.wait.has(k)){const cid=send({kind:'fedFoundPlan',type,ballot,members:members.map(real)});if(cid){fp.wait.add(k);waits[cid]=res=>{fp.wait.delete(k);if(res.status==='ok')fp.q.set(k,{at:Date.now(),q:{...res.extra,candidates:res.extra.candidates.map(x=>({...x,id:local(x.id)}))}});if(fp.q.size>32)fp.q.delete(fp.q.keys().next().value);const pane=doc.getElementById('diploPane');if(pane?.classList.contains('show')&&String(pane._surfaceKey).startsWith('federation:')&&!S.building)UI.openFed(true);};}}
    return cached?.q||{ok:false,why:'Host kuruluş şartlarını denetliyor…',cost:0,min:3,candidates:[],reasons:['Host yanıtı bekleniyor']};});
  wrap('foundFederation',(o,e,type,ballot)=>mine(e)?r({kind:'fedFound',type:String(type),ballot:String(ballot)}):NOT_MP);
  wrap('requestFederation',(o,e,via)=>mine(e)&&via?r({kind:'fedRequest',via:real(via.id)}):NOT_MP);
  wrap('proposeFedMotion',(o,e,kind,opt)=>{if(!mine(e))return NOT_MP;opt=opt||{};
    if(kind==='admit')return Number.isInteger(opt.target)?r({kind:'fedInvite',target:real(opt.target)}):NOT_MP;
    /* MP.6.3: ihraç, başkan seçimi, reform, anayasa / oy rejimi, savaşa katılma, ortak savaş izni — motorun önerge yolu host'ta */
    const c={kind:'fedMotion',motion:String(kind)};for(const k of ['target','sponsor'])if(Number.isInteger(opt[k]))c[k]=real(opt[k]);
    for(const k of ['type','field','value','goal','vtype','war'])if(typeof opt[k]==='string')c[k]=opt[k];if(Number.isInteger(opt.targetFed))c.targetFed=opt.targetFed;if(Array.isArray(opt.targets))c.targets=opt.targets.slice();return r(c);});   // BETA-WAR-GOALS.0
  /* MP.6.3: kuruluş uygunluğu (AI adaylarının kabulü) aynada hesaplanamaz (AI gözlem kaydı, rota, güven host'ta): gerçek kuruluş
     penceresi host'un motor kararını (fedFoundQuote, salt okuma) gösterir; gelince pencere yeniden çizilir. Kuruluşta host yeniden doğrular. */
  const FF={q:{},wait:{},at:0};
  wrap('canFoundFed',(o,e,type,ballot)=>{if(!mine(e))return o(e,type,ballot);const k=type+':'+ballot,c=FF.q[k];
    if(c&&Date.now()-c.at<8000)return c.v;
    if(!FF.wait[k]){const cid=send({kind:'fedFoundQuote',type:String(type),ballot:String(ballot)});if(cid){FF.wait[k]=1;waits[cid]=res=>{delete FF.wait[k];
      const x=res.status==='ok'?res.extra:{ok:false,reasons:['Host reddetti: '+why(res)],candidates:[],cost:0};
      const allies=(x.candidates||[]).filter(a=>a.ok&&!a.h).map(a=>G.emps[local(a.id)]).filter(Boolean);
      FF.q[k]={at:Date.now(),v:{ok:!!x.ok,why:(x.reasons||[])[0]||'',reasons:x.ok?[]:(x.reasons||[]),allies,candidates:x.candidates||[],cost:x.cost|0}};
      const pane=doc.getElementById('diploPane');if(Date.now()-FF.at<60000&&pane&&pane.classList.contains('show')&&!S.building)try{UI.openFed();}catch{}};}}
    return c?c.v:{ok:false,why:'Host uygunluğu denetliyor…',reasons:['Host uygunluğu denetliyor…'],allies:[],candidates:[],cost:0};});
  const of0=UI.openFed.bind(UI);UI.openFed=function(...a){if(S.on)FF.at=Date.now();return of0(...a);};
  wrap('executeFedDecision',(o,e,fid,id)=>mine(e)?r({kind:'fedExecute',fed:+fid,id:String(id)}):NOT_MP);
  wrap('grantFed',(o,e)=>mine(e)?r({kind:'fedGrant'}):NOT_MP);
  /* BETA-FED-FLEET.0: başkanın gerçek tersane düğmesi → host 'fedShip' (kabul ve etki host ACK'i ve güncel aynada) */
  wrap('orderFederalShip',(o,e,sysId,cls)=>{if(!mine(e))return NOT_MP;return acked({kind:'fedShip',sys:+sysId,key:String(cls)},()=>((SHIPS[cls]&&SHIPS[cls].n)||'Gemi')+' — federal sipariş tezgâha kondu (bedel ortak fondan)');});
  wrap('supportIndep',(o,e,sub)=>mine(e)&&sub?r({kind:'supIndep',sub:real(sub.id)}):NOT_MP);
  wrap('acceptFedInvite',(o,e,fid)=>mine(e)?r({kind:'fedReply',fed:+fid,action:'accept'}):NOT_MP);
  wrap('rejectFedInvite',(o,e,fid)=>mine(e)?r({kind:'fedReply',fed:+fid,action:'reject'}):NOT_MP);
  wrap('castFedVote',(o,e,fid,token,yes)=>mine(e)?r({kind:'fedVote',fed:+fid,token:String(token),yes:!!yes}):NOT_MP);
  wrap('leaveFederation',(o,e)=>mine(e)?r({kind:'fedLeave'}):NOT_MP);
  wrap('withdrawFedAgenda',(o,e,fid,id)=>mine(e)?r({kind:'fedAgendaWithdraw',fed:fid,id}):NOT_MP);
  wrap('proposeFedLaw',(o,e,law,repeal)=>mine(e)?r({kind:'fedLaw',law:String(law),repeal:!!repeal}):NOT_MP);
  wrap('vassalOffer',(o,e,other,mode,type,terms)=>mine(e)&&other?r({kind:'vassalOffer',to:real(other.id),mode:String(mode),type:String(type),terms:vasTerms(type,terms)}):NOT_MP);
  wrap('vassalReply',(o,actor,sub,id,round,action,terms)=>mine(actor)?r({kind:'vassalReply',sub:real(+sub),id:String(id),round:round|0,action:String(action),...(action==='counter'?{terms:vasTerms(null,terms)}:{})}):NOT_MP);
  /* MP.7.2 — elçi: gerçek elçi penceresi (görev / geri çağırma) → 'envoy' (motorun setEnvoyTask / recallEnvoy'u host'ta) */
  const hostSays=(c,ok)=>{const cid=send(c);if(cid)waits[cid]=res=>toast(res.status==='ok'?(ok?ok(res):'Host uyguladı.'):'Host reddetti: '+why(res),res.status!=='ok');return cid;};
  wrap('setEnvoyTask',(o,e,id,task)=>{if(!mine(e)||!Object.prototype.hasOwnProperty.call(ENVOY_TASKS,task))return o(e,id,task);const old=e.envoy&&e.envoy[id];   // geçersiz görev: motorun kendi reddi (dünya değişmez)
    return hostSays({kind:'envoy',target:real(+id),task:String(task)},()=>'Elçi görevi host\'ta uygulandı.')?{ok:true,changed:true,action:old?'change':'send'}:{ok:false,why:'Host bağlı değil; emir gönderilmedi.'};});
  wrap('recallEnvoy',(o,e,id)=>{if(!mine(e))return o(e,id);return hostSays({kind:'envoy',target:real(+id),task:null},()=>'Elçi geri çekildi; host uyguladı.')?{ok:true,changed:true,action:'recall'}:{ok:false,why:'Host bağlı değil; emir gönderilmedi.'};});
  /* MP.7.2 — filo bileşimi: gerçek bileşim penceresi (kaydet / otomatik) → 'composition' (motorun setFleetTemplate'i host'ta) */
  wrap('setFleetTemplate',(o,e,f,counts,auto)=>{if(!mine(e)||!f)return o(e,f,counts,auto);const k={};for(const c of fleetTemplateClasses())k[c]=Math.max(0,Math.round(+counts[c]||0));
    return hostSays({kind:'composition',fleet:f.id,counts:k,auto:!!auto},()=>'Filo bileşimi host\'ta kaydedildi.')?{ok:true}:{ok:false,why:'Host bağlı değil; emir gönderilmedi.'};});
  /* MP.7.2 — inşaat gemisiyle yapı (build2) → 'struct' (motorun startStruct'ı host'ta) */
  wrap('startStruct',(o,e,sys,key,f)=>{if(!mine(e)||!sys)return o(e,sys,key,f);return !!hostSays({kind:'struct',sys:sys.id,key:String(key),fleet:f?f.id:null},()=>'İnşaat host\'ta başladı.');});
  /* MP.7.2 — ortak askerî destek: talep / iptal → 'jointRequest' / 'jointCancel'. Panel verisi (müttefikler, aynı sefer, planlar)
     host'un 'joint' görünümünden: aynada savaş defteri ve ortak sefer kaydı yok. */
  const jv=()=>{const v=hv();return v&&v.joint||{allies:[],plans:[]};};
  wrap('jointBinding',(o,a,b)=>{if(mine(a)&&b&&b.ai){const x=jv().allies.find(y=>y.id===real(b.id));return x?{kind:'mp'}:null;}return o(a,b);});
  wrap('jointView',(o,e)=>{if(!mine(e))return o(e);const L=id=>Number.isInteger(id)?local(id):id;
    return jv().plans.map(p=>({...p,requester:L(p.requester),members:p.members.map(L),responses:Object.fromEntries(Object.entries(p.responses||{}).map(([k,v])=>[L(+k),v])),
      fleets:(p.fleets||[]).map(f=>({...f,owner:L(f.owner)}))}));});
  wrap('jointRequest',(o,e,recipient,kind,target)=>{if(!mine(e))return o(e,recipient,kind,target);
    const cid=send({kind:'jointRequest',ally:real(+recipient),type:String(kind),target:+target});if(!cid)return {ok:false,why:'Host bağlı değil; talep gönderilmedi.'};
    waits[cid]=res=>{UI._jointFeedback=res.status==='ok'?'Kabul: '+((res.extra&&res.extra.why)||'Destek görevi değerlendirildi'):'Ret: '+why(res);toast(UI._jointFeedback,res.status!=='ok');try{UI.keepScroll=true;UI.refresh();}catch{}};
    setTimeout(()=>{if(UI._jointFeedback&&/^Kabul: Talep host/.test(UI._jointFeedback))return;UI._jointFeedback='Talep host\'a gönderildi; müttefikin yanıtı bekleniyor…';try{UI.keepScroll=true;UI.refresh();}catch{}},0);
    return {ok:true,why:'Talep host\'a gönderildi'};});
  wrap('jointCancel',(o,e,id)=>mine(e)?(hostSays({kind:'jointCancel',plan:+id},()=>'Destek talebi iptal edildi; gemiler korunuyor.')?{ok:true}:{ok:false,why:'Host bağlı değil.'}):o(e,id));
  /* aynı sefer denetimi aynada yapılamaz (savaş defteri yok). Misafir sayfasının CSP'si eval'e izin vermez; bu yüzden panel çizilirken
     YALNIZ o çağrı süresince motorun kendi yolu (G.warLedger → warLedgerPair → jointContext) host'un kararıyla beslenir ve sonra geri yüklenir. */
  const jp0=UI.jointPanel;
  UI.jointPanel=function(...a){if(!S.on)return jp0.apply(this,a);const shared=jv().allies.filter(x=>x.shared).map(x=>local(x.id));
    const L0=G.warLedger,P0=window.warLedgerPair,C0=window.jointContext;
    G.warLedger={v:1,next:1,fronts:[{campaign:'mp72',ended:null,sides:[0,-7],roles:[0,1]}]};
    window.warLedgerPair=(x,y)=>x===0&&y===-7||y===0&&x===-7?true:P0(x,y);
    window.jointContext=(c,...r)=>c==='mp72'?{members:[0,...shared]}:C0(c,...r);
    try{return jp0.apply(this,a);}finally{G.warLedger=L0;window.warLedgerPair=P0;window.jointContext=C0;}};
  S.jointPatched=true;
  /* MP.7.2 — federasyon savaş izni önerisi → 'fedWar' (motorun proposeFedWar'ı; insan üyelerin oyu kendi gelen kutusunda) */
  wrap('proposeFedWar',(o,a,b)=>mine(a)&&b?r({kind:'fedWar',target:real(b.id)}):o(a,b));
  /* MP.7.2 — ültimatom / himaye: hedef AI ise motor karar verir (host'ta); insan hedef host'ta reddedilir. Sonuç bildirim olarak gelir. */
  const dice=(kind,b,label)=>{const cid=send({kind,target:real(b.id)});if(!cid)return {ok:false,why:'Host bağlı değil; gönderilmedi.'};
    waits[cid]=res=>toast(res.status==='ok'?(res.extra&&res.extra.msg||'Host uyguladı.'):'Host reddetti: '+why(res),res.status!=='ok'||!(res.extra&&res.extra.kabul));
    return {ok:true,kabul:true,msg:label+' host\'a gönderildi; yanıt bildirim olarak gelecek.'};};
  wrap('sendUltimatum',(o,e,t)=>mine(e)&&t?dice('ultimatum',t,'Ültimatom'):o(e,t));
  wrap('offerPatronage',(o,e,t)=>mine(e)&&t?dice('patronage',t,'Himaye teklifi'):o(e,t));
  /* MP.7.2 — tekil gemi nişangâhı (aimSet): koloni gemisi hedefte boş gezegen bulursa 'colonize' (rota + hak talebi host'ta);
     ardından gelen aynı hedefli yerel orderMove ayrıca 'move' göndermez */
  wrap('claimColony',(o,f,sys,pi)=>{if(!f||f.e!==0||!sys||!sys.planets[pi])return false;const cid=send({kind:'colonize',sys:sys.id,planet:sys.planets[pi].i,fleet:f.id});
    if(cid)S.aimCol=f.id+':'+sys.id;return !!cid;});
  /* MP.7.3 — Galaktik Konsey: gerçek Konsey ekranının motor işlevleri → host komutları (kural, maliyet, zar host'ta) */
  wrap('foundCouncil',(o,e)=>mine(e)?r({kind:'councilFound'}):o(e));
  /* KÜLTÜR-V3-KALİTE.1A: çağrı ve yanıt host'ta; sonuç ayna ile gelir, ret bildirim olur */
  const cncCall=(c,text)=>hostSays(c,()=>text)?{ok:true,pending:true}:{ok:false,why:'Host bağlı değil; karar gönderilmedi.'};
  wrap('councilInvite',(o,e)=>mine(e)?cncCall({kind:'councilInvite'},'Konsey daveti gönderildi.'):NOT_MP);
  wrap('councilInviteCancel',(o,e)=>mine(e)?cncCall({kind:'councilInviteCancel'},'Konsey daveti geri çekildi.'):NOT_MP);
  wrap('councilInviteReply',(o,e,by,accept,no)=>mine(e)?cncCall({kind:'councilReply',by:by<0?-1:real(by),no:no??councilCallNo(councilCallOf(by)||{}),accept:!!accept},accept?'Konsey davetini kabul ettin.':'Konsey daveti reddedildi.'):NOT_MP);
  wrap('joinCouncil',(o,e)=>mine(e)?!!hostSays({kind:'councilJoin'},()=>'Konseye katıldın; host uyguladı.'):o(e));
  wrap('leaveCouncil',(o,e)=>mine(e)?!!hostSays({kind:'councilLeave'},()=>'Konseyden ayrıldın; host uyguladı.'):o(e));
  wrap('proposeBill',(o,e,key,t)=>mine(e)?r({kind:'bill',key:String(key),target:Number.isInteger(t)?real(t):null}):o(e,key,t));
  wrap('guardianVeto',(o,e,key)=>mine(e)?r({kind:'veto',law:String(key)}):o(e,key));
  wrap('claimPermanent',(o,e)=>{if(!mine(e))return o(e);return hostSays({kind:'permanent'},res=>res.extra&&res.extra.gecti?'👑 DAİMİ HÜKÜMDARLIK İLAN EDİLDİ':'Konsey daimi hükümdarlığı reddetti.')?{ok:true}:{ok:false,why:'Host bağlı değil.'};});
  wrap('rebuildThrone',(o,e,sys)=>mine(e)&&sys?r({kind:'throne',sys:sys.id}):o(e,sys));
  wrap('doReform',(o,e,axis,dir)=>mine(e)?r({kind:'reform',axis:String(axis),dir:+dir>0?1:-1}):o(e,axis,dir));
  wrap('bribeVote',(o,e,t,miktar,yon)=>mine(e)&&t?r({kind:'bribe',target:real(t.id),yon:yon==='no'?'no':'yes'}):o(e,t,miktar,yon));
  wrap('blackmailVote',(o,e,t,yon)=>{if(!mine(e)||!t)return o(e,t,yon);const cid=send({kind:'blackmail',target:real(t.id),yon:yon==='no'?'no':'yes'});if(!cid)return {ok:false,why:'Host bağlı değil.'};
    waits[cid]=res=>toast(res.status==='ok'?(res.extra.caught?'☠ ':'🕵 ')+res.extra.msg:'Host reddetti: '+why(res),res.status!=='ok'||res.extra.caught);
    return {ok:true,caught:false,msg:'Şantaj host\'a gönderildi; sonuç bildirim olarak gelecek.'};});
  /* MP.7.3 — siyasi entrikalar: zar ve sonuç yalnız host'ta; misafir ekranı yalnız gönderildiğini gösterir, sonuç host'tan */
  wrap('blackmailLeader',(o,e,t,lid)=>{if(!mine(e)||!t)return o(e,t,lid);const cid=send({kind:'bmLeader',target:real(t.id),leader:+lid});if(!cid)return {ok:false,why:'Host bağlı değil.'};
    waits[cid]=res=>toast(res.status==='ok'?(res.extra.basarili?'Lider şantajı başarılı.':res.extra.ifsa?'☠ Lider şantajı ifşa oldu.':'Ajanlarımız belge bulamadı.'):'Host reddetti: '+why(res),res.status!=='ok'||!res.extra.basarili);
    return {ok:true,basarili:true};});
  wrap('fundSeparatists',(o,e,v)=>mine(e)&&v?r({kind:'fundSep',target:real(v.id)}):o(e,v));
  wrap('panopticonLock',(o,e,from,to)=>mine(e)?r({kind:'panopt',from:+from,to:+to}):o(e,from,to));
  wrap('playerRevolt',o=>S.on?r({kind:'revolt'}):o());
  wrap('playerWhisper',(o,a,b,c)=>{if(!a||!b)return o(a,b,c);const cid=send({kind:'whisper',a:real(a.id),b:real(b.id),blame:c?real(c.id):null});if(!cid)return {ok:false,why:'Host bağlı değil.'};
    waits[cid]=res=>toast(res.status==='ok'?(res.extra.ifsa?'☠ Fısıltı ifşa oldu.':res.extra.basari?'Fısıltı işe yaradı.':'Fısıltı tutmadı.'):'Host reddetti: '+why(res),res.status!=='ok'||res.extra.ifsa);
    return {ok:true,basari:false,ifsa:false,cost:WHISPER_COST,msg:'Fısıltı host\'a gönderildi; sonuç bildirim olarak gelecek'};});
  /* MP.7.3 — yıkıcı savaş: onay penceresi yerel (motorun kendi önizlemesi); son çağrı host'ta yeniden denetlenir */
  wrap('devourPlanet',(o,e,sys,pl)=>mine(e)&&sys&&pl?r({kind:'devour',sys:sys.id,planet:pl.i}):o(e,sys,pl));
  wrap('colossusFire',(o,f,pl,mod)=>f&&f.e===0?!!hostSays({kind:'colFire',fleet:f.id,mod:String(mod)},()=>'Kolossus ateşlendi; host uyguladı.'):o(f,pl,mod));
  /* MP.6.2 — savaş ilanı: gerçek önizleme penceresi host'un önizlemesiyle (warQuote) çizilir; erişim ve son karar host'ta.
     declareWar yalnız hedefi işaretler; ardından gelen setWarGoal hedef+amaçla TEK 'war' komutu gönderir. */
  wrap('warDeclarationPreview',(o,actor,target,key,opts)=>mine(actor)&&target&&S.warQuote[target.id+':'+key]?S.warQuote[target.id+':'+key]:o(actor,target,key,opts));
  wrap('warDeclarationAccess',(o,a,b,opt)=>mine(a)&&b&&Object.keys(S.warQuote).some(k=>k.startsWith(b.id+':'))?{ok:true,why:''}:o(a,b,opt));
  wrap('declareWar',(o,a,b)=>{if(!mine(a)||!b)return false;S.pendingWar=b.id;return true;});
  wrap('setWarGoal',(o,e,foe,key,opts)=>{if(!mine(e)||!foe||S.pendingWar!==foe.id)return false;S.pendingWar=null;delete S.warQuote[foe.id+':'+key];const wo=opts||S.warOpts[foe.id+':'+key]||{};delete S.warOpts[foe.id+':'+key];
    const invites=UI._warInvites||[];UI._warInvites=null;const cid=send({kind:'war',target:real(foe.id),goal:String(key),...wo});
    if(cid)waits[cid]=res=>{toast(res.status==='ok'?'Savaş ilanı host\'ta uygulandı — '+(foe.name||''):'Host reddetti: '+why(res),res.status!=='ok');if(res.status==='ok'&&res.extra?.front)WarCenterUI.sendInvites(res.extra.front,foe.id,invites);};return !!cid;});
  /* MP.6.2 — misafirin aynasında eksik olan veriye dayanan düğme kapıları host'un kararını kullanır (MP.2/MP.3.1 görünümü):
     statüko (işgal haritası), federasyona başvuru (aracı üyenin Etkisi) ve üye kabul önergesi (adayın ittifak bağları). */
  const hv=()=>S.J&&S.J.game&&S.J.game.view;
  wrap('canStatusQuo',(o,a,b)=>{if(mine(a)&&b){const c=hv()&&hv().dip&&hv().dip.contacts.find(x=>x.id===real(b.id));if(c&&c.sq!==undefined)return {ok:!!c.sq,why:c.sqw||''};}return o(a,b);});
  wrap('canRequestFederation',(o,e,via)=>{if(mine(e)&&via){const p=hv()&&hv().pol;const v=p&&(p.others||[]).flatMap(x=>x.vias||[]).find(x=>x.id===real(via.id));if(v)return {ok:!!v.ok,why:v.why||''};}return o(e,via);});   // aracı üyenin Etkisi kabukta yok: MP.3.1 polView kararı
  wrap('canFedMotion',(o,e,kind,opt)=>{if(mine(e)&&kind==='admit'&&opt&&Number.isInteger(opt.target)){const f=hv()&&hv().pol&&hv().pol.fed,row=f&&(f.admit||[]).find(x=>x.id===real(opt.target));if(row)return {ok:!!row.ok,why:row.why};}
    /* MP-SYNC-FED.1 NF-9: başka üyenin savunma savaşına destek — host'un aynı kural satırı (aynada üçüncü taraf savaşı yok) */
    if(mine(e)&&kind==='joinWar'&&opt&&Number.isInteger(opt.target)&&Number.isInteger(opt.sponsor)){const row=defCallRow(opt.target,opt.sponsor);if(row)return {ok:!!row.ok,why:row.why,fed:findFed(G.p)};}
    return o(e,kind,opt);});
  const defCalls=()=>{const f=hv()&&hv().pol&&hv().pol.fed;return f&&Array.isArray(f.defCalls)?f.defCalls:null;};
  const defCallRow=(t,sp)=>{const rows=defCalls();return rows&&rows.find(r=>r.enemy===real(t)&&r.sponsor===real(sp))||null;};
  wrap('fedDefenseCalls',(o,e)=>{const rows=defCalls();if(!mine(e)||!rows)return o(e);return rows.map(r=>({...r,sponsor:real(r.sponsor),enemy:real(r.enemy)}));});
  /* MP.6.3 — vasallık giriş kapıları: güç oranı ve karşı tarafın vasalları aynada eksik (kabuk) → MP.3.1 polView'daki host kararı */
  const vcand=o=>{const p=hv()&&hv().pol;return p&&p.vas&&(p.vas.cand||[]).find(x=>x.id===real(o.id));};
  wrap('canSeekProtection',(o,e,t)=>{if(mine(e)&&t){const c=vcand(t);if(c)return {ok:!c.seek,why:c.seek||''};}return o(e,t);});
  wrap('canDemandVassal',(o,e,t)=>{if(mine(e)&&t){const c=vcand(t);if(c)return {ok:!c.demand,why:c.demand||''};}return o(e,t);});
  /* MP.6.4 — casusluk. Aynada hedefin kabuğu var (teknoloji/stok/koloni gizli): onay ekranının değerleri (maliyet, ifşa yüzdesi,
     seviye, uygunluk) host'un opQuote'undan (spyQuote, salt okuma, önbellekli); zar ve sonuç yalnız host'ta (spyOp / spySpecial).
     Sonuç gelince GERÇEK STARS sonuç penceresi host'un sonucuyla çizilir (opExecute yeniden çağrılır, runOp önbellekten döner). */
  const internalCards0=UI.internalCards.bind(UI);UI.internalCards=function(){if((S.on||S.building)&&!loadNoticePrefs())return;return internalCards0();};
  InternalUI.request=function(sid,pid,kind){const tag=String(++this.serial);UI.openModal('<div class="mhd">Müdahale denetleniyor</div><div class="mbd" id="internalLoading" data-token="'+tag+'">Host önizlemesi bekleniyor…<button class="abtn" data-a="closem">VAZGEÇ</button></div>','sci');const cid=send({kind:'internalQuote',sys:sid,planet:pid,policy:kind});if(cid)waits[cid]=res=>{if(doc.getElementById('internalLoading')?.dataset.token!==tag)return;if(res.status==='ok')InternalUI.preview(sid,pid,kind,res.extra);else toast(why(res),true);};};
  InternalUI.commit=function(token){const d=UI._riskDecision;if(!d||d.token!==token)return;UI._riskDecision=null;const cid=send({kind:'internalPolicy',sys:d.sid,planet:d.pid,policy:d.kind,stamp:d.stamp});const button=doc.querySelector('[data-a="internalPolicyGo"][data-x="'+token+'"]');if(button){button.disabled=true;button.textContent='HOST YANITI BEKLENİYOR';}if(cid)waits[cid]=res=>{toast(res.status==='ok'?'Müdahale host tarafından uygulandı':why(res),res.status!=='ok');const b=doc.querySelector('[data-a="internalPolicyGo"][data-x="'+token+'"]');if(b)b.textContent=res.status==='ok'?'UYGULANDI':why(res);};};
  wrap('assignSpy',(o,e,id)=>{if(!mine(e))return o(e,id);return !!send({kind:'spyAssign',target:real(+id)});});
  wrap('opQuote',(o,e,t,key)=>{const q=o(e,t,key);if(!mine(e)||!t||!q||!q.op)return q;const h=spyQ(t.id),x=h&&h.ops[key];
    if(!x)return {...q,ok:false,why:'Host operasyonu denetliyor…'};
    return {...q,ok:x.ok,why:x.why,cost:x.cost,riskPct:x.riskPct,risk:x.riskPct/100,lvlHave:x.lvlHave,afford:x.afford,viable:x.viable,viableDesc:x.viableDesc};});
  const oe0=UI.opExecute.bind(UI);UI.opExecute=function(...a){if(S.on)SPY.pend=this._opPending;return oe0(...a);};
  wrap('runOp',(o,e,t,key)=>{if(!mine(e)||!t)return o(e,t,key);const k=t.id+':'+key;if(SPY.res[k]){const r=SPY.res[k];delete SPY.res[k];return r;}
    const q=opQuote(e,t,key),epoch=UI._spyEpoch||0,pend=SPY.pend;SPY.pend=null;
    const cid=send({kind:'spyOp',target:real(t.id),op:String(key),cost:JSON.stringify(q.cost||{}),riskPct:q.riskPct|0});if(!cid)return {ok:false,msg:'Host bağlı değil; operasyon gönderilmedi.'};
    waits[cid]=res=>{if(res.status!=='ok'){toast('Host reddetti: '+why(res),true);delete SPY.q[t.id];return;}
      SPY.res[k]={ok:true,msg:res.extra.msg,caught:!!res.extra.caught,key,target:t.id};
      if(pend&&UI.spyTarget===pend.id&&(UI._spyEpoch||0)===epoch&&UI.cur==='intel'&&doc.getElementById('modal').classList.contains('hidden')){const tq=opQuote(G.p,G.emps[pend.id],key);UI._opPending={...pend,actor:G.p,target:G.emps[pend.id],emps:G.emps,systems:G.sys,cost:JSON.stringify(tq.cost),risk:tq.risk};
        try{UI.opExecute(pend.id,pend.key,pend.token);}catch{}}
      else toast(res.extra.msg||'Operasyon host tarafından uygulandı',!!res.extra.caught);
      delete SPY.res[k];delete SPY.q[t.id];};
    return {ok:false,msg:'Operasyon host\'a gönderildi — sonuç birazdan gelecek.'};});
  wrap('canSabotage',(o,e,t,tur)=>{if(!mine(e)||!t)return o(e,t,tur);const h=spyQ(t.id),x=h&&h.sabo[tur];
    return x?{ok:x.ok,why:x.why,hedefler:x.targets.map(id=>G.sys[id]).filter(Boolean)}:{ok:false,why:'Host denetliyor…'};});
  wrap('canIncite',(o,e,t)=>{if(!mine(e)||!t)return o(e,t);const h=spyQ(t.id);return h?{...h.incite}:{ok:false,why:'Host denetliyor…'};});
  const special=(c,quiet)=>{const cid=send(c);if(!cid)return {ok:false,why:'Host bağlı değil; operasyon gönderilmedi.'};
    waits[cid]=res=>{if(res.status!=='ok'){toast('Host reddetti: '+why(res),true);return;}const x=res.extra||{};toast((x.caught?'☠ ':'')+(x.msg||'Operasyon host\'ta uygulandı.'),!!x.caught);delete SPY.q[c.target!==undefined?local(c.target):-1];};
    return {ok:true,caught:false,sys:true,basarili:true,cozuldu:false,savas:false,msg:'',...quiet};};
  wrap('doSabotage',(o,e,t,tur,sys)=>mine(e)&&t?special({kind:'spySpecial',op:'sabotage',target:real(t.id),tur:String(tur),sys:+sys}):NOT_MP);
  wrap('inciteRebellion',(o,e,t)=>mine(e)&&t?special({kind:'spySpecial',op:'incite',target:real(t.id)}):NOT_MP);
  wrap('deepInvestigate',(o,e)=>mine(e)?special({kind:'spySpecial',op:'deepInv'},{msg:'Soruşturma host\'a gönderildi.'}):NOT_MP);
  wrap('falseFlagOp',(o,e,t,p,tur)=>mine(e)&&t&&p?special({kind:'spySpecial',op:'falseFlag',target:real(t.id),patsy:real(p.id),tur:String(tur||'')},{msg:'Sahte bayrak host\'a gönderildi.'}):NOT_MP);
  wrap('stealTech',(o,e,t)=>mine(e)&&t?special({kind:'spySpecial',op:'stealTech',target:real(t.id)}):NOT_MP);
  /* MP.6.4 — kalan filo / koloni işlemleri: gerçek düğmenin motor işlevi → komut (sahiplik, maliyet, koşul host'ta) */
  /* MP-P0: gerçek düğme (ui.js 'reinf') başarıda r.orders listesini dolaşır; {ok:true} dönünce yakalanmamış TypeError atıyordu. Sipariş listesi
     host'ta oluşur: yerel başarı iddia edilmez, sonuç host yanıtıyla bildirilir. */
  wrap('reinforceFleet',(o,e,f)=>{if(!mine(e)||!f)return NOT_MP;const cid=send({kind:'reinforce',fleet:f.id});if(!cid)return {ok:false,why:'Host bağlı değil; emir gönderilmedi.'};
    waits[cid]=res=>{if(res.status==='ok'){try{say('⚓ Takviye siparişi host\'ta verildi','sci');}catch{}}else toast('Host reddetti: '+why(res),true);};return {ok:false,why:'Takviye emri host\'a gönderildi…'};});
  wrap('shipmentAction',(o,e,f,action,target)=>{if(!mine(e)||!f)return NOT_MP;const t=target&&target.fleet!==undefined?{fleet:+target.fleet}:target&&Number.isInteger(target.sys)?{sys:target.sys}:undefined;
    return r({kind:'shipment',fleet:f.id,action:String(action),...(t?{target:t}:{})});});
  /* FIELD-WAR-SIEGE.0: toplu yeniden deneme host'ta; sonuç metni host yanıtından (iyimser sonuç yok) */
  wrap('shipmentRetryAll',(o,e)=>{if(!mine(e))return NOT_MP;const cid=send({kind:'shipmentRetryAll'});if(!cid)return {ok:false,why:'Host bağlı değil; emir gönderilmedi.'};
    waits[cid]=res=>{try{UI._shipmentRetryPending=false;UI._shipmentRetryResult=res.status==='ok'?res.extra.text:'Host reddetti: '+why(res);if(res.status==='ok')say('SEVKİYAT — '+res.extra.text,'sci');else toast(UI._shipmentRetryResult,true);UI.keepScroll=true;UI.refresh();}catch{}};
    return {ok:false,pending:true,why:'Host denetliyor…'};});
  /* WAR-COALITION.0: misafirin müzakere masasında savaş kutuları (ayrı barış, toprak vaadi, federasyonlar arası ortak barış) host'un yetkili
     kısaltılmış defteriyle çizilir (warDealRead); defter yalnız o çizim çağrısı boyunca G.warLedger'a konur, sonra geri alınır (MP.7.2 ortak destek paneli gibi). */
  /* MP-FIELD-FIX.0: "Savaşa Destek İste" seçenekleri host'tan (aynada savaş defteri yok); kimlikler yerel numaraya çevrilir */
  {const SR={};UI.dealSupportReady=o=>!!(o&&SR[o.id]&&SR[o.id].at);   /* MP-DEAL-SYS.0: host yanıtı geldi mi (boş liste = uygun satır yok) */
   UI.dealSupportRows=function(o){if(!S.on||!S.started||!o)return [];const k=o.id,c=SR[k];
     if(!c||Date.now()-c.at>2500){if(!c||!c.busy){const cid=send({kind:'warSupportList',to:real(k)});if(cid){SR[k]={...(c||{}),busy:true,at:c?c.at:0};waits[cid]=res=>{SR[k]={at:Date.now(),busy:false,rows:res.status==='ok'?(res.extra.rows||[]).map(r=>({...r,target:local(r.target)})):[]};if(UI.deal&&UI.deal.to===k)try{UI.drawDeal();}catch{}const wc=typeof WarCenterUI!=='undefined'&&WarCenterUI._supCtx;if(wc&&document.getElementById('warSupportRoot'))try{WarCenterUI.support(wc.front,wc.sponsor);}catch{}};}}}
     return SR[k]&&SR[k].rows?SR[k].rows:null;};
   /* KÜLTÜR-V3-BOYUTSAL.3 A: bir cephenin bütün adayları tek sorguda (aday başına ayrı sorgu uzun listede hız sınırına takılıyordu) */
   const FR={};UI.frontSupportRows=function(front){if(!S.on||!S.started)return [];const c=FR[front];
     if(!c||Date.now()-c.at>2500&&!c.busy){const cid=send({kind:'warFrontSupport',front});if(cid){FR[front]={...(c||{}),busy:true,at:Date.now()};waits[cid]=res=>{FR[front]={at:Date.now(),busy:false,rows:res.status==='ok'?(res.extra.rows||[]).map(r=>({...r,id:local(r.id)})):[]};const wc=typeof WarCenterUI!=='undefined'&&WarCenterUI._supCtx;if(wc&&wc.front===front&&document.getElementById('warSupportRoot'))try{WarCenterUI.support(wc.front,wc.sponsor);}catch{}};}}
     else if(c.busy&&Date.now()-c.at>10000)delete FR[front];   /* yanıtı kaybolan sorgu kilit bırakmaz */
     return FR[front]&&FR[front].rows?FR[front].rows:null;};
   /* SAHA-ENTEGRE.0: Savaşa Yardım Teklif Et seçenekleri host'tan (dir:'offer'), ayrı önbellek */
   const HR={};UI.dealHelpRows=function(o){if(!S.on||!S.started||!o)return [];const k=o.id,c=HR[k];
     if(!c||Date.now()-c.at>2500){if(!c||!c.busy){const cid=send({kind:'warSupportList',to:real(k),dir:'offer'});if(cid){HR[k]={...(c||{}),busy:true,at:c?c.at:0};waits[cid]=res=>{HR[k]={at:Date.now(),busy:false,rows:res.status==='ok'?(res.extra.rows||[]).map(r=>({...r,target:local(r.target)})):[]};if(UI.deal&&UI.deal.to===k)try{UI.drawDeal();}catch{}};}}}
     return HR[k]&&HR[k].rows?HR[k].rows:null;};}
  {const DL={};const ledgerLocal=x=>({next:0,fronts:(x.fronts||[]).map(f=>({...f,sides:f.sides.map(local),sponsor:Number.isInteger(f.sponsor)?local(f.sponsor):f.sponsor,occupation:(f.occupation||[]).map(o=>({...o,from:local(o.from),to:local(o.to)}))})),
     promises:(x.promises||[]).map(p=>({...p,giver:local(p.giver),taker:local(p.taker),...(Number.isInteger(p.enemy)?{enemy:local(p.enemy)}:{})}))});
   const dh=UI.warDealHtml;UI.warDealHtml=function(d,e,o){if(!S.on||!S.started||!o)return dh.apply(this,arguments);const k=o.id,c=DL[k];
     if(!c||Date.now()-c.at>2500){if(!c||!c.busy){const cid=send({kind:'warDealRead',to:real(k)});if(cid){DL[k]={...(c||{}),busy:true,at:c?c.at:0};waits[cid]=res=>{DL[k]={at:Date.now(),busy:false,led:res.status==='ok'?ledgerLocal(res.extra):null};if(UI.deal&&UI.deal.to===k)try{UI.drawDeal();}catch{}};}}}
     const led=DL[k]&&DL[k].led;if(!led)return dh.apply(this,arguments);const had=Object.hasOwn(G,'warLedger'),old=G.warLedger;G.warLedger=led;
     try{return dh.apply(this,arguments);}finally{if(had)G.warLedger=old;else delete G.warLedger;}};}
  wrap('shipOrderToken',(o,q)=>S.on&&typeof q?._mpOrderToken==='string'?q._mpOrderToken:o(q));
  wrap('cancelShipOrders',(o,e,sys,orders,all)=>{if(!mine(e)||!sys)return NOT_MP;const own=(sys.queue||[]).filter(q=>q.e===0),tokens=(orders||[]).map(q=>own.includes(q)&&q._mpOrderToken);
    if(tokens.some(t=>typeof t!=='string'))return {ok:false,why:'Kuyruk değişti; siparişi yeniden seç.'};const x=r({kind:'shipCancel',sys:sys.id,orders:tokens,all:!!all});return x.ok?{...x,count:tokens.length}:x;});
  wrap('setRally',(o,e,sys,t)=>mine(e)&&sys?r({kind:'rally',sys:sys.id,target:t===null||t===undefined?null:+t}):NOT_MP);
  /* ÇIKARIM-TERRAFORM.0: koloni ve Gaia terraformu aynı 'terraform' komutuna iner (host gezegen durumuna göre dağıtır); misafir yerel
     ödeme / iş yazmaz, düğme "host onayı bekleniyor" der, onay / ret host yanıtından (başlangıç bildirimi host'un motorundan gelir) */
  const terraSend=gaia=>(o,e,sys,pl)=>{if(!mine(e)||!sys||!pl||!sys.planets)return NOT_MP;const cid=send({kind:'terraform',sys:sys.id,planet:pl.i});
    if(!cid)return {ok:false,why:'Host bağlı değil; emir gönderilmedi.'};
    waits[cid]=res=>{if(res.status==='ok'){try{say((gaia?'Gaia terraform':'Terraform')+' emri onaylandı — '+pl.name,'win');}catch{}}else if(res.code!=='rules:same')toast(res.code==='command-unconfirmed'?why(res):'Host reddetti: '+why(res),true);};
    return {ok:false,pending:true,why:''};};
  wrap('startTerraform',terraSend(true));wrap('startGaiaTerraform',terraSend(true));wrap('startColonyTerraform',terraSend(false));
  /* KÜLTÜR-V3-ÇEKİRDEK: ayna bakiyesi / ilerlemesi yerelde değişmez; sonuç host yanıtından kültür ekranına yazılır */
  const cultureSend=(cmd,ok)=>{const cid=send(cmd);if(!cid)return {ok:false,why:'Host bağlı değil; emir gönderilmedi.'};
    waits[cid]=res=>{const text=res.status==='ok'?res.extra?.note||ok:why(res);if((cmd.kind==='culture'||cmd.kind==='cultureOp')&&UI._culture){UI._culture.msg=res.status==='ok'?res.extra?.note||'':text;UI.cultureRender();}
      if(res.status==='ok'){try{say(text,'sci');}catch{}}else if(res.code!=='rules:same')toast(text,true);};return {ok:true,pending:true};};
  wrap('cultureAdopt',(o,e,id,rev)=>mine(e)?cultureSend({kind:'culture',node:String(id),rev:rev??cultureView(e).rev},'Benimseme başladı: '+CULTURE_BY_ID.get(id)?.n):NOT_MP);
  wrap('cultureCommand',(o,e,op,args)=>mine(e)?cultureSend({kind:'cultureOp',op:String(op),args:(args||[]).map((v,i)=>Number.isInteger(v)&&CULTURE_OPS[op]?.emp?.(i,args,e)?real(v):v)},CULTURE_OPS[op]?.did||CULTURE_OPS[op]?.n||'Tamam'):NOT_MP);
  wrap('cultureModuleLoad',(o,e,f)=>mine(e)&&f?cultureSend({kind:'cultureModule',fleet:f.id},'Modül yüklendi'):NOT_MP);
  wrap('cultureSurvey',(o,e,sys,pl)=>mine(e)&&sys&&pl?cultureSend({kind:'cultureSurvey',sys:sys.id,planet:pl.i},'Yörünge Etüdü başladı'):NOT_MP);
  wrap('buildHabitat',(o,e,sys,pl)=>mine(e)&&sys&&pl?!!send({kind:'habitat',sys:sys.id,planet:pl.i}):false);
  wrap('recruitLeader',(o,e,tip)=>mine(e)?r({kind:'leader',action:'hire',tip:String(tip)}):NOT_MP);
  wrap('assignLeader',(o,e,id,tip,t)=>{if(!mine(e))return NOT_MP;const x=r({kind:'leader',action:'assign',leader:+id,tip:String(tip),target:String(tip==='amiral'?+t:t)});
    return x.ok?{...x,leader:{name:'Lider'}}:x;});
  /* MP.6.4 — Galaktik Borsa: durum ve fiyatlar host'tan (aynada konsey yok); TAKAS ET → 'market' (beklenen sonuçla; fiyat
     değiştiyse host 'stale' ile güncel teklifi döner, işlem yapılmaz) */
  const mv=()=>hv()&&hv().mkt;
  UI.boardSyncPending=()=>S.on&&(!S.J?.hostOnline||!mv());
  wrap('marketOpen',o=>{const m=mv();return m?!!m.open:o();});
  wrap('marketFeeNow',o=>{const m=mv();return m&&typeof m.fee==='number'?m.fee:o();});
  wrap('marketInit',o=>{const m=mv();if(m&&m.mul){G.market={mul:{...m.mul},hist:[],acildi:0};return G.market;}return o();});
  wrap('marketListings',o=>mv()||o());
  wrap('marketVolumeLeft',(o,e)=>mine(e)?mv()?.instantLeft??0:o(e));
  wrap('marketTrade',(o,...args)=>S.on?{ok:false,why:'İşlem host onayı gerektirir'}:o(...args));
  UI.marketExecute=function(sat,al,amount,expect,done){
    if(!S.on)return done(marketTrade(G.p,sat,al,amount,expect));
    const cid=send({kind:'market',sat,al,amount,expect});
    if(!cid)return done({ok:false,why:'Host bağlı değil; işlem gönderilmedi'});
    waits[cid]=res=>done({ok:res.status==='ok',alinan:res.extra?.alinan,why:why(res)});
  };
  /* P59-BORSA-İLAN.0 — ilan defteri host görünümünden (devlet kimlikleri misafir bakışına çevrilir); karar → 'board' komutu, sonuç yalnız
     host yanıtıyla (iyimser durum yok). Teklif / ilan kimlikleri geneldir (çevrilmez). */
  UI.boardRows=function(){const m=mv();const b=m&&Array.isArray(m.board)?m.board:[];
    return b.map(L=>({...L,by:real(L.by),bids:(L.bids||[]).map(B=>({...B,by:real(B.by)}))}));};
  const boardDo0=UI.boardDo;
  UI.boardDo=function(op,a){if(!S.on||S.building)return boardDo0.call(this,op,a);
    const M=UI.boardUi();if(M.pendingBoard)return {ok:false};
    const c={kind:'board',op};for(const k of ['id','bid','rev','spec','offer','answer'])if(a&&a[k]!==undefined)c[k]=a[k];
    const cid=send(c);if(!cid){UI.boardDone(op,{ok:false,why:'Host bağlı değil; borsa işlemi gönderilmedi'});return {ok:false};}
    M.pendingBoard=true;UI.marketRender();
    waits[cid]=res=>UI.boardDone(op,{ok:res.status==='ok',why:why(res)});
    return {ok:true,pending:true};};
  /* FED-HARITA-TICARET-UX.0 (36): borsa satırının rota / ETA'sı host görünümündeki yetkili alandan (mkt.board[].route ya da bids[].route; host'un
     kanonik Commerce.boardRouteInfo'su, yeni ağ komutu yok). Değer yalnız aynı ilan rev'i ve aynı karşılıkla (r,v) hesaplanmışsa "host hesabı"
     olarak gösterilir; ilan / karşılık değiştiyse eski değer "yeniden hesaplanıyor" ile kalır (yeni seçime uygulanmaz); alan yoksa "bilinmiyor".
     Misafir yerelde rota hesaplamaz; panel görünüm değişince zaten yerinde yeniden çizilir (marketRender: taslak, kaydırma, odak korunur). */
  UI.boardRouteMp=function(L,bidder,pay){
    const online=!!(S.J&&S.J.hostOnline),me=bidder===G.p.id,B=me?null:(L.bids||[]).find(B=>B.by===bidder&&['pending','agreed'].includes(B.st)),x=me?L.route:B&&B.route;
    if(!x)return UI.boardRouteHtml(null,{online});
    const same=x.rev===(L.rev|0)&&x.r===pay.r&&x.v===pay.v,day=Math.floor((typeof G!=='undefined'&&G&&G.day)||0);
    return UI.boardRouteHtml(x,{online,busy:!same,age:Math.max(0,day-(x.day|0))});
  };
  /* TİCARET-SAHA-MP-TAMAMLAMA.0: Borsa tek seferlik ilan sınırı host'un hesabı (görünüm mkt.cap); host verisi yoksa ya da host bağlı değilse
     null (form "denetleniyor"; kesin ret yalnız host'tan). Kendi devleti dışında yerel işlev aynen. */
  if(typeof Commerce!=='undefined'&&typeof Commerce.boardOnceCap==='function'){const cap0=Commerce.boardOnceCap;
    Commerce.boardOnceCap=function(e){if(!S.on||!mine(e))return cap0.apply(this,arguments);const m=mv();return m&&Number.isFinite(m.cap)&&S.J&&S.J.hostOnline?m.cap:null;};}
  /* MP.6.2 — ittifakı sonlandır, ticaret anlaşmasını feshet, ambargo: gerçek onay pencereleri → komut */
  wrap('endAlliance',(o,e,other)=>mine(e)&&other?r({kind:'endAlliance',target:real(other.id)}):NOT_MP);
  wrap('breakPact',(o,a,b)=>{if(!mine(a)||!b)return o(a,b);send({kind:'unpact',target:real(b.id)});});
  /* TİCARET-SON-EKSİKLER.0: çok taraflı transit talebi / onayı / geri çekme → host komutu. Sonuç yalnız host yanıtıyla (iyimser durum yok);
     ayna gelince TİCARET → Liman izinleri bölümü host'un kaydıyla yeniden çizilir. */
  if(typeof Commerce!=='undefined')for(const [nm,mk] of [['transitVote',(e,id,yes)=>({kind:'transitVote',id:+id,yes:!!yes})],['transitCancel',(e,id)=>({kind:'transitCancel',id:+id})],
    ['transitAsk',(e,o,src,port,options)=>o?{kind:'transitAsk',target:real(o.id),source:+src,port:+port,...options}:null],
    ['renewPermits',(e,owners,term)=>({kind:'transitRenewBatch',owners:owners.map(real),term})]]){const f0=Commerce[nm];
    Commerce[nm]=function(e,...a){if(!S.on||S.building)return f0.call(this,e,...a);if(!mine(e))return {ok:false,why:'Yetki yok'};const c=mk(e,...a);if(!c)return {ok:false,why:'Geçersiz talep'};
      const cid=send(c);if(!cid)return {ok:false,why:'Host bağlı değil; karar gönderilmedi.'};
      waits[cid]=res=>{
        const ok=res.status==='ok';
        toast(ok?'⚓ Host işledi: '+(Commerce.transitStates[res.extra?.st]||'tamam'):'⚓ Host reddetti: '+why(res),!ok);
        if(nm==='renewPermits')CommerceUI.renewResult(ok?{ok:true,results:(res.extra?.results||[]).map(row=>({...row,owner:local(row.owner)}))}:{ok:false,why:why(res)});
        if(nm==='transitAsk'&&ok&&doc.getElementById('cargoReason'))CommerceUI.open('transit',res.extra?.id);
      };
      return {ok:true,pending:true};};}
  /* LİMAN-HARİTA-SEÇİM.0: tek seferlik kargo / hediye liman çifti önizlemesi — mevcut salt-okunur 'quote' komutu (host dealQuote + dipGate
     gerekçeleri; yeni komut / alan yok). Sonuç yalnız ok + gerekçe; rota / gizli liman listesi gelmez. */
  UI.guestDealQuote=(to,give,want,done)=>{
   if(!S.on)return false;const g=dealItems(give),w=dealItems(want);if(g.includes(null)||w.includes(null)){done({ok:false,reasons:['Madde çok oyunculuda gönderilemez']});return true;}
   const cid=send({kind:'quote',to:real(to),give:g,want:w});
   if(cid)waits[cid]=res=>{const x=res.extra;if(res.status!=='ok'||!x){done(null);return;}done({ok:!!x.ok,reasons:(x.reasons||[]).map(String)});};else done(null);
   return true;};
  UI.guestHdQuote=(to,source,port,r,v,done)=>{if(!S.on)return false;const cid=send({kind:'hdQuote',target:real(to),source,port,r,v});if(!cid)return false;waits[cid]=res=>done(res.status==='ok'&&res.extra||{ok:false,why:why(res)});return true;};   /* KÜLTÜR-V3-BOYUTSAL.1 */
  UI.guestCargoPortal=(id,on)=>{if(!S.on)return false;const cid=send({kind:'cargoPortal',id,on});if(cid)waits[cid]=res=>{if(res.status==='ok')for(const b of document.querySelectorAll(`[data-a="commercePortal"][data-x="${id}:${on}"]`)){b.dataset.x=id+':'+(on?0:1);b.setAttribute('aria-pressed',String(!!on));b.classList.toggle('pri',!!on);b.textContent=(on?'☑':'☐')+' Portalları kullan';}
   toast(res.status==='ok'?(on?'Sevkiyat portalları kullanacak.':'Sevkiyat yalnız hat kullanacak.')+(res.extra?.why?' '+res.extra.why:''):'Host reddetti: '+why(res),res.status!=='ok');};return true;};   /* KÜLTÜR-V3-BOYUTSAL.3 D */
  UI.guestCargoPreview=(target,source,port,volA,volB,every,done,por)=>{
   if(!S.on)return false;
   const cid=send({kind:'cargoPreview',target:real(target),source,port,volA,volB,every,...(por?{por:true}:{})});
   if(cid)waits[cid]=res=>{
    const row=res.extra;
    if(res.status!=='ok'||!row){done(null);return;}
    done({...row,missing:row.missing.map(local),missingPermitOwners:row.missingPermitOwners.map(l=>({...l,o:local(l.o),c:local(l.c)})),stops:row.stops.map(s=>s.owner===undefined?s:{...s,owner:local(s.owner)})});
   };else done(null);
   return true;
  };
  wrap('revokePortTransit',(o,e,t)=>mine(e)&&t&&!!send({kind:'revokePortTransit',target:real(t.id)}));
  wrap('setEmbargo',(o,e,t,on)=>{if(!mine(e)||!t)return false;return !!send({kind:'embargo',target:real(t.id),on:!!on});});
  /* MP.6.3 — ortak savaş ganimeti paylaşımı: GERÇEK STARS penceresi (UI.openSettlement) host'un verisiyle çizilir. Aynada sefer
     kaydı yok; durum, görünürlük, uygulama kapısı ve teklif nesneleri host'un 'settle' görünümünden (yalnız katılımcıya),
     taslak önizlemesi host'un motorundan (settleQuote). Oy / sun / uygula / geri çek → MP komutu; oyu yalnız bu oyuncu verir. */
  wrap('settlementState',(o,x)=>x&&x.__mp?{state:x.state,why:x.why||''}:o(x));
  wrap('settlementVisible',(o,e,row)=>row&&row.__mp?!!row.vis:o(e,row));
  wrap('settlementOffer',(o,id)=>SET.offers.get(id)||o(id));
  wrap('settlementApplyQuote',(o,e,id)=>{const x=SET.offers.get(id);if(!x)return o(e,id);return x.apply&&x.apply.ok?{ok:true,offer:x,transfers:[]}:{ok:false,why:(x.apply&&x.apply.why)||x.why||'Uygulanabilir ortak onayı yok'};});
  wrap('settlementPreview',(o,e,campaign,assign)=>{if(!mine(e))return o(e,campaign,assign);const key=campaign+'|'+JSON.stringify(assign||null);
    if(SET.quotes[key])return SET.quotes[key];
    if(!SET.wait[key]){const a=assign?Object.fromEntries(Object.entries(assign).map(([k,v])=>[k,real(+v)])):null,cid=send({kind:'settleQuote',campaign:+campaign,assign:a});
      if(cid){SET.wait[key]=1;waits[cid]=res=>{delete SET.wait[key];SET.quotes[key]=res.status==='ok'?setQuote(res.extra):{ok:false,why:'Host reddetti: '+why(res)};
        const L=SET.last;if(L&&L[0]===campaign&&setShown())UI.openSettlement(...L);};}}
    return {ok:false,why:'Paylaşım taslağı host\'un motorundan alınıyor…'};});
  const sres=(c,okText)=>{const cid=send(c);if(!cid)return {ok:false,why:'Host bağlı değil; karar gönderilmedi.'};
    waits[cid]=res=>{toast(res.status==='ok'?okText:'Host reddetti: '+why(res),res.status!=='ok');SET.quotes={};};return {ok:true,state:'pending'};};
  wrap('settlementSubmit',(o,e,campaign,stamp,assign)=>mine(e)?sres({kind:'settleSubmit',campaign:+campaign,stamp:String(stamp),assign:assign?Object.fromEntries(Object.entries(assign).map(([k,v])=>[k,real(+v)])):null},'Paylaşım teklifi host\'ta kaydedildi; ortakların onayı bekleniyor.'):NOT_MP);
  wrap('settlementVote',(o,e,id,yes)=>mine(e)?sres({kind:'settleVote',offer:+id,yes:!!yes},yes?'Onayın host\'ta kaydedildi.':'Reddin host\'ta kaydedildi.'):NOT_MP);
  wrap('settlementApply',(o,e,id)=>mine(e)?sres({kind:'settleApply',offer:+id},'Paylaşım host\'ta uygulandı.'):NOT_MP);
  wrap('settlementWithdraw',(o,e,id)=>mine(e)?sres({kind:'settleWithdraw',offer:+id},'Teklif geri çekildi.'):NOT_MP);
  const os0=UI.openSettlement.bind(UI);UI.openSettlement=function(...a){if(S.on)SET.last=a;return os0(...a);};
  /* taslak girişi: tek oyunculuda savaş katkı kaydından (aynada sefer kaydı yok) — host'un "taslak açılabilir" listesi aynı düğmeyle */
  const sa0=UI.settlementAgenda.bind(UI);UI.settlementAgenda=function(){const h=sa0();if(!S.on)return h;const v=hv(),d=v&&v.settle?v.settle.drafts:[];
    return h+(d.length?'<details class="dcDetails" open><summary>Ortak savaş paylaşımı taslakları</summary>'+d.map(c=>'<button class="abtn" data-a="shareOpen" data-x="'+(+c)+'">⚖ Sefer '+(+c)+' · Paylaşım taslağı hazırla</button>').join('')+
      '<div class="mini">Seferdeki bütün cepheler kapandı. Taslak host\'un motorunda hazırlanır; sunmak oy vermek değildir.</div></details>':'');};
  /* MP.6.1 — gerçek anlaşma penceresi: GÖNDER → MP.3 'offer' (yalnız MP.3'ün desteklediği maddeler: kaynak ve barış).
     Karşı tarafın stoğu aynada yok; uygunluğu host denetler ve sonucu bildirir. */
  wrap('warSupportGate',(o,e,s,it)=>mine(e)&&it?.t==='warJoin'&&(Number.isSafeInteger(it.front)||Number.isSafeInteger(it.plan))&&G.p.contact[it.target]?{ok:true,why:'Kesin katılım koşullarını host doğrular'}:o(e,s,it));
  const dealSend0=UI.dealSend.bind(UI);
  /* MP-FIELD-VERIFY.0 (Q6 saha: "toprak vaadi + destek teklifi bazen host'a ulaşmıyor"): taslak eskiden gönderildiği AN silinip "gönderildi"
     yazılıyordu; komut kaybolursa (kapanan / yarı ölü soket) ya da host reddederse oyuncunun elinde ne teklif ne taslak kalıyordu.
     Artık tek işlem (S.dealTx: cid + içerik imzası): taslak host'un YANITINA kadar korunur; yanıt gelmezse aynı cid yeniden gönderilir
     (host sonuç önbelleği cid'e göre ikinci kaydı engeller; içerik aynıysa motor 'duplicate' der) — çift teklif oluşmaz. Ret / bağlantı
     hatasında taslak düzenlenebilir kalır. İz: S.dealTrace (işlem kimliğiyle taslak → dokunuş → gönderim → host yanıtı → kayıt → ileti). */
  const dealItems=l=>(l||[]).map(i=>i&&(i.t==='res'||i.t==='cargo')&&Number.isInteger(i.v)?{t:i.t,r:i.r,v:i.v,...(i.t==='cargo'&&(i.source!==undefined||i.target!==undefined)?{source:i.source,target:i.target,...(i.dim?{dim:true}:{})}:{}),...(i.t==='cargo'&&i.por?{por:true}:{})}:i&&i.t==='warJoin'?{t:'warJoin',target:real(i.target),...(i.plan?{plan:i.plan}:{front:i.front}),...(i.breakAlly?{breakAlly:true}:{}),...(i.breakNap?{breakNap:true}:{})}:i&&i.t==='vassal'?{t:'vassal',type:i.type,war:i.war}:i&&i.t==='landPromise'?{t:'landPromise',sys:i.sys,front:i.front}:i&&i.t==='fedPeace'?{t:'fedPeace'}:i&&i.t==='sys'&&Number.isInteger(i.id)?{t:'sys',id:i.id}:i&&i.t==='tribute'&&Number.isInteger(i.v)?{t:'tribute',r:i.r,v:i.v}:i&&i.t==='warOn'&&Number.isInteger(i.target)?{t:'warOn',target:real(i.target),...(Number.isInteger(i.until)?{until:i.until}:{})}:i&&i.t==='tech'&&typeof i.id==='string'?{t:'tech',id:i.id}:i&&i.t==='lux'&&typeof i.k==='string'?{t:'lux',k:i.k}:i&&i.t==='peaceWith'&&Number.isInteger(i.target)&&Number.isInteger(i.front)?{t:'peaceWith',target:real(i.target),front:i.front}:i&&i.t==='portTransit'?{...i}:i&&TREATY.includes(i.t)?{t:i.t}:null);
  const dealCmd=d=>{const give=dealItems(d.give),want=dealItems(d.want);if(give.includes(null)||want.includes(null))return {bad:true};if(!give.length&&!want.length)return {empty:true};
    const ctr=S.counter&&S.counter.to===d.to?S.counter:null;const cmd=ctr?{kind:'counter',offer:ctr.offer,give,want}:{kind:'offer',to:real(d.to),give,want};return {cmd,ctr,sig:JSON.stringify(cmd)};};
  const dealTrace=(tx,step,x)=>{S.dealTrace=S.dealTrace||[];S.dealTrace.push({tx:tx&&tx.id||null,step,at:Date.now(),day:Math.floor(G.day||0),...(x||{})});if(S.dealTrace.length>60)S.dealTrace.shift();};
  const dealShown=to=>UI.deal&&UI.deal.to===to&&doc.getElementById('diploPane')?.classList.contains('show')&&UI.diploPage==='deal';
  const dealRedraw=to=>{if(dealShown(to))try{UI.drawDeal();}catch{}};
  function dealTxDone(tx,res){if(S.dealTx!==tx)return;S.dealTx=null;S.dealDone=S.dealDone||new Set();S.dealDone.add(tx.cid);if(S.dealDone.size>16)S.dealDone.delete(S.dealDone.values().next().value);
    const dup=res.status!=='ok'&&res.code==='duplicate',ok=res.status==='ok'||dup,ai=res.status==='ok'&&res.extra&&res.extra.ai,R=window.MP71Dip?MP71Dip.AI_REPLY:{},nm=G.emps[tx.to]?.name||'';
    const msg=res.code==='command-unconfirmed'?why(res)+' Gelen kutusu → Gönderilen bölümüne bak. Taslak korunuyor.':
      ok?(dup?'Bu teklif zaten bekliyor — '+nm+'. Durum: Gelen kutusu → Gönderilen.':ai?nm+' '+(R[ai]||ai):'Teklif gönderildi — '+nm+'. Durum: Gelen kutusu → Gönderilen.'):'Host reddetti: '+(window.MP71Dip?MP71Dip.why(res):why(res))+' — taslak korunuyor; düzenleyip yeniden sunabilirsin.';
    dealTrace(tx,'reply',{status:res.status,code:res.code||null,offer:res.extra&&res.extra.offer||null,dup:!!res.dup});
    if(ok){if(tx.ctr&&S.counter&&S.counter.offer===tx.ctr)S.counter=null;
      /* taslak yalnız GÖNDERİLEN içerikle aynıysa temizlenir (yanıt beklerken düzenlenen taslak korunur) */
      const cur=UI.deal&&UI.deal.to===tx.to?dealCmd(UI.deal):null,saved=UI._diploDrafts&&UI._diploDrafts[tx.to],same=cur?cur.sig===tx.sig:saved?dealCmd(saved.deal).sig===tx.sig:false;
      if(same){const shown=dealShown(tx.to);UI.forgetDeal(tx.to);if(shown){UI.openDeal(tx.to);UI.dealMsg=msg;}}
      else if(UI.deal&&UI.deal.to===tx.to)UI.dealMsg=msg+' (Düzenlediğin taslak korunuyor.)';}
    else if(UI.deal&&UI.deal.to===tx.to)UI.dealMsg=msg;else if(UI._diploDrafts&&UI._diploDrafts[tx.to])UI._diploDrafts[tx.to].msg=msg;
    toast(msg,!ok);dealTrace(tx,'msg',{ok,msg:msg.slice(0,160)});dealRedraw(tx.to);}
  function dealTxSend(tx,reason){const cid=send(tx.cmd,tx.cid,true);tx.tries++;tx.last=Date.now();tx.sent=!!cid;dealTrace(tx,reason,{cid:tx.cid,sent:!!cid,err:cid?null:S.lastSendWhy||null});
    if(!cid&&S.lastSendWhy==='command-unconfirmed'){delete waits[tx.cid];dealTxDone(tx,{status:'rejected',code:'command-unconfirmed'});}
    return !!cid;}
  /* bağlantı dönünce ya da yanıt gecikince aynı işlem (aynı cid) yeniden gider — syncWatch her turda çağırır */
  S.dealTxTick=now=>{const tx=S.dealTx;if(!tx)return;const J=S.J;if(!(J&&J.ws&&J.ws.readyState===1&&J.hostOnline))return;
    if(now-tx.last<(tx.sent?8000:1500))return;if(tx.tries>=6){if(!tx.stuck){tx.stuck=true;const m='Host yanıt vermedi — taslak korunuyor. TEKLİFİ SUN aynı işlemi yeniden gönderir (çift teklif oluşmaz).';if(UI.deal&&UI.deal.to===tx.to)UI.dealMsg=m;dealTrace(tx,'stuck');dealRedraw(tx.to);}return;}
    dealTxSend(tx,'resend');};
  UI.dealSend=function(){if(!S.on)return dealSend0();this.ensureDiploWorld();const d=this.deal;if(!d)return;
    const c=dealCmd(d),it=l=>(l||[]).map(i=>({t:i.t,...(i.front!==undefined?{front:i.front}:{}),...(i.plan!==undefined?{plan:i.plan}:{}),...(i.sys!==undefined?{sys:i.sys}:{}),...(i.target!==undefined?{target:real(i.target)}:{})}));
    if(c.bad){this.dealMsg='Çok oyunculuda kaynak, barış, antlaşma maddeleri (saldırmazlık, ticaret, ittifak, sensör, geçiş), Sistem Devri, Haraç, cephe kimliğine bağlı savaş desteği, savaş içi teslim, toprak vaadi ve federasyonlar arası ortak barış, son tarihli Genel Savaş Sözü, teknoloji ve lüks mal erişimi gönderilebilir; casusluk ağı henüz yok.';this.drawDeal();return;}
    if(c.empty){this.dealMsg='Teklif boş.';this.drawDeal();return;}
    const tx0=S.dealTx;
    if(tx0){dealTrace(tx0,'tap',{same:tx0.sig===c.sig});
      if(tx0.sig===c.sig&&tx0.to===d.to){const okSend=dealTxSend(tx0,'resend-tap');if(S.dealTx!==tx0)return;tx0.stuck=false;
        this.dealMsg=okSend?'Teklif yanıt bekliyor — aynı işlem yeniden gönderildi (çift teklif oluşmaz). İşlem '+tx0.id+'.':'Bağlantı yok; taslak korunuyor — bağlantı dönünce aynı işlem kendiliğinden yeniden gider.';this.drawDeal();return;}
      this.dealMsg='Önceki teklifin host yanıtı bekleniyor (işlem '+tx0.id+'); yanıt gelince bunu sunabilirsin. Taslak korunuyor.';this.drawDeal();return;}
    const cid=send(c.cmd,undefined,true);
    if(!cid){this.dealMsg=(S.lastSendWhy==='stale-world'?'Dünya güncel değil — teklif gönderilmedi; önce MP çubuğundan YENİDEN EŞİTLE.':S.lastSendWhy==='guard-active'?'Geçici AI koruması sürüyor — teklif gönderilmedi.':'Bağlantı yok; teklif gönderilmedi.')+' Taslak korunuyor.';
      dealTrace(null,'send-fail',{err:S.lastSendWhy||null});toast(this.dealMsg,true);this.drawDeal();return;}
    const tx={id:cid.slice(-6),cid,to:d.to,sig:c.sig,cmd:c.cmd,ctr:c.ctr?c.ctr.offer:null,at:Date.now(),last:Date.now(),tries:1,sent:true};S.dealTx=tx;
    dealTrace(tx,'draft',{to:real(d.to),give:it(d.give),want:it(d.want)});dealTrace(tx,'send',{cid,kind:c.cmd.kind});
    waits[cid]=res=>dealTxDone(tx,res);
    this.dealMsg='Teklif host\'a gönderildi — yanıt bekleniyor (işlem '+tx.id+'). Taslak yanıt gelene dek korunur.';this.drawDeal();};
  /* anlaşma penceresinin yerel önizlemesi: karşı tarafın stoğu aynada yok (kabuk). MP.3 dipGate ile aynı kural: misafirde yalnız
     KENDİ yükümlülükleri denetlenir, karşı tarafın kaynak satırları ("Ad → …") düşer; kesin denetim host'ta (offer / respond). */
  /* MP-TECHLUX.0: "İstiyorum" tarafında teknoloji / lüks mal listesi karşı tarafın gizli ağacı / varlığıdır — aynada yoktur; liste host'un
     dealAssets yanıtından gelir (yalnız İZLENİYOR istihbaratla; altında host liste döndürmez, neden gösterilir). */
  {const dealAdd0=UI.dealAdd.bind(UI);UI.dealAdd=function(x){const [side,kind]=String(x).split(':');if(!S.on||side!=='want'||(kind!=='tech'&&kind!=='lux'))return dealAdd0(x);
    this.ensureDiploWorld();const d=this.deal;if(!d)return;const to=d.to;const cid=send({kind:'dealAssets',to:real(to)});if(!cid){toast('Bağlantı yok — liste host\'tan alınamadı',true);return;}
    waits[cid]=res=>{if(res.status!=='ok'){toast('Host reddetti: '+why(res),true);return;}const ex=res.extra||{};if(!ex.intel){toast(ex.why||'İZLENİYOR istihbaratı gerekir',true);return;}
      const rows=kind==='tech'?(ex.tech||[]):(ex.lux||[]);if(!rows.length){toast(kind==='tech'?'İstenebilecek teknoloji yok':'Bu tarafın lüks malı yok',true);return;}
      UI.pickList(kind==='tech'?'Hangi teknoloji?':'Hangi mal?',rows.map(r=>kind==='tech'?esc(r.n)+(r.ok?'':' — ⛔ '+esc(r.why)):esc((r.ico||'')+' '+r.n)),i=>{if(!UI.deal||UI.deal.to!==to)return;const r=rows[i];if(!r)return;
        if(kind==='tech'&&!r.ok){toast(r.why,true);return;}const it=kind==='tech'?{t:'tech',id:r.id}:{t:'lux',k:r.k};if(!UI.deal.want.some(w=>w.t===it.t&&(w.id===it.id||w.k===it.k&&it.k)))UI.deal.want.push(it);UI.drawDeal();});};};}
  /* MP-DIPLO5 NF-6: Barıştırma seçimi host'tan (misafir aynasında savaş defteri ve diğer insanların kimliği yok) — yalnız bildiği savaşlar */
  UI.peaceWithPick=function(d,side,src,other,list){if(!S.on)return false;const to=d.to;const cid=send({kind:'peaceWithList',to:real(to),side});if(!cid){toast('Bağlantı yok — liste host\'tan alınamadı',true);return true;}
    waits[cid]=res=>{if(res.status!=='ok'){toast('Host reddetti: '+why(res),true);return;}const rows=((res.extra||{}).rows||[]).map(r=>({...r,target:local(r.target)}));
      if(!rows.length){toast(side==='give'?'Barıştırılacak bilinen savaşın yok (karşı tarafla kendi savaşın için Barış maddesini kullan)':'Onun bilinen, sürmekte olan bir savaşı yok',true);return;}
      UI.pickList('Hangi savaş bitsin?',rows.map(r=>esc(r.name)+' ile savaş · Cephe #'+r.front+(r.human?' (insan — ayrı onay)':'')),i=>{if(!UI.deal||UI.deal.to!==to)return;const r=rows[i];if(!r)return;
        const L=side==='give'?UI.deal.give:UI.deal.want;if(!L.some(x=>x.t==='peaceWith'&&x.target===r.target))L.push({t:'peaceWith',target:r.target,front:r.front});UI.drawDeal();});};return true;};
  const pwHost=m=>/(^|→ )Üçüncü Tarafla Barış: /.test(String(m));   /* Barıştırma geçerliliği (cephe, diğer savaşanın onayı) host'ta denetlenir */
  wrap('dealQuote',(o,offer)=>{let q=o(offer);if(q&&offer&&[...(offer.give||[]),...(offer.want||[])].some(i=>i&&i.t==='peaceWith')){const gf=(q.giveFail||[]).filter(m=>!pwHost(m)),wf0=(q.wantFail||[]).filter(m=>!pwHost(m)),rs=(q.reasons||[]).filter(m=>!pwHost(m));
      q={...q,giveFail:gf,wantFail:wf0,reasons:rs,ok:!gf.length&&!wf0.length&&!rs.length};}
    if(!q||!offer||offer.from!==0||!G.emps[offer.to])return q;
    const pre=String(G.emps[offer.to].name)+' → ',wf=[],reasons=(q.reasons||[]).filter(r=>!String(r).startsWith(pre));   // wantFail = karşı tarafın satırları
    if(!(q.wantFail||[]).length&&reasons.length===(q.reasons||[]).length)return q;
    return {...q,wantFail:wf,reasons,ok:!(q.giveFail||[]).length&&!wf.length&&!reasons.length};});
  /* gelen kutusundaki MP teklifi için "Karşı teklif hazırla" (aiDealOpen → offCounter): karşı teklif bağlamı hatırlanır, GÖNDER → 'counter' */
  const aiDealOpen0=UI.aiDealOpen.bind(UI);
  UI.aiDealOpen=function(p){if(S.on&&p){const v=S.J&&S.J.game.view,o=v&&v.dip&&v.dip.offers.find(x=>x.status==='pending'&&x.to===S.J.empireId&&local(x.from)===p.from&&x.born===p.born);
    S.counter=o?{offer:o.id,to:p.from}:null;}return aiDealOpen0(p);};
  /* misafirde anlaşma YEREL uygulanmaz (ayna bir sonraki turda ezer; host'a ulaşmaz): yanlış "imzalandı" gösterilmesin */
  UI.eventDecisionAuthority=()=>true; // Visible choices still commit only through the owned host command.
  const applyChoice0=UI.applyEventChoice.bind(UI);UI.applyEventChoice=function(note,index,world){
    if(!S.on)return applyChoice0(note,index,world);
    if(world&&world!==G.emps||!Number.isSafeInteger(note?.decisionId)||!Number.isInteger(index))return {ok:false,why:'Yetkili olay kimliği yok'};
    const key='eventChoice::'+note.decisionId;if(decBusy(key))return {ok:false,why:'Karar host yanıtını bekliyor'};
    const cid=send({kind:'eventChoice',id:note.decisionId,choice:index});if(!cid)return {ok:false,why:'Host bağlı değil; karar uygulanmadı'};
    S.decWait.set(key,{cid,gen:S.gen|0});UI.drawInbox();for(const b of doc.querySelectorAll('#modal [data-a="evch"],#modal [data-a="anomch"],#modal [data-a="chch"]'))b.disabled=true;
    waits[cid]=res=>{if(S.decWait.get(key)?.cid===cid)S.decWait.delete(key);if(res.status!=='ok'){toast('Host reddetti: '+why(res),true);return;}
      S.resolvedChoices=S.resolvedChoices||new Set();S.resolvedChoices.add(note.decisionId);if(S.resolvedChoices.size>128)S.resolvedChoices.delete(S.resolvedChoices.values().next().value);
      G.inbox=(G.inbox||[]).filter(n=>n.decisionId!==note.decisionId);UI._openNote=null;UI.drawInbox();
      UI.openModal('<div class="mhd"><span>SONUÇ</span></div><div class="mbd">'+esc(res.extra?.result||'Karar host tarafından uygulandı.')+'</div><div class="mft"><button class="ch" data-a="closem"><div class="cht">Kapat</div></button></div>','sci');
    };return {ok:true,pending:true};
  };
  wrap('executeDeal',()=>{toast('Çok oyunculuda anlaşma kararı gelen kutusundan verilir; host uygular.',true);return false;});
  /* MP.6.1 — gerçek gelen kutusu: karar → MP komutu. MP.3 tekliflerinde uygunluğu host denetler (karşı tarafın stoğu aynada yok). */
  /* MP.7.4: kaydırılan kartın imzası saklanır (ayna G.inbox'ı her kurulumda yeniler) */
  if(typeof UI.noteSwipe==='function'){const ns0=UI.noteSwipe.bind(UI);UI.noteSwipe=function(uid){const it=(G.inbox||[]).find(n=>n.uid===+uid),ok=ns0(uid);if(ok&&it&&S.on){S.swiped.add(noteSig(it));saveSwiped();}return ok;};}
  UI.rememberStashedNotices=items=>{
    if(!S.on||!items.length)return;
    for(const it of items)S.swiped.add(noteSig(it));
    saveSwiped();
  };
  const DI=DiplomaticInbox,resolve0=DI.resolve.bind(DI),gate0=DI.gate.bind(DI);
  /* MP.8: karar kilidi yalnız aynı bağlantı kuşağında geçerli (bkz. tam ayna) */
  const decBusy=dk=>{const w=S.decWait.get(dk);return !!w&&w.gen===(S.gen|0);};
  UI.eventChoiceWaiting=id=>decBusy('eventChoice::'+id);
  UI.fedFoundWaiting=id=>decBusy('fedFoundReply::'+id);
  UI.fedVoteWaiting=(fid,token)=>decBusy('fedVote:'+fid+':'+token);   // BETA-EVENT-UX.0: kart yeniden kurulsa da bekleyen oy görünür
  UI.contractWaiting=r=>decBusy(sozKey(r));   // KÜLTÜR-V3-KALİTE.2B
  DI.gate=function(rec){if(S.on&&rec?.kind==='sozlesme'&&rec.status==='pending'&&decBusy(sozKey(rec)))return {ok:false,why:'Karar gönderildi; host yanıtı bekleniyor'};if(S.on&&rec?.kind==='fedfound'&&decBusy('fedFoundReply::'+rec.note.data))return {ok:false,why:'Karar host yanıtını bekliyor'};if(S.on&&rec&&(rec._mpWait||rec.mp&&decBusy('respond:'+rec.mp+':')))return {ok:false,why:'Karar gönderildi; host yanıtı bekleniyor'};if(S.on&&rec&&rec.mpSq!==undefined){return rec.status==='pending'?{ok:true,why:''}:{ok:false,why:'Teklif sonuçlandı',terminal:true};}
    if(S.on&&rec&&rec.mp){if(rec.status!=='pending')return {ok:false,why:'Teklif sonuçlandı',terminal:true};return {ok:true,why:''};}return gate0(rec);};
  DI.resolve=function(id,yes,option,world){
    if(!S.on)return resolve0(id,yes,option,world);
    const rec=this.get(id);if(!rec||rec.status!=='pending')return {ok:false,why:'Teklif geçersiz'};
    let c=null;
    if(rec.kind==='fedfound')c={kind:'fedFoundReply',id:rec.note.data,accept:!!yes,revision:fedFoundRecordRevision(rec)};
    else if(rec.mpSq!==undefined)c={kind:'statusQuoReply',from:rec.mpSq,accept:!!yes};
    else if(rec.mp)c={kind:'respond',offer:rec.mp,action:yes?'accept':'reject'};
    else if(rec.kind==='invite')c={kind:'fedReply',fed:rec.fid,action:yes?'accept':'reject'};
    else if(rec.kind==='fedvote')c={kind:'fedVote',fed:rec.fid,token:String(rec.token),yes:!!yes};
    else if(rec.kind==='sozlesme'){const [,by,u]=rec.key.split(':').map(Number),rev=+rec.token;c={kind:'cultureOp',op:'yanit',args:[real(by),u,yes?1:0,...(rev?[rev]:[])]};}   // karar öneri numarası + görülen şartla; kayıt yalnız görünüm
    else if(rec.kind==='vassal'){const q=G.emps[rec.fid]?.vassalTalk;if(!q)return {ok:false,why:'Müzakere bulunamadı'};c={kind:'vassalReply',sub:real(rec.fid),id:q.id,round:q.round,action:yes?'accept':'reject'};}
    if(!c)return NOT_MP;
    /* MP.7.4: çift dokunma ikinci komut göndermez — bekleyen karar komut hedefine göre tutulur (ayna kaydı yeniden kursa da) */
    const dk=decKey(c);if(decBusy(dk))return {ok:false,why:'Karar gönderildi; host yanıtı bekleniyor'};
    const cid=send(c);if(cid)S.decWait.set(dk,{cid,gen:S.gen|0});if(!cid)return {ok:false,why:'Host bağlı değil; karar gönderilmedi.'};
    /* MP.7.4: sonuç host'tan gelene kadar kayıt BEKLİYOR kalır (iyimser "kabul edildi" yok); kart ve gelen kutusu yanıtla güncellenir */
    rec._mpWait=cid;rec.why='Karar host\'a gönderildi — yanıt bekleniyor';
    waits[cid]=res=>{delete rec._mpWait;if((S.decWait.get(dk)||{}).cid===cid)S.decWait.delete(dk);
      if(res.status==='ok'){rec.status=yes?rec.kind==='sozlesme'?'waiting':'accepted':'rejected';rec.finished=G.day;rec.why='';G.inbox=(G.inbox||[]).filter(n=>!(rec.mp&&n.key==='mp71:'+rec.mp)&&!(rec.kind==='sozlesme'&&n.key===rec.key+':'+rec.token)&&n.rec!==rec.id&&!(rec.note&&n.uid===rec.note.uid));}
      else rec.why='Host reddetti: '+why(res);
      toast(res.status==='ok'?res.extra?.note||'Kararın host\'ta uygulandı.':'Host reddetti: '+why(res),res.status!=='ok');try{UI.drawInbox();UI.topbar();if(typeof ArchiveUI!=='undefined'&&ArchiveUI.selected===rec.id&&!doc.getElementById('modal').classList.contains('hidden'))ArchiveUI.record(rec.id);}catch{}};
    try{UI.drawInbox();}catch{}
    return {ok:true,pending:true};};
}
const TREATY=['peace','nap','pact','ally','intel','passage','portTransit','spynet'];   // mp-core DIP_TREATY ile aynı (MP-DIPLO5 NF-3: + spynet)
/* MP.6.3 — ortak savaş paylaşımı: host görünümü (gerçek kimlikler) → aynadaki numaralar; teklif nesneleri kimlikle kalıcı
   (pencere onay düğmeleri settlementOffer(id)===o denetler) */
const SET={offers:new Map(),quotes:{},wait:{},sig:null,last:null};
/* MP.6.4 casusluk: hedef başına host teklifi (8 s), gelince istihbarat görünümü yeniden çizilir */
const SPY={q:{},wait:{},res:{},pend:null};
function spyQ(id){const c=SPY.q[id];if(c&&Date.now()-c.at<8000)return c.v;
  if(!SPY.wait[id]&&S.J&&S.on){const cid=send({kind:'spyQuote',target:real(id)});if(cid){SPY.wait[id]=1;waits[cid]=res=>{delete SPY.wait[id];if(res.status!=='ok')return;SPY.q[id]={at:Date.now(),v:res.extra};
    if(!holdBuild()&&!S.building)try{UI.keepScroll=true;UI.refresh();}catch{}};}}
  return c?c.v:null;}
const setRow=r=>({...r,from:local(r.from),to:local(r.to),claims:(r.claims||[]).map(local),__mp:1});
const setShares=l=>(l||[]).map(x=>({...x,id:local(x.id)}));
function setQuote(q){if(!q||!q.ok)return {ok:false,why:(q&&q.why)||'Taslak yok'};return {...q,members:q.members.map(local),rows:q.rows.map(setRow),shares:setShares(q.shares)};}
function setOffer(o){return {...o,proposer:local(o.proposer),members:o.members.map(local),rows:o.rows.map(setRow),shares:setShares(o.shares),votes:o.votes.map(v=>({...v,by:local(v.by)})),
  receipt:o.receipt?{at:o.receipt.at,transfers:Array.from({length:o.receipt.n},()=>({}))}:undefined,__mp:1};}
const setShown=()=>{const m=doc.getElementById('modal');return !!(m&&!m.classList.contains('hidden')&&/PAYLAŞIM/.test((m.querySelector('.mhd')||{}).textContent||''));};
function setSync(){
  const v=S.J&&S.J.game&&S.J.game.view;if(!v||!v.settle||typeof G==='undefined'||!G)return;
  const sig=JSON.stringify(v.settle),fresh=!G.settlements||!G.settlements.__mp;if(sig===SET.sig&&!fresh)return;const changed=sig!==SET.sig;SET.sig=sig;if(changed)SET.quotes={};
  const offers=v.settle.offers.map(o=>{const n=setOffer(o),old=SET.offers.get(o.id);if(old){for(const k of Object.keys(old))delete old[k];Object.assign(old,n);return old;}SET.offers.set(o.id,n);return n;});
  if(fresh)G.settlements={v:1,next:1,offers:[],__mp:1};G.settlements.offers=offers;
  if(changed&&S.started&&setShown()&&SET.last)try{UI.openSettlement(...SET.last.slice(0,1));}catch{}   // açık paylaşım penceresi host'un yeni durumunu gösterir
}
/* host önizlemesi (gerçek kimlikler) → aynadaki numaralar; adlar host'ta ilan edenin bilgisiyle süzülmüş gelir */
/* WAR-COALITION.0: host'un koalisyon görünümündeki devlet kimlikleri misafir numarasına (π) çevrilir; sistem kimlikleri, plan kimlikleri ve
   damga olduğu gibi kalır (damga host'a aynen geri gider). */
function coalTerms(t){if(!t)return t;const it=i=>i&&i.t==='warJoin'?{...i,target:local(i.target)}:i;return {...t,from:local(t.from),to:local(t.to),give:(t.give||[]).map(it),want:(t.want||[]).map(it)};}
function coalQuote(q){return q&&{...q,members:(q.members||[]).map(local),invalid:(q.invalid||[]).map(x=>({...x,member:local(x.member)})),pending:(q.pending||[]).map(local)};}
function coalLocal(x){if(!x||typeof x!=='object')return x;const o={...x};
  if(Number.isInteger(o.target))o.target=local(o.target);if(o.preview)o.preview=warLocal(o.preview);if(o.quote)o.quote=coalQuote(o.quote);
  if(o.prep)o.prep={...o.prep,owner:local(o.prep.owner),target:local(o.prep.target),commitments:(o.prep.commitments||[]).map(c=>({...c,member:local(c.member),terms:coalTerms(c.terms)})),...(o.prep.invites?{invites:o.prep.invites.map(v=>({...v,member:local(v.member),...(v.counter?{counter:coalTerms(v.counter)}:{}),...(v.terms?{terms:coalTerms(v.terms)}:{})}))}:{}),...(o.prep.quote?{quote:coalQuote(o.prep.quote)}:{})};
  if(o.candidates)o.candidates=o.candidates.map(c=>({...c,id:local(c.id),...(c.counter?{counter:coalTerms(c.counter)}:{})}));
  if(o.results)o.results=o.results.map(r=>({...r,member:local(r.member)}));return o;}
function warLocal(p){const m=x=>x&&{...x,id:local(x.id)};return {...p,target:m(p.target),certain:(p.certain||[]).map(m),conditional:(p.conditional||[]).map(m),...(p.stances?{stances:p.stances.map(m)}:{})};}
const vasTerms=(type,t)=>{const o={};for(const k of ['tax','science','defense','war','autonomy','duration','renegotiate','sensors'])if(t&&t[k]!==undefined)o[k]=JSON.parse(JSON.stringify(t[k]));return o;};
/* MP-FIELD-FIX.0: oyuncuya ham kod gösterilmez — motorun kendi gerekçesi varsa o; bilinmeyen kural kodunda "Kural izin vermedi" (kod tanı için parantezde) */
function why(res){const det=res.detail&&res.detail.length?res.detail.join(' · '):'',c=String(res.code||'');
  if(c==='rules:engine'&&det)return det;const base=MP1View.ERR[c]||(/^rules:/.test(c)?'Kural izin vermedi ('+c.slice(6)+')':c);return base+(det?' — '+det:'');}
function send(cmd,cid0,quiet){const J=S.J;if(!J)return null;const r=J.cmd(cmd,cid0);S.stats.sent[cmd.kind]=(S.stats.sent[cmd.kind]||0)+1;
  if(!r.ok&&quiet){S.lastSendWhy=r.why;return null;}
  if(!r.ok){toast(r.why==='host-yok'?'Host bağlı değil; emir gönderilmedi.':r.why==='baglanti'?'Bağlantı yeniden kuruluyor; emir gönderilmedi.':r.why==='stale-world'?'Dünya güncel değil — emir gönderilmedi. Önce MP çubuğundan YENİDEN EŞİTLE.':r.why==='guard-active'?'Geçici AI koruması sürüyor — dünyan eşitlenince kontrol sana döner; emir gönderilmedi.':'Emir gönderilemedi.',true);return null;}
  S.pend.set(r.cid,{kind:cmd.kind,at:Date.now()});if(S.pend.size>64)S.pend.delete(S.pend.keys().next().value);   // MP-P0: host ACK'i gelene dek bekleyen emir
  return r.cid;}

/* ---- 2. ortak oyun hızı (MP.6.1): yerel hız 0, düğmeler host'un gerçek hızını gösterir ---- */
function paintSpeed(){for(const b of doc.querySelectorAll('#timepod .sp'))b.classList.toggle('on',+b.dataset.x===S.hostSpd);}

/* ---- 3. ayna dünya → motorun kendi deserialize'ı ---- */
function onMessage(m){
  /* MP.8: tam ayna = yeni bağlantı (ya da yeniden eşitleme). Önceki bağlantıda gönderilen kararların yanıtı artık gelmez
     (kopmada kaybolan komut host'a hiç ulaşmamış olabilir); o kuşağın karar kilitleri geçersiz. Gerçek sonuç aynada: uygulandıysa
     kayıt kapalıdır, uygulanmadıysa oyuncu yeniden karar verebilir. Tam bir kez kuralı host'ta (kapalı teklife ikinci yanıt 'closed'). */
  if(m.type==='mirror'){motion.clear();S.appliedGeneration=-1;   /* MP-P0-DESYNC1: "uygulanan" = son BAŞARIYLA kurulan revizyon; tam ayna gelince sıfırlanmaz (eskiden r0 görünüyordu) */
    S.mirrorWorldRev=Number.isSafeInteger(m.worldRev)?m.worldRev:0;S.mirror=m.full;S.rev=m.rev;S.mirrorFull=true;S.fullUnbuilt=true;S.fullRev=m.rev;S.mirrorAt=Date.now();S.gen=(S.gen|0)+1;S.stats.mirrors++;S.pend.clear();if(S.desync.on)S.desync.tryAt=0;schedule();return true;}   // MP-P0: tam ayna = yeni kuşak; önceki kuşağın yanıtsız emir kaydı bekçiyi tetiklemez
  if(m.type==='mirrorDelta'){
    /* MP-P0-DESYNC1: aynı soketten gelen eski (geç) fark yok sayılır — revizyonu geri almaz, ikinci kez uygulanmaz; boşluk varsa TAM ayna
       istenir, ama yanıt beklenirken her farkta yeni istek gönderilmez (istek fırtınası yok). */
    if(S.mirror&&Number.isSafeInteger(m.rev)&&m.rev<=S.rev){S.stats.lateDelta=(S.stats.lateDelta||0)+1;return true;}
    if(!S.mirror||m.base!==S.rev){if(!S.started&&S.boot.failed){S.stats.gapHeld=(S.stats.gapHeld||0)+1;return true;}   // başlangıç durdu: YENİDEN DENE'yi bekler (her farkta istek yok)
      if(Date.now()-(S.desync.askAt||0)>3000){S.desync.askAt=Date.now();S.stats.resyncs++;S.J&&S.J.sendRaw({v:1,type:'resync'});}else S.stats.gapHeld=(S.stats.gapHeld||0)+1;return true;}
    StarsMirror.apply(S.mirror,m.ops);S.mirrorWorldRev=Number.isSafeInteger(m.worldRev)?m.worldRev:0;S.rev=m.rev;S.mirrorFull=false;S.mirrorAt=Date.now();S.stats.deltas++;schedule();return true;}
  /* MP-P0-DESYNC2: host'un geçici AI koruması (yalnız oda seçeneği açıkken) — bu koltuk ve odadaki öteki oyuncular için durum */
  if(m.type==='guard'){if(m.on){S.guard={epoch:m.epoch|0,reason:m.reason==='sync'?'sync':'offline',since:Date.now()};syncLog('guard:on');toast('Bağlantı sorunu sürdüğü için host geçici AI korumasını başlattı: yalnız tehdit altındaki filoların güvenli sisteme çekilir. Devletin ve koltuğun sende.');}
      else{const a=Array.isArray(m.actions)?m.actions.slice(0,12):[];S.guard=null;S.guardSummary={epoch:m.epoch|0,secs:m.secs|0,orders:m.orders|0,actions:a,at:Date.now()};syncLog('guard:off');
        toast('Kontrol yeniden sende. AI koruması '+(m.secs|0)+' sn sürdü'+(a.length?': '+a.map(x=>x.fleet+' → '+x.to).join(' · '):'; hiçbir emir vermedi.'));if(S.sync.why==='guard')syncNote('');}
    try{chip();}catch{}return true;}
  if(m.type==='guardNote'){toast(String(m.name||'Oyuncu').slice(0,24)+(m.on?' — bağlantı sorunu: host geçici AI korumasını başlattı.':' kontrolü geri aldı.'));return true;}
  if(m.type==='pulse'){S.sync.pulse={rev:m.rev|0,mrev:m.mrev|0,day:m.day|0,spd:m.spd|0,perr:m.perr|0,mfail:m.mfail?1:0};S.sync.pulseAt=Date.now();S.stats.pulses=(S.stats.pulses||0)+1;return true;}
  if(m.type==='speed'){if(Number.isFinite(m.n)){if(m.n<=(S.speedN||0)){S.stats.staleSpeed=(S.stats.staleSpeed||0)+1;return true;}S.speedN=m.n;}   // MP.6.3: eski hız iletisi yenisini ezmez
    S.hostSpd=m.spd|0;S.hostWant=Number.isInteger(m.want)?m.want:S.hostSpd;S.stats.speedMsgs++;paintSpeed();if(window.MP61)MP61.speed(m);return true;}
  return false;
}
/* ayna bekletme: yalnız gerçek onay penceresi (#modal) açıkken. MP.6.2: diplomasi sayfası açıkken de ayna uygulanır; sayfa,
   hedef ve anlaşma taslağı yeni dünyaya taşınır (ensureDiploWorld G.p kimliği değişince bunları sıfırlıyordu). */
function fleetRecoveryApplied(a){if(S.appliedGeneration===S.gen&&S.appliedWorldRev>=a.rev)return true;const x=a.extra;if(!x||!Number.isSafeInteger(x.group)||!(x.afterStamp===null||typeof x.afterStamp==='string'))return false;const g=fleetRecoveryGroups(G.p).find(g=>g.id===x.group);return (g?fleetRecoveryStamp(g):null)===x.afterStamp;}
/* WAR-COALITION.0: yalnız kimlikle çalışan, kendi durumunu host'tan / kimlikten yeniden kuran pencereler (.mbox.liveWorld: savaş ilanı + koalisyon akışı,
   gelen kutusu / haberler, İç İstikrar) açıkken dünya uygulanır — harita, tarih ve kabul edilmiş emirler güncellenir; pencere yüzeyi yeni dünyaya taşınır,
   akışın seçimleri / şart taslakları / kaydırma konumu korunur. Dünya kimliğini denetleyen onay pencereleri eskisi gibi bekletir. */
function holdBuild(){const m=doc.getElementById('modal');if(m?.querySelector('#fleetRecoveryResult'))return false;if(m&&!m.classList.contains('hidden')&&m.querySelector('.mbox.liveWorld'))return false;if(doc.getElementById('warCenterRoot')&&typeof WarCenterUI!=='undefined'&&!WarCenterUI.confirmPlan)return false;return !!(m&&!m.classList.contains('hidden'));}
function schedule(){if(S.timer)return;const wait=Math.max(0,S.minGap-(Date.now()-S.lastBuild));S.timer=setTimeout(rebuild,wait);}
/* MP-P0: kurulum zinciri hiçbir istisnayla kalıcı durmaz. Eskiden rebuild içinde deserialize'dan ÖNCE atılan bir istisna (ör. yerel sunum
   durumundaki bozuk bir kart) her aynada yeniden atılıyor, dünya hiç uygulanmıyor ve kullanıcıya hiçbir şey gösterilmiyordu; deserialize'dan
   SONRA atılan istisna ise uygulanmış dünyayı "uygulanmadı" bırakıyordu. Artık: neden kaydedilir (tanı satırı), yerel sunum durumu
   onarılır, sınırlı aralıkla yeniden denenir; dünya zaten kurulduysa uygulanmış sayılır ve arayüz yenilenir. */
function rebuild(){
  const before=S.lastBuild,applied0=S.appliedRev;
  try{rebuild0();if(S.lastBuild!==before&&S.appliedRev===S.rev&&S.appliedGeneration===S.gen){S.sync.crash=0;S.sync.lastErr='';S.sync.applyAt=Date.now();if(S.started){S.boot.err='';S.boot.fails=0;}}}
  catch(e){
    S.building=false;try{UI._deferInbox=false;}catch{}S.sync.crash++;S.stats.crash=(S.stats.crash||0)+1;S.sync.lastErr=String(e&&e.message||e).replace(/[\u0000-\u001f]/g,' ').slice(0,120);syncLog('crash');
    try{if(typeof G!=='undefined'&&G){G.inbox=(G.inbox||[]).filter(n=>n&&typeof n==='object');if(G.news&&!Array.isArray(G.news.records))G.news.records=[];}}catch{}
    if(S.lastBuild!==before){   // dünya kuruldu, sonrası (sunum) hata verdi: uygulanmış say, arayüzü yenile
      S.appliedRev=S.rev;S.appliedWorldRev=S.mirrorWorldRev;S.appliedGeneration=S.gen;S.sync.applyAt=Date.now();
      try{G.autoSave=false;G.speed=0;}catch{}try{UI.keepScroll=true;UI.refresh();}catch{}try{UI.drawInbox();}catch{}try{paintSpeed();}catch{}}
    else{try{View.sel=null;UI._openNote=null;}catch{}if(S.timer)clearTimeout(S.timer);S.timer=setTimeout(rebuild,Math.min(4000,500*S.sync.crash));}
  }
}
/* TİCARET-ACİL-EKSİKLER.0: pencere açıkken dünya bekletilse de host'un yetkiyle gönderdiği ortak ekonomi görünümü (yalnız kendi devletinin
   mpEcon alanı) bekleyen aynadan yerinde alınır: pakt bozulunca açık ticaret formundaki ortak sayıları aynı anda '?' olur, yeni hak gelince
   görünür. Başka alana, dünya kimliğine ve onay pencerelerinin denetimine dokunmaz. */
function liveEcon(){try{const me=S.mirror&&S.mirror.emps&&S.mirror.emps[0];if(!me||typeof G==='undefined'||!G.p)return;
  for(const key of ['mpEcon','mpTradePorts']){
    const value=me[key];
    if(JSON.stringify(value)===JSON.stringify(G.p[key]))continue;
    if(value)G.p[key]=JSON.parse(JSON.stringify(value));else delete G.p[key];
    if(key==='mpTradePorts'&&typeof CommerceUI!=='undefined')CommerceUI.refreshTarget();
    S.stats.liveEcon=(S.stats.liveEcon|0)+1;
  }}catch{}}
function rebuild0(){
  S.timer=null;if(!loadNoticePrefs()){S.timer=setTimeout(rebuild,50);return;}
  if(!S.mirror)return;
  /* MP-P0-DESYNC1: kurulamayan ayna aynı revizyonda yeniden denenmez; yeni veri (fark / tam ayna) geldikçe en sık 3 sn'de bir denenir */
  if(S.started&&S.desync.on){if(S.rev===S.desync.rejRev)return;const w=3000-(Date.now()-S.desync.tryAt);if(S.desync.tryAt&&w>0){S.timer=setTimeout(rebuild,w);return;}}
  /* MP.6.1: STARS penceresi açıkken ayna bekletilir (onay pencereleri dünya kimliğini denetler; tek oyunculuda da pencere açıkken dünya durur) */
  if(S.started&&holdBuild()){liveEcon();S.held++;S.stats.held++;S.timer=setTimeout(rebuild,250);return;}
  /* finishSaveLoad yüklemede rota kipini, dokunma hareketini ve açık bildirimi sıfırlar; canlı senkronda kullanıcının
     yarım hareketi bozulmasın diye korunur. Kamera View.cam'de; deserialize ona dokunmaz. Seçili filo kimlikle korunur. */
  const keep={route:View.route,routed:View.routed,note:UI._openNote,offer:UI.pendingOffer,sel:View.sel&&View.sel.id},rg=View.resetGesture;
  /* MP.7.5: kullanıcı dokunurken / kaydırırken (STARS yüzey işaretçisi) ayna uygulanmaz — düğmeler parmağın altında yer değiştirmesin */
  /* MP-P0: bekletme en çok 3 sn sürer. Kapanışı gelmeyen bir işaretçi (pointerup / pointercancel kaybı) ya da sürekli kaydırma olayı
     eskiden aynayı SÜRESİZ bekletebiliyordu; süre dolunca işaretçi kaydı temizlenir ve dünya uygulanır. */
  if(S.started&&UI._surfacePointers&&(UI._surfacePointers.size||Date.now()<(UI._surfaceUntil||0))){S.stats.touchHeld=(S.stats.touchHeld||0)+1;if(!S.touchSince)S.touchSince=Date.now();
    if(Date.now()-S.touchSince<3000){S.timer=setTimeout(rebuild,200);return;}
    UI._surfacePointers.clear();UI._surfaceUntil=0;S.stats.touchForced=(S.stats.touchForced||0)+1;}
  S.touchSince=0;
  const initialWorld=!S.started;
  const warCards=initialWorld?[]:(G.inbox||[]).filter(n=>n.kind==='internalrisk'||n.kind==='warstart'||n.kind==='wardec'),warUid=initialWorld?0:G.inboxUid||0,cardIds=new Map((initialWorld?[]:G.inbox||[]).filter(n=>n.key).map(n=>[n.key,n.uid]));
  const cardOrder=new Map((G.inbox||[]).filter(n=>n.key).map((n,i)=>[n.key,i]));
  const oldEmps=typeof G!=='undefined'&&G?G.emps:null;
  const t0=performance.now();S.building=true;let ok=false;
  /* MP.6.4: haber okundu / sabitlendi işaretleri yereldir; ayna yeniden kurulunca anahtarla geri konur */
  const nk=new Map(((typeof G!=='undefined'&&G&&G.news&&G.news.records)||[]).map(r=>[r.key,[r.read,r.pinned]]));
  const dbr=typeof G!=='undefined'&&G&&G.dismissedBattleReports?{...G.dismissedBattleReports}:null;   // MP.7.2: gizlenen savaş raporları yereldir
  let why='';try{View.resetGesture=S.started?function(){}:rg;UI._deferInbox=true;ok=deserialize(JSON.stringify(S.mirror));if(!ok){const rj=typeof saveLoadReject==='function'?saveLoadReject():null;S.lastReject=rj?{stage:rj.stage,code:rj.code,path:rj.path}:{stage:'unknown',code:'false',path:''};why='kayıt doğrulaması reddetti ('+S.lastReject.code+')';}if(ok){restoreObservation(S.mirror);G.inboxUid=Math.max(G.inboxUid||0,warUid);inboxOffers();personalDecisions();for(const n of warCards)if(!G.inbox.some(x=>x.key===n.key))G.inbox.push(n);if(S.started&&UI._fedNoticeWorld===oldEmps)UI._fedNoticeWorld=G.emps;UI.fedFoundCards();for(const n of G.inbox)if(cardIds.has(n.key))n.uid=cardIds.get(n.key);setSync();if(dbr)try{G.dismissedBattleReports=cleanBattleDismissals({...(G.dismissedBattleReports||{}),...dbr});}catch{}for(const r of (G.news&&G.news.records)||[]){const k=nk.get(r.key);if(k){r.read=k[0];r.pinned=k[1];}}}S.inboxSig=null;}catch(e){ok=false;why=String(e&&e.message||e).slice(0,160);S.lastReject={stage:'guest',code:'exception',path:why.replace(/[\u0000-\u001f]/g,' ').slice(0,80)};}
  finally{View.resetGesture=rg;S.building=false;UI._deferInbox=false;}
  S.lastBuild=Date.now();
  /* MP.7: bozuk/uyumsuz ayna aynı veriyle 1 s'de bir sonsuza dek yeniden kurulmuyordu-kurulmaya çalışılıyordu. Artık ayna bırakılır,
     gerçek neden kaydedilir ve host'tan TAM ayna sınırlı geri çekilmeyle (bootTick) yeniden istenir. */
  if(!ok){S.stats.fail=(S.stats.fail||0)+1;
    if(S.started){staleWorld(why);return;}   // MP-P0-DESYNC1: oyun içinde son geçerli dünya korunur (aşağıda)
    S.boot.fails++;S.boot.err='Galaksi verisi kurulamadı: '+why;bootLog('deserialize-fail');S.mirror=null;S.rev=0;S.boot.next=Date.now()+1500;return;}
  for(const key of ['_councilPending','_councilAck'])if(UI[key]&&UI[key].gen!==S.gen)UI[key]=null;
  motion.accept(G.fleets,!S.started||S.hostSpd===0);
  G.autoSave=false;G.speed=0;
  if(S.started&&UI._diploWorld)UI._diploWorld=G.p;   // açık diplomasi sayfası ve taslaklar korunur
  if(S.started&&UI._noteOptionsWorld===oldEmps)UI._noteOptionsWorld=G.emps;
  if(S.started&&UI._fedFoundWorld===oldEmps)UI._fedFoundWorld=G.emps;
  if(S.started&&UI._fedTabsWorld)UI._fedTabsWorld=G.emps;
  if(S.started)UI.fleetQuickMirror(oldEmps);
  if(S.started)for(const [reason,row] of Object.entries(G.p.directiveWarnings||{})){
    if(Object.hasOwn(DIRECTIVE_WARNINGS,reason)&&Number.isFinite(row?.day)&&Number.isSafeInteger(row.count)&&row.count>0&&
       oldEmps?.[0]?.directiveWarnings?.[reason]?.day!==row.day)UI.alert(directiveWarningText(reason,row.count),'war');
  }
  /* MP.7.5 kök neden (misafirde Konsey / federasyon / ekonomi / sağ panel sürekli yenileniyordu): UI.surfaceRender açık paneli yalnız
     aynı dünya nesnesinde (el._surfaceWorld===G.emps) yerinde günceller; deserialize her kurulumda yeni G.emps yaratınca panel baştan
     yazılıyordu (titreme, kaydırma ve açık bölüm kaybı, dokunurken düğme kayması). Ayna aynı oyunun yeni hâlidir: önceki dünyaya bağlı
     yüzeyler yeni dünyaya taşınır; motorun kendi yerinde güncelleme (morph) yolu kullanılır. */
  if(UI._culture?.world===oldEmps)UI._culture.world=G.emps;   // KÜLTÜR-V3-ÇEKİRDEK: açık ağaç / seçili düğüm ayna kurulumunda korunur
  if(S.started&&oldEmps)for(const el of doc.querySelectorAll('#diploPane,#panel,#modal,#modal>.mbox,#inbox')){if(el._surfaceWorld===oldEmps){el._surfaceWorld=G.emps;S.stats.surfaceKept=(S.stats.surfaceKept||0)+1;}}   // MP.6.4: federasyon sekmesi / açık bölümler / kaydırma canlı senkronda korunur (openFed dünya kimliği değişince GENEL'e döner)
  if(S.started){View.route=keep.route;View.routed=keep.routed;UI._openNote=keep.note;UI.pendingOffer=keep.offer;
    if(keep.sel!==null&&keep.sel!==undefined){let id=keep.sel;const seen=new Set();while(!seen.has(id)){seen.add(id);const r=(G.fleetJournal||[]).findLast(r=>r.owner===0&&r.fleet===id&&['merge','split'].includes(r.reason));if(!r)break;id=r.replacement;}View.sel=G.fleets.find(x=>x.id===keep.sel)||G.fleets.find(x=>x.id===id&&x.e===0)||null;}}
  G.inbox.sort((a,b)=>(cardOrder.get(a.key)??1000000)-(cardOrder.get(b.key)??1000000));
  const ms=performance.now()-t0;S.stats.builds++;S.stats.buildMs.push(Math.round(ms*10)/10);if(S.stats.buildMs.length>60)S.stats.buildMs.shift();
  /* MP.7.5: kurulum aralığı ölçülen kurulum süresine uyarlanır (yavaş telefonda deserialize süresinin ~4 katı; 0,6–3 s). Tam ayna her
     kurulumda yine aynı veriyle kurulur; yalnız sıklık azalır → misafir zamanının çoğunu deserialize'a harcamaz. */
  {const b=S.stats.buildMs.slice(-5).sort((x,y)=>x-y),med=b[Math.floor(b.length/2)]||0;S.minGap=Math.round(Math.min(3000,Math.max(600,med*4)));}
  if(!S.started)start();else{UI.keepScroll=true;try{UI.refresh();CommerceUI.refreshTransit();}catch{}}
  warAlerts(warCards,initialWorld);
  G.inbox.sort((a,b)=>(cardOrder.get(a.key)??1000000)-(cardOrder.get(b.key)??1000000));
  S.appliedRev=S.rev;S.appliedWorldRev=S.mirrorWorldRev;S.appliedGeneration=S.gen;S.fullUnbuilt=false;
  worldGood();syncReport(S.appliedRev===S.fullRev||!!S.guard);
  const recovery=S.fleetRecoveryAcks||[];S.fleetRecoveryAcks=[];for(const a of recovery){if(fleetRecoveryApplied(a))a.done({ok:true});else if(a.gen!==S.gen)a.done({ok:false,why:'Bağlantı yenilendi; kurtarma durumunu yeniden aç'});else S.fleetRecoveryAcks.push(a);}
  UI.drawInbox();
  paintSpeed();
}
/* Per-front alerts are local presentation over already filtered host news.
   Keep undismissed cards across mirror rebuilds; do not replay history on
   initial load/reconnect. The news archive remains the durable read path. */
let warNewsSeen=null;
function warAlerts(cards,initialWorld=false){
  if(initialWorld){warNewsSeen=null;cards=[];}
  const rows=(S.mirror?.news?.records||[]).filter(r=>/^war-front:/.test(r.key)&&r.warStatus?.sides?.includes(0)||/^crisis-war:/.test(r.key)&&r.empires?.some(e=>e.id===0));
  for(const n of cards)if(!G.inbox.some(x=>x.key===n.key)){G.inbox.push(n);G.inboxUid=Math.max(G.inboxUid||0,n.uid||0);}
  if(!warNewsSeen){warNewsSeen=new Set(rows.map(r=>r.key));return;}
  for(const r of rows){if(warNewsSeen.has(r.key))continue;warNewsSeen.add(r.key);
    if(/^crisis-war:/.test(r.key)){const foe=r.empires.find(e=>e.id!==0);if(foe&&G.p.war[foe.id])UI.warDeclared({id:foe.id,name:foe.name+' · Galaktik kriz saldırısı'});continue;}
    const f=r.warStatus;if(f.ended!==null)continue;
    UI.warDeclared({attacker:f.sides[0],defender:f.sides[1],rootAttacker:f.sides[0],rootDefender:f.sides[1],
      front:f.id,campaign:f.campaign||f.id,reason:f.entryKind||'event',sponsor:f.sponsor??null,day:r.day,year:r.year,month:r.month});
  }
  if(warNewsSeen.size>160)warNewsSeen=new Set(rows.map(r=>r.key));
}
/* MP.6.1: MP.3 teklifleri (insan ya da AI → bu oyuncu) gerçek STARS gelen kutusuna 'aideal' kaydı olarak girer.
   Kimlikler aynadaki numaralara çevrilir; kabul/ret DiplomaticInbox.resolve → MP 'respond'. */
const sozKey=r=>'soz:'+real(+r.key.split(':')[1])+':'+r.key.split(':')[2];
const decKey=c=>c.kind==='cultureOp'?'soz:'+c.args[0]+':'+c.args[1]:c.kind+':'+(c.offer??c.fed??c.from??c.sub??'')+':'+(c.token??c.id??'');
const noteSig=n=>typeof n.key==='string'&&n.key?n.key:n.kind+':'+JSON.stringify(n.data===undefined?null:n.data);
function personalDecisions(){
 const rows=G.p.decisions?.pending||[],live=rows.filter(n=>n.status==='pending'&&!S.resolvedChoices?.has(n.id));
 const ids=new Set(live.map(n=>n.id));G.inbox=(G.inbox||[]).filter(n=>!n.decisionId||ids.has(n.decisionId));
 for(const row of live){if(G.inbox.some(n=>n.decisionId===row.id))continue;const ev=decisionCatalog(row.kind,row.catalog),sys=G.sys[row.sys];if(!ev||row.kind==='anomaly'&&!sys)continue;
  const data=row.kind==='event'?ev:row.kind==='chain'?row.catalog:{a:ev,sys};G.inboxUid=(G.inboxUid||0)+1;
  G.inbox.push({kind:row.kind,data,decisionId:row.id,uid:G.inboxUid,key:'personal:'+row.id,born:row.born,pause:false,ico:row.kind==='anomaly'?'🔬':'❗',cls:'sci',title:ev.n,sub:ev.t.slice(0,100),hidden:S.swiped.has('personal:'+row.id)});
 }
}
function inboxOffers(){
  const v=S.J&&S.J.game.view,me=S.J&&S.J.empireId;if(!v||!v.dip||typeof DiplomaticInbox==='undefined')return;
  /* MP.7.1: sonuçlanan teklifler de (geçmiş) gerçek gelen kutusunda; durum ve yanıt host'un teklif deposundan. Önce eskiler. */
  for(const o of v.dip.offers.slice().sort((a,b)=>a.id-b.id)){if(o.to!==me||!G.emps[local(o.from)])continue;
    const strip=l=>l.map(({l:_,...i})=>i.t==='warJoin'||i.t==='warOn'||i.t==='peaceWith'?{...i,target:local(i.target)}:i),data={from:local(o.from),to:0,give:strip(o.give),want:strip(o.want),born:o.born,expires:o.expires};
    let rec=DiplomaticInbox.state().records.find(r=>r.mp===o.id);
    if(!rec)rec=DiplomaticInbox.capture({kind:'aideal',data,key:'mp71:'+o.id,born:o.born,title:o.link?'Barıştırma onayı — '+o.fn:(o.round>1?'Karşı teklif':'Teklif')+' — '+o.fn,sub:o.link?(o.mn||'Aracı')+' aracılığıyla barış: onaylarsan barış ve aracının karşılığı birlikte uygulanır':'Çok oyunculu teklif · tur '+o.round});   /* MP-DIPLO5 NF-6 */
    if(!rec)continue;rec.mp=o.id;
    if(o.status!=='pending'&&rec.status!==o.status){rec.status=Object.hasOwn(DiplomaticInbox.states,o.status)?o.status:'invalid';rec.finished=Math.min(G.day,o.expires);rec.why=String(o.why||'');
      if(window.MP71Dip&&MP71Dip.stateOf(o)==='withdrawn'&&!/geri çekti/.test(rec.sub))rec.sub='Gönderen geri çekti · '+rec.sub;}}
  /* MP.7.1: bekleyen insan / AI teklifi için host'taki gibi gerçek bildirim kartı (üstte; dokununca gelen kutusu kaydı açılır).
     Ayna her kurulumda G.inbox'ı yeniler; kartlar host'un bekleyen tekliflerinden yeniden çıkarılır, sonuçlananların kartı kalkar. */
  const live=new Set(v.dip.offers.filter(o=>o.to===me&&o.status==='pending').map(o=>'mp71:'+o.id));
  const before=(G.inbox||[]).length;G.inbox=(G.inbox||[]).filter(n=>!(typeof n.key==='string'&&n.key.startsWith('mp71:'))||live.has(n.key));let changed=G.inbox.length!==before;
  for(const o of v.dip.offers){if(!live.has('mp71:'+o.id)||G.inbox.some(n=>n.key==='mp71:'+o.id)||!G.emps[local(o.from)])continue;
    const strip=l=>l.map(({l:_,...i})=>i.t==='warJoin'||i.t==='warOn'||i.t==='peaceWith'?{...i,target:local(i.target)}:i);G.inboxUid=(G.inboxUid||0)+1;
    const rec=DiplomaticInbox.state().records.find(r=>r.mp===o.id);
    G.inbox.push({kind:'aideal',data:{from:local(o.from),to:0,give:strip(o.give),want:strip(o.want),born:o.born,expires:o.expires},ico:'📜',cls:'sci',pause:false,uid:G.inboxUid,born:o.born,rec:rec?rec.id:undefined,
      title:o.link?'Barıştırma onayı — '+o.fn:(o.round>1?'Karşı teklif':'Teklif')+' — '+o.fn,sub:o.link?(o.mn||'Aracı')+' aracılığıyla barış: onaylarsan barış ve aracının karşılığı birlikte uygulanır':'Çok oyunculu teklif · '+(o.want.map(i=>i.l).join(', ')||'anlaşma')+' istiyor',key:'mp71:'+o.id});changed=true;}   /* MP-DIPLO5 NF-6: onay kartı */
  /* MP.7.3: açık konsey oylamasında oy hakkı olan misafire host'taki gibi gerçek 'KONSEY OYLAMASI' kartı (dokununca Konsey ekranı) */
  const cv=G.council&&G.council.vote,cm=G.council&&G.council.members||[];
  const canVote=cv&&!cv.done&&cm.includes(0)&&!cv.yes.includes(0)&&!cv.no.includes(0)&&!(typeof isVassal==='function'&&isVassal(G.p)&&cm.includes(G.p.overlord));
  const ckey=cv?'mp73cnc:'+cv.key+':'+(cv.target===null||cv.target===undefined?'':cv.target):null;
  const nb=G.inbox.length;G.inbox=G.inbox.filter(n=>!(typeof n.key==='string'&&n.key.startsWith('mp73cnc:'))||canVote&&n.key===ckey);if(G.inbox.length!==nb)changed=true;
  if(canVote&&!G.inbox.some(n=>n.key===ckey)){G.inboxUid=(G.inboxUid||0)+1;const R=typeof RESOLUTIONS!=='undefined'&&RESOLUTIONS[cv.key];
    G.inbox.push({kind:'cncvote',data:cv.key,ico:'🌐',cls:'sci',pause:false,uid:G.inboxUid,born:G.day,title:'KONSEY OYLAMASI',sub:R?R.n:cv.key,key:ckey});changed=true;}
  /* BETA-EVENT-UX.0: federasyon oylaması kartı. Motor kartı (UI.fedVote → notify) yalnız simülasyonu yürüten tarafta üretir; misafirde açık oy
     aynada vardı ama üst çubukta kart doğmuyordu (MP-P0 bulgusu). Kart aynadaki oylamadan türetilir; anahtar tek oyunculuyla aynı
     ('fed:'+id+':'+oy kimliği), kayıt motorun DiplomaticInbox.capture'ı. Karar yolu değişmedi: KABUL/RET → DiplomaticInbox.resolve → host fedVote. */
  for(const f of G.feds||[]){if(!f.vote||!(f.members||[]).includes(0)||typeof fedVoteCounts!=='function'||!fedVoteCounts(f).waiting.includes(0))continue;
    const key='fed:'+f.id+':'+fedVoteToken(f.vote);if(G.inbox.some(n=>n.key===key))continue;const L=typeof fedVoteLaw==='function'?fedVoteLaw(f.vote):null;
    G.inboxUid=(G.inboxUid||0)+1;const item={kind:'fedvote',data:f.id,ico:'🏛',cls:'sci',pause:false,uid:G.inboxUid,born:Number.isFinite(f.vote.opened)?f.vote.opened:G.day,
      title:'Federasyon oylaması — '+f.name,sub:typeof UI.fedVoteSub==='function'?UI.fedVoteSub(f):(L?L.n:'Karar')+(f.vote.repeal?' — kaldırma':''),key};
    if(!DiplomaticInbox.capture(item))continue;G.inbox.push(item);changed=true;}
  /* KÜLTÜR-V3-KALİTE.2B: sözleşme kayıtları aynadan (DiplomaticInbox.sync → cultureBoxSync), yanıt bekleyenler için kart; anahtar şart no taşır:
     kaydırılan kart şart değişince yeniden görünür. Kapanış / imza sonucu host bildirimiyle gelir. */
  if(typeof cultureOn==='function'&&cultureOn()){cultureBoxSync();
    for(const r of DiplomaticInbox.state().records){if(r.kind!=='sozlesme'||r.status!=='pending')continue;const key=r.key+':'+r.token;if(S.swiped.has(key)||G.inbox.some(n=>n.key===key))continue;
      G.inboxUid=(G.inboxUid||0)+1;G.inbox.push({kind:'sozlesme',data:key.slice(4),ico:'❂',cls:'sci',pause:false,uid:G.inboxUid,born:r.born,title:r.name+(+r.token?' şartları değiştirdi: ':' öneriyor: ')+r.title,sub:r.sub,key});changed=true;
      if(G.inbox.filter(n=>n.kind==='sozlesme').length>=6)break;}}
  /* TİCARET-SON-EKSİKLER.0: oyuncunun oyu beklenen transit talebi için kart (aynadaki host kaydından; karar TİCARET → Liman izinleri) */
  for(const t of (G.commerce&&G.commerce.transit)||[]){if(t.st!=='pending'||t.votes[0]!=='pending')continue;const key='mptransit:'+t.id;if(G.inbox.some(n=>n.key===key))continue;
    G.inboxUid=(G.inboxUid||0)+1;G.inbox.push({kind:'transit',data:t.id,ico:'⚓',cls:'sci',pause:false,uid:G.inboxUid,born:Number.isFinite(t.born)?t.born:G.day,
      title:'⚓ Transit izni talebi #'+t.id,sub:(G.emps[t.by]?G.emps[t.by].name:'?')+': '+Commerce.transitText(t),key});changed=true;}
  G.inbox=G.inbox.filter(n=>{if(n.kind!=='transit'||!String(n.key||'').startsWith('mptransit:'))return true;const t=((G.commerce&&G.commerce.transit)||[]).find(x=>x.id===n.data);const keep=!!(t&&t.st==='pending'&&t.votes[0]==='pending');if(!keep)changed=true;return keep;});
  /* MP.7.4: kaydırılarak kapatılan kart ayna yenilenince geri gelmez (karar kaydı gelen kutusunda kalır) */
  /* MP-FIELD-FIX.0: diplomatik kayıt (teklif, oy, davet) Gelen kutusunda kaldığı için kartı kalkar; karar bekleyen olay / anomali ise SİLİNMEZ —
     gizlenir ve ☰ durum listesinden aynı karar penceresiyle açılır (eskiden ayna yenilenince karar listeden de kayboluyordu). */
  if(S.swiped.size){const n2=G.inbox.length;G.inbox=G.inbox.filter(n=>{if(!S.swiped.has(noteSig(n)))return true;if(typeof DiplomaticInbox!=='undefined'&&DiplomaticInbox.supported(n.kind))return false;if(!n.hidden){n.hidden=true;changed=true;}return true;});if(G.inbox.length!==n2)changed=true;}
  // Rebuild restores live UIDs before rendering; an intermediate draw would
  // detach an unchanged card underneath an active pointer.
  if(changed&&!S.building)try{UI.drawInbox();UI.topbar();}catch{}
  /* MP.6.2: statüko barışı teklifleri (insan ya da AI → bu oyuncu) → gerçek gelen kutusunda 'sqOffer' */
  for(const q of v.dip.sq||[]){if(q.to!==me||q.status!=='pending'||!G.emps[local(q.from)])continue;
    const rec=DiplomaticInbox.capture({kind:'sqOffer',data:local(q.from),born:q.born,key:'mpsq:'+q.from+':'+q.born,title:'Statüko barışı teklifi — '+q.fn,sub:'Sınırlar fiili durumda donar; kabul edersen host uygular.'});
    if(rec){rec.mpSq=q.from;rec.expires=q.expires;}}
}
function start(){
  if(window.MP7Setup&&MP7Setup.active)MP7Setup.close(false);   // MP.7: oyun başlarken açık kalan kurulum ekranı kaydetmeden kapanır
  S.started=true;S.on=true;gate();bootLog('ready');S.boot.stage='ready';S.boot.err='';S.boot.failed=false;
  try{leaveTitle(null);}catch{}
  doc.getElementById('menu').classList.add('hidden');doc.getElementById('game').classList.remove('hidden');ov.style.display='none';
  enterGame(true);UI.setSpeed(0);
  /* MP.7.1: insanlarla tekliflerin gönderilen / geçmiş görünümü gerçek gelen kutusunda (ayrı MP paneli yok) */
  if(window.MP71Dip)MP71Dip.attach({role:'guest',on:()=>S.on&&S.started,me:()=>S.J.empireId,offers:()=>{const v=view();return (v&&v.dip&&v.dip.offers)||[];},
    local,real,day:()=>day()||0,toast,human:id=>{const v=view(),c=v&&v.dip&&v.dip.contacts.find(x=>x.id===real(id));return !!(c&&c.h);},
    send:(c,done)=>{const cid=send(c);if(cid&&done)waits[cid]=done;return cid;},
    record:id=>{try{inboxOffers();}catch{}return DiplomaticInbox.state().records.find(r=>r.mp===id)||null;}});
  View.selSys=G.sys[G.p.home]||null;try{View.center(View.selSys.x,View.selSys.y);}catch{}
  chip();
}

/* ---- 4. host'takiyle AYNI çok oyunculu çubuk ve AYNI MP diplomasi paneli (dip-ui.js / pol-ui.js) ---- */
const V=window.MP1View,esc=V.esc;let chipEl=null,dipEl=null,dipUI=null,polUI=null,dipSeg='trade';const waits={};
function chip(text,good){
  if(!chipEl){chipEl=doc.createElement('div');chipEl.id='mp1Mini';chipEl.className='mp1-mini mp6-mini';(doc.getElementById('app')||doc.body).appendChild(chipEl);   // oyunun kök kabında (STARS katman bağlamı)
    chipEl.addEventListener('click',e=>{const ds=e.target.closest('[data-gds]');if(ds){e.stopPropagation();if(ds.dataset.gds==='resync')resyncNow();else copyDiag();chip();return;}
      if(e.target.closest('[data-g6="dip"]'))dipOpen(true);
      /* MP.7.3: çubuğa dokununca telefonda görünür tanı satırı (sürüm · bağlantı · aşama · son hata kodu); jeton / oda anahtarı yok */
      else if(e.target.closest('#mp6Conn')){S.diag=!S.diag;chip(S.chipText,S.chipGood);}});}
  if(text!==undefined){S.chipText=text;S.chipGood=good;}
  /* MP-P0: eşitleme bekçisinin notu bağlantı durumunun önüne geçer (kritik → çubuk kendiliğinden açılır) */
  const base={t:S.chipText,g:S.chipGood};if(S.sync.note&&S.chipText!==undefined){S.chipText=S.sync.note;S.chipGood=false;}
  /* MP.8: ekran görüntüsüyle teknik durum — rol, ayna sürümü ve saati, son kurulum süresi, son komut sonucu (jeton / anahtar / istihbarat yok) */
  const hhmm=t=>t?new Date(t).toTimeString().slice(0,8):'—',lr=S.J&&S.J.results&&S.J.results.length?S.J.results[S.J.results.length-1]:null,bm=S.stats.buildMs||[];
  const diag=V.verLine()+' · misafir · '+(online()?'host bağlı':'host yok')+(S.boot.stage?' · aşama: '+S.boot.stage:'')+' · ayna r'+(S.rev|0)+' '+hhmm(S.mirrorAt)+
    (bm.length?' · kurulum '+Math.round(bm[bm.length-1])+' ms':'')+' · son komut: '+(lr?lr.status+(lr.code?' '+lr.code:''):'yok')+' · son hata: '+(S.lastErr||'yok')+
    ' · eşitleme: uygulanan r'+(S.appliedRev|0)+(S.sync.pulse?' / host r'+S.sync.pulse.mrev:'')+(S.sync.why?' · '+S.sync.why:'')+(S.sync.lastErr?' · '+S.sync.lastErr.slice(0,48):S.boot.fails&&S.boot.err?' · '+S.boot.err.slice(0,60):'')+(S.pend.size?' · bekleyen emir '+S.pend.size:'')+(acksWaiting()?' · onaylı, dünyada bekliyor '+acksWaiting():'')+(S.sync.reconnects?' · yeniden bağlanma '+S.sync.reconnects:'')+
    (S.desync.on?' · DÜNYA GÜNCEL DEĞİL: son geçerli r'+S.desync.good.rev+' · reddedilen r'+S.desync.rejRev+(S.desync.reason?' · '+S.desync.reason.stage+'/'+S.desync.reason.code+(S.desync.reason.path?' @ '+S.desync.reason.path:''):''):'');
  /* MP.7.4: kapalıyken küçük düğme (👥 odadaki bağlı insan sayısı + bağlantı noktası); dokununca aynı satır + tanı açılır.
     Host bağlantısı yoksa (kritik) kendiliğinden açık. */
  const open=!!S.diag||!S.chipGood,L=S.J&&S.J.lobby,n0=L&&L.players?L.players.filter(p=>p.online!==false).length:0;
  chipEl.classList.toggle('mp74-compact',!open);if(V.dock&&S.started)V.dock(chipEl,!open);   // MP.7.5
  if(S.chipText!==undefined){const n=dipCount();const h='<div class="mp3-minirow">'+(open?'<span class="mp1-mini-h mp6-conn '+(S.chipGood?'ok':'bad')+'" id="mp6Conn" role="button" aria-expanded="true"><b>ÇOK OYUNCULU</b> · '+esc(S.chipText)+'</span>':
      '<span class="mp1-mini-h mp6-conn mp74-pill" id="mp6Conn" role="button" aria-expanded="false" aria-label="Çok oyunculu — '+esc(S.chipText)+'"><i class="mp74-dot"></i>👥 '+(n0||'')+'</span>')+
      (window.MP3Dip&&window.MP7Legacy?'<button class="mp1-btn mp3-hostbtn" data-g6="dip" id="mp6DipBtn">DİPLOMASİ'+(n?' <i class="mp3-badge">'+n+'</i>':'')+'</button>':'')+'</div>'+
      (open?'<div class="mp1-sub" id="mpVer">'+esc(diag)+'</div>':'')+
      /* MP-P0-DESYNC1: çubuk açıkken (ve dünya güncel değilken her zaman) elle kurtarma */
      (open&&S.started?'<div class="mp3-minirow mpds-row">'+(S.desync.on?'<b class="mpds-stale" id="mpdsStale">DÜNYA GÜNCEL DEĞİL</b>':'')+'<button class="mp1-btn'+(S.desync.on?' pri':'')+'" data-gds="resync" id="mpdsResync">YENİDEN EŞİTLE</button><button class="mp1-btn" data-gds="copy" id="mpdsCopy">TANIYI KOPYALA</button></div>':'');if(chipEl.innerHTML!==h)chipEl.innerHTML=h;
    /* MP-SYNC-FED.0 S2: pencere açıkken MP çubuğu karartmanın ALTINDA kalır; eşitleme bekçisinin notu (ör. "Pencere açık — dünya, kapanınca
       güncellenir") pencere üstü hapa da gider. Eskiden hapa yalnız bağlantı metni gidiyordu: hız bildirimleri görünürken dünyanın neden
       durduğu görünmüyordu (sahadaki "hız değişiyor, harita donuk" belirtisi). */
    if(window.MP61)MP61.status(S.sync.note||base.t,S.sync.note?false:base.g);}
  chipEl.title=diag;
  chipEl.style.display=S.started?'':'none';
  S.chipText=base.t;S.chipGood=base.g;
}
const view=()=>S.J&&S.J.game.view,day=()=>((S.J&&S.J.game.clock)||{}).day,online=()=>!!(S.J&&S.J.hostOnline);
const sendF=(cmd,done)=>{const r=S.J.cmd(cmd);if(r.ok)waits[r.cid]=done;return r;};
function dipCount(){const v=view();if(!v||!v.dip)return 0;return v.dip.offers.filter(o=>o.to===v.me.id&&o.status==='pending').length+(polUI?polUI.pending():0);}
function dipToast(t,bad){toast(t,bad);}
function dipOpen(on){
  if(!window.MP3Dip)return;
  if(!on){if(dipEl){if(dipUI)dipUI.close();if(polUI)polUI.close();dipEl.remove();dipEl=null;dipUI=null;polUI=null;}return;}
  if(dipEl)return;
  dipEl=doc.createElement('div');dipEl.className='mp3-host';dipEl.id='mp3Host';
  const seg=window.MP31Pol?'<div class="mp31-seg">'+[['trade','TİCARET'],['fed','FEDERASYON'],['vas','VASALLIK']].map(([k,n])=>'<button data-hs="'+k+'">'+n+'</button>').join('')+'</div>':'';
  dipEl.innerHTML='<div class="mp3-host-h"><span>ÇOK OYUNCULU DİPLOMASİ</span><button class="mp1-btn" data-h="close">KAPAT</button></div><div class="mp3-host-b" id="mp3HostBody">'+seg+'<div id="mp3HostT"></div><div id="mp3HostP" hidden></div></div>';
  doc.body.appendChild(dipEl);
  dipEl.querySelector('[data-h="close"]').addEventListener('click',()=>dipOpen(false));
  dipUI=MP3Dip.create({root:doc.getElementById('mp3HostT'),esc,color:V.color,data:()=>({dip:view().dip,me:view().me,day:day()}),online,toast:dipToast,send:sendF});
  if(window.MP31Pol){polUI=MP31Pol.create({root:doc.getElementById('mp3HostP'),esc,color:V.color,data:()=>({pol:view().pol,dip:view().dip,me:view().me,day:day()}),online,toast:dipToast,send:sendF});
    MP31Pol.addCloser(dipUI.close);dipEl.querySelector('.mp31-seg').addEventListener('click',e=>{const b=e.target.closest('[data-hs]');if(b)seg6(b.dataset.hs);});}
  seg6(dipSeg);
}
function seg6(s){dipSeg=s;const T=doc.getElementById('mp3HostT'),P=doc.getElementById('mp3HostP');if(!T)return;T.hidden=s!=='trade';if(P)P.hidden=s==='trade';
  if(dipUI)dipUI.close();if(polUI){polUI.close();if(s!=='trade')polUI.U.sec=s;}dipTick(true);}
function dipTick(force){
  if(dipUI&&dipSeg==='trade')dipUI.render(force);if(polUI&&dipSeg!=='trade')polUI.render(force);
  if(polUI&&dipEl){const c=polUI.counts(),t=dipUI?dipUI.incoming().length:0;for(const [k,n,x] of [['trade','TİCARET',t],['fed','FEDERASYON',c.fed],['vas','VASALLIK',c.vas]]){const b=dipEl.querySelector('[data-hs="'+k+'"]');
    if(!b)continue;const h=n+(x?' <i class="mp3-badge">'+x+'</i>':'');if(b.innerHTML!==h)b.innerHTML=h;b.classList.toggle('on',dipSeg===k);}}
}
function screen(name){
  /* oyun dışı ekranlar (giriş, lobi, oda kapandı) join.js katmanında */
  if(name!=='game'&&S.started){ov.style.display='';doc.getElementById('game').classList.add('hidden');S.on=false;S.started=false;S.mirror=null;chip();}
  else if(name!=='game')ov.style.display='';
}
function update(statusHtml){
  const J=S.J;if(!J)return;
  if(!S.uiSent&&J.empireId!==null&&J.ws&&J.ws.readyState===1){S.uiSent=true;J.sendRaw({v:1,type:'ui',mode:'stars'});}
  const tmp=doc.createElement('div');tmp.innerHTML=statusHtml;const s=tmp.firstChild;
  if(S.started&&s)chip(s.textContent,/\bok\b/.test(s.className));
  else if(!S.started){ov.style.display='';const h=statusHtml+bootHtml();if(ov.innerHTML!==h)ov.innerHTML=h;}
  /* host'un reddettiği komutlar: gerçek arayüzün kendi uyarısıyla */
  for(;S.seenResults<J.results.length;S.seenResults++){const r=J.results[S.seenResults],pk=S.pend.get(r.cid);S.pend.delete(r.cid);
    /* MP-P0-DESYNC1: host ACK'i (onay) ile etkinin şu anki dünyada görünmesi ayrı izlenir: onaylı emrin dünya revizyonu uygulanan aynadan büyükse "onaylı, dünyada bekliyor" */
    if(r.status==='ok'&&pk&&!RO_CMDS.has(pk.kind)&&Number.isSafeInteger(r.rev)){S.acks.push({cid:r.cid,kind:pk.kind,rev:r.rev,at:Date.now()});if(S.acks.length>32)S.acks.shift();}
    if(waits[r.cid]){const w=waits[r.cid];delete waits[r.cid];try{w(r);}catch{}continue;}
    if(S.dealDone&&S.dealDone.has(r.cid))continue;   // MP-FIELD-VERIFY.0: aynı işlemin yeniden gönderiminin (dup) ikinci yanıtı   // MP diplomasi paneli / gelen kutusu kendi sonucunu gösterir
    if(r.status!=='ok'&&r.code!=='rules:same')toast(r.code==='command-unconfirmed'?why(r):'Host reddetti: '+why(r),true);}
  /* MP.7.3 tanı: son reddedilen komutun KODU (içerik / jeton yok) — MP çubuğunun ipucunda */
  for(let i=J.results.length-1;i>=0&&i>=J.results.length-5;i--){const r=J.results[i];if(r.status!=='ok'&&r.code!=='rules:same'){S.lastErr=r.code;break;}}
  if(dipEl)dipTick(false);
  /* MP.6.2: bekleyen teklif G'yi değiştirmez → host yeni ayna göndermeyebilir; MP.3 'dip' görünümü değişince gerçek gelen
     kutusu ayna beklemeden güncellenir (capture tekrar eden kaydı yeniden eklemez). */
  const v=J.game&&J.game.view;
  if(S.started&&!S.building&&(v?.mkt!==S.lastMarketView||J.hostOnline!==S.lastMarketOnline)){
    S.lastMarketView=v?.mkt;S.lastMarketOnline=J.hostOnline;
    const market=doc.getElementById('diploPane');
    if(market?._surfaceKey==='market'&&market.classList.contains('show'))(UI.marketRender||UI.openMarket).call(UI);   /* BORSA-SADE-PANEL.0: yerinde (taslak / kaydırma / odak korunur) */
  }
  if(S.started&&!S.building&&v&&v.dip){const sig=JSON.stringify([v.dip.offers.filter(o=>o.to===J.empireId).map(o=>o.id+':'+o.status),(v.dip.sq||[]).filter(q=>q.to===J.empireId&&q.status==='pending').map(q=>q.from+':'+q.born)]);
    if(sig!==S.inboxSig){S.inboxSig=sig;try{inboxOffers();}catch{}}
    try{setSync();}catch{}}
  if(S.started&&!S.building&&window.MP71Dip)try{MP71Dip.tick();}catch{}   // MP.7.1: gelen kutusundaki Gönderilen sekmesi / anlaşma sayfası kutusu
}
/* ---- MP.7: başlangıç aşamaları ve güvenli kurtarma ----
   ODAYA BAĞLANDI → DEVLET ATANDI → HOST OYUNU BAŞLATTI → GALAKSİ VERİSİ ALINDI → STARS DÜNYASI YÜKLENİYOR → OYUN HAZIR.
   Görünüm (snapshot) ya da ayna gelmezse aynı isteği (resync / ui:stars — ikisi de host'ta TAM veri üretir ve idempotenttir)
   8 s, 16 s, 32 s, 64 s aralıkla yeniden gönderir; 5 denemeden sonra durur ve YENİDEN DENE gösterir. Bağlantı yokken sayaç işlemez
   (join.js zaten yeniden bağlanır; dönüşte aynı devlet 'assign' ile gelir ve ui yeniden gönderilir). */
const BOOT_STEPS=[['room','ODAYA BAĞLANDI'],['empire','DEVLET ATANDI'],['started','HOST OYUNU BAŞLATTI'],['view','GALAKSİ VERİSİ ALINDI'],['mirror','STARS DÜNYASI YÜKLENİYOR'],['ready','OYUN HAZIR']];
const BOOT_MAX=5;
function bootLog(what){const b=S.boot;b.log.push({t:Math.round(performance.now()),what});if(b.log.length>40)b.log.shift();}
function bootStage(){const J=S.J;if(!J)return null;if(S.started)return 'ready';
  const live=J.ws&&J.ws.readyState===1;if(!live||!J.hostOnline)return J.empireId!==null&&J.screen==='game'?'started':'room';
  if(J.empireId===null)return 'room';if(J.screen!=='game')return 'empire';if(!J.game.view)return 'started';if(!S.mirror)return 'view';return 'mirror';}
function bootHtml(){
  const b=S.boot,cur=bootStage(),idx=BOOT_STEPS.findIndex(x=>x[0]===cur),J=S.J,live=J&&J.ws&&J.ws.readyState===1&&J.hostOnline;
  const rows=BOOT_STEPS.map(([k,n],i)=>'<li class="'+(i<idx?'ok':i===idx?(b.failed?'bad':'now'):'')+'">'+(i<idx?'✓ ':i===idx?(b.failed?'✗ ':'… '):'· ')+n+'</li>').join('');
  return '<div class="mp1-card mp7-boot" id="mp7Boot"><b>OYUN BAŞLIYOR</b><ol class="mp7-steps">'+rows+'</ol><div class="mp1-sub" id="mpVer">'+esc(V.verLine())+'</div>'+
    (b.failed?'<div class="mp1-status bad" id="mp7BootErr">'+esc(b.err||'Host\'tan galaksi verisi alınamadı.')+'</div><button class="mp1-btn pri" data-g7="retry" id="mp7Retry">YENİDEN DENE</button>':
      b.err?'<div class="mp1-status bad" id="mp7BootErr">'+esc(b.err)+' — yeniden isteniyor…</div>':
      !live&&J&&J.screen==='game'?'<div class="mp1-status bad">Bağlantı bekleniyor; geri gelince aynı devletine dönersin.</div>':'')+'</div>';
}
function bootAsk(){const J=S.J;if(!J||!J.ws||J.ws.readyState!==1)return;
  if(!J.game.view){J.sendRaw({v:1,type:'resync'});S.stats.resyncs++;bootLog('ask-view');}
  else{J.sendRaw({v:1,type:'ui',mode:'stars'});S.uiSent=true;bootLog('ask-mirror');}}
function bootTick(){
  const J=S.J,b=S.boot;if(!J)return;
  if(S.started||J.screen!=='game'||J.empireId===null){if(!S.started){b.since=0;b.tries=0;b.next=0;b.failed=false;b.fails=0;b.err='';}b.stage=bootStage();return;}
  const st=bootStage();if(st!==b.stage){bootLog('stage:'+st);b.stage=st;}
  const live=J.ws&&J.ws.readyState===1&&J.hostOnline;if(!live)return;   // ağ yokken deneme sayılmaz
  const now=Date.now();if(!b.since){b.since=now;b.next=now+8000;}
  if(!['started','view'].includes(st)||b.failed||S.building||S.timer)return;
  if(now<b.next)return;
  if(b.tries>=BOOT_MAX||b.fails>=3){b.failed=true;if(!b.err)b.err=st==='started'?'Host\'tan galaksi verisi gelmedi.':'Host\'tan STARS dünyası (ayna) gelmedi.';bootLog('failed');update(statusNow());return;}
  b.tries++;b.next=now+8000*2**Math.min(b.tries,3);bootAsk();
}
/* ---- MP-P0: eşitleme bekçisi ----
   Belirti (gerçek kullanıcı raporu): bağlantı açık, hız iletileri geliyor, emirler "gönderildi" görünüyor ama dünya ilerlemiyor.
   Misafir bunu eskiden algılayamıyordu (oyun başladıktan sonra bootTick çalışmaz). Bekçi her saniye üç şeye bakar:
     1) veri geldi ama uygulanmadı  → pencere açıksa söyler (tasarım gereği bekler); değilse kurulumu dürter, olmuyorsa TAM ayna ister;
     2) host'un nabzı (pulse) bu oyuncuya daha yeni ayna gönderildiğini söylüyor ama gelmedi → TAM ayna (resync) ister;
     3) oyun akarken ayna / emir yanıtı gelmiyor → resync; 3 denemede düzelmezse bağlantıyı yeniler (join.js aynı koltuğa döner).
   Host aynayı kuramıyorsa (pulse.mfail) bu açıkça yazılır. Hiçbir adım simülasyon yürütmez; kanonik dünya host'tadır. */
function syncLog(what){const y=S.sync;y.log.push({t:Date.now(),what});if(y.log.length>30)y.log.shift();}
function syncNote(text,why){const y=S.sync;if(y.note===text)return;y.note=text;y.why=text?(why||''):'';if(text)syncLog('note:'+why);try{chip();}catch{}}
function reconnect(){const J=S.J,y=S.sync;y.reconnects++;syncLog('reconnect');syncNote('Eşitleme kurulamadı — bağlantı yenileniyor','reconnect');S.mirror=null;S.rev=0;try{J.ws&&J.ws.close();}catch{}}
/* ---- MP-P0-DESYNC1: dünya güncel değil / yeniden eşitleme ----
   Ret anında: son başarıyla kurulan dünya (G) ekranda kalır (deserialize işlem içinde geri alır), alınan ayna bırakılmaz (sonraki farklar
   üstüne uygulanır ve sınırlı aralıkla yeniden denenir), dünyayı değiştiren yeni emirler gönderilmez (gönderilmiş emirler kendiliğinden
   yeniden gönderilmez). İlk tepki TAM ayna istemektir (fark birikimi bozulmuş olabilir). TAM ayna da aynı nedenle reddedilirse sorun host
   verisindedir: en çok 3 otomatik istek, sonra istek durur (sonsuz yeniden bağlanma yok); oyuncu YENİDEN EŞİTLE ile tekrar isteyebilir. */
const RO_CMDS=new Set(['quote','warQuote','warCenterRead','warCoalition','warCenterFedList','warDealRead','warSupportList','warFrontSupport','fedFoundPlan','fedFoundQuote','vassalQuote','internalQuote','spyQuote','settleQuote','remoteQuote','speed']);
const DS_WAIT=[0,3000,10000,30000];
function staleWorld(why){
  const d=S.desync,now=Date.now(),rj=S.lastReject||{stage:'unknown',code:'false',path:''},code=rj.stage+':'+rj.code;
  if(!d.on){d.on=true;d.since=now;d.episodes++;d.asks=0;d.fulls=0;d.same=0;d.lastCode='';d.gaveUp=false;d.reconnected=false;d.nextAsk=now;
    d.good={rev:S.appliedRev|0,world:S.appliedWorldRev|0,day:(typeof G!=='undefined'&&G&&G.day)||0,at:S.sync.applyAt||0};syncLog('stale');}
  d.total++;d.tryAt=now;d.rejRev=S.rev;d.rejFull=!!S.fullUnbuilt;S.fullUnbuilt=false;/* tam ayna sonrası gelen farklar onu 'fark' yapmaz */d.reason={stage:rj.stage,code:rj.code,path:rj.path||''};
  if(d.rejFull){d.fulls++;d.same=code===d.lastCode?d.same+1:1;}d.lastCode=code;
  if(d.rejFull&&d.same>=3&&!d.gaveUp){d.gaveUp=true;syncLog('give-up');}
  S.boot.err='Galaksi verisi kurulamadı: '+why;syncLog('reject:'+(d.rejFull?'full':'delta')+':'+rj.code);
  try{doc.body.classList.add('mp-stale');}catch{}syncReport(true);
  syncNote('Dünya güncel değil — son geçerli r'+d.good.rev+' · '+rj.code,'stale');
}
function worldGood(){
  const d=S.desync;if(!d.on)return;const now=Date.now();d.on=false;d.recoveredAt=now;d.lastRecoveryMs=now-d.since;d.maxRecoveryMs=Math.max(d.maxRecoveryMs,d.lastRecoveryMs);d.gaveUp=false;d.reason=null;
  S.boot.err='';S.boot.fails=0;syncLog('recovered');try{doc.body.classList.remove('mp-stale');}catch{}
  d.manualAt=0;if(['stale','manual'].includes(S.sync.why))syncNote('');try{chip();}catch{}toast('Dünya yeniden eşitlendi (r'+S.appliedRev+').');
}
/* elle yeniden eşitleme: aynı koltuk, yalnız bu misafirin yetkili TAM aynası. Bağlantı yoksa / yanıt gelmezse aynı koltuğa yeniden bağlanır. */
function resyncNow(){
  const J=S.J,d=S.desync,now=Date.now();if(!J)return false;d.manualAt=now;d.reconnected=false;syncLog('manual');   // tek istek; otomatik sayaç / vazgeçme durumu sıfırlanmaz (basış döngü başlatmaz)
  S.sync.asks=0;S.sync.since=0;
  if(J.ws&&J.ws.readyState===1&&J.hostOnline){d.askAt=now;S.stats.resyncs++;S.stats.manualResync=(S.stats.manualResync||0)+1;J.sendRaw({v:1,type:'resync'});syncNote(d.on?'Yeniden eşitleniyor…':'Yeniden eşitleme istendi','manual');}
  else reconnect();
  return true;
}
/* MP-P0-DESYNC2: host'a eşitleme durumu — yalnız oda seçeneği (lobby.guard) açıkken; host bununla korumayı başlatır / iade eder.
   rev = son BAŞARIYLA kurulan ayna, full = bu bağlantıya gelen TAM aynanın kendisi mi. Değişiklik yoksa en sık 5 sn'de bir. */
function syncReport(force){const J=S.J;if(!J||!J.lobby||!J.lobby.guard||!J.ws||J.ws.readyState!==1)return;
  const st={rev:S.appliedRev|0,full:!!S.fullRev&&(S.appliedRev|0)===S.fullRev&&S.appliedGeneration===S.gen,stale:!!S.desync.on},k=st.rev+':'+st.full+':'+st.stale,t=Date.now();
  if(!force&&k===S.lastReportKey&&t-(S.lastReportAt||0)<5000)return;S.lastReportKey=k;S.lastReportAt=t;S.stats.reports=(S.stats.reports|0)+1;J.sendRaw({v:1,type:'synced',...st});}
function acksWaiting(){const w=S.appliedWorldRev|0;return S.acks.filter(a=>a.rev>w).length;}
/* kopyalanabilir tanı: sürüm, aşama, revizyonlar, ret nedeni, sayaçlar, son olay kayıtları. Oda kodu / anahtarı, jeton, oyuncu adı ve
   başka devletin verisi YOK. */
function diagText(){
  const d=S.desync,J=S.J,pu=S.sync.pulse,lr=J&&J.results&&J.results.length?J.results[J.results.length-1]:null,t0=Date.now(),rel=t=>t?Math.round((t0-t)/1000)+' sn önce':'—';
  return ['STARS MP tanı · '+V.verLine()+' · misafir','bağlantı: '+(online()?'host bağlı':'host yok')+' · aşama: '+(S.boot.stage||'—')+' · yeniden bağlanma '+(S.sync.reconnects|0),
    'ayna: alınan r'+(S.rev|0)+' ('+(S.mirrorFull?'tam':'fark')+', '+rel(S.mirrorAt)+') · son uygulanan r'+(S.appliedRev|0)+' / dünya r'+(S.appliedWorldRev|0)+(pu?' · host r'+pu.mrev+' gün '+pu.day:''),
    'durum: '+(d.on?'DÜNYA GÜNCEL DEĞİL':'güncel')+(d.on?' · son geçerli r'+d.good.rev+' gün '+Math.floor(d.good.day)+' · reddedilen r'+d.rejRev+' ('+(d.rejFull?'tam ayna':'fark')+')':''),
    'ret: '+(d.reason?d.reason.stage+' / '+d.reason.code+(d.reason.path?' @ '+d.reason.path:''):'yok')+' · ardışık tam ret '+d.same+' · toplam ret '+d.total+' · otomatik istek '+d.asks+'/3'+(d.gaveUp?' · otomatik istek durdu':''),
    'emir: bekleyen '+S.pend.size+' · onaylı/dünyada görünmeyen '+acksWaiting()+' · engellenen '+(S.stats.staleBlocked|0)+' · son komut '+(lr?lr.status+(lr.code?' '+lr.code:''):'yok'),
    'AI koruması: '+(S.guard?'DEVREDE ('+S.guard.reason+')':'kapalı')+(S.guardSummary?' · son koruma '+S.guardSummary.secs+' sn, '+S.guardSummary.orders+' emir':'')+' · bildirim '+(S.stats.reports|0),
    'kurtarma: '+(d.episodes|0)+' olay · son '+(d.lastRecoveryMs?Math.round(d.lastRecoveryMs/100)/10+' sn':'—')+' · en uzun '+(d.maxRecoveryMs?Math.round(d.maxRecoveryMs/100)/10+' sn':'—'),
    'kayıt: '+S.sync.log.slice(-12).map(x=>Math.round((t0-x.t)/1000)+'s '+x.what).join(' | ')].join('\n');
}
function copyDiag(){const t=diagText();S.lastDiagCopy=t;let done=false;
  try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(()=>toast('Tanı kopyalandı.'),()=>fallback());done=true;}}catch{}
  function fallback(){try{const a=doc.createElement('textarea');a.value=t;a.setAttribute('readonly','');a.style.position='fixed';a.style.opacity='0';doc.body.appendChild(a);a.select();doc.execCommand('copy');a.remove();toast('Tanı kopyalandı.');}catch{toast('Kopyalanamadı; tanı MP çubuğunda görünür.',true);}}
  if(!done)fallback();return t;}
function syncWatch(){
  const J=S.J,y=S.sync;if(!J||!S.started||!S.on){if(y.note)syncNote('');y.since=0;y.behindAt=0;return;}
  const now=Date.now(),live=J.ws&&J.ws.readyState===1&&J.hostOnline,paused=J.lobby&&J.lobby.phase==='paused';
  if(!live||paused){y.since=0;y.asks=0;y.behindAt=0;if(y.note)syncNote('');return;}   // bağlantı / duraklatma kendi iletisini gösterir
  for(const [cid,p] of S.pend)if(now-p.at>60000){
    S.pend.delete(cid);
    if(p.kind==='ship')toast(MP1View.ERR['command-unconfirmed'],true);
  }
  try{S.dealTxTick&&S.dealTxTick(now);}catch{}   // MP-FIELD-VERIFY.0: yanıtı gelmeyen teklif aynı cid ile yeniden
  S.acks=S.acks.filter(a=>now-a.at<120000&&a.rev>(S.appliedWorldRev|0));
  syncReport(false);
  if(S.guard&&!S.desync.on)syncNote('AI koruması devrede — dünyan eşitlenince kontrol sana döner','guard');
  /* 0) MP-P0-DESYNC1: dünya güncel değil — sınırlı otomatik TAM ayna isteği; aynı ret tekrar ederse durur (yeniden bağlanma döngüsü yok) */
  const d=S.desync;
  if(d.on){
    if(d.manualAt&&now-d.manualAt>10000&&(S.mirrorAt||0)<d.manualAt&&!d.reconnected){d.reconnected=true;d.manualAt=0;reconnect();return;}   // elle istek yanıtsız: aynı koltuğa yeniden bağlan
    if(!d.gaveUp&&now>=d.nextAsk){
      if(d.asks>=3){if(d.fulls===0&&!d.reconnected){d.reconnected=true;d.asks=0;d.nextAsk=now+DS_WAIT[1];reconnect();return;}d.gaveUp=true;syncLog('give-up');}
      else{d.asks++;d.nextAsk=now+DS_WAIT[Math.min(d.asks,3)];d.askAt=now;S.stats.resyncs++;syncLog('resync:stale');J.sendRaw({v:1,type:'resync'});}}
    syncNote('Dünya güncel değil — son geçerli r'+d.good.rev+' · '+(d.reason?d.reason.code:'?')+(d.gaveUp?' · YENİDEN EŞİTLE':'')+(S.guard?' · AI koruması devrede':''),'stale');
    return;}
  /* 1) veri geldi ama uygulanmadı */
  const behind=!!S.mirror&&(S.rev!==S.appliedRev||S.appliedGeneration!==S.gen);
  if(!behind)y.behindAt=0;else if(!y.behindAt)y.behindAt=now;
  if(behind&&now-y.behindAt>4000){
    if(holdBuild()){syncNote('Pencere açık — dünya, kapanınca güncellenir','window');return;}
    if(!S.building&&now-(y.kickAt||0)>3000){y.kickAt=now;y.recov++;syncLog('kick');if(S.timer){clearTimeout(S.timer);S.timer=null;}schedule();}
    if(now-y.behindAt>12000)syncNote('Eşitleme sorunu — yeniden deneniyor','apply');
    if(now-y.behindAt>20000&&now-(y.hardAt||0)>20000){y.hardAt=now;syncLog('hard');S.mirror=null;S.rev=0;S.stats.resyncs++;J.sendRaw({v:1,type:'resync'});}
    return;}
  if(y.why==='window'||y.why==='apply')syncNote('');
  /* 2) / 3) veri gelmiyor */
  const pu=y.pulse&&now-y.pulseAt<8000?y.pulse:null;
  const missing=!!pu&&pu.mrev>(S.rev|0),hostStuck=!!pu&&pu.mfail===1;
  const oldPend=[...S.pend.values()].some(p=>now-p.at>8000);
  const silent=!pu&&S.hostSpd>0&&!!S.mirrorAt&&now-S.mirrorAt>10000;     // nabız da yok (eski host / host yanıtsız), oyun akıyor görünüyor
  const failing=false;                                                   // MP-P0-DESYNC1: kurulamayan ayna yukarıdaki "dünya güncel değil" dalında
  if(!missing&&!hostStuck&&!oldPend&&!silent&&!failing){y.since=0;y.asks=0;y.nextAsk=0;if(y.note)syncNote('');return;}
  if(!y.since){y.since=now;y.nextAsk=now+2500;}                          // ertelenmiş (700 ms) ayna gönderimine ve yoldaki iletiye pay
  if(hostStuck)syncNote('Host dünya verisi gönderemiyor (yayın hatası)','host-publish');
  else if(failing)syncNote('Eşitleme sorunu — yeniden isteniyor','apply');
  else if(now-y.since>6000)syncNote(oldPend&&!missing?'Host yanıt vermiyor — yeniden eşitleniyor':'Eşitleme gecikti — yeniden isteniyor','stall');
  if(now<y.nextAsk)return;
  if(y.asks>=3){y.asks=0;y.since=0;y.nextAsk=0;S.pend.clear();if(!hostStuck)reconnect();return;}
  y.asks++;y.nextAsk=now+4000*2**y.asks;S.stats.resyncs++;syncLog('resync:'+(missing?'missing':hostStuck?'host':oldPend?'pend':'silent'));J.sendRaw({v:1,type:'resync'});
}
function statusNow(){const t=doc.getElementById('jConn');return t?t.outerHTML:'';}
setInterval(()=>{try{bootTick();if(S.J&&!S.started&&S.J.screen==='game')update(statusNow());}catch{}try{syncWatch();}catch{}},1000);
doc.addEventListener('click',e=>{const el=e.target.closest('[data-g7="retry"]');if(!el)return;const b=S.boot;b.failed=false;b.tries=0;b.fails=0;b.err='';b.next=0;S.mirror=null;bootLog('retry');bootAsk();b.next=Date.now()+8000;update(statusNow());});
window.MP6Stars={fleetRecovery(c,done){const cid=send({kind:'fleetRecovery',...c});if(cid)waits[cid]=res=>{if(res.status!=='ok'){done({ok:false,why:why(res)});return;}const applied={rev:res.rev,gen:S.gen,extra:res.extra};if(fleetRecoveryApplied(applied))done({ok:true});else{S.fleetRecoveryAcks=S.fleetRecoveryAcks||[];if(S.fleetRecoveryAcks.length>=16)S.fleetRecoveryAcks.shift().done({ok:false,why:'Durumu yeniden aç'});S.fleetRecoveryAcks.push({...applied,done});schedule();}};return cid;},warCommand(c,done){const cmd={...c};if(cmd.to!==undefined)cmd.to=real(cmd.to);for(const k of ['give','want'])if(cmd[k])cmd[k]=cmd[k].map(i=>i.t==='warJoin'?{...i,target:real(i.target)}:i);if(cmd.target!==undefined)cmd.target=real(cmd.target);if(cmd.member!==undefined&&cmd.member!==null)cmd.member=real(cmd.member);for(const k of ['members','nap'])if(Array.isArray(cmd[k]))cmd[k]=cmd[k].map(real);const cid=send(cmd);if(cid)waits[cid]=res=>done(res.status==='ok'?{ok:true,extra:cmd.kind==='warSupportInvite'?{results:(res.extra.results||[]).map(x=>({...x,member:local(x.member)}))}:res.extra||{}}:{ok:false,why:why(res)});return cid;},warCoalition(c,done){const cmd={...c};if(cmd.target!==undefined)cmd.target=real(cmd.target);if(cmd.member!==undefined&&cmd.member!==null)cmd.member=real(cmd.member);
  if(Array.isArray(cmd.list)){cmd.list=cmd.list.map(x=>({...x,member:real(x.member)}));if(JSON.stringify(cmd).length>6000){cmd.pack=warInvitePack(cmd.list);delete cmd.list;}}   /* KÜLTÜR-V3-BOYUTSAL.3 A: uzun liste kısa metinle (8192 karakterlik çerçeve değişmez) */
  const cid=send(cmd);if(cid)waits[cid]=res=>done(res.status==='ok'?{ok:true,extra:coalLocal(res.extra||{})}:{ok:false,why:why(res)});return cid;
 },warCenterRead(front,done){const cid=send({kind:'warCenterRead',front});if(cid)waits[cid]=res=>{if(res.status!=='ok'){done({error:why(res)});return;}const m=id=>Number.isInteger(id)?local(id):id,part=x=>({...x,id:m(x.id)}),r=res.extra.report;done(r?{report:{...r,sides:r.sides.map(m),sponsor:m(r.sponsor),actor:m(r.actor),parties:r.parties.map(part),participants:r.participants.map(part),openingParticipants:(r.openingParticipants||[]).map(part),activeParticipants:(r.activeParticipants||[]).map(part),goals:r.goals.map(x=>({...x,by:m(x.by)})),fronts:r.fronts.map(x=>({...x,sides:x.sides.map(m)})),progress:r.progress.map(x=>({...x,from:m(x.from),to:m(x.to)}))}}:{preparations:(res.extra.preparations||[]).map(p=>({...p,owner:m(p.owner),target:m(p.target),commitments:p.commitments.map(c=>({...c,member:m(c.member),terms:{...c.terms,from:m(c.terms.from),to:m(c.terms.to),give:c.terms.give.map(i=>i.t==='warJoin'?{...i,target:m(i.target)}:i),want:c.terms.want.map(i=>i.t==='warJoin'?{...i,target:m(i.target)}:i)}}))})),index:(res.extra.index||[]).map(x=>({...x,sides:x.sides.map(m),sponsor:m(x.sponsor)}))});};return cid;},remoteQuote(fleet,sys,key,done){const cid=send({kind:'remoteQuote',fleet,sys,key});if(cid)waits[cid]=res=>done(res.status==='ok'?res.extra:{ok:false,why:why(res)});},SET,S,restoreObservation,onMessage,update,screen,attach(J){S.J=J;if(J&&!J.__ds1){J.__ds1=true;const cmd0=J.cmd;
    /* MP-P0-DESYNC1: dünya güncel değilken dünyayı değiştiren emir host'a gitmez (eski dünyaya göre verilmiş olur); salt okuma önizlemeleri ve ortak hız serbest */
    J.cmd=function(c){if(S.desync.on&&!(c&&RO_CMDS.has(c.kind))){S.stats.staleBlocked=(S.stats.staleBlocked||0)+1;syncLog('blocked:'+(c&&c.kind));return {ok:false,why:'stale-world'};}
      if(S.guard&&!(c&&RO_CMDS.has(c.kind))){S.stats.guardBlocked=(S.stats.guardBlocked||0)+1;syncLog('guard-blocked:'+(c&&c.kind));return {ok:false,why:'guard-active'};}   // MP-P0-DESYNC2: koruma sürerken host da reddeder
      return cmd0.apply(this,arguments);};}},
  desync:{now:resyncNow,diag:diagText,copy:copyDiag,acks:acksWaiting},onAssign(){S.uiSent=false;bootLog('assign');},VIEW,ACT,boot:{stage:bootStage,tick:bootTick},dip:{open:dipOpen,seg:seg6,get ui(){return dipUI;},get pol(){return polUI;}}};
/* telefon geri tuşu: önce açık MP diplomasi onayı/paneli kapanır (join.js popstate bunu sorar) */
const prevBack=window.__mpBack;window.__mpBack=()=>{if(prevBack&&prevBack())return true;if(dipEl){dipOpen(false);return true;}return false;};
})();
