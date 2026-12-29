'use strict';
/* STARS MP.1 — host katmanı ve katılım sayfası için ortak görünüm yardımcıları.
   Oyun motoru gerektirmez. Ağdan gelen her metin esc() ile basılır. */
(function(root){
const esc=s=>String(s==null?'':s).replace(/[&<>"'`=\/]/g,c=>'&#'+c.charCodeAt(0)+';');
const color=c=>/^#[0-9a-fA-F]{3,8}$/.test(String(c))?c:'#7d90ad';
const TAB={lobi:'Lobi',doktrin:'Doktrin',gorunus:'Görünüş',fizyoloji:'Fizyoloji',etik:'Etik',civic:'Civic',koken:'Köken',galaksi:'Galaksi ayarları',oyun:'Oyunda'};
const PHASE={created:'Oda açıldı — galaksi bekleniyor',waiting:'Oyuncular bekleniyor',ready:'Herkes hazır',starting:'Oyun hazırlanıyor',ingame:'Oyunda',resume:'Kayıtlı oyun — oyuncular bekleniyor',paused:'Duraklatıldı (host yok)',closed:'Oda kapandı'};
const ERR={'invalid-code':'Oda kodu geçersiz ya da oda yok.','room-full':'Oda dolu.','seat-elsewhere':'Bu oyuncu bu odada başka bir sekmede ya da pencerede bağlı. O sekmeyi kapatıp yeniden dene.','room-closed':'Oda kapandı.','game-started':'Oyun başladı; yeni oyuncu alınmıyor.',
  kicked:'Host seni odadan çıkardı.','rate-limited':'Çok fazla deneme. Biraz bekle.','no-host':'Host şu an bağlı değil.','server-full':'Sunucu dolu.',
  'bad-host-key':'Host anahtarı geçersiz.','host-exists':'Bu odanın host bağlantısı zaten açık.',taken:'Bu devlet başka bir oyuncuda.','not-claimable':'Bu devlet seçilemez.',
  'host-empire':'Host\'un devleti seçilemez.','no-claim':'Önce bir devlet seç.',phase:'Bu aşamada yapılamaz.','not-started':'Oyun henüz başlamadı.',offline:'Bağlantı yok.',paused:'Oyun duraklatıldı; komut uygulanmadı.','server-restart':'Sunucu yeniden başlatıldı; oda kapandı.',
  'no-save-id':'Oyun kayıttan devam ediyor ve bu cihazda bu kayda ait oyuncu kimliği yok. Host\'tan kimliğini kurtarmasını iste.',
  'command-unconfirmed':'Önceki emrin sonucu doğrulanamadı. Yeniden sipariş vermeden önce dünyayı eşitle ve tersane kuyruğunu veya ilgili işlemin durumunu kontrol et.',
  'update-required':'Oyun sürümü eski. Sayfayı güncelle ve yeniden katıl.',
  /* MP-FIELD-FIX.0: filo komutlarının host ret kodları (kural aynı; yalnız Türkçe gerekçe) */
  'rules:shipment':'Bu filo sevkiyatta (takviye / toplanma rotasında). Birleştirmeden önce sevkiyatı iptal et.','rules:no-position':'Filo yolda; bu işlem için bir sistemde durmalı.',
  'rules:none':'Bu sistemde bu işlem için uygun başka filo ya da gemi yok.','rules:too-small':'Filoda ayrılacak yeterli gemi yok.','rules:not-owner':'Bu filo senin değil.'};
const CODE_LEN=5;   // MP.7.4: oda kodu 5 karakter (relay CODE_LEN ile aynı); tire yok
const fmtCode=c=>{c=String(c||'');return c.length>CODE_LEN?c.replace(/^(.{4})(.+)$/,'$1-$2'):c;};
function rivalSummary(lobby){
  const label=lobby.rivalLabel||'Doğal';
  const help=lobby.settings?.aiRivals
    ?'Seçilen aralıkta Militarist, Kriminal veya İzolasyonist AI devletleri oluşabilir. Büyük federasyonların genişlemesi daha az cazip olur.'
    :'AI doktrinleri galaksinin doğal dağılımıyla belirlenir.';
  return '<div class="mp1-rivals"><b>Rakip Doktrinler: '+esc(label)+'</b><div class="mp1-sub">'+esc(help)+'</div></div><div class="mp1-sub" data-strategic="'+(lobby.settings?.strategic===false?'off':'on')+'">Özel Materyaller · '+(lobby.settings?.strategic===false?'Kapalı':'Açık')+'</div>'+(lobby.settings?.culture===true?'<div class="mp1-sub" data-culture="on">Kültür ve Medeniyet · deneysel · Açık'+(lobby.settings.cultureMul?' · puan '+esc(String(lobby.settings.cultureMul).replace('.',','))+'×':'')+'</div>':'');
}
function players(L){
  return '<div class="mp1-plist">'+L.players.map(p=>{
    const e=L.empires.find(x=>x.id===p.claim);
    return '<div class="mp1-prow'+(L.you&&L.you.seat===p.seat?' me':'')+'" data-seat="'+(+p.seat)+'"><span class="dot" style="background:'+color(p.color)+'"></span>'+
      '<span class="nm">'+esc(p.name)+(p.host?' <b class="mp1-tag">HOST</b>':'')+'</span>'+
      '<span class="st '+(p.online?'on':'off')+'">'+(p.online?'bağlı':L.phase==='resume'?'bekleniyor':'bağlantı koptu')+'</span>'+
      '<span class="em">'+(p.host?'Kendi devleti':p.visitor?'ziyaretçi — kimlik doğrulanmadı':e?esc(e.n)+' · '+esc(e.race):'devlet seçilmedi')+'</span>'+
      '<span class="rd '+(p.ready?'ok':'')+'">'+(p.host||L.phase==='resume'?'—':p.ready?'Hazır':'Hazır değil')+'</span>'+
      '<span class="tb">'+esc(TAB[p.tab]||p.tab)+'</span></div>';}).join('')+
    Array.from({length:Math.max(0,L.capacity-L.players.length)},()=>'<div class="mp1-prow mp1-empty">Boş oyuncu yuvası</div>').join('')+'</div>';
}
/* Oyun içi görünüm deposu: MP.0 snapshot/delta kuralları */
function apply(st,m){
  /* MP.2: st.changed = bu paketle değişen bölümler (arayüz yalnız onları yeniden kurar) */
  if(m.type==='snapshot'){st.view=m.view;st.rev=m.rev;st.clock=m.t;st.snapshots=(st.snapshots||0)+1;st.changed=new Set(Object.keys(m.view));return null;}
  if(m.type==='delta'){
    if(m.rev<=st.rev){st.stale=(st.stale||0)+1;return null;}
    if(!st.view||m.base!==st.rev)return 'resync';
    const o=m.ops||{};const ch=st.changed||(st.changed=new Set());for(const g of ['up','rm','set'])for(const sec of Object.keys(o[g]||{}))ch.add(sec);
    for(const [sec,up] of Object.entries(o.up||{}))Object.assign(st.view[sec],up);
    for(const [sec,rm] of Object.entries(o.rm||{}))for(const k of rm)delete st.view[sec][k];
    for(const [sec,val] of Object.entries(o.set||{}))st.view[sec]=val;
    st.rev=m.rev;st.clock=m.t;st.deltas=(st.deltas||0)+1;return null;
  }
  return null;
}
/* MP.7.3: salt okunur sürüm işareti — telefonda (bilgisayarsız) doğru dağıtımın açıldığını görmek için; relay /mp/version ile aynı */
const MP_VERSION='MP.8.9b57m2sb1';
const verLine=()=>'STARS '+MP_VERSION+' · oyun '+(typeof BUILD_ID==='string'?BUILD_ID:'?');
/* MP.7.5: kapalı çok oyunculu düğmesi sol araç sütununun (#tools) son öğesi olur; açık panel eski kaplama konumunda (#app).
   Sütun yeniden çizilirse düğme bir sonraki durum güncellemesinde geri eklenir. */
const dock=(el,compact)=>{const doc=root.document,tools=doc&&doc.getElementById('tools'),host=compact&&tools?tools:(doc.getElementById('app')||doc.body);if(el&&el.parentNode!==host)host.appendChild(el);};
root.MP1View={esc,color,TAB,PHASE,ERR,fmtCode,CODE_LEN,dock,players,rivalSummary,apply,MP_VERSION,verLine};
})(typeof globalThis!=='undefined'?globalThis:this);
