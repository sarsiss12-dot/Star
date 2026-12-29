'use strict';
/* ═══ STARS MP.1 — host katmanı (gerçek oyun sayfası) ═══
   Yalnız MP.1 relay'inin sunduğu sayfada yüklenir; 19 runtime dosyası değişmez.
   - Başlık menüsüne ÇOK OYUNCULU ekler (YENİ OYUN / OYUNA DEVAM ET / AYARLAR korunur).
   - ODA OLUŞTUR: relay'den güvenli oda kodu + host anahtarı alır, galaksiyi gerçek
     setupGame ile kurar, lobiyi yönetir, OYUNU BAŞLAT ile gerçek oyuna girer.
   - ODAYA KATIL: tam STARS misafir arayüzü /mp/play (misafir simülasyon yürütmez; motor yalnız gösterim için yüklenir).
   - Oyun içinde: ay sonu yayını, uzak insanların keşif belleği, küçük host paneli. */
(function(){
const V=MP1View,esc=V.esc,doc=document;
const hex=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>b.toString(16).padStart(2,'0')).join('');
const API={ws:null,code:null,key:null,host:null,connected:false,closed:false,screen:null,lobby:null,events:[],tab:'lobi',dirty:false,lastDay:-1,publishes:0,started:false,retry:0,urls:[]};
const log=(kind,data)=>{API.events.push({at:Date.now(),kind,...(data||{})});if(API.events.length>400)API.events.shift();};
let overlay=null;

/* ---------- 1. ana menü düğmesi ---------- */
function addMenu(){
  const box=doc.querySelector('#title .tBtns');if(!box||doc.getElementById('mp1Btn'))return;
  const b=doc.createElement('button');b.className='tBtn mp1-menu';b.id='mp1Btn';b.type='button';
  b.innerHTML='ÇOK OYUNCULU<small>Oda kur ya da arkadaşının odasına katıl</small>';
  box.insertBefore(b,box.querySelector('[data-a="tOpt"]'));
  b.addEventListener('click',()=>go('menu'));
}
/* ---------- 2. ekranlar + geri tuşu ---------- */
function go(screen,replace){API.screen=screen;const st={mp1:screen};if(replace)history.replaceState(st,'');else history.pushState(st,'');render();}
addEventListener('popstate',ev=>{
  const s=ev.state&&ev.state.mp1;
  if(API.screen==='lobby'&&!API.started){history.pushState({mp1:'lobby'},'');return sheet('Odayı kapatıp çıkmak istiyor musun?','Odayı kapat',closeRoom);}
  if(API.started){history.pushState({mp1:'game'},'');return;}
  if(s){API.screen=s;render();}else{API.screen=null;render();}
});
function sheet(text,ok,fn){
  const el=doc.createElement('div');el.className='mp1-sheet';el.id='mp1Sheet';
  el.innerHTML='<div>'+esc(text)+'</div><div class="mp1-row"><button class="mp1-btn warn" data-m="sheetOk">'+esc(ok)+'</button><button class="mp1-btn" data-m="sheetNo">Vazgeç</button></div>';
  doc.body.appendChild(el);
  el.addEventListener('click',e=>{const m=e.target.closest('[data-m]');if(!m)return;el.remove();if(m.dataset.m==='sheetOk')fn();});
}
function render(){
  if(!API.screen||API.screen==='game'){if(overlay){overlay.remove();overlay=null;}if(API.started)mini();return;}
  if(!overlay){overlay=doc.createElement('div');overlay.className='mp1-overlay';overlay.id='mp1';doc.body.appendChild(overlay);overlay.addEventListener('click',onClick);overlay.addEventListener('change',onChange);}
  if(API.screen==='menu'){
    overlay.innerHTML='<div class="mp1-wrap"><div class="mp1-h">ÇOK OYUNCULU</div><p class="mp1-sub">Telefonundan oda kur; arkadaşın oda koduyla katılsın. Simülasyon host telefonda çalışır.</p>'+
      '<button class="mp1-btn pri" data-m="create">ODA OLUŞTUR</button><button class="mp1-btn" data-m="join">ODAYA KATIL</button>'+
      (window.MP4Save?'<button class="mp1-btn" data-m="saves" data-mode="resume">KAYITLI OYUNA DEVAM ET</button><button class="mp1-btn" data-m="saves" data-mode="manage">KAYITLARI YÖNET</button>':'')+
      '<button class="mp1-btn" data-m="back">GERİ</button>'+
      '<div class="mp1-status'+(API.err?' bad':'')+'" id="mp1Status">'+esc(API.err||'Bağlantı hizmeti: '+location.host)+'</div></div>';
    return;
  }
  if(API.screen==='connecting'){overlay.innerHTML='<div class="mp1-wrap"><div class="mp1-h">ODA OLUŞTURULUYOR</div><div class="mp1-status">Bağlantı kuruluyor…</div></div>';return;}
  if(API.screen==='saves')return savesScreen();
  if(API.screen==='lobby')lobbyScreen();
}
function lobbyScreen(){
  if(API.lobby&&API.lobby.phase==='resume')return resumeLobby();
  const L=API.lobby;if(!L){overlay.innerHTML='<div class="mp1-wrap"><div class="mp1-status">Lobi hazırlanıyor…</div></div>';return;}
  if(L.mode==='design')return designLobby();
  const link=location.origin+'/mp/play?code='+API.code,cs=API.host.canStart(),me=G.p;
  const tabs=['lobi','galaksi','doktrin','gorunus','fizyoloji','etik','civic','koken'];
  let body='';
  if(API.tab==='lobi'){
    body=V.players(L)+'<div class="mp1-card"><b>Misafirler</b>'+L.players.filter(p=>!p.host).map(p=>{
      const pid=pidOfSeat(p.seat);
      return '<div class="mp1-emp mp1-guest"><span class="gn">'+esc(p.name)+'</span><select class="mp1-sel" data-m="claimFor" data-pid="'+esc(pid)+'"><option value="">devlet ata…</option>'+
        L.empires.filter(e=>e.seat===null||e.seat===p.seat).map(e=>'<option value="'+e.id+'"'+(p.claim===e.id?' selected':'')+'>'+esc(e.n)+'</option>').join('')+'</select>'+
        '<button class="mp1-btn warn" data-m="kick" data-pid="'+esc(pid)+'">Çıkar</button></div>';}).join('')+(L.players.length<2?'<div class="mp1-sub">Henüz misafir yok. Oda kodunu paylaş.</div>':'')+'</div>';
  }else if(API.tab==='galaksi'){
    const s=L.settings||{size:'orta',aiCount:5,seed:0};
    body='<div class="mp1-card"><label class="mp1-l">Galaksi boyutu</label><select class="mp1-sel" id="mp1Size">'+Object.entries(SIZES).map(([k,x])=>'<option value="'+k+'"'+(k===s.size?' selected':'')+'>'+esc(x.n+' · '+x.d)+'</option>').join('')+'</select>'+
      '<label class="mp1-l">AI devlet sayısı</label><select class="mp1-sel" id="mp1Ai">'+Array.from({length:48},(_,i)=>i+1).map(n=>'<option'+(n===s.aiCount?' selected':'')+(n>SCALE_ACCEPTANCE.maxAI?' disabled':'')+'>'+n+(n>SCALE_ACCEPTANCE.maxAI?' (deneysel)':'')+'</option>').join('')+'</select>'+
      '<label class="mp1-l">İnsan oyuncu kapasitesi (host dahil)</label><select class="mp1-sel" id="mp1Cap">'+[2,3,4].map(n=>'<option'+(n===L.capacity?' selected':'')+'>'+n+'</option>').join('')+'</select>'+
      '<label class="mp1-l">Galaksi tohumu</label><input class="mp1-in name" id="mp1Seed" inputmode="numeric" value="'+(+s.seed||'')+'">'+V.rivalSummary(L)+
      '<p class="mp1-sub">Uygulamak galaksiyi yeniden kurar; misafirlerin devlet seçimi ve hazır durumu sıfırlanır.</p>'+
      '<button class="mp1-btn pri" data-m="apply">GALAKSİYİ UYGULA</button></div>';
  }else{
    const x={doktrin:PERSONAS[me._pers||me.mizac]?.n,gorunus:LOOKS[me.look]?.n,fizyoloji:PHYSIO[me.physio]?.n,etik:Object.entries(me.ethics||{}).map(([k,v])=>k+' '+v).join(' · '),
      civic:(me.civics||[]).map(c=>CIVICS[c]?.n||c).join(', '),koken:ORIGINS[me.origin]?.n}[API.tab];
    body='<div class="mp1-card"><b>'+esc(me.name)+'</b><div>'+esc(V.TAB[API.tab])+': '+esc(x||'—')+'</div><p class="mp1-sub">Host devleti tek oyunculu kurulum tercihlerinden gelir (YENİ OYUN ekranı). Misafir devletleri galaksideki gerçek AI devletleridir.</p></div>';
  }
  overlay.innerHTML='<div class="mp1-wrap"><div class="mp1-h">GALAKTİK LOBİ — '+L.players.length+'/'+L.capacity+' OYUNCU</div>'+
    '<div class="mp1-sub">'+esc(V.PHASE[L.phase]||L.phase)+'</div><div class="mp1-code" id="mp1Code">'+esc(V.fmtCode(API.code))+'</div>'+
    '<div class="mp1-row"><button class="mp1-btn" data-m="copy">KODU KOPYALA</button><button class="mp1-btn" data-m="share">DAVET PAYLAŞ</button></div>'+
    '<div class="mp1-sub" id="mp1Link">'+esc(link)+'</div>'+
    '<div class="mp1-tabs">'+tabs.map(t=>'<button data-m="tab" data-tab="'+t+'" class="'+(t===API.tab?'on':'')+'">'+esc(V.TAB[t])+'</button>').join('')+'</div>'+body+
    '<div class="mp1-status'+(cs.ok?' ok':'')+'" id="mp1Start">'+(cs.ok?'Herkes hazır. Oyunu başlatabilirsin.':esc(START_WHY[cs.why]||cs.why))+'</div>'+
    '<button class="mp1-btn pri" data-m="start"'+(cs.ok?'':' disabled')+'>OYUNU BAŞLAT</button><button class="mp1-btn warn" data-m="close">ODAYI KAPAT</button>'+
    '<div class="mp1-status'+(API.connected?'':' bad')+'">'+(API.connected?'Bağlantı hizmetine bağlı':'Bağlantı hizmeti yok — yeniden deneniyor')+'</div></div>';
}
const START_WHY={'no-guests':'En az bir oyuncunun katılması gerekiyor.','guest-not-ready':'Bütün oyuncular hazır değil.','guest-no-empire':'Her oyuncu bir devlet seçmeli.',
  'guest-offline':'Bağlantısı kopan oyuncu var.','no-galaxy':'Önce galaksiyi uygula.','already-started':'Oyun zaten başladı.','not-claimable':'Seçilen devlet artık uygun değil.',
  /* MP.7 tasarım kipi */
  'guest-no-draft':'Her oyuncu devletini tasarlayıp kaydetmeli.','host-draft':'Kendi devletini tamamla (DEVLETİMİ DÜZENLE).','too-many-states':'AI + insan oyuncu sayısı 49\'u aşamaz; AI sayısını azalt.',
  'unverified-scale':'Bu sürümde en fazla 16 AI uzun kampanyada doğrulandı; 24/32/48 AI deneysel ve seçilemez.','galaxy-too-small':'Seçilen galaksi bu kadar devleti güvenli yerleştirmek için çok küçük. Yıldız sayısını artır veya AI sayısını azalt.','guest-draft':'Bir oyuncunun devlet taslağı geçersiz; yeniden kaydetmeli.','generate':'Galaksi bu ayarlarla kurulamadı.'};
function pidOfSeat(seat){for(const p of API.host.state.players.values())if(p.seat===seat)return p.playerId;return '';}
function onChange(e){const t=e.target;if(t.id==='mp4File'){onFile(t);return;}if(t.id==='mp7Cap'){const r=API.host.setCapacity(+t.value);if(!r.ok)toast(r.why==='too-many'?'Odada bu kapasiteden fazla oyuncu var.':START_WHY[r.why]||r.why);else{pushCap();applyHostSetup();}return;}if(t.dataset.m==='claimFor'&&t.value!==''){const r=API.host.claimFor(t.dataset.pid,+t.value);if(!r.ok)toast(V.ERR[r.why]||r.why);}}
function onClick(e){
  const el=e.target.closest('[data-m]');if(!el)return;const m=el.dataset.m;
  if(m==='back'){history.back();return;}
  if(m==='join'){location.assign('/mp/play');return;}   /* MP-FIELD-FIX.0: tam STARS arayüzü (eskiden motor yüklemeyen /mp/join basit istemcisi) */
  if(m==='create'){createRoom();return;}
  if(m==='saves'){API.savesMode=el.dataset.mode||'resume';API.saveErr='';API.fileSave=null;API.saves=null;go('saves');refreshSaves();return;}
  if(m==='resume'){resumeFromKey(el.dataset.k);return;}
  if(m==='resumeFile'){if(API.fileSave)confirmResume(API.fileSave.text,API.fileSave.v);return;}
  if(m==='export'){exportKey(el.dataset.k);return;}
  if(m==='del'){const x=(API.saves||[]).find(r=>r.key===el.dataset.k);if(x)sheet('"'+(x.display&&x.display.name||'Kayıt')+'" silinsin mi? Bu işlem geri alınamaz.','Sil',async()=>{try{await MP4Save.del(x.key);}catch{}refreshSaves();});return;}
  if(m==='resumeGo'){resumeGo();return;}
  if(m==='recover'){const seat=doc.querySelector('select[data-rec="'+el.dataset.pid+'"]');const sp=seat&&seat.value;if(!sp)return;
    const nm=(API.host.state.players.get(sp)||{}).name||'';sheet('Bu bağlantı "'+nm+'" koltuğuna atansın mı? Eski cihazın jetonu geçersiz olur. Yalnız kimliğinden emin olduğun oyuncu için yap.','Kimliği kurtar',()=>{const r=API.host.recoverSeat(el.dataset.pid,sp);if(!r.ok)toast(RECOVER_WHY[r.why]||r.why);render();});return;}
  if(m==='tab'){API.tab=el.dataset.tab;API.host.setHostTab(API.tab);render();return;}
  if(m==='copy'){copy(V.fmtCode(API.code));return;}
  if(m==='share'){const url=location.origin+'/mp/play?code='+API.code;if(navigator.share)navigator.share({title:'STARS odası',text:'STARS oda kodu: '+V.fmtCode(API.code),url}).catch(()=>{});else copy(url);return;}
  if(m==='apply'){applySettings();return;}
  if(m==='kick'){sheet('Bu oyuncu odadan çıkarılsın mı? (bu odaya tekrar giremez)','Çıkar',()=>{API.host.kick(el.dataset.pid,false);});return;}
  if(m==='start'){startGame();return;}
  /* MP.7: tek oyunculu kurulum ekranı (aynı ekran, aynı kurallar); kaydedince galaksi ayarları lobiye uygulanır */
  if(m==='guard'){const r=API.host&&API.host.setGuard(!!el.checked);if(r&&!r.ok)toast(r.why);API.lobby=API.host.lobbyView();render();return;}   // MP-P0-DESYNC2
  if(m==='editMe'||m==='galaxy'){
    if(window.MP7Setup){
      restoreGalaxyDraft();
      const done=()=>applyHostSetup();
      done.cancel=restoreGalaxyDraft;
      MP7Setup.open({role:'host',step:m==='galaxy'?'galaksi':'mizac',done});
    }
    return;
  }
  if(m==='close'){sheet('Oda kapatılsın mı? Bağlı oyuncular çıkarılır.','Odayı kapat',closeRoom);return;}
}
function toast(t){const s=doc.getElementById('mp1Start');if(s){s.textContent=t;s.className='mp1-status bad';}}
function copy(t){(navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast('Kopyalandı: '+t),()=>{
  const r=doc.createRange(),c=doc.getElementById('mp1Code');if(c){r.selectNodeContents(c);const s=getSelection();s.removeAllRanges();s.addRange(r);}toast('Kodu seçili; uzun basıp kopyala.');});}

/* ---------- 3. relay bağlantısı ---------- */
function wsUrl(q){return (location.protocol==='https:'?'wss://':'ws://')+location.host+'/mp1/ws?'+q;}
function createRoom(){if(API.ws)return;API.err='';go('connecting',true);open(wsUrl('role=host'));}
function open(url,auth){
  const ws=new WebSocket(url);API.ws=ws;API.urls.push(url);if(API.urls.length>20)API.urls.shift();
  if(auth)ws.onopen=()=>ws.send('A'+API.key);                  // anahtar URL'de değil, ilk çerçevede
  ws.onmessage=ev=>{
    const t=String(ev.data),k=t[0];
    if(k==='R'){const m=JSON.parse(t.slice(1));log('relay',{t:m.t,code:m.code&&'***'});
      if(m.t==='room'){API.connected=true;API.retry=0;if(m.key){API.code=m.code;API.key=m.key;}if(!API.host)makeHost();else syncPause();pushCap();if(API.screen==='connecting')go('lobby',true);else render();}
      else if(m.t==='error'){API.err=V.ERR[m.code]||m.code;if(!API.host){API.ws=null;go('menu',true);}}
      else if(m.t==='room-closed'){API.closed=true;API.err=V.ERR['room-closed'];}
      return;}
    if(!API.host)return;
    if(k==='J')log('join');
    else if(k==='L'){API.host.onLeave(t.slice(1));log('leave');}
    else if(k==='F'){const nl=t.indexOf('\n');API.host.onMessage(t.slice(1,nl),t.slice(nl+1));}
  };
  ws.onclose=ev=>{ev=ev||{};API.connected=false;API.ws=null;if(API.host)syncPause();
    if(ev.code===4001||ev.code===4004){API.closed=true;API.err=V.ERR[ev.reason]||V.ERR['room-closed'];}   // TTL/host süresi doldu: yeniden deneme yok
    render();
    if(API.host&&!API.closed&&API.code){const d=Math.min(10000,500*2**API.retry++);setTimeout(()=>{if(!API.ws&&!API.closed)open(wsUrl('role=host&code='+encodeURIComponent(API.code)),true);},d);}};
}
function send(conn,text){if(API.ws&&API.ws.readyState===1)API.ws.send('T'+conn+'\n'+text);}
function pushCap(){if(API.ws&&API.ws.readyState===1&&API.host&&API.host.lobby)API.ws.send('C'+JSON.stringify({cap:API.host.lobby.capacity-1}));}
function makeHost(){
  const resume=API.pendingResume;API.pendingResume=null;   // MP.4: doğrulanmış ve yüklenmiş kayıt
  API.host=StarsMP.createHost({roomId:'r-'+API.code.toLowerCase(),random:hex,hostName:(typeof CFG!=='undefined'&&CFG.name)||'Host',send,...(resume?{resume}:{}),
    kick:(conn,why)=>{if(API.ws&&API.ws.readyState===1)API.ws.send('K'+conn+'\n'+why);},
    onLobby:L=>{API.lobby=L;if(API.screen==='lobby')render();else if(API.started)mini();},
    /* MP.3: host'u ilgilendiren diplomasi bildirimi host'un kendi günlüğüne (uzak oyuncununki onun listesine gider) */
    hostNotify:(m,c)=>{if(typeof say==='function')say(m,c);dipToast(m,false);},
    /* MP.6.1: ortak hız — host'un G.speed'i tek kaynak; değişiklik herkese yayınlanır, host da aynı bildirimi görür */
    setSpeed:v=>{if(PZ&&API.started){PZ.command(v);applySpeed(false);}else if(typeof UI!=='undefined')UI.setSpeed(v);else G.speed=v;},
    /* MP.6.3: ortak hız = son açık seçim (want); uygulanan hız geçici nedenlerle (karar penceresi / arka plan / ağ) düşük olabilir */
    speedInfo:()=>PZ&&API.started?{want:PZ.want,reason:PZ.reason()}:null,
    onSpeed:info=>{if(window.MP61)MP61.speed(info);},
    /* MP-P0-DESYNC2: geçici AI koruması başladı / bitti — host'a görünür durum (oyuncu adı; gizli veri yok) */
    onGuard:x=>{const t=x.on?x.name+' — bağlantı sorunu sürüyor: geçici AI koruması başladı (yalnız tehdit altındaki filoları güvenli sisteme çekilir).':x.name+' kontrolü geri aldı ('+(x.secs|0)+' sn, '+(x.orders|0)+' geri çekilme emri).';
      API.guardLog=(API.guardLog||[]).concat({on:!!x.on,name:x.name,at:Date.now()}).slice(-20);try{if(typeof UI!=='undefined'&&UI.alert)UI.alert(t,x.on?'war':'');}catch{}try{dipToast(t,!!x.on);}catch{}},
    /* MP.7: tasarım kipi — host'un devleti kendi kurulum ekranındaki CFG, misafirlerinki kendi taslakları; galaksi OYUNU BAŞLAT'ta
       gerçek setupGame(cfg.humans) ile kurulur. MP7Setup yüklenmemişse (eski sayfa) MP.1 devralma kipi. */
    lobby:{design:!!window.MP7Setup&&!window.MP7Legacy,hostDraft:()=>window.MP7Setup?MP7Setup.draft():null,
      generate(set){const {host:_h,...rest}=set,{aiRivals:_rivals,tension:_tension,anomalies:_anomalies,strategic:_strategic,culture:_culture,cultureMul:_cultureMul,...defaults}=CFG;setupGame({...defaults,...rest});if(CFG.mizac)applyChosenPersona(G.p,CFG.mizac);G.autoSave=false;return {ok:true};}}});
  API.host.installGuards();
  /* MP.8: son ay adımı süresi (yalnız performance.now ölçümü; argüman, dönüş, RNG, sıra aynı) — tanı satırında */
  if(!API._mtWrap&&typeof window.monthTick==='function'){const mt=window.monthTick;window.monthTick=function(){const t=performance.now();try{return mt.apply(this,arguments);}finally{API.lastMonthMs=Math.round(performance.now()-t);}};API._mtWrap=true;}
  if(window.MP61)MP61.source=()=>G.speed|0;
  if(resume){API.resumeInfo={display:resume.display,speed:resume.session.speed|0,saveId:resume.saveId};API.lobby=API.host.lobbyView();return;}
  const seed=1+(crypto.getRandomValues(new Uint32Array(1))[0]%2147483646);
  if(API.host.lobby.mode==='design'){CFG.seed=seed;delete CFG.aiRivals;applyHostSetup();return;}
  API.host.configure({size:'orta',aiCount:5,seed,...(CFG.shape?{shape:CFG.shape}:{})});
}
/* MP.7: host'un kurulum ekranındaki galaksi ayarları (aynı CFG) lobiye uygulanır; AI + insan ≤ 49 */
function restoreGalaxyDraft(){
  const settings=API.host.lobby.settings;
  if(!settings)return;
  for(const key of ['size','aiCount','seed','planetMul','tension','anomalies','strategic','culture','cultureMul']){   /* SAHA-ENTEGRE.0: anomalies */
    if(settings[key]===undefined)delete CFG[key];
    else CFG[key]=settings[key];
  }
  CFG.shape=settings.shape||'sarmal';
  if(settings.aiRivals)CFG.aiRivals={...settings.aiRivals};
  else delete CFG.aiRivals;
}
function applyHostSetup(){
  const cap=API.host.lobby.capacity,ai=aiCountFor(CFG);
  const r=API.host.configure({size:CFG.size,aiCount:ai,seed:Math.trunc(+CFG.seed)%2147483646||1,...(CFG.shape?{shape:CFG.shape}:{}),...(typeof PLANET_MULS!=='undefined'&&PLANET_MULS.includes(CFG.planetMul)&&CFG.planetMul!==1?{planetMul:CFG.planetMul}:{}),...(['sakin','calkantili'].includes(CFG.tension)?{tension:CFG.tension}:{}),...(['kapali','seyrek','az','yogun'].includes(CFG.anomalies)?{anomalies:CFG.anomalies}:{}),...(CFG.aiRivals===undefined?{}:{aiRivals:CFG.aiRivals}),...(CFG.strategic===false?{strategic:false}:{}),...(CFG.culture===true?{culture:true}:{}),...(typeof cultureMulOf==='function'&&cultureMulOf(CFG)!==1?{cultureMul:CFG.cultureMul}:{})});
  API.setupNote=r.ok?'':r.why==='too-many-states'?'Bu oturumda en fazla '+(49-cap)+' AI seçilebilir; insanlarla birlikte en fazla 49 normal devlet.':r.why==='galaxy-too-small'?'Seçilen galaksi bu kadar devleti güvenli yerleştirmek için çok küçük. Yıldız sayısını artır veya AI sayısını azalt.':(START_WHY[r.why]||r.why);
  if(API.screen==='lobby')render();
}
function designLobby(){
  const L=API.lobby,cs=API.host.canStart(),link=location.origin+'/mp/play?code='+API.code,s=L.settings||{},cards=new Map((L.designs||[]).map(d=>[d.seat,d.card]));
  const rows=L.players.slice().sort((a,b)=>a.seat-b.seat).map(p=>{const pid=p.host?'':pidOfSeat(p.seat),c=cards.get(p.seat);
    const st=p.host?(c?'<span class="st ok">hazır</span>':'<span class="st wait">devletini tamamla</span>'):!p.online?'<span class="st off">bağlantı yok</span>':!c?'<span class="st wait">devlet hazırlanıyor</span>':p.ready?'<span class="st ok">hazır</span>':'<span class="st wait">hazır değil</span>';
    return '<div class="mp7-pl" data-seat="'+(+p.seat)+'"><span class="dot" style="background:'+esc(c&&c.col||p.color)+'"></span><div class="who">'+esc(p.name)+(p.host?' (host)':'')+'<br>'+MP7Setup.card(c)+'</div>'+st+
      (p.host?'':'<button class="mp1-btn warn" data-m="kick" data-pid="'+esc(pid)+'">Çıkar</button>')+'</div>';}).join('');
  overlay.innerHTML='<div class="mp1-wrap mp7-lobby"><div class="mp1-h">STARS — ÇOK OYUNCULU LOBİ</div>'+
    '<div class="mp1-code" id="mp1Code">'+esc(V.fmtCode(API.code))+'</div><div class="mp1-row"><button class="mp1-btn" data-m="copy">KODU KOPYALA</button><button class="mp1-btn" data-m="share">DAVET PAYLAŞ</button></div>'+
    '<div class="mp1-sub" id="mp1Link">'+esc(link)+'</div>'+
    '<div class="mp1-card" id="mp7Players"><b>Oyuncular — '+L.players.length+'/'+L.capacity+'</b>'+rows+(L.players.length<2?'<div class="mp1-sub">Henüz oyuncu yok. Oda kodunu ya da davet bağlantısını paylaş.</div>':'')+'</div>'+
    '<button class="mp1-btn pri" data-m="editMe" id="mp7EditMe">DEVLETİMİ DÜZENLE</button>'+
    '<div class="mp1-card" id="mp7Galaxy"><b>Galaksi</b><div>'+esc((SIZES[s.size]||{}).n||s.size||'—')+' · '+esc((SHAPES[s.shape]||{}).n||'')+' · '+(+s.aiCount||0)+' AI + '+L.capacity+' insan</div>'+V.rivalSummary(L)+
      '<label class="mp1-l" for="mp7Cap">İnsan oyuncu kapasitesi (host dahil)</label><select class="mp1-sel" id="mp7Cap">'+[2,3,4].map(n=>'<option'+(n===L.capacity?' selected':'')+'>'+n+'</option>').join('')+'</select>'+
      '<button class="mp1-btn" data-m="galaxy" id="mp7GalaxyBtn">GALAKSİ AYARLARI</button>'+(API.setupNote?'<div class="mp1-sub">'+esc(API.setupNote)+'</div>':'')+
      '<label class="mp1-l mpgd-row" for="mpGuard"><input type="checkbox" id="mpGuard" data-m="guard"'+(L.guard?' checked':'')+'> Bağlantı kaybında geçici AI koruması</label>'+
      '<div class="mp1-sub" id="mpGuardHelp">'+(L.guard?'Açık: oyun akarken 30 sn süren kopma ya da eşitleme sorununda host, oyuncunun yalnız tehdit altındaki filolarını güvenli dost sisteme çeker. Harcama, üretim, savaş, diplomasi ve oy oyuncuda kalır; dünyası eşitlenince kontrol ona döner.':'Kapalı (varsayılan): kopan oyuncunun devleti olduğu gibi bekler.')+'</div>'+'</div>'+
    '<div class="mp1-status'+(cs.ok?' ok':'')+'" id="mp1Start">'+(cs.ok?'Herkes hazır. Oyunu başlatabilirsin.':esc(START_WHY[cs.why]||cs.why))+'</div>'+
    '<button class="mp1-btn pri" data-m="start"'+(cs.ok?'':' disabled')+'>OYUNU BAŞLAT</button><button class="mp1-btn warn" data-m="close">ODAYI KAPAT</button>'+
    '<div class="mp1-status'+(API.connected?'':' bad')+'">'+(API.connected?'Bağlantı hizmetine bağlı':'Bağlantı hizmeti yok — yeniden deneniyor')+'</div><div class="mp1-sub" id="mpVer">'+esc(V.verLine())+'</div></div>';
}
function applySettings(){
  const set={size:doc.getElementById('mp1Size').value,aiCount:+doc.getElementById('mp1Ai').value,seed:Math.trunc(+doc.getElementById('mp1Seed').value)||1,...(CFG.shape?{shape:CFG.shape}:{})};
  const cap=+doc.getElementById('mp1Cap').value;
  let r=API.host.setCapacity(cap);if(!r.ok&&r.why!=='ai-below-capacity'){toast(r.why==='too-many'?'Odada bu kapasiteden fazla oyuncu var.':r.why);return;}
  r=API.host.configure(set);if(!r.ok){toast(r.why==='ai-below-capacity'?'AI devlet sayısı, misafir sayısından az olamaz.':r.why);return;}
  if(API.host.lobby.capacity!==cap){r=API.host.setCapacity(cap);if(!r.ok){toast(r.why);return;}}
  pushCap();render();
}
function startGame(){
  const r=API.host.start();if(!r.ok){toast(START_WHY[r.why]||r.why);return;}
  API.started=true;API.tab='oyun';API.host.setHostTab('oyun');
  leaveTitle(null);doc.getElementById('menu').classList.add('hidden');doc.getElementById('game').classList.remove('hidden');
  enterGame();API.lastDay=Math.floor(G.day);
  go('game',true);
}
function closeRoom(){
  if(API.host)API.host.close();API.closed=true;
  if(API.ws&&API.ws.readyState===1){API.ws.send('X');API.ws.close();}
  API.ws=null;API.host=null;API.lobby=null;API.code=null;API.key=null;API.started=false;go(null,true);
}
/* ---------- 4. oyun içi: yayın, keşif belleği, host paneli ---------- */
// Political UI commits also publish while paused; no simulation day is needed.
const fedChange0=fedChange;fedChange=function(){const r=fedChange0.apply(this,arguments);if(r?.ok&&API.host&&API.started)API.dirty=true;return r;};
const month=monthTick;
monthTick=function(){const r=month.apply(this,arguments);if(API.host&&API.started){API.host.observeHumans();API.dirty=true;autosave();}return r;};
/* MP-P0: döngünün parçaları birbirinden yalıtılır. Eskiden ilk parçadaki (mp71Tick) ya da yayındaki tek bir istisna aynı turdaki
   bütün işi (yayın, hız eşitleme, teklif süpürme) atlatıyordu; kalıcı bir hata misafirlere dünya gitmesini sessizce kesiyordu.
   Hata sayılır ve host'un tanı satırında görünür (API.loopErr: parça adı + kısa ileti). Nabız 2 sn'de bir (mp-core pulse). */
API.loopErr=null;API.loopErrors=0;let pulseAt=0;
const part=(name,fn)=>{try{fn();}catch(e){API.loopErrors++;API.loopErr={part:name,msg:String(e&&e.message||e).slice(0,120),at:Date.now()};}};
setInterval(()=>{
  if(API.host&&API.started&&window.MP71Dip)part('mp71',mp71Tick);
  if(!API.host||!API.started||!API.connected)return;
  const day=Math.floor(G.day);if(API.dirty||day!==API.lastDay){API.dirty=false;API.lastDay=day;part('publish',()=>API.host.publish());API.publishes++;}
  part('speed',()=>{if(PZ)applySpeed(true);else API.host.speedSync(window.MP61&&MP61.windowOpen()?'window':API.bg?'background':null);});   // MP.6.1/6.3: host'un iç hız nedenleri de herkese
  part('dip',dipTick);
  const t=Date.now();if(t-pulseAt>=2000){pulseAt=t;part('pulse',()=>API.host.pulse());}
},250);
/* MP.6.1: host'un STARS hız düğmeleri de ortak hız komutundan geçer (host.local: misafirle aynı kurallar, aynı bildirim).
   Oyun dışında (lobi, tek oyunculu) düğme olduğu gibi çalışır. */
if(typeof UI!=='undefined'){const act0=UI.act.bind(UI);UI.act=function(a,x,el){
  if(API.host&&API.started&&['fedFoundUpdate','fedFoundStart','fedFoundReply','fedFoundCancel','fedFoundFinish'].includes(a)){
    const c={kind:a};if(a==='fedFoundStart'||a==='fedFoundUpdate')Object.assign(c,{type:UI.fedFoundType||'askeri',ballot:UI.fedBallotChoice||'equal',members:UI.fedFoundSelected||[]});
    else if(a==='fedFoundReply'){const [id,value,revision]=String(x).split(':');Object.assign(c,{id:+id,accept:value==='yes',revision:+revision||0});}else {const[id,revision]=String(x).split(':');c.id=+id;if(a==='fedFoundFinish')c.revision=+revision||0;}if(a==='fedFoundUpdate'){if(!UI.fedFoundEditing)return;Object.assign(c,UI.fedFoundEditing);}
    const r=API.host.local(c);if(r.ok&&a==='fedFoundUpdate')UI.fedFoundEditing=null;dipToast(r.ok?'Kuruluş işlemi host tarafından kaydedildi.':(r.detail||[]).join(' · ')||r.code,!r.ok);UI.openFed();return;
  }
  if(a==='spd'&&API.host&&API.started){const r=API.host.local({kind:'speed',value:+x});
    if(!r.ok&&r.code!=='rules:same')dipToast(r.code==='rules:rate-limited'?'Hız çok sık değiştiriliyor; biraz bekle.':r.code==='paused'?'Bağlantı yok — oyun duraklatıldı.':'Hız değiştirilemedi.',true);
    return;}
  return act0(a,x,el);};}
/* ---------- MP.6.3 akıllı duraklatma ----------
   STARS'ın tek oyunculu kuralı (openModal → setSpeed(0), closeModal → prePause/modalPrevSpeed) MP'de bütün oyuncuları
   durduruyordu. Oyun başladıktan sonra host'ta motorun pencere/bildirim kaynaklı setSpeed çağrıları UYGULANMAZ; hız
   mp63-pause.js politikasından gelir (uygulanan = min(son açık seçim, neden üst sınırları)):
   - sıradan paneller (diplomasi, bilim, ekonomi, gezegen, filo, casusluk, federasyon/vasallık bilgi ekranları): etkisiz;
   - karar/olay pencereleri (tek oyunculuda duraklatan bildirimler + savaş bildirimleri): otomatik duraklatma kapalıysa 1×,
     açıksa duraklatma. Savaş bildirimleri tek oyunculu "Savaşa katılınca duraklat" ayarını (WAR_PAUSE_ON) izler; öteki karar
     pencereleri host'un MP ayarını ('mp63:decisionPause', varsayılan: yavaşlat);
   - manuel duraklatma (want 0) önceliklidir: pencere kapanınca oyun kendiliğinden başlamaz;
   - arka plan / ağ / oyun sonu (G.over) → 0 (MP.5 güvenli duraklatma). Nedenler birbirini silmez; yeniden bağlanınca
     eski modal kaydı uygulanmaz (want'a yalnız açık hız seçimi dokunur).
   Misafirin yerel pencereleri host'a hiçbir şey göndermez (misafir simülasyon yürütmez). Host'un başka yollardan doğrudan
   UI.setSpeed çağrısı (oyun başlangıcı, kayıttan devam, test yardımcıları) açık seçim sayılır. */
const PZ=window.StarsPause?StarsPause.create({want:0}):null;
const DEC_KINDS=new Set(['sqOffer','cncnew','cncvote','fedvote','chain','event','anomaly','faccoup','criswarn','crisis','crisend','wardec','warstart']),WAR_KINDS=new Set(['wardec','warstart']);
let pzQuiet=0,pzRaw=null;const PZS={suppressed:0,applied:0,decisions:0};
const mpOn=()=>!!(PZ&&API.host&&API.started);
function decisionPause(){try{return localStorage.getItem('mp63:decisionPause')==='pause';}catch{return false;}}
const isDecision=n=>!!(n&&!WAR_KINDS.has(n.kind)&&(n.pause||DEC_KINDS.has(n.kind)));
function decCap(n){if(WAR_KINDS.has(n.kind))return typeof WAR_PAUSE_ON!=='undefined'&&WAR_PAUSE_ON?0:1;return decisionPause()?0:1;}
const inInbox=uid=>(typeof G!=='undefined'&&G.inbox||[]).some(n=>n.uid===uid);
const modalOpen=()=>{const m=doc.getElementById('modal');return !!(m&&!m.classList.contains('hidden'));};
function applySpeed(sync){
  if(!mpOn())return;
  PZ.toggle('background',!!API.bg,0);PZ.toggle('offline',!API.connected,0);PZ.toggle('engine',!!G.over,0);
  PZ.reconcile(inInbox,modalOpen());
  const eff=PZ.effective();if((G.speed|0)!==eff){PZS.applied++;pzRaw(eff);}
  if(sync&&API.host&&API.connected)API.host.speedSync(PZ.reason());
}
if(typeof UI!=='undefined'&&PZ){
  pzRaw=UI.setSpeed.bind(UI);
  UI.setSpeed=function(i){if(!mpOn())return pzRaw(i);if(pzQuiet){PZS.suppressed++;applySpeed(false);return;}PZ.setWant(+i|0);applySpeed(false);};
  const quiet=(name,after)=>{const f=UI[name];UI[name]=function(){if(!mpOn())return f.apply(this,arguments);const pre=after&&after.pre?after.pre.apply(this,arguments):null;pzQuiet++;let r;try{r=f.apply(this,arguments);}finally{pzQuiet--;}if(after)after.post.call(this,pre,arguments);applySpeed(true);return r;};};
  quiet('act');quiet('openModal');
  quiet('closeModal',{post(){PZ.decClose(inInbox);}});
  quiet('notify',{post(_,a){const it=a[0];if(isDecision(it)&&(G.inbox||[]).includes(it)){PZ.decPending(it.uid,decCap(it));PZS.decisions++;}}});
  quiet('openNote',{pre(uid){return (G.inbox||[]).find(x=>x.uid===+uid)||null;},post(it){if(isDecision(it)&&modalOpen())PZ.decOpen(it.uid,decCap(it));}});
}
API.pause=PZ;API.pauseStats=PZS;
/* MP.5 uyumluluğu: ağ/arka plan duraklatması süren ortak hız (eski netSpeed/bgSpeed alanlarının anlamı) */
Object.defineProperty(API,'netSpeed',{get:()=>mpOn()&&!API.connected?PZ.want:0});
Object.defineProperty(API,'bgSpeed',{get:()=>mpOn()&&API.bg?PZ.want:0});
/* MP-P0 tanı: yayın zinciri / host döngüsü hatası (yalnız aşama adı ve sayı; oyun verisi yok) */
function pubDiag(){const st=API.host&&API.host.stats,e=st&&st.lastPublishError,n=(st&&st.publishErrors|0)+(API.loopErrors|0);if(!n)return '';
  return ' · YAYIN HATASI '+n+(e?' ('+e.stage+')':API.loopErr?' ('+API.loopErr.part+')':'');}
function mini(){
  let el=doc.getElementById('mp1Mini');
  if(!el){el=doc.createElement('div');el.id='mp1Mini';el.className='mp1-mini';(doc.getElementById('app')||doc.body).appendChild(el);   /* MP.6: oyunun kök kabında — STARS pencereleri ve 'çevir' uyarısıyla aynı katman bağlamı */el.addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(!b)return;
    if(b.dataset.g==='toggle'){API.miniOpen=!API.miniOpen;mini();}
    else if(b.dataset.g==='kick')API.host.kick(b.dataset.pid,false);else if(b.dataset.g==='ai')API.host.kick(b.dataset.pid,true);
    else if(b.dataset.g==='dip')dipOpen(true);
    else if(b.dataset.g==='dpause'){try{localStorage.setItem('mp63:decisionPause',decisionPause()?'slow':'pause');}catch{}mini();}
    else if(b.dataset.g==='save')saveNow('manual');else if(b.dataset.g==='export')exportNow();});}
  const L=API.lobby;if(!L)return;
  /* Haritayı kapatmasın: tek satır; bağlantısı kopan misafir varsa (karar gerekir) kendiliğinden açılır. */
  const gs=L.players.filter(p=>!p.host),off=gs.filter(p=>!p.online).length,open=API.miniOpen||off>0;
  /* MP.7.4: kapalıyken haritayı kapatmayan küçük düğme (👥 bağlı insan sayısı + bağlantı noktası); dokununca aynı panel açılır */
  const ok=API.connected&&!off,head=open?'<button class="mp1-mini-h" data-g="toggle" aria-expanded="true"><b>ÇOK OYUNCULU</b> · '+esc(V.fmtCode(API.code))+' · '+
    (API.connected?'bağlı':API.closed?'oda kapandı — oyun duraklatıldı; OYUNU KAYDET ile yeni odada sürdürebilirsin':'bağlantı yok — oyun duraklatıldı, yeniden bağlanılıyor')+' · '+(gs.length-off)+'/'+gs.length+' misafir</button>':
    '<button class="mp1-mini-h mp74-pill" data-g="toggle" aria-expanded="false" aria-label="Çok oyunculu paneli — '+(1+gs.length-off)+' oyuncu bağlı'+(ok?'':', bağlantı sorunu')+'">'+
    '<i class="mp74-dot'+(ok?'':' bad')+'"></i>👥 '+(1+gs.length-off)+(ok?'':' ⚠')+'</button>';
  el.classList.toggle('mp74-compact',!open);V.dock&&V.dock(el,!open);   // MP.7.5: kapalı düğme sol araç sütununda (borsa / harita / hız düğmelerini kapatmaz)
  /* MP.3: DİPLOMASİ düğmesi aynı satırda (panel kapalıyken tek satır kalır) */
  if(window.MP61)MP61.status((API.connected?'bağlı':API.closed?'oda kapandı':'bağlantı yok')+' · '+(gs.length-off)+'/'+gs.length+' misafir',API.connected);
  el.innerHTML=(window.MP3Dip&&window.MP7Legacy?'<div class="mp3-minirow">'+head+'<button class="mp1-btn mp3-hostbtn" data-g="dip" id="mp3HostBtn">'+dipLabel()+'</button></div>':head)+
    (open?gs.map(p=>{const pid=pidOfSeat(p.seat);return '<div>'+esc(p.name)+' · '+(p.online?'bağlı':'koptu — koltuk bekletiliyor')+(p.online?'':'<button class="mp1-btn" data-g="kick" data-pid="'+esc(pid)+'">Çıkar (devlet boşta)</button><button class="mp1-btn" data-g="ai" data-pid="'+esc(pid)+'">Devleti AI\'ya ver</button>')+'</div>';}).join('')+
      (PZ?'<div class="mp1-row"><button class="mp1-btn" data-g="dpause" id="mp63Dpause" aria-pressed="'+decisionPause()+'">Karar pencerelerinde: '+(decisionPause()?'DURAKLAT':'1× YAVAŞLAT')+'</button></div>':'')+
      (window.MP4Save?'<div class="mp1-row"><button class="mp1-btn" data-g="save">OYUNU KAYDET</button><button class="mp1-btn" data-g="export">DOSYAYA AKTAR</button></div>':'')+
      '<div class="mp1-sub" id="mpVer">'+esc(V.verLine()+' · host · '+(gs.length-off)+'/'+gs.length+' misafir bağlı'+(API.lastMonthMs!==undefined?' · son ay adımı '+API.lastMonthMs+' ms':'')+' · yeniden bağlanma '+(API.reconnects|0)+pubDiag())+'</div>':'');   // MP.8: rol + son ay adımı (salt ölçüm)
}
/* ---------- MP.3: host'un MP diplomasi paneli ----------
   Yalnız insan oyuncularla teklif (AI devletlerle diplomasi tek oyunculu DİPLOMASİ ekranında, aynı motor).
   Aynı ekran modülü (dip-ui.js) misafir sekmesiyle ortak; komut host.local() ile AYNI denetimlerden geçer
   (ağdaki misafir gibi: başkası adına kabul yok, tur/süre/kaynak/Etki denetimi host motorunda). */
let dipUI=null,polUI=null,dipEl=null,dipTT=0,dipSeg='trade';
function dipData(){const me=G.p;return {dip:API.host.dipView(me),me:{id:me.id,res:me.res,n:me.name},day:Math.floor(G.day)};}
/* MP.3.1: host'un federasyon/vasallık bölümü — misafirle aynı polView ve aynı komutlar (host.local). Host başka oyuncu adına karar veremez. */
function polData(){const me=G.p;return {pol:API.host.polView(me),dip:API.host.dipView(me),me:{id:me.id,res:me.res,n:me.name},day:Math.floor(G.day)};}
function dipCount(){if(!API.host||!API.started||!G.p)return 0;return API.host.dip.offers.filter(r=>r.to===G.p.id&&r.status==='pending').length+(polUI?polUI.pending():0);}
function dipLabel(){const n=dipCount();return 'DİPLOMASİ'+(n?' <i class="mp3-badge">'+n+'</i>':'');}
function dipToast(t,bad){let el=doc.getElementById('mp3HostToast');if(!el){el=doc.createElement('div');el.id='mp3HostToast';el.className='mp3-host-toast';doc.body.appendChild(el);}
  el.hidden=false;el.textContent=t;el.className='mp3-host-toast'+(bad?' bad':'');clearTimeout(dipTT);dipTT=setTimeout(()=>{el.hidden=true;},3500);}
function dipOpen(on){
  if(!window.MP3Dip||!API.host)return;
  if(!on){if(dipEl){if(dipUI)dipUI.close();if(polUI)polUI.close();dipEl.remove();dipEl=null;dipUI=null;polUI=null;}return;}
  if(dipEl)return;
  dipEl=doc.createElement('div');dipEl.className='mp3-host';dipEl.id='mp3Host';
  const seg=window.MP31Pol?'<div class="mp31-seg">'+[['trade','TİCARET'],['fed','FEDERASYON'],['vas','VASALLIK']].map(([k,n])=>'<button data-hs="'+k+'">'+n+'</button>').join('')+'</div>':'';
  dipEl.innerHTML='<div class="mp3-host-h"><span>ÇOK OYUNCULU DİPLOMASİ</span><button class="mp1-btn" data-h="close">KAPAT</button></div><div class="mp3-host-b" id="mp3HostBody">'+seg+'<div id="mp3HostT"></div><div id="mp3HostP" hidden></div></div>';
  doc.body.appendChild(dipEl);
  dipEl.querySelector('[data-h="close"]').addEventListener('click',()=>dipOpen(false));
  const online=()=>!!API.host&&API.started&&!API.host.state.paused,
    send=(cmd,done)=>{const x=API.host.local(cmd);done({status:x.ok?'ok':'rejected',code:x.code||null,detail:x.detail,extra:x.extra});return {ok:true};};
  dipUI=MP3Dip.create({root:doc.getElementById('mp3HostT'),esc,color:V.color,humansOnly:true,data:dipData,online,toast:dipToast,send});
  if(window.MP31Pol){polUI=MP31Pol.create({root:doc.getElementById('mp3HostP'),esc,color:V.color,data:polData,online,toast:dipToast,send});
    dipEl.querySelector('.mp31-seg').addEventListener('click',e=>{const b=e.target.closest('[data-hs]');if(b)hostSeg(b.dataset.hs);});}
  hostSeg(dipSeg);
}
function hostSeg(s){dipSeg=s;const T=doc.getElementById('mp3HostT'),P=doc.getElementById('mp3HostP');if(!T)return;T.hidden=s!=='trade';if(P)P.hidden=s==='trade';
  if(dipUI)dipUI.close();if(polUI){polUI.close();if(s!=='trade')polUI.U.sec=s;}dipTick(true);}
function dipTick(force){
  if(dipUI&&dipSeg==='trade')dipUI.render(force);if(polUI&&dipSeg!=='trade')polUI.render(force);
  if(polUI&&dipEl){const c=polUI.counts(),t=dipUI?dipUI.incoming().length:0;for(const [k,n,x] of [['trade','TİCARET',t],['fed','FEDERASYON',c.fed],['vas','VASALLIK',c.vas]]){const b=dipEl.querySelector('[data-hs="'+k+'"]');
    if(!b)continue;const h=n+(x?' <i class="mp3-badge">'+x+'</i>':'');if(b.innerHTML!==h)b.innerHTML=h;b.classList.toggle('on',dipSeg===k);}}
  const b=doc.getElementById('mp3HostBtn');if(b){const h=dipLabel();if(b.innerHTML!==h)b.innerHTML=h;}
}
API.dip={open:dipOpen,seg:hostSeg,get ui(){return dipUI;},get pol(){return polUI;}};
/* ---------- MP.7.1: tek STARS arayüzü — insanlarla teklifler gerçek anlaşma penceresi ve gerçek gelen kutusunda ----------
   Ayrı MP diplomasi paneli (yukarıdaki dipOpen) yalnız eski tarayıcı testlerinin window.MP7Legacy kipinde açılır.
   Host bağdaştırıcısı: kimlikler gerçek (host = devlet 0), komut host.local() ile misafirle AYNI denetimlerden geçer. */
let mp71At=0,mp71On=false;
function mp71Tick(){
  if(!mp71On){mp71On=true;const human=id=>{const o=G.emps[id];return !!o&&o!==G.p&&o.ai===false&&!o.wild&&!o.crisisSide&&!o.dead;};
    const exec=c=>{const x=API.host.local(c);return {ok:!!x.ok,code:x.code||null,detail:x.detail,extra:x.extra};};
    MP71Dip.attach({role:'host',on:()=>!!API.host&&API.started&&!!G.p,me:()=>G.p.id,offers:()=>API.host.dipView(G.p).offers,raw:()=>API.host.dip.offers,
      local:id=>id,real:id=>id,human,exec,day:()=>G.day,toast:(t,bad)=>dipToast(t,bad),
      send:(c,done)=>{const x=exec(c);if(done)done({status:x.ok?'ok':'rejected',code:x.code,detail:x.detail,extra:x.extra});return 1;},
      record:id=>{const o=API.host.dip.offers.find(x=>x.id===id);if(!o)return null;MP71Dip.sync();const key='deal:'+offerSignature({from:o.from,to:0,give:o.give,want:o.want})+':'+o.born;
        return DiplomaticInbox.state().records.find(r=>r.key===key)||null;}});}
  const now=Date.now();if(now-mp71At<1000)return;mp71At=now;MP71Dip.tick();
}
/* ---------- MP.4: kayıt / yükleme / devam lobisi ----------
   Paket mp-core'da üretilir ve doğrulanır (StarsMP); MP4Save yalnız saklar ve dosya işler. Yükleme: önce doğrula, sonra
   motorun deserialize'ı (kendi işlemiyle geri alır), sonra yeni oda + devam lobisi. Oyun host DEVAM ET'e basana kadar ilerlemez. */
const PKG_WHY={json:'Dosya okunamadı (geçersiz JSON).',fields:'Kayıt eksik ya da bozuk.',format:'Bu bir STARS çok oyunculu kaydı değil.',version:'Bu oturum paketi sürümü desteklenmiyor. MP4 ve MP5 paketleri açılabilir.',
  build:'Kayıt başka bir oyun sürümüne ait.','too-big':'Dosya çok büyük.',integrity:'Kayıt bütünlük bilgisi eksik.','integrity-save8':'Kayıt bozulmuş ya da değiştirilmiş (oyun özeti tutmuyor).',
  'integrity-body':'Kayıt bozulmuş ya da değiştirilmiş (oturum özeti tutmuyor).','save8-json':'Oyun kaydı okunamadı.','save-version':'Desteklenmeyen Save sürümü (v8 gerekir).',
  session:'Oyuncu bilgisi bozuk.','dup-player':'Aynı oyuncu iki kez kayıtlı.','dup-empire':'Bir devlete iki oyuncu atanmış.','bad-empire':'Geçersiz devlet kimliği.',host:'Host kaydı geçersiz.',
  auth:'Oyuncu kimlik özeti eksik ya da bozuk.',offers:'Teklif deposu bozuk.',round:'Teklif turları tutarsız.',amount:'Teklifte geçersiz miktar.',items:'Teklif maddesi geçersiz.',display:'Kayıt özeti bozuk.',
  legacy:'Eski MP.0 oturum metası doğrudan yüklenemez.','save8-apply':'Oyun motoru kaydı uygulayamadı; önceki durum korundu.','slot-state':'Kayıttaki insan devletleri dünyayla uyuşmuyor; önceki durum korundu.',
  'save8-guest':'Bu dosya bir MİSAFİR görünümü kaydı (misafirin oyun içi "Dosyaya kaydet"i). Galaksinin tamamını içermez; çok oyunculu oyun bununla sürdürülemez. Oyunu HOST\'un kaydı sürdürür: host\'un .starsmp.json dosyası, host cihazındaki kayıt listesi ya da host\'un oyun içi .sav dosyası.',
  'save8-single':'Bu bir tek oyunculu kayıt (.sav). Ana menüden DEVAM ET / Dosyadan yükle ile açılır; çok oyunculu oturum bilgisi içermez.',
  'rival-range':'Kayıtta geçersiz Rakip Doktrinler aralığı var.',
  'rival-mismatch':'Oturum ve dünya kayıtlarında Rakip Doktrinler ayarı farklı.',
  'save8-host':'Host\'un oyun içi kaydı (.sav).',
  busy:'Bir işlem sürüyor; birazdan yeniden dene.',phase:'Oyun başlamadan kaydedilemez.',full:'Kayıt sınırı doldu (12). Önce eski bir kaydı sil.',idb:'Telefonun tarayıcı deposu kullanılamıyor; DOSYAYA AKTAR ile sakla.'};
const RECOVER_WHY={phase:'Bu aşamada yapılamaz.',visitor:'Bağlantı artık yok.',seat:'Geçersiz koltuk.','seat-online':'Bu koltuk şu an bağlı; devralınamaz.'};
const SIZE_N={kucuk:'Küçük',orta:'Orta',buyuk:'Büyük',devasa:'Devasa',ulu:'Ulu'};
function saveCard(d,extra){d=d||{};return '<b>'+esc(d.name||'Kayıt')+'</b><div class="mp1-sub">Yıl '+(+d.year||0)+' · Ay '+(+d.month||0)+(d.size?' · '+esc(SIZE_N[d.size]||d.size):'')+' · '+(+d.systems||0)+' sistem · '+
  ((d.humans||[]).length)+' insan: '+(d.humans||[]).map(h=>esc(h.name)+' ('+esc(h.empire)+')').join(', ')+'</div>'+(extra||'');}
async function refreshSaves(){API.saves=null;render();try{API.idb=await MP4Save.available();API.saves=API.idb?await MP4Save.list():[];}catch{API.saves=[];API.idb=false;}if(API.screen==='saves')render();}
function savesScreen(){
  const list=API.saves,title=API.savesMode==='manage'?'KAYITLARI YÖNET':'KAYITLI OYUNA DEVAM ET';
  overlay.innerHTML='<div class="mp1-wrap mp4"><div class="mp1-h">'+title+'</div>'+
    '<p class="mp1-sub">Kayıtlı galaksiyi yeni bir odada açarsın; arkadaşların yeni kodla katılınca kendi devletlerine döner.</p>'+
    '<label class="mp1-btn" for="mp4File" id="mp4FileBtn">DOSYADAN AÇ</label><input type="file" id="mp4File" accept=".json,.sav,.txt,application/json,text/plain" hidden>'+
    (API.fileSave?'<div class="mp1-card mp4-card" id="mp4FileCard">'+saveCard(API.fileSave.v.display,'<div class="mp1-sub">Dosya: '+esc(API.fileSave.name)+'</div>'+(API.fileSave.v.imported?'<div class="mp1-status" id="mp4Imported">Host\'un oyun içi kaydı (.sav): galaksi aynen yüklenir; oyuncu kimlikleri bu dosyada yoktur. Arkadaşların yeni kodla katılınca DEVAM LOBİSİ\'nde KİMLİĞİ KURTAR ile her birini kendi devletine ata. Açık teklifler (imzalanmamış) taşınmaz.</div>':''))+
      '<button class="mp1-btn pri" data-m="resumeFile">DEVAM ET</button></div>':'')+
    '<div class="mp1-status'+(API.saveErr?' bad':'')+'" id="mp4Status">'+esc(API.saveErr||(list==null?'Kayıtlar okunuyor…':API.idb===false?PKG_WHY.idb:list.length?list.length+' kayıt':'Telefonda kayıt yok. Oyun içinde ÇOK OYUNCULU → OYUNU KAYDET.'))+'</div>'+
    (list||[]).map(x=>'<div class="mp1-card mp4-card" data-save="'+esc(x.key)+'">'+saveCard(x.display,'<div class="mp1-sub">'+(x.kind==='auto'?'Otomatik kayıt':'Elle kayıt')+' · '+esc(new Date(x.created).toLocaleString('tr-TR'))+' · '+Math.round(x.size/1024)+' KB</div>')+
      '<div class="mp1-row"><button class="mp1-btn pri" data-m="resume" data-k="'+esc(x.key)+'">DEVAM ET</button><button class="mp1-btn" data-m="export" data-k="'+esc(x.key)+'">DIŞA AKTAR</button>'+
      '<button class="mp1-btn warn" data-m="del" data-k="'+esc(x.key)+'">SİL</button></div></div>').join('')+
    '<button class="mp1-btn" data-m="back">GERİ</button></div>';
}
function saveErr(t){API.saveErr=t;const s=doc.getElementById('mp4Status');if(s){s.textContent=t;s.className='mp1-status bad';}}
async function resumeFromKey(key){try{const x=await MP4Save.get(key);if(!x)return saveErr('Kayıt bulunamadı.');const v=StarsMP.validatePackage(x.text);if(!v.ok)return saveErr(PKG_WHY[v.why]||v.why);confirmResume(x.text,v);}catch{saveErr(PKG_WHY.idb);}}
async function exportKey(key){try{const x=await MP4Save.get(key);if(x){const n=MP4Save.exportFile(x.text,x.display);saveErr('Dosya indirildi: '+n);}}catch{saveErr(PKG_WHY.idb);}}
function onFile(input){const f=input.files&&input.files[0];if(!f)return;
  MP4Save.readFile(f).then(text=>{let v=StarsMP.validatePackage(text);
      /* MP-P0: host'un oyun içi düz Save8'i (.sav) → devam paketi (dünya aynen; koltuklar host onayıyla kurtarılır). Misafir aynası reddedilir. Açık doktrinli SP kaydı kendi host koltuğuyla açılır. */
      if(!v.ok&&['save8-host','save8-single'].includes(v.why)){const w=StarsMP.packageFromSave8(text,{random:hex,now:()=>Date.now()});if(w.ok){v=w;text=JSON.stringify(w.pkg);}else v=w;}
      if(!v.ok){API.fileSave=null;saveErr(PKG_WHY[v.why]||v.why);render();return;}API.saveErr='';API.fileSave={text,v,name:f.name};render();},
    e=>saveErr(e&&e.message==='too-big'?PKG_WHY['too-big']:PKG_WHY.json));input.value='';}
function confirmResume(text,v){
  sheet('"'+v.display.name+'" (Yıl '+v.display.year+', Ay '+v.display.month+') yeni bir odada açılsın mı? Arkadaşların yeni kodla katılıp kendi devletlerine döner.','Yükle ve oda aç',()=>{
    const r=StarsMP.loadWorld(v.pkg);if(!r.ok){saveErr(PKG_WHY[r.why]||r.why);render();return;}
    G.speed=0;G.autoSave=false;   // yüklenen dünya DEVAM ET'e kadar ilerlemez; tek oyunculu kayıt yuvasına yazılmaz
    API.pendingResume=v.pkg;API.err='';createRoom();});
}
function resumeLobby(){
  const L=API.lobby,R=API.resumeInfo||{display:{}},link=location.origin+'/mp/play?code='+API.code,ps=L.players.filter(p=>!p.host);
  const seats=ps.filter(p=>!p.visitor),offline=seats.filter(p=>!p.online),visitors=ps.filter(p=>p.visitor);
  overlay.innerHTML='<div class="mp1-wrap mp4"><div class="mp1-h">DEVAM LOBİSİ</div><div class="mp1-card">'+saveCard(R.display)+V.rivalSummary(L)+'</div>'+
    '<div class="mp1-sub">Davet kodu — arkadaşların bu kodla yeniden katılır; cihazlarındaki kimlikle kendi devletlerine dönerler.</div><div class="mp1-code" id="mp1Code">'+esc(V.fmtCode(API.code))+'</div>'+
    '<div class="mp1-row"><button class="mp1-btn" data-m="copy">KODU KOPYALA</button><button class="mp1-btn" data-m="share">DAVET PAYLAŞ</button></div><div class="mp1-sub" id="mp1Link">'+esc(link)+'</div>'+
    '<div class="mp1-card" id="mp4Seats"><b>İnsan oyuncular</b>'+seats.map(p=>'<div class="mp4-seat" data-seat="'+(+p.seat)+'"><span>'+esc(p.name)+' — '+esc(G.emps[p.claim]?G.emps[p.claim].name:'?')+'</span><span class="'+(p.online?'ok':'bad')+'">'+(p.online?'bağlı':'bekleniyor')+'</span></div>').join('')+'</div>'+
    (visitors.length?'<div class="mp1-card" id="mp4Visitors"><b>Kimliği doğrulanmayan bağlantılar</b><p class="mp1-sub">Cihazında bu kaydın kimliği yok. Yalnız tanıdığın oyuncuyu, bağlı olmayan bir koltuğa atayabilirsin.</p>'+
      visitors.map(p=>{const pid=pidOfSeat(p.seat);return '<div class="mp4-seat"><span>'+esc(p.name)+'</span>'+(offline.length?'<select class="mp1-sel" data-rec="'+esc(pid)+'">'+offline.map(o=>'<option value="'+esc(pidOfSeat(o.seat))+'">'+esc(o.name)+' — '+esc(G.emps[o.claim]?G.emps[o.claim].name:'?')+'</option>').join('')+'</select>'+
        '<button class="mp1-btn warn" data-m="recover" data-pid="'+esc(pid)+'">KİMLİĞİ KURTAR</button>':'<span class="mp1-sub">boş koltuk yok</span>')+'</div>';}).join('')+'</div>':'')+
    '<div class="mp1-status'+(offline.length?'':' ok')+'" id="mp1Start">'+(offline.length?offline.length+' oyuncu bekleniyor. Devam edersen devletleri ayrılmış kalır (AI yönetmez); sonra katılabilirler.':'Bütün oyuncular bağlı.')+'</div>'+
    '<div class="mp1-card" id="mpGuardCard">'+'<label class="mp1-l mpgd-row" for="mpGuard"><input type="checkbox" id="mpGuard" data-m="guard"'+(L.guard?' checked':'')+'> Bağlantı kaybında geçici AI koruması</label>'+
      '<div class="mp1-sub" id="mpGuardHelp">'+(L.guard?'Açık: oyun akarken 30 sn süren kopma ya da eşitleme sorununda host, oyuncunun yalnız tehdit altındaki filolarını güvenli dost sisteme çeker. Harcama, üretim, savaş, diplomasi ve oy oyuncuda kalır; dünyası eşitlenince kontrol ona döner.':'Kapalı (varsayılan): kopan oyuncunun devleti olduğu gibi bekler.')+'</div>'+'</div>'+
    '<button class="mp1-btn pri" data-m="resumeGo">DEVAM ET</button><button class="mp1-btn warn" data-m="close">ODAYI KAPAT</button>'+
    '<div class="mp1-status'+(API.connected?'':' bad')+'">'+(API.connected?'Bağlantı hizmetine bağlı':'Bağlantı hizmeti yok — yeniden deneniyor')+'</div></div>';
}
function resumeGo(){
  const go2=()=>{const r=API.host.resumeStart();if(!r.ok){toast(r.why);return;}
    API.started=true;API.tab='oyun';API.host.setHostTab('oyun');leaveTitle(null);doc.getElementById('menu').classList.add('hidden');doc.getElementById('game').classList.remove('hidden');
    enterGame(true);if(typeof UI!=='undefined')UI.setSpeed((API.resumeInfo&&API.resumeInfo.speed)|0);API.lastDay=Math.floor(G.day);go('game',true);};
  const off=API.lobby.players.filter(p=>!p.host&&!p.visitor&&!p.online).length;
  if(off)sheet(off+' oyuncu bağlı değil. Devletleri ayrılmış kalır, AI yönetmez. Devam edilsin mi?','Devam et',go2);else go2();
}
let autoMonth=null;
function autosaveEvery(){let n=3;try{const v=localStorage.getItem('mp4:autosaveMonths');if(v!==null)n=Math.max(0,Math.min(24,parseInt(v,10)||0));}catch{}return n;}
function autosave(){const every=autosaveEvery();if(!every||!window.MP4Save)return;const m=G.year*12+G.month;if(autoMonth===null){autoMonth=m;return;}if(m-autoMonth<every)return;autoMonth=m;saveNow('auto');}
function snapshotText(){const r=API.host.snapshot({});if(!r.ok){dipToast(PKG_WHY[r.why]||r.why,true);return null;}return {text:JSON.stringify(r.pkg),pkg:r.pkg};}
async function saveNow(kind){const s=snapshotText();if(!s)return;try{const r=await MP4Save.put(s.text,{saveId:s.pkg.saveId,display:s.pkg.display,kind});
  dipToast(r.ok?(kind==='auto'?'Otomatik kayıt alındı':'Oyun kaydedildi — '+s.pkg.display.name):PKG_WHY[r.why]||r.why,!r.ok);API.lastSave={ok:r.ok,kind,at:Date.now(),bytes:s.text.length};}
  catch{dipToast('Kayıt yazılamadı; mevcut kayıtlar korunuyor. DOSYAYA AKTAR ile sakla.',true);API.lastSave={ok:false,kind};}}
function exportNow(){const s=snapshotText();if(!s)return;const n=MP4Save.exportFile(s.text,s.pkg.display);dipToast('Dosya indirildi: '+n,false);}
API.mp4={saveNow,exportNow,refreshSaves};
/* MP-P0: oyun içi ☰ → "Dosyaya kaydet" MP oyununda düz .sav üretiyordu; bu dosya ÇOK OYUNCULU → KAYITLI OYUNA DEVAM ET'te "Kayıt eksik
   ya da bozuk" diye reddediliyordu (gerçek kullanıcı raporu). MP host oyunu sürerken aynı düğme çok oyunculu paketi (.starsmp.json)
   indirir; "Cihaza kaydet" ayrıca MP kayıt listesine elle kayıt ekler. Tek oyunculuda ve lobide davranış aynen. */
if(typeof downloadSave==='function'&&window.MP4Save){const dl0=downloadSave;downloadSave=function(){
  if(!(API.host&&API.started))return dl0.apply(this,arguments);
  const s=snapshotText();if(!s)return false;const n=MP4Save.exportFile(s.text,s.pkg.display);
  dipToast('Çok oyunculu kayıt indirildi: '+n+' — ÇOK OYUNCULU → KAYITLI OYUNA DEVAM ET → DOSYADAN AÇ ile sürdürülür.',false);return true;};}
if(typeof saveGame==='function'&&window.MP4Save){const sg0=saveGame;saveGame=function(){if(API.host&&API.started)saveNow('manual');return sg0.apply(this,arguments);};}
/* ---------- Android arka plan / ekran kilidi ----------
   Arka planda rAF durur, zamanlayıcılar kısılır, sekme dondurulabilir. Yarım hızla
   sürüp misafirleri belirsiz bırakmak yerine: oyun güvenle duraklar, misafir nedeni
   görür; geri dönünce önceki hız geri gelir. Duraklatma iki kaynaklı: arka plan ve relay yok. */
function syncPause(){if(!API.host)return;const why=API.bg?'host-background':!API.connected?'host-offline':null;API.host.setPaused(!!why,why||undefined);
  /* MP.5: host'un ağı kopunca misafirler "duraklatıldı" görüyordu ama host'ta zaman akmaya devam ediyordu (misafir devletleri sahipsiz kalıyordu).
     Artık zaman da durur; bağlantı dönünce önceki hız geri gelir. Oda kapandıysa (relay yeniden başladı) host isterse hızı elle açıp tek başına sürebilir. */
  /* MP.6.3: hız kaydet/geri yükle yerine ayrı nedenler ('offline'/'background'): ortak hız (want) korunur, nedenler kalkınca o uygulanır */
  if(API.started){const was=G.speed|0;applySpeed(false);if(was!==(G.speed|0))log(G.speed?'net-resume':'net-pause');}}
function onHidden(){if(!API.host||!API.started||API.bg)return;API.bg=true;applySpeed(true);syncPause();log('background');}
function onVisible(){if(!API.bg)return;API.bg=false;syncPause();log('foreground');   // nedenler ayrı: ağ yoksa 'offline' yine durdurur
  if(!API.ws&&!API.closed&&API.code){API.retry=0;open(wsUrl('role=host&code='+encodeURIComponent(API.code)),true);}}
doc.addEventListener('visibilitychange',()=>{if(doc.hidden)onHidden();else onVisible();});
addEventListener('pagehide',onHidden);addEventListener('pageshow',()=>{if(!doc.hidden)onVisible();});
/* MP.5: ağ değişimi (Wi-Fi ↔ mobil veri): eski soket ölü olabilir; ağ dönünce eskisini bırakıp anahtarla hemen yeniden bağlan
   (relay, bir yoklama aralığından uzun süre sessiz kalan eski host bağlantısının yerine doğru anahtarlı yenisini alır). */
addEventListener('online',()=>{if(!API.host||API.closed||!API.code)return;const old=API.ws;API.ws=null;API.connected=false;
  if(old){old.onclose=null;try{old.close();}catch{}}syncPause();render();API.retry=0;API.reconnects=(API.reconnects||0)+1;log('online');open(wsUrl('role=host&code='+encodeURIComponent(API.code)),true);});
/* ---------- test ve geliştirme API'si (ağdan erişilemez) ---------- */
API.advance=function(days){
  if(G.speed!==0)throw Error('advance yalnız duraklatılmış oyunda');
  for(let i=0;i<Math.round(days*2);i++){const b=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();if(Math.floor(G.day/30)>b)monthTick();}
  API.dirty=false;API.lastDay=Math.floor(G.day);if(API.host&&API.connected)API.host.publish();return G.day;
};
API.go=go;
window.MP1Host=API;
/* yazılım klavyesi: odaktaki giriş görünür kalsın (Android'de görünür alan küçülür) */
doc.addEventListener('focusin',e=>{if(e.target.closest&&e.target.closest('#mp1')&&e.target.matches('input,select'))setTimeout(()=>e.target.scrollIntoView({block:'center'}),250);});
if(window.visualViewport)visualViewport.addEventListener('resize',()=>{const a=doc.activeElement;if(a&&a.closest&&a.closest('#mp1')&&a.matches('input'))a.scrollIntoView({block:'center'});});
if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',addMenu);else addMenu();
})();
