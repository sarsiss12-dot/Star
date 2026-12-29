'use strict';
/* 95E presentation. Only knowledge-filtered news records reach HTML. */
const ArchiveUI = {
  world:null, mode:'news', filter:'',query:'',page:30,views:{},listVisible:false,
  date(r){
    const day=Number.isFinite(r?.day)?r.day:r?.born;
    if(!Number.isFinite(day)||day<0||!Number.isInteger(r?.year)||!Number.isInteger(r?.month)||r.month<1||r.month>12)return 'Tarih bilinmiyor';
    return r.year+'.'+String(r.month).padStart(2,'0')+' · gün '+Math.floor(day);
  },
  ensureWorld(){
    if(this.world===G.emps)return;
    const keepNews=this.newsReturnRecord()?this.returnNews:null;
    this.world=G.emps;this.views={};this.filter='';this.query='';this.page=30;
    this.unreadOnly=false;this.pinnedOnly=false;this.selected=null;this.scroll=0;this.listVisible=false;this.returnRecord=null;this.returnNews=keepNews;
  },
  remember(){
    if(this.world!==G.emps)return;
    if(this.listVisible)this.scroll=$('archiveRows')?.scrollTop||0;
    this.views[this.mode]={filter:this.filter,query:this.query,page:this.page,unreadOnly:!!this.unreadOnly,pinnedOnly:!!this.pinnedOnly,selected:this.selected,scroll:this.scroll||0};
  },
  shell(body,footer='',list=false,title='GALAKTİK HABER AĞI'){
    UI.openModal(`<div class="mhd"><span>${esc(title)}</span><button class="abtn" data-a="closem" aria-label="Haritaya dön">✕</button></div>
      <nav class="archiveTabs" aria-label="Haber ağı"><button class="abtn ${this.mode==='news'?'pri':''}" data-a="news" aria-pressed="${this.mode==='news'}">Haberler · ${GalacticNews.unread()}</button><button class="abtn ${this.mode==='inbox'?'pri':''}" data-a="diplomaticInbox" aria-pressed="${this.mode==='inbox'}">Gelen kutusu · ${DiplomaticInbox.pending()}</button><button class="abtn ${this.mode==='ship'?'pri':''}" data-a="shipmentsNews" aria-pressed="${this.mode==='ship'}">Sevkiyatlar · ${typeof shipmentRetryList==='function'?shipmentRetryList(G.p).length:0}</button></nav>
      ${body}${list?'':`<div class="mft">${footer}<button class="ch" data-a="closem">Haritaya dön</button></div>`}`,'archiveShell liveWorld');   /* WAR-COALITION.0: kimlikle çalışan pencere — misafirde dünya güncellemesini bekletmez */
    $('modal').classList.add('archiveHost');this.listVisible=list;
  },
  /* REINF-ROUTE.0 — Haberler → Sevkiyatlar: FİLO sekmesindeki aynı SEVKİYATLAR bölümü (kayıp hedef başına tek kart). */
  shipments(){
    this.ensureWorld();this.remember();this.mode='ship';
    const body=(typeof UI.shipmentsSection==='function'?UI.shipmentsSection():'')||'<div class="empty">Bekleyen sevkiyat yok.</div>';
    this.shell(`<div id="archiveShip" class="mbd archiveShip">${body}</div>`);
  },
  open(mode='news'){
    this.ensureWorld();this.remember();
    if(this.mode!==mode){this.mode=mode;Object.assign(this,{filter:'',query:'',page:30,unreadOnly:false,pinnedOnly:false,selected:null,scroll:0},this.views[mode]||{});}
    DiplomaticInbox.sync();
    this.shell(`<div class="archiveControls ${mode==='news'?'archiveNewsControls':''}">
      <div class="archiveTools"><input id="archiveSearch" maxlength="160" aria-label="Bilinen kayıtlarda ara" placeholder="Bilinen kayıtlarda ara" value="${esc(this.query)}"><select id="archiveFilter" aria-label="Kategori / durum">${[['','Tümü'],...Object.entries(mode==='news'?GalacticNews.categories:DiplomaticInbox.states)].map(([k,v])=>`<option value="${k}" ${this.filter===k?'selected':''}>${esc(v)}</option>`).join('')}</select></div>
      ${mode==='news'?`<div class="archiveTools archiveFlags"><button class="abtn ${this.unreadOnly?'pri':''}" data-a="newsUnread" aria-pressed="${!!this.unreadOnly}">Okunmamış</button><button class="abtn ${this.pinnedOnly?'pri':''}" data-a="newsPinned" aria-pressed="${!!this.pinnedOnly}">★ Sabitlenen</button><button class="abtn" data-a="newsReadAll">Görünenleri okundu say</button></div>`:''}
      <div class="archiveColumns" aria-hidden="true"><span>Tarih</span><span>Tür</span><span>Devlet</span><span>Kısa açıklama</span><span>Durum</span></div></div>
      <div id="archiveRows" class="archiveRows archive95e" role="region" aria-label="${mode==='news'?'Haber':'Teklif'} listesi" tabindex="0"></div>`,'',true);
    const change=()=>{this.query=$('archiveSearch').value||'';this.filter=$('archiveFilter').value||'';this.page=30;this.scroll=0;this.rows();};
    $('archiveSearch').addEventListener('input',change);$('archiveFilter').addEventListener('change',change);this.rows();
  },
  rows(){
    let list;if(this.mode==='news')list=GalacticNews.list({category:this.filter,query:this.query,unread:this.unreadOnly,pinned:this.pinnedOnly});
    else {const q=this.query.toLocaleLowerCase('tr');list=DiplomaticInbox.state().records.filter(r=>(!this.filter||r.status===this.filter)&&[r.title,r.sub,GalacticNews.known(r.from)?r.name:''].join(' ').toLocaleLowerCase('tr').includes(q)).slice().reverse();}
    const news=this.mode==='news';
    $('archiveRows').innerHTML=(list.length?list.slice(0,this.page).map(r=>{
      const empire=news?r.empires.filter(e=>GalacticNews.known(e.id)):GalacticNews.known(r.from)?[{id:r.from,name:r.name}]:[];
      const e=empire[0],type=news?GalacticNews.categories[r.category]:DiplomaticInbox.types[r.kind];
      const state=news?(r.pinned?'★ Sabit':r.read?'Okundu':'Yeni'):DiplomaticInbox.states[r.status];
      return `<article class="archiveRow ${news&&!r.read?'unread95e':''} ${this.selected===r.id?'selected':''}" data-record="${r.id}"><span class="archiveDate">${esc(this.date(r))}</span><span class="archiveType" title="${esc(type)}">${esc(type)}</span>
        ${e?`<button class="archiveEmpire" data-a="${news?'newsEmpire':'inboxEmpire'}" data-x="${news?r.id+':'+r.empires.findIndex(x=>x.id===e.id):r.id}" title="Devleti incele">${esc(e.name)}${empire.length>1?' +'+(empire.length-1):''}</button>`:'<span class="archiveEmpire">—</span>'}
        <button class="archiveTitle" data-a="${news?'newsDetail':'diplomaticRecord'}" data-x="${r.id}" aria-label="Ayrıntı: ${esc(r.title)}"><strong>${esc(r.title)}</strong><span>${esc(news?UI.dayText(r.text):r.sub)}</span></button><span class="archiveState">${esc(state)}${r.important?' · !':''}</span></article>`;
    }).join(''):'<div class="mini archiveEmpty">Bu filtrede bilinen kayıt yok.</div>')+
      (list.length>this.page?'<button class="abtn archiveMore" data-a="archiveMore">Daha eski kayıtları göster</button>':'');
    $('archiveRows').scrollTop=this.scroll||0;
  },
  warStatus(r){
    // Host ledger IDs are authoritative. Guest mirrors intentionally omit this ledger.
    const id=Number.isSafeInteger(r.front)?r.front:+(/^war-(?:front|end):(\d+)$/.exec(r.key||'')?.[1]||0);
    const guest=typeof MP6Stars!=='undefined'&&MP6Stars.S?.started;
    const front=!guest&&id?(G.warLedger?.fronts||[]).find(f=>f.id===id):null;
    const emps=r.empires||[{id:r.attacker,name:UI.warNoticeName(r.attacker)},{id:r.defender,name:UI.warNoticeName(r.defender)}];
    const known=emps.filter(e=>GalacticNews.known(e.id));
    const exact=front&&front.sides.every(id=>emps.some(e=>e.id===id));
    const f=exact?front:null,meta=guest?MP6Stars.S.mirror?.news?.records?.find(x=>x.key===r.key)?.warStatus:null,status=(f?ColonyInfo.read(()=>warNewsReport(G.p,id)):meta|| (typeof WarCenterUI!=='undefined'&&WarCenterUI.status?.id===id?WarCenterUI.status:null)),active=status&&status.ended===null;
    const day=d=>Number.isFinite(d)?(2210+Math.floor(d/360))+'.'+String(Math.floor(d%360/30)+1).padStart(2,'0')+' · gün '+Math.floor(d):'kesin tarih bilinmiyor';
    const label=id=>esc(known.find(e=>e.id===id)?.name||'Bilinmeyen devlet');
    let h=`<div class="mbd archiveDetail" data-war-status="${esc(r.key||'war-front:'+id)}"><div class="mini">Olay: ${esc(r.key||'war-front:'+id)}</div><h3>${esc(r.title||'Savaş bildirimi')}</h3>`;
    h+=`<div class="row"><span>Saldıran → Savunan</span><b>${status?label(status.parties?.find(x=>x.role===0)?.id??status.sides[0])+' → '+label(status.parties?.find(x=>x.role===1)?.id??status.sides[1]):known.map(e=>esc(e.name)).join(' / ')+' · tarihsel taraf rolü kesin bilinmiyor'}</b></div>`;
    if(status){const side=f?.roles?.[f.sides.indexOf(G.p.id)];if(side===0||side===1)h+='<p>'+ (side===0?'Saldıran taraf':'Savunan taraf')+'</p>';}
    const entry=r.reason||f?.entryKind||status?.entryKind,entries={declaration:'Savaş ilanı',federation:'Federasyon savunma paktı',overlord:'Senyörün vasalını koruma yükümlülüğü',vassal:'Senyörün savunma çağrısı',promise:'Müzakerede verilen savaş sözü',independence:'Bağımsızlık savaşı',independenceSupport:'Bağımsızlığa destek sözü',event:'Gerçekleşen olay sonucu savaş'};
    if(entries[entry])h+='<p>'+esc(entries[entry])+'</p>';
    const caller=r.sponsor??f?.sponsor??status?.sponsor;if(Number.isInteger(caller)&&G.emps[caller])h+='<p>Çağıran devlet: '+esc(UI.warNoticeName(caller))+'</p>';
    h+=`<p>Başlangıç / haber tarihi: ${status&&!status.legacy?day(status.opened):this.date(r)}${status?.legacy?' · önceki başlangıç kesin bilinmiyor':''}</p>`;
    h+=status?`<p><b>${active?'AKTİF':'SONA ERDİ'}</b>${!active?' · Bitiş '+day(status.ended)+' · Neden: '+esc(WAR_END_REASONS[String(status.endReason||status.reason).split('|')[0]]||status.endReason||status.reason||'kayıtta belirtilmemiş'):''}</p>`:'<p>Bu haberin kesin savaş durumu / bitiş tarihi bilinmiyor. Güncel başka bir savaş bu tarihsel kayda bağlanmaz.</p>';
    if(status){
      h+='<p>Bilgi güncellemesi: '+day(status.asOf)+'</p>';
      const name=id=>id===G.p.id?esc(G.p.name):GalacticNews.known(id)?esc(G.emps[id]?.name||'Bilinmeyen devlet'):'Bilinmeyen devlet';
      const names=rows=>rows.map(x=>name(x.id)+' ('+(x.role===0?'saldıran':'savunan')+')').join(' · ');
      h+='<p>Açılışta bilinen taraflar: '+(names(status.openingParticipants||[])||'BİLİNMİYOR')+'</p>';
      h+='<p>Bilinen tarihsel katılımcılar: '+(names(status.participants||[])||'BİLİNMİYOR')+'</p>';
      h+='<p>Aktif cephelerde bilinen taraflar: '+(names(status.activeParticipants||[])||'Yok')+'</p>';
      if(!active)h+='<p>Bitişi başlatan: '+(Number.isInteger(status.actor)?name(status.actor):String(status.reason||'').length?'Otomatik kural / aktör kaydedilmemiş':'BİLİNMİYOR')+'</p>';
      for(const x of status.parties||[]){h+='<section class="box"><b>'+name(x.id)+'</b><p>Savaş yorgunluğu: '+(Number.isFinite(x.exhaustion)?'%'+Math.round(x.exhaustion):'BİLİNMİYOR · tarihsel değer kaydedilmedi veya istihbarat yetersiz')+'</p>';
        h+='<p>Askerî güç: '+(x.power?Math.round(x.power.value)+(x.power.exact?' · kendi filo gücün':' · son gözleme dayalı, toplam güç kesin değil')+' · '+day(x.power.day):'BİLİNMİYOR')+'</p><p>Kayıtlı gemi kaybı: '+(Number.isFinite(x.shipsLost)?x.shipsLost+(x.id!==G.p.id?' · yalnız senin imha ettiklerin':''):'BİLİNMİYOR')+'</p><p>Filo kaybı: BİLİNMİYOR · ayrı sayaç yok</p></section>';}
      h+='<p>Kayıtlı kendi savaş hedeflerin: '+((status.goals||[]).map(x=>esc(x.type)+' · '+day(x.day)+(x.targets.length?' · '+x.targets.map(id=>esc(G.sys[id]?.name||'Bilinmeyen sistem')).join(', '):'')).join(' / ')||'BİLİNMİYOR')+'</p>';
      h+='<p>Bilinen aktif cepheler: '+((status.fronts||[]).map(x=>'#'+x.id+' · '+x.sides.map(name).join(' ↔ ')).join(' / ')||(active?'BİLİNMİYOR':'Bu tarihsel savaş sona erdi'))+'</p>';
      h+='<p>Kayıtlı ilerleme: '+((status.progress||[]).map(x=>esc(G.sys[x.sys]?.name||'Bilinmeyen sistem')+' · '+name(x.from)+' → '+name(x.to)+' · '+day(x.day)).join(' / ')||'BİLİNMİYOR · görünür bir ele geçirme kaydı yok')+'</p>';
    }
    if(typeof WarCenterUI!=='undefined'&&status){WarCenterUI.front=status.id;WarCenterUI.plan=0;WarCenterUI.status=status;WarCenterUI.last=Date.now();WarCenterUI.request++;if(Number.isInteger(r.id))WarCenterUI.backNews=r;h+=WarCenterUI.extras(status);}
    h+='<p>Gizli filo konumları verilmez. Geçmiş güç ve yorgunluk anlık görüntüleri kaydedilmedi; BİLİNMİYOR alanları başka bir savaşın güncel verileriyle doldurulmaz.</p>';
    const foe=known.some(e=>e.id===G.p.id)?known.find(e=>e.id!==G.p.id):null;
    this.shell(h+'</div>',(foe?'<button class="ch" data-a="warCenterPeace" data-x="'+foe.id+'">'+esc(foe.name)+' · Güncel diplomasi</button>':'')+'<button class="ch" data-a="news">Haber listesine dön</button>',false,'⚔ SAVAŞ DURUMU');
    if(foe){const world=G.emps,player=G.p,marker='data-war-status="'+esc(r.key||'war-front:'+id)+'"';UI._hook('wdDiplo',()=>{if(G.emps!==world||G.p!==player||!$('modal').innerHTML.includes(marker))return;UI.closeModal();UI.selectDiplo(foe.id,'relation');});}

  },
  newsReturnRecord(){
    const n=this.returnNews;if(!n)return null;
    const j=typeof MP6Stars!=='undefined'&&MP6Stars.S?.started&&typeof MP1Join!=='undefined'?MP1Join:null;
    if(n.join?n.join!==j||n.code!==j?.code||n.player!==j?.playerId:j||n.world!==G.emps)return null;
    const r=GalacticNews.get(n.id);return r?.key===n.key?r:null;
  },
  newsBackButton(){return this.newsReturnRecord()?'<button class="abtn" data-a="newsReturn">İncelenen habere geri dön</button>':'';},
  detail(id){
    this.ensureWorld();const r=GalacticNews.get(id);if(!r)return;this.remember();this.selected=r.id;r.read=true;UI.topbar();if(r.category==='war'||r.category==='peace'&&/^war-end:\d+$/.test(r.key)){this.warStatus(r);return;}
    this.shell(`<div class="mbd archiveDetail archive95e"><h3>${esc(r.title)}</h3><div class="mini">Olay: ${esc(r.key)} · ${esc(this.date(r))} · ${esc(GalacticNews.categories[r.category])}</div><p>${esc(UI.dayText(r.text))}</p>
      <div class="mini">Bilgi kaynağı: ${esc(r.knowledge)}</div><div class="ph">İLGİLİ DEVLETLER</div>${r.empires.map((e,i)=>GalacticNews.known(e.id)?`<button class="abtn" data-a="newsEmpire" data-x="${r.id}:${i}">${esc(e.name)}${G.emps[e.id]?.dead?' · tarihsel devlet':''}</button>`:'').join('')}
      ${r.federation?`<p>Federasyon: ${esc(r.federation.name)}</p>`:''}${GalacticNews.location(r)?`<button class="abtn" data-a="newsLocation" data-x="${r.id}">${esc(r.system.name)}${r.planet?' · '+esc(r.planet.name):''} · Konuma git</button>`:''}</div>`,
      `${r.category==='council'&&councilExists()||r.federation&&findFed(G.p)?.id===r.federation.id?`<button class="ch" data-a="newsContext" data-x="${r.id}">Güncel ${r.category==='council'?'Konsey':'federasyon'} · tarihsel haber saklanır</button>`:''}<button class="ch" data-a="newsPin" data-x="${r.id}">${r.pinned?'Sabitlemeyi kaldır':'Sabitle'}</button><button class="ch" data-a="news">Listeye dön</button>`);
  },
  decisionContext(r,f){
    const nap=r.kind==='aideal'&&r.status==='pending'?UI.napConsentHtml(DiplomaticInbox.deal(r)):'';   /* SAVAŞ-DAVET-PAKT.0 */
    let text='Kabul mevcut teklifi uygular; ret bu kaydı sonuçlandırır.';
    if(r.kind==='invite')text='Kabul: '+(f?.name||'Federasyon')+' üyeliği, anayasa yükümlülükleri ve yürürlükteki yasalar. Ret: bu davet kapanır; üyelik kurulmaz. Katılımın ek Etki bedeli yoktur.';
    if(r.kind==='pact'||r.kind==='peace'||r.kind==='aideal')text='Kabul: aşağıdaki anlaşma hükümleri mevcut işlem motoruyla uygulanır. Ret: kaynak aktarımı veya yeni anlaşma gerçekleşmez. İmza Etkisini gönderen öder; senden istenen kaynaklar kabulde kendi stokundan alınır; fiziksel kargo maddeleri ise yüklemede depodan çıkar ve alıcıya varışta yazılır.';
    if(r.kind==='aideal')text+=' İlk geçerli ret, aynı şartlar için 27 ay bekleme ve gönderenin sana ilişkisinde −5 değişim yaratır; aynı karar ikinci kez ceza vermez.';
    if(r.kind==='submit')text='Kabul: seçtiğin türün mevcut vasallık sözleşmesi kurulur; gönderen 90 Etki öder. Ret: sözleşme kurulmaz; gönderenin sana ilişkisi −15 değişir.';
    if(r.kind==='sqOffer')text='Kabul: mevcut statüko barışı uygulanır. Ret: savaş sürer.';
    if(r.kind==='decision'){const d=f?.decisions?.[r.token];const L=typeof fedDecisionLabel==='function'?fedDecisionLabel(d):{n:'Ortak savaş kararı',d:''};text='Kabul: '+L.n+' şimdi uygulanır. '+L.d+' Hedef: '+UI.diploName(d?.target)+'. Evet diyen üyeler: '+(d?.approved||[]).map(id=>UI.diploName(id)).join(', ')+'. Her üyenin güncel savaş/antlaşma yetkisi yeniden denetlenir. Ret: bu oyuncunun gelen kutusu kaydı kapanır; federasyon kararı geçerliliğini korur.';}
    if(r.kind==='fedfound'||r.kind==='fedfoundResult'){const p=fedFoundGet(r.note?.data);if(!p)return '<p>Kuruluş geçmişi bu kayıtta bulunmuyor.</p>';const f=p.fid?fedOf(p.fid):null;return `<div class="box"><b>${esc(FED_TYPES[p.type].n)} · ${esc(FED_BALLOTS[p.ballot].n)}</b><p>${esc(fedDutyText({type:p.type,charter:{...fedDefaultCharter(p.type),ballot:p.ballot},laws:{}}))} Üyeler arasında ittifak oluşur.</p>${p.members.map(id=>`<p>${esc(G.emps[id]?.name||'Bilinmeyen kurucu')} — ${esc(p.replies[id]?.status||'bilinmiyor')} · ${esc(p.replies[id]?.why||'')}</p>`).join('')}<p>Durum: ${esc(p.status)} · Kuruluş bedeli ${fedFoundCost(G.emps[p.by])} Etki, yalnız önerenden ve başarıda bir kez.</p>${f?`<p>${esc(f.name)} · Lider: ${esc(G.emps[f.leader].name)}</p>`:''}<button class="abtn" data-a="fedPane">FEDERASYON BÖLÜMÜ</button></div>`;}
    if(r.kind==='fedvote')return '';
    if(r.kind==='sozlesme')return this.contractHtml(r);
    return nap+'<div class="box"><b>KARARIN ETKİSİ</b><p class="mini">'+esc(text)+'</p></div>';
  },
  /* KÜLTÜR-V3-KALİTE.2B — sözleşme kaydı: şart, süre, ayrılan pay ve bu sözleşmenin defter satırları (yalnız kendi defteri) */
  contractHtml(r){
    const [,by,u]=r.key.split(':').map(Number),own=by===G.p.id,w=own?cultureOwnTable(G.p,u):null,x=own?null:cultureDeals(G.p).find(x=>x.by===by&&x.u===u),pay=x&&!x.s&&!x.ok?x.pay:null,held=own?w?.esc?.[0]:x?.esc;
    const row=(a,b)=>`<div class="row"><span>${a}</span><b>${b}</b></div>`,rows=(EconomyLedger.view(G.p)?.events||[]).filter(e=>e.link?.soz&&e.link.soz[0]===by&&e.link.soz[1]===u);
    return '<div class="box sozBox" data-soz="'+by+':'+u+'">'+row('Sözleşme no','#'+u)+(+r.token?row('Şart değişikliği',r.token+'. kez'):'')+(pay?row('Onayda ayrılır',UI.cultureCost(G.p,pay)):'')+(held?row('Ayrılmış payın',Object.entries(held).map(([k,v])=>RES[k].ico+v).join(' ')):'')+'</div>'+
      (r.why?`<p class="sozWhy">${esc(r.why)}</p>`:'')+(rows.length?'<div class="ph">BU SÖZLEŞMENİN EKONOMİ DEFTERİ</div>'+rows.slice(-12).map(e=>`<div class="row sozLedger" data-event="${e.id}"><span>gün ${Math.floor(e.day)} · ${esc(EconomyUI.eventLabel(e))}</span><b>${Object.entries(e.changes).map(([k,n])=>RES[k].ico+' '+EconomyUI.signed(n)).join(' · ')}</b></div>`).join(''):'');
  },
  contractRefresh(){if(this.mode==='inbox'&&this.selected&&!this.listVisible&&!$('modal').classList.contains('hidden')&&$('modal').classList.contains('archiveHost')&&DiplomaticInbox.get(this.selected)?.kind==='sozlesme')this.record(this.selected);},
  record(id){
    this.ensureWorld();DiplomaticInbox.sync();const r=DiplomaticInbox.get(id);if(!r)return;this.remember();if(this.mode!=='inbox'){this.mode='inbox';Object.assign(this,{filter:'',query:'',page:30,unreadOnly:false,pinnedOnly:false,selected:null,scroll:0},this.views.inbox||{});}this.selected=r.id;
    if(r.kind==='vassal'){UI.vsRecord(r.fid,r.id);return;}
    const gate=DiplomaticInbox.gate(r),offer=DiplomaticInbox.deal(r),f=r.fid!==undefined?fedOf(r.fid):null;
    const terms=offer?'<div class="ph">SANA VERİYOR</div>'+offer.give.map(i=>'<p>'+esc(dealLabel(i))+'</p>').join('')+'<div class="ph">SENDEN İSTİYOR</div>'+offer.want.map(i=>'<p>'+esc(dealLabel(i))+'</p>').join('')+`<div class="mini">İmza maliyeti: ${gate.quote?.cost??0} Etki · gönderen öder</div>`:r.kind==='fedvote'&&f?.vote&&fedVoteToken(f.vote)===r.token?UI.fedAgendaContext(f.vote):'';
    const counterOK=gate.ok&&r.kind==='aideal',conditional=offer?.give.concat(offer.want).some(i=>i.t==='warJoin'&&i.plan)?'<p>KOŞULLU KABUL · Son savaş onayına kadar ödeme, geçiş veya savaş uygulanmaz.</p>':'';
    const annotate=html=>r.kind==='fedvote'||r.kind==='decision'&&f?UI.fedHelpMarkup(html,f):html;
    this.shell(annotate(`<div class="mbd archiveDetail archive95e"><h3>KARAR · ${esc(r.title)}</h3><div class="mini">${esc(this.date(r))} · ${esc(GalacticNews.known(r.from)?r.name:'Bilinmeyen devlet')} · ${esc(DiplomaticInbox.types[r.kind])} · ${esc(DiplomaticInbox.states[r.status])}</div><p>${esc(r.sub)}</p>${this.decisionContext(r,f)}${conditional}${terms}
      <div class="mini">${Math.max(0,Math.ceil(r.expires-G.day))} gün · son gün ${Math.floor(r.expires)}</div>${gate.why&&(r.kind!=='sozlesme'||r.status==='pending')?'<p id="inboxReason" role="status">'+esc(gate.why)+'</p>':''}
      ${GalacticNews.known(r.from)?`<button class="abtn" data-a="inboxEmpire" data-x="${r.id}">Devleti incele · teklif saklanır</button>`:''}
      ${f?`<button class="abtn" data-a="inboxFederation" data-x="${r.id}">Federasyon bölümünü aç · karar saklanır</button>`:''}
      ${r.kind==='submit'?'<div class="mini">Himaye, seçilen vasallık türünün mevcut yükümlülüklerini getirir.</div><select id="inboxVassalType" aria-label="Vasallık türü">'+Object.entries(VASSAL_TYPES).map(([k,v])=>`<option value="${k}">${esc(v.n)} — ${esc(v.d)}</option>`).join('')+'</select>':''}</div>`),
      annotate(`${r.status==='pending'&&r.kind!=='fedrequest'?`<button id="inboxYes" data-a="inboxYes" class="ch" ${gate.ok?'':'disabled aria-describedby="inboxReason" data-help-reason="'+esc(gate.why||'Geçerli oy yok')+'"'}>${r.kind==='fedvote'?'EVET OYU VER':r.kind==='decision'?'KARARI UYGULA':offer&&UI.napYesLabel(offer)||'KABUL ET'}</button><button id="inboxNo" data-a="inboxNo" class="ch">${r.kind==='fedvote'?'HAYIR OYU VER':'REDDET'}</button>${r.kind==='aideal'?`<button id="inboxCounter" data-a="inboxCounter" class="ch" ${counterOK?'':'disabled aria-describedby="inboxReason"'}>Karşı teklif hazırla</button>`:''}`:''}${r.kind==='sozlesme'&&r.from===G.p.id&&r.status==='waiting'?`<button class="ch" data-a="cultureEditOpen" data-x="${r.key.split(':')[2]}">Şartı değiştir</button><button class="ch" data-a="cultureOp" data-x="geri_cek:${r.key.split(':')[2]}">Geri çek</button>`:''}<button class="ch" data-a="diplomaticInbox">Listeye dön</button>`));
    if(r.kind==='sozlesme')for(const b of $('modal').querySelectorAll('.mft .ch'))b.style.minHeight='44px';   /* yatay telefonda dokunma alanı */
    const token={};UI._archiveToken=token;const world=G.emps,record=r,seen=r.token,resolve=yes=>{if(UI._archiveToken!==token)return;let rid=id,w=world;
      /* sözleşme: ekranda okunan şart ile güncel şart farklıysa yanıt gönderilmez */
      if(r.kind==='sozlesme'){const cur=DiplomaticInbox.contractGet(...r.key.split(':').slice(1).map(Number));if(!cur)return;if(cur.token!==seen){say('Şartlar değişti; yeni öneriyi inceleyip yeniden yanıtla','war');this.record(cur.id);return;}}
      if(world!==G.emps||DiplomaticInbox.get(id)!==record){
        /* TİCARET-AĞ.2: yalnız MİSAFİRDE — ayna yenilenmesi aynı oyunun G.emps'ini ve kayıt nesnesini değiştirir; aynı mantıksal kayıt (key)
           hâlâ bekliyorsa güncel kayıtla karar verilir (host respond'u yeniden doğrular), değilse sessiz kaybolmaz. Tek oyunculu / host'ta
           dünya değişimi kayıt yüklemesidir: eski pencere düğmesi etkisiz kalır (p49 kuralı, faz87d / faz91e / faz95b / faz95e testleri). */
        if(!(typeof MP6Stars!=='undefined'&&MP6Stars.S&&MP6Stars.S.on))return;
        DiplomaticInbox.sync();const cur=DiplomaticInbox.state().records.find(x=>x.key===record.key);
        if(!cur||cur.status!=='pending'||!DiplomaticInbox.gate(cur).ok){say('Kayıt güncellendi — kararı yeniden gözden geçir','war');if(cur)this.record(cur.id);return;}
        rid=cur.id;w=G.emps;}
      const out=DiplomaticInbox.resolve(rid,yes,$('inboxVassalType')?.value||'haracguzar',w);say(out.ok?out.note||'Diplomatik karar kaydedildi':out.why,out.ok?'win':'war');this.record(rid);UI.topbar();};
    if(r.status==='pending'&&r.kind!=='fedrequest'){UI._hook('inboxYes',()=>resolve(true));UI._hook('inboxNo',()=>resolve(false));if(r.kind==='aideal')UI._hook('inboxCounter',()=>{if(UI._archiveToken!==token||world!==G.emps||DiplomaticInbox.get(id)!==record||!DiplomaticInbox.gate(record).ok)return;UI.aiDealOpen(r.note.data);UI._hooks.offCounter();});}
  },
  construction(f){
    const rows=RemoteConstruction.tasks(f),history=RemoteConstruction.state().history.filter(t=>t.fleet===f.id).slice(-4).reverse();
    return `<div class="ph">UZAKTAN İNŞAAT</div><button class="abtn pri" data-a="remoteBuild" data-x="${f.id}">Hedef ve yapı seç · kuyruğa ekle</button><div class="mini">Haritada sistem seçip bu düğmeye dönebilirsin. Kaynaklar varışta harcanır.</div>`+
      [...rows,...history].map(t=>`<article class="box news95e"><b>${esc(t.systemName)} · ${esc(STRUCTS[t.key].n)}</b><div class="mini">${esc(RemoteConstruction.labels[t.state])} · ${esc(t.why)}</div>${rows.includes(t)&&t.state!=='building'?`<button class="abtn" data-a="remoteCancel" data-x="${f.id}:${t.id}">İptal</button>`:''}</article>`).join('');
  },
  build(fid){
    const f=G.fleets.find(f=>f.id===+fid&&f.e===0&&f.ships.some(s=>s.c==='ins'));if(!f)return;
    const known=G.sys.filter(s=>pSeen(s)),selected=View.selSys&&pSeen(View.selSys)?View.selSys.id:known[0]?.id;
    UI.openModal(`<div class="mhd"><span>UZAKTAN İNŞAAT · ${esc(f.name)}</span></div><div class="mbd archive95e"><div class="archiveTools"><select id="remoteTarget" aria-label="Hedef sistem">${known.map(s=>`<option value="${s.id}" ${s.id===selected?'selected':''}>${esc(s.name)}</option>`).join('')}</select><select id="remoteStructure" aria-label="Yapı türü">${structKeys().map(k=>[k,STRUCTS[k]]).filter(([,v])=>G.cfg.strategic||!v.deposit&&!v.material).map(([k,v])=>`<option value="${k}">${esc(v.n)}</option>`).join('')}</select></div><div id="remoteQuote"></div></div><div class="mft"><button id="remoteConfirm" data-a="remoteConfirm" class="ch">Kuyruğa eklemeyi onayla</button><button class="ch" data-a="closem">Vazgeç</button></div>`);
    const quoteToken={};UI._constructionToken=quoteToken;
    let quoteSeq=0;const quote=()=>{const seq=++quoteSeq,sys=+$('remoteTarget').value,key=$('remoteStructure').value,paint=q=>{if(UI._constructionToken!==quoteToken||seq!==quoteSeq||!$('remoteQuote')||!$('remoteConfirm'))return;$('remoteQuote').innerHTML='<p>'+esc(q.why)+'</p>'+(q.info?'<p class="remoteInfo">'+esc(q.info)+'</p>':'')+(q.ok?'<p>'+Object.entries(q.cost).map(([k,v])=>esc(RES[k].n)+': '+v).join(' · ')+'</p><p>'+(q.hops??q.path?.length??0)+' atlama · Kaynaklar varışta harcanır.</p>':'');$('remoteConfirm').disabled=!q.ok;};
      if(globalThis.MP6Stars?.S.started){$('remoteConfirm').disabled=true;$('remoteQuote').textContent='Host önizlemesi bekleniyor…';MP6Stars.remoteQuote(f.id,sys,key,paint);}else paint(RemoteConstruction.gate(f,sys,key,{from:RemoteConstruction.tasks(f).at(-1)?.system}));};
    $('remoteTarget').value=String(selected??'');$('remoteStructure').value='bilim_ist';$('remoteTarget').addEventListener('change',quote);$('remoteStructure').addEventListener('change',quote);quote();
    const world=G.emps,token=quoteToken;UI._hook('remoteConfirm',()=>{if(UI._constructionToken!==token||world!==G.emps)return;const q=RemoteConstruction.enqueue(f,+$('remoteTarget').value,$('remoteStructure').value);say(q.ok?'İnşaat görevi kuyruğa eklendi':q.why,q.ok?'win':'war');if(q.ok){UI.closeModal();UI.refresh();}else quote();});
  },
  act(a,x){
    if(!['news','newsContext','newsReturn','diplomaticInbox','newsDetail','newsEmpire','newsLocation','newsPin','newsUnread','newsPinned','newsReadAll','archiveMore','diplomaticRecord','inboxEmpire','remoteBuild','remoteCancel','inboxReturn','inboxFederation','shipmentsNews','sozRecord'].includes(a))return false;
    if(a==='shipmentsNews')this.shipments();
    if(a==='news'||a==='diplomaticInbox')this.open(a==='news'?'news':'inbox');
    if(a==='newsDetail')this.detail(+x);
    if(a==='newsReturn'){const r=this.newsReturnRecord();if(r)this.detail(r.id);}
    if(a==='newsContext'){const r=GalacticNews.get(+x);if(r&&(r.category==='council'&&councilExists()||r.federation&&findFed(G.p)?.id===r.federation.id)){const j=typeof MP6Stars!=='undefined'&&MP6Stars.S?.started&&typeof MP1Join!=='undefined'?MP1Join:null;this.returnNews={id:r.id,key:r.key,world:G.emps,join:j,code:j?.code,player:j?.playerId};UI.closeModal();if(r.category==='council')UI.openCouncil();else UI.openFed();}}

    if(a==='newsPin'){if(!GalacticNews.pin(x))say('En çok 20 haber sabitlenebilir');this.detail(+x);}
    if(a==='archiveMore'){this.scroll=$('archiveRows').scrollTop||0;this.page+=30;this.rows();}
    if(a==='newsUnread'){this.unreadOnly=!this.unreadOnly;this.open(this.mode);$('archiveRows').scrollTop=0;this.scroll=0;}
    if(a==='newsPinned'){this.pinnedOnly=!this.pinnedOnly;this.open(this.mode);$('archiveRows').scrollTop=0;this.scroll=0;}
    if(a==='newsReadAll'){this.scroll=$('archiveRows').scrollTop||0;for(const r of GalacticNews.list({category:this.filter,query:this.query,unread:this.unreadOnly,pinned:this.pinnedOnly}))r.read=true;this.open(this.mode);UI.topbar();}
    if(a==='newsLocation'){const r=GalacticNews.get(x),s=GalacticNews.location(r);if(s){UI.closeModal();View.center(s.x,s.y);View.ping(s);View.selSys=s;UI.tab('sistem');}}
    if(a==='newsEmpire'){const [id,index]=x.split(':').map(Number),e=GalacticNews.get(id)?.empires[index],live=e&&G.emps[e.id];if(e&&live&&!live.dead&&GalacticNews.known(e.id)){UI.closeModal();UI.openDiplo();UI.selectDiploIdentity(e.id);}else if(e&&GalacticNews.known(e.id))say(e.name+' · tarihsel devlet; güncel diplomatik temsil yok');}
    if(a==='diplomaticRecord')this.record(+x);
    if(a==='sozRecord'){DiplomaticInbox.sync();const [by,u]=String(x).split(':').map(Number),r=DiplomaticInbox.contractGet(by,u);if(r)this.record(r.id);else say('Bu sözleşmenin kaydı Gelen kutusunda yok');}
    if(a==='inboxEmpire'){const r=DiplomaticInbox.get(x);if(r&&GalacticNews.known(r.from)&&!G.emps[r.from]?.dead){this.remember();this.returnRecord={id:r.id,world:G.emps};UI.closeModal();UI.openDiplo();UI.selectDiploIdentity(r.from);say('Teklife dönmek için durum listesindeki Gelen kutusuna dön seçeneğini kullan');}}
    if(a==='inboxFederation'){this.remember();this.returnRecord={id:+x,world:G.emps};UI.closeModal();UI.openFed();UI.fedTab='votes';UI.openFed();}
    if(a==='inboxReturn'&&this.returnRecord?.world===G.emps)this.record(this.returnRecord.id);
    if(a==='remoteBuild')this.build(x);
    if(a==='remoteCancel'){const [fid,id]=x.split(':').map(Number),f=G.fleets.find(f=>f.id===fid&&f.e===0);if(f){const q=RemoteConstruction.cancel(f,id);if(!q.ok)say(q.why);UI.refresh();}}
    return true;
  }
};

/* BETA-WAR-CENTER.0: shared presentation over authoritative warLedger IDs.
   The guest asks for a per-observer read DTO only while this view is open. */
const WarCenterUI={
 tab:'mine',front:0,plan:0,confirmPlan:0,preparations:[],status:null,index:[],backNews:null,request:0,last:0,sig:'',
 guest(){return typeof MP6Stars!=='undefined'&&MP6Stars.S?.started;},
 read(front,done){if(this.guest())return MP6Stars.warCenterRead(front,done);done(front?{report:ColonyInfo.read(()=>warNewsReport(G.p,front))}:{index:warCenterIndex(G.p),preparations:warPrepareView(G.p)});return true;},
 /* SAVAŞ-DESTEK-AI.0: Savaş Merkezi yeniden çizimi openModal'ın .mbox çerçevesinin İÇİNE yazılır (p54'te #modal'ın tamamı değişiyor,
    çerçeve sınıfı düşüyor, başlık ile içerik ekranın iki yanına dağılıyordu). Çerçeve yoksa eski davranış. */
 box(){const m=$('modal');return m&&m.querySelector(':scope>.mbox')||m;},
 open(front=0,news=null,plan=0){this.front=+front||0;this.plan=plan;this.confirmPlan=0;this.backNews=news;this.status=null;this.sig='';this.last=0;const req=++this.request;
  UI.openModal('<div class="mhd">⚔ SAVAŞ MERKEZİ<button class="riX" data-a="closem">✕</button></div><div class="mbd" id="warCenterRoot">Host bilgisi hazırlanıyor…</div>','war');
  UI.surfaceReplace($('modal'),$('modal').innerHTML,'war-center-loading');
  this.load(req);
 },
 load(req=this.request){this.last=Date.now();const front=this.front;this.read(front,data=>{if(req!==this.request||!$('warCenterRoot')||$('modal').classList.contains('hidden')||front!==this.front)return;
   if(data.error){$('warCenterRoot').textContent='Bilgi alınamadı: '+data.error;return;}
   const sig=JSON.stringify(data);if(sig===this.sig)return;this.sig=sig;
   if(front&&data.report){this.status=data.report;this.detail(data.report);}else if(front){$('warCenterRoot').textContent='Bu tarihsel cephe için yetkili bilgi bulunamadı.';}else{this.index=data.index||[];this.preparations=data.preparations||[];if(this.plan)this.planDetail();else this.list();}
  });},
 refresh(){if(this.confirmPlan||$('modal').classList.contains('hidden')||!$('warCenterRoot')||Date.now()-this.last<1400)return;this.load();},
 /* SAHA-ENTEGRE.0 — savaş yorgunluğu çubuğu: senin değerin kesin; rakibinki yalnız istihbaratla (yoksa BİLİNMİYOR). %85+ uyarı, %100 kuralı. */
 exhBar(r){const x=r&&r.exh;if(!x)return '';const own=Math.max(0,Math.min(100,x.own|0)),col=own>=85?'#ff5f6d':own>=60?'#e8b86b':'#6ff2c8';
  const foe=x.foe===null?'BİLİNMİYOR (SIZILMIŞ istihbarat gerekir)':'%'+x.foe+(x.basis&&x.basis!=='istihbarat'?' · '+x.basis:'');
  return `<div class="warExh" data-own="${own}"><div class="mini">Savaş yorgunluğun <b>%${own}</b>${x.ownMonths!==null?' · bu hızla ≈ '+x.ownMonths+' ay':''} · rakip: ${esc(foe)}</div>`+
   `<div class="exhBar"><i style="width:${own}%;background:${col}"></i></div>`+
   (own>=85?`<div class="mini warnTxt">⚠ Yorgunluk %85'i geçti. Yorgunluk koloni istikrarını baskılar. İnsan komutan barış kararını kendisi verir.</div>`:'')+
   `<button class="abtn" data-a="warCenterPeace" data-x="${r.sides.find(id=>id!==0)}">BARIŞ GÖRÜŞMESİ</button></div>`;},
 label(id){return id===0?G.p.name:UI.diploKnown(id)?G.emps[id]?.name||'Bilinmeyen devlet':'Bilinmeyen devlet';},
 list(){const rows=this.index.filter(r=>this.tab==='past'?r.ended!==null:r.ended===null&&(this.tab==='mine'?r.mine:!r.mine));
  const tabs=[['mine','Benim Savaşlarım'],['known','Bilinen Savaşlar'],['past','Geçmiş Savaşlar']].map(([k,n])=>`<button class="abtn ${this.tab===k?'pri':''}" data-a="warCenterTab" data-x="${k}">${n}</button>`).join('');
  let h=`<div class="mhd"><span>⚔ SAVAŞ MERKEZİ</span><button class="riX" data-a="closem">✕</button></div><div class="mbd" id="warCenterRoot"><nav class="act2">${tabs}</nav><p class="mini">Yalnız yetkili olduğun savaş kayıtları. Bilinmeyen güç, kayıp ve tarih uydurulmaz.</p>`;
  if(this.tab==='mine'){const unknown=UI.activeWarsList().filter(x=>!this.index.some(f=>f.ended===null&&f.sides.includes(x.id)));for(const x of unknown)h+=`<section class="box"><b>${esc(x.name)}</b><p>Cephe ayrıntısı bilinmiyor · ${x.months??'?'} ay</p></section>`;}
  h+=rows.map(r=>`<section class="box"><div class="bt">${r.sides.map(id=>esc(this.label(id))).join(' ↔ ')}</div>${this.exhBar(r)}<div class="mini">Sefer #${r.campaign} · Cephe #${r.id} · ${r.opened===null?'Başlangıç bilinmiyor':'Başlangıç günü '+Math.floor(r.opened)} · ${r.ended===null?'AKTİF':'Bitiş günü '+Math.floor(r.ended)}</div><button class="abtn" data-a="warCenterDetail" data-x="${r.id}">SAVAŞ AYRINTISI</button></section>`).join('')||'<p>Bu bölümde bilinen kayıt yok.</p>';
  if(this.tab==='mine')for(const p of this.preparations)h+=`<section class="box"><b>KOALİSYON HAZIRLIĞI #${p.id}</b><p>${esc(this.label(p.owner))} → ${esc(this.label(p.target))} · ${esc(WAR_GOALS[p.goal]?.n||p.goal)} · ${esc(p.state)}</p><button class="abtn" data-a="warPreparation" data-x="${p.id}">KABULLER / SON ONAY</button></section>`;
  h+='</div><div class="mft"><button class="ch" data-a="diplomaticInbox">TEKLİFLER / GELEN KUTUSU</button><button class="ch" data-a="news">HABERLER</button></div>';
  UI.surfaceRender(WarCenterUI.box(),h,'war-center',true);
 },
 detail(r){
  const record=this.backNews||{front:r.id,key:'war-front:'+r.id,title:'Savaş ayrıntısı',empires:r.sides.map(id=>({id,name:this.label(id)}))};
  ArchiveUI.warStatus(record);
 },
 extras(status){if(!status)return '';const mine=status.sides.includes(0),open=status.ended===null;
  let h='<section class="box" id="warCenterRoot"><b>SAVAŞ MERKEZİ · Cephe #'+status.id+'</b><p>Katılım yalnız karşılıklı anlaşma ve host doğrulamasıyla gerçekleşir. Bu, ayrı filo kontrolü veya garanti zafer sözü değildir.</p>';
  if(open){if(mine)h+=`<button class="abtn pri" data-a="warCenterSupport" data-x="${status.id}:0">ASKERÎ DESTEK İSTE</button>`;
   else for(const id of status.sides)h+=`<button class="abtn" data-a="warCenterCompose" data-x="${status.id}:${id}:0">${esc(this.label(id))} tarafına katılmayı öner</button>`;
   if(mine){const foe=status.sides.find(id=>id!==0);h+=`<button class="abtn" data-a="warCenterPeace" data-x="${foe}">BARIŞ / STATÜKO GÖRÜŞMESİ</button>`;}}
  if(mine)h+=this.shareAccess(status,open);
  h+='<button class="abtn" data-a="warCenter">SAVAŞ MERKEZİ LİSTESİNE DÖN</button>';
  if(this.backNews)h+=`<button class="abtn" data-a="newsDetail" data-x="${this.backNews.id}">HABERE DÖN</button>`;
  return h+'</section>';
 },
 /* BETA-GALAXY.0: savaş ayrıntısından toprak paylaşımına erişim — Diplomasi Merkezi'yle aynı sefer ve teklif durumu.
    Uygun değilse motorun (settlementContext) somut gerekçesi gösterilir; kısa liste sınırı bu yolu etkilemez.
    Misafirde karar host'ta: düğme kalır, uygunluk host yanıtından gelir. */
 shareAccess(status,open){
  const c=status.campaign,intro='<p class="mini">Fethedilen yerler savaş sırasında el değiştirir. Ortak savaşta, bütün cepheler kapandıktan sonra uygun topraklar için ayrı paylaşım teklifi açabilirsin.</p>';
  if(window.MP6Stars&&window.MP6Stars.S)return intro+`<button class="abtn pri" data-a="shareOpen" data-x="${c}">TOPRAK PAYLAŞIMINI İNCELE</button>`;
  if(typeof settlementContext!=='function')return intro;
  const o=(G.settlements?.offers||[]).filter(x=>x.campaign===c&&x.members.includes(G.p.id)).slice(-1)[0];
  const labels={pending:'onay bekliyor',approved:'onaylandı · uygulanmayı bekliyor',applied:'uygulandı',rejected:'reddedildi',expired:'süresi doldu',invalid:'geçersiz',withdrawn:'geri çekildi'};
  if(o){const st=settlementState(o);return intro+`<p class="mini" id="shareState">Sefer ${c} paylaşım teklifi: ${esc(labels[st.state]||st.state)}${st.why?' · '+esc(st.why):''}</p><button class="abtn pri" data-a="shareOpen" data-x="${c}">PAYLAŞIM TEKLİFİNİ AÇ</button>`;}
  const q=settlementContext(G.p,c);
  if(!q.ok)return intro+`<p class="mini" id="shareWhy">Paylaşım şu an açılamaz: ${esc(open?'Seferdeki bütün cepheler kapanmalı':q.why)}</p>`;
  const col=q.rows.filter(r=>r.planet!==null).length,sys=q.rows.length-col;
  return intro+`<p class="mini" id="shareReady">Sefer ${c}: ${col} koloni · ${sys} boş sistem paylaşılabilir · ${q.members.length} ortak</p><button class="abtn pri" data-a="shareOpen" data-x="${c}">TOPRAK PAYLAŞIMINI İNCELE</button>`;
 },
 /* MP-DEAL-SYS.0: aktif cepheye hızlı destekçi çağırma — aday kartı (p33 warSupportGate uygunluğu ve ret nedeni, teklif durumu,
    karşı teklif), "Destek İste" seçili cepheye bağlı warJoin teklifini doğrudan gönderir (tek oyunculu AI: aiRespond; MP: host 'offer');
    "Şartlı Teklif…" aynı cepheyle müzakere masasını açar (kaynak / toprak vaadi). Gönderim sürerken düğme pasif (çift teklif yok);
    kapanmış savaşa gecikmiş kabul motorda reddedilir. Taslak masada saklandığından ekran yenilenmesi taslağı silmez. */
 supState(front,to){const st=(this._sup||{})[front+':'+to];if(!st)return {state:'',text:''};
  if(st.state==='pending'&&st.offer&&typeof UI.mpOfferState==='function'){const r=UI.mpOfferState(st.offer);if(r&&r.status&&r.status!=='pending'){st.state=r.status==='accepted'?'accepted':r.status==='countered'?'countered':'rejected';st.why=r.why||'';}}
  const t={sending:'Gönderiliyor…',pending:'Bekliyor — karar karşı tarafta (Gelen kutusu → Gönderilen)',accepted:'Kabul edildi — cepheye katıldı',countered:'Karşı teklif geldi'+(st.why?': '+st.why:'')+' — Şartlı Teklif… ile müzakere et',
   rejected:'Reddedildi'+(st.why?': '+st.why:''),error:'Gönderilemedi: '+(st.why||'bilinmeyen neden')}[st.state]||'';return {state:st.state,text:t};},
 support(front,sponsor){this.front=front;const enemy=this.status?.sides.find(id=>id!==sponsor);if(!Number.isInteger(enemy))return;this._supCtx={front,sponsor,enemy};
  /* SAVAŞ-DESTEK-AI.0: bu ekrandan istenip kabul eden aday savaşa girince listeden düşüyordu (sonuç hiç görünmüyordu): "katıldı" olarak kalır */
  const joinedHere=e=>!!e.war[enemy]&&this.supState(front,e.id).state==='accepted';
  const candidates=G.emps.filter(e=>e.id!==sponsor&&e.id!==enemy&&!e.dead&&!e.wild&&!e.crisisSide&&G.p.contact[e.id]&&(!e.war[enemy]||joinedHere(e))&&e.contact?.[enemy]!==false);
  const it={t:'warJoin',front,target:enemy},res=['min','ala','ene'].map(r=>RES[r].ico+' '+Math.floor(G.p.res[r]||0)).join(' · ');
  const lands=typeof warFetihCandidates==='function'?warFetihCandidates(G.p,G.emps[enemy]).length:0;
  /* misafirde temas / savaş bilgisi aynada eksik: uygunluk host'un warSupportList kararından (salt okuma; gelince kartlar yeniden çizilir) */
  const frows=this.guest()&&typeof UI.frontSupportRows==='function'?UI.frontSupportRows(front):undefined;   /* KÜLTÜR-V3-BOYUTSAL.3 A: bütün adaylar tek salt okuma */
  const gateOf=e=>{if(frows!==undefined){const r=frows&&frows.find(x=>x.id===e.id);return r?{ok:!!r.ok,why:r.why||'',breakNap:!!r.breakNap,napWarn:r.napWarn,napText:r.napText}:frows?{ok:false,why:'Bu cepheye katılım için uygun değil (host)'}:{ok:false,why:'Host uygunluğu doğruluyor…',wait:true};}
   if(this.guest()&&typeof UI.dealSupportRows==='function'){const r=(UI.dealSupportRows(e)||[]).find(x=>x.kind==='front'&&x.front===front);return r?{ok:!!r.ok,why:r.why||'',breakNap:!!r.breakNap,napWarn:r.napWarn,napText:r.napText}:UI.dealSupportReady&&UI.dealSupportReady(e)?{ok:false,why:'Bu cepheye katılım için uygun değil (host)'}:{ok:false,why:'Host uygunluğu doğruluyor…',wait:true};}
   const g=warSupportGate(e,G.p,warJoinTerm(e,it));return g.ok&&g.nap?{ok:true,why:g.why,breakNap:true,napWarn:WAR_NAP_WARN,napText:warNapPenaltyText(G.p,e,G.emps[enemy])}:g;};
  /* SAVAŞ-DESTEK-AI.0: aday önceliği müttefik > federasyon ortağı > dost (ilişki ≥40) > ortak düşman (istihbarat ≥2 ile bilinen
     düşmanlık); uygun adaylar önde. Gerekçe etiketleri yalnız oyuncunun bildiği bilgiden (gizli ekonomi / güç okunmaz). */
  const myFed=typeof findFed==='function'?findFed(G.p):null,info=e=>{const tags=[],rel=Math.round(G.p.rel[e.id]||0);let tier=0;
   if(G.p.ally[e.id]){tags.push('müttefik');tier=Math.max(tier,4);}
   if(myFed&&typeof findFed==='function'&&findFed(e)===myFed){tags.push('federasyon ortağı');tier=Math.max(tier,3);}
   if(rel>=40){tags.push('dost');tier=Math.max(tier,2);}
   const foeRel=typeof intelOf==='function'&&intelOf(G.p,e.id)>=2?e.rel?.[enemy]:undefined;if(Number.isFinite(foeRel)&&foeRel<=-25){tags.push('düşmanla arası kötü');tier=Math.max(tier,1);}
   if(e.ai===false)tags.push('oyuncu');return {tier,rel,tags};};
  const rows=candidates.map(e=>({e,g:joinedHere(e)?{ok:false,joined:true,why:'Cepheye katıldı'}:gateOf(e),i:info(e)})).sort((a,b)=>(b.g.ok?1:0)-(a.g.ok?1:0)||b.i.tier-a.i.tier||b.i.rel-a.i.rel||a.e.id-b.e.id);
  const ready=rows.filter(r=>r.g.ok&&['','error'].includes(this.supState(front,r.e.id).state));
  /* SAVAŞ-DAVET-PAKT.0: toplu istek tek onay ekranından geçer; onay sırasında liste güncel uygunlukla yeniden kurulur */
  this._supRows=ready.map(({e,g})=>({id:e.id,name:this.label(e.id),breakNap:!!g.breakNap,napWarn:g.napWarn,napText:g.napText}));
  this._supLeft=rows.filter(r=>!ready.includes(r)).map(({e,g})=>({name:this.label(e.id),why:this.supState(front,e.id).text||g.why||'Uygun değil'}));
  if(this._supBulk?.front===front&&$('warSupportRoot')){const b=this.bulkOf();UI.surfaceRender(WarCenterUI.box(),`<div class="mhd">TOPLU DESTEK DAVETİ · Cephe #${front}<button class="riX" data-a="closem">✕</button></div><div class="mbd coalFlow" id="warSupportRoot">${WarBulk.html(b)}</div>${WarBulk.foot(b)}`,'war-support-bulk:'+front,true);return;}
  this._supBulk=null;
  const external=this.fedSupportRows(front);
  const card=({e,g,i})=>{const st=this.supState(front,e.id),busy=st.state==='sending'||st.state==='pending';
   return `<section class="box supCand" data-cand="${e.id}" data-tier="${i.tier}"><div class="bt"><b style="color:${e.col}">${esc(this.label(e.id))}</b> <span class="mini">ilişki ${i.rel}${i.tags.length?' · '+esc(i.tags.join(' · ')):''}</span></div>
    <div class="mini supGate" data-ok="${g.ok?1:g.wait?'w':g.joined?'j':0}">${g.joined?'✔ Cepheye katıldı':g.ok?'✔ Uygun: Cephe #'+front+' · '+esc(this.label(enemy))+' karşısında katılım istenebilir':(g.wait?'… ':'⛔ ')+esc(g.why||'Uygun değil')}</div>${g.ok&&g.breakNap?WarBulk.risk(g):''}
    <div class="act2"><button class="abtn pri" data-a="warCenterAsk" data-x="${front}:${enemy}:${e.id}" ${g.ok&&!busy?'':'disabled'}>${g.ok&&g.breakNap?'⚠ Pakt ihlaliyle Destek İste':'⚔ Destek İste'}</button>
     <button class="abtn" data-a="warCenterCompose" data-x="${front}:${sponsor}:${e.id}">Şartlı Teklif…</button></div>
    ${st.text?`<div class="mini supState" data-state="${st.state}" role="status">${esc(st.text)}</div>`:''}</section>`;};
  const h=`<div class="mhd">DESTEK DAVETİ · Cephe #${front}<button class="riX" data-a="closem">✕</button></div><div class="mbd" id="warSupportRoot"><p>Yalnız seçtiğin devlete teklif gider; kabul diğer adayları savaşa sokmaz. Katılım ve varsa ödeme kabulde bir kez uygulanır.</p>
   <p class="mini">Şartlı teklifte verebileceklerin: ${res}${lands?' · toprak vaadine uygun bilinen düşman sistemi: '+lands:' · toprak vaadine uygun bilinen düşman sistemi yok'}</p>
   ${WarBulk.result(this.supResults(front))}
   ${ready.length>1?`<div class="act2"><button class="abtn pri" id="warSupportAll" data-a="warCenterBulk" data-x="${front}:${enemy}">⚔ Tüm uygun devletlere davet gönder (${ready.length})…</button></div><p class="mini">Önce tek onay ekranı açılır: aday çıkarabilir, vaat ekleyebilirsin. Her adaya ayrı katılım teklifi gider; her biri kendi kararını verir. Bu cephe için daha önce sorulmuş adaya (bekleyen, kabul, ret, karşı teklif) toplu teklif yeniden gitmez; tek tek Destek İste ya da Şartlı Teklif… kullan.</p>`:''}
   ${external.length?`<details class="dcDetails"><summary>Dış federasyondan destek iste</summary>${WarCoal.fedRows(external,'warCenterAskFed',front)}</details>`:''}
   ${rows.map(card).join('')||'<p>Temaslı uygun aday yok.</p>'}
   <button class="abtn" data-a="warCenterDetail" data-x="${front}">CEPHEYE DÖN</button></div>`;
  if($('warSupportRoot'))UI.surfaceRender(WarCenterUI.box(),h,'war-support:'+front,true);else UI.openModal(h,'war');
 },
 ask(front,enemy,to,give=[]){const k=front+':'+to,sup=this._sup||(this._sup={}),cur=sup[k];if(cur&&(cur.state==='sending'||cur.state==='pending'))return;
  sup[k]={state:'sending',day:G.day};const ctx=this._supCtx,redraw=()=>{if(ctx&&$('warSupportRoot'))this.support(ctx.front,ctx.sponsor);};redraw();
  this.command({kind:'offer',to,give:give.map(i=>({...i})),want:[UI.warJoinItem(to,{t:'warJoin',front,target:enemy})]},r=>{const ai=r&&r.extra&&r.extra.ai;
   sup[k]=!r||!r.ok?{state:'error',why:r&&(r.why||r.code)||'host yanıt vermedi',day:G.day}:{state:ai==='kabul'?'accepted':ai==='red'?'rejected':ai==='karsi'?'countered':'pending',offer:r.extra&&r.extra.offer||null,why:ai&&ai!=='kabul'&&r.extra.why||'',day:G.day};redraw();});
 },
 /* SAVAŞ-DESTEK-AI.0: toplu davet — ekrandaki uygun (gate ok) ve bu cephe için henüz sorulmamış (ya da gönderimi hata veren) her adaya AYRI ask(); her teklif
    bağımsız karar alır, ask() kendi çift teklif kilidini taşır. Bağlam o an açık destek penceresinin cephesi olmalı. */
 askAll(front,enemy,ids0=null,give=[]){const ctx=this._supCtx;if(!ctx||ctx.front!==front||ctx.enemy!==enemy)return 0;const it={t:'warJoin',front,target:enemy};let n=0;
  const ids=G.emps.filter(e=>e.id!==ctx.sponsor&&e.id!==enemy&&!e.dead&&!e.wild&&!e.crisisSide&&G.p.contact[e.id]&&!e.war[enemy]&&e.contact?.[enemy]!==false).map(e=>e.id);
  /* KÜLTÜR-V3-BOYUTSAL.3 A: çok oyunculuda tek komut (host listeyi ve toplam vaadi birlikte denetler; aday başına ayrı emir hız sınırına takılıyordu) */
  if(ids0&&(this.guest()||typeof MP1Host!=='undefined'&&MP1Host.host&&MP1Host.started)){const rows=(this._supRows||[]).filter(r=>ids0.includes(r.id)&&ids.includes(r.id)&&['','error'].includes(this.supState(front,r.id).state));if(!rows.length)return 0;
   const sup=this._sup||(this._sup={});for(const r of rows)sup[front+':'+r.id]={state:'sending',day:G.day};
   this.command({kind:'warSupportInvite',front,target:enemy,give:give.map(i=>({...i})),members:rows.map(r=>r.id),nap:rows.filter(r=>r.breakNap).map(r=>r.id)},r=>{
    for(const x of rows){const q=r&&r.ok&&(r.extra.results||[]).find(q=>q.member===x.id),ai=q&&q.ai;
     sup[front+':'+x.id]=!q||!q.ok?{state:'error',why:q?q.why:r&&(r.why||r.code||(r.detail||[]).join(' · '))||'host yanıt vermedi',day:G.day}:{state:ai==='kabul'?'accepted':ai==='red'?'rejected':ai==='karsi'?'countered':'pending',offer:q.offer||null,why:ai&&ai!=='kabul'&&q.why||'',day:G.day};}
    if($('warSupportRoot')&&this._supCtx?.front===front)this.support(front,this._supCtx.sponsor);});return rows.length;}
  for(const id of ids){const e=G.emps[id],st=this.supState(front,id).state;if(!['','error'].includes(st)||ids0&&!ids0.includes(id))continue;
   let ok;if(this.guest()&&typeof UI.dealSupportRows==='function'){const r=(UI.dealSupportRows(e)||[]).find(x=>x.kind==='front'&&x.front===front);ok=!!(r&&r.ok&&(ids0||!r.breakNap));}else ok=warSupportGate(e,G.p,ids0?warJoinTerm(e,it):it).ok;   /* onay ekranı olmadan pakt ihlali istenmez */
   if(!ok)continue;this.ask(front,enemy,id,give);n++;}
  return n;
 },
 /* SAVAŞ-DAVET-PAKT.0 — toplu destek onayı: seçilen adaylar, ortak vaat (aday başına aynı) ve toplam taahhüt */
 bulkOf(){const s=this._supBulk,give=Object.entries(s.give).filter(([,v])=>v>0).map(([r,v])=>({t:'res',r,v}));
  const extra=`<section class="box bulkGive"><b>HER ADAYA VAADİN</b><div class="mini">Teklif kabul edilirse, katılımla birlikte bir kez ödenir.</div>${['ala','min','ene'].map(r=>`<div class="row coalRes"><span>${RES[r].ico} ${esc(RES[r].n)}</span><span class="act2"><button class="abtn" data-a="warCenterBulkAmt" data-x="${r}:-50" aria-label="${esc(RES[r].n)} azalt">−50</button><b>${s.give[r]||0}</b><button class="abtn" data-a="warCenterBulkAmt" data-x="${r}:50" aria-label="${esc(RES[r].n)} artır">+50</button></span></div>`).join('')}</section>`;
  WarBulk.sync(s,this._supRows,this._supLeft);
  return {act:'warCenterBulk',out:s.out,note:s.note||'',pledged:typeof UI.mpPendingGive==='function'?UI.mpPendingGive():{},left:this._supLeft,extra,rows:this._supRows.map(r=>({...r,terms:give}))};},
 supResults(front){const s=this._supSent;if(!s||s.front!==front)return [];
  return s.ids.map(id=>{const st=this.supState(front,id);return {id,name:this.label(id),sent:st.state!=='error'&&st.state!=='',text:st.text||'Gönderilmedi: uygunluk değişti'};});},
 compose(front,sponsor,joiner){if(sponsor!==0&&joiner!==0)return;const r=this.status||this.index.find(x=>x.id===front),enemy=r?.sides.find(id=>id!==sponsor);if(!Number.isInteger(enemy))return;
  const to=sponsor===0?joiner:sponsor;this.request++;UI.closeModal();UI.openDeal(to);const join=UI.warJoinItem(sponsor===0?joiner:0,{t:'warJoin',front,target:enemy});UI.deal.give=sponsor===0?[]:[join];UI.deal.want=sponsor===0?[join]:[];
  UI.dealMsg='Cephe #'+front+' · Kaynak ve geçiş şartlarını mevcut masada düzenle. Kabulde ödeme ve katılım birlikte, bir kez uygulanır. Karşı teklif aynı cephe kimliğini korur.';UI.drawDeal();
 },
 act(a,x){if(this.prepAct(a,x))return true;if(!['warCenter','warCenterTab','warCenterDetail','warCenterSupport','warCenterCompose','warCenterPeace','warCenterAsk','warCenterAskAll','warCenterAskFed','warCenterBulk','warCenterBulkPick','warCenterBulkAmt','warCenterBulkSend','warCenterBulkBack'].includes(a))return false;
  if(Date.now()-(this._supSentAt||0)<450)return true;   /* toplu gönderim düğmesine çift dokunuş, sonuç ekranında aynı yerdeki düğmeye basmaz */
  if(String(a).startsWith('warCenterBulk')){const c=this._supCtx,s=this._supBulk;if(!c)return true;
   if(a==='warCenterBulk'){this._supBulk={front:c.front,out:new Set(),give:{},at:Date.now()};this._supSent=null;}
   else if(!s)return true;
   else if(a==='warCenterBulkBack')this._supBulk=null;
   else if(a==='warCenterBulkPick'){const id=+x;if(s.out.has(id))s.out.delete(id);else s.out.add(id);}
   else if(a==='warCenterBulkAmt'){const[r,d]=String(x).split(':');if(['ala','min','ene'].includes(r))s.give[r]=Math.max(0,Math.min(Math.floor(G.p.res[r]||0),(s.give[r]||0)+(+d)));}
   else{if(Date.now()-s.at<450)return true;const b=this.bulkOf(),rows=WarBulk.chosen(b);if(!rows.length||WarBulk.short(b))return true;
    const ids=rows.map(r=>r.id);this._supBulk=null;this._supSent={front:c.front,ids};this._supSentAt=Date.now();this.askAll(c.front,c.enemy,ids,rows[0].terms);}
   this.support(c.front,c.sponsor);return true;}
  if(a==='warCenterAskFed'){const[front,fid]=String(x).split(':').map(Number);if(this._fedSending)return true;this._fedSending=true;
   this.command({kind:'warInviteFederation',front,fid},r=>{this._fedSending=false;this._fedList=null;say(r.ok?'Federasyon daveti oylamaya gitti':r.why||r.code||'Davet reddedildi','dip');if($('warSupportRoot')&&this._supCtx?.front===front)this.support(front,this._supCtx.sponsor);});return true;}
  if(a==='warCenterAsk'){const[f,en,to]=String(x).split(':').map(Number);this.ask(f,en,to);return true;}
  if(a==='warCenterAskAll'){const[f,en]=String(x).split(':').map(Number);this.askAll(f,en);return true;}
  if(a==='warCenterPeace'){UI.closeModal();UI.selectDiplo(+x,'relation');}
  if(a==='warCenter')this.open();if(a==='warCenterTab'&&['mine','known','past'].includes(x)){this.tab=x;this.list();}
  if(a==='warCenterDetail')this.open(+x);if(a==='warCenterSupport'){const[f,s]=String(x).split(':').map(Number);this.support(f,s);}
  if(a==='warCenterCompose')this.compose(...String(x).split(':').map(Number));return true;
 }
};

Object.assign(WarCenterUI,{
 fedSupportRows(front){
  if(!this.guest())return fedExternalWarRows(G.p,{front});
  const prev=this._fedList,rev=MP6Stars.S.rev;
  if(prev?.front===front&&prev.rev===rev&&prev.day===G.day)return prev.rows;
  const request=this._fedList={front,rev,day:G.day,rows:prev?.front===front?prev.rows:[]};
  this.command({kind:'warCenterFedList',front},r=>{
   if(this._fedList!==request||!r.ok)return;
   request.rows=r.extra.rows;if($('warSupportRoot')&&this._supCtx?.front===front)this.support(front,this._supCtx.sponsor);
  });
  return request.rows;
 },
 command(c,done){
  if(this.guest()){if(!MP6Stars.warCommand(c,done))done({ok:false,why:'Host bağlı değil'});return;}
  if(typeof MP1Host!=='undefined'&&MP1Host.host&&MP1Host.started){done(MP1Host.host.local(c));return;}
  if(c.kind==='warInviteFederation'){done(warCoalitionCommand(G.p,c));return;}
  if(c.kind==='offer'){const o={from:G.p.id,to:c.to,give:c.give,want:c.want,born:G.day,expires:G.day+180},q=dealQuote(o),b=G.emps[c.to];if(!q.ok||!b?.ai){done({ok:false,why:q.reasons?.[0]||'Bu insan bağlı değil'});return;}const r=aiRespond(b,q.norm);if(r.v==='kabul'){done({ok:executeDeal(o),extra:{ai:r.v}});return;}if(r.v==='karsi')UI.aiOffer({from:b.id,to:0,give:o.want,want:o.give.concat(r.add||[]),born:G.day,expires:G.day+180});done({ok:true,extra:{ai:r.v,why:r.why}});return;}
  const e=G.p,r=c.kind==='warPrepare'?warPrepareCreate(e,c.target,c.goal):c.kind==='warLaunch'?warPrepareLaunch(e,c.id,c.stamp):warPrepareWithdraw(e,c.id,c.member);
  done(r.ok?{ok:true,extra:r}:r);
 },
 planDetail(){const p=this.preparations.find(x=>x.id===this.plan);if(!p){$('warCenterRoot').textContent='Bu hazırlık için yetkili kayıt yok.';return;}
  let h=`<div class="mhd">KOALİSYON HAZIRLIĞI #${p.id}<button class="riX" data-a="closem">✕</button></div><div class="mbd" id="warCenterRoot"><p>${esc(this.label(p.owner))} → ${esc(this.label(p.target))} · ${esc(WAR_GOALS[p.goal]?.n||p.goal)}</p><p>Durum: ${esc(p.state)} · Son gün ${p.expires}</p><p>Kabul, koşullu taahhüttür. Son savaş onayına kadar ödeme, geçiş izni veya savaş uygulanmaz. Kaynaklar rezerve edilmez; son onayda tekrar denetlenir.</p>`;
  for(const c of p.commitments)h+=`<section class="box"><b>${esc(this.label(c.member))} · ${esc(c.state)}</b><p>Veren: ${c.terms.give.map(x=>esc(dealLabel(x))).join(' · ')||'—'}</p><p>İstenen: ${c.terms.want.map(x=>esc(dealLabel(x))).join(' · ')||'—'}</p>${p.state==='pending'&&c.state==='accepted'?`<button class="abtn" data-a="warPrepareWithdraw" data-x="${p.id}:${c.member}">BU KABULÜ GERİ ÇEK</button>`:''}</section>`;
  if(p.owner===0&&p.state==='pending'){h+=`<button class="abtn" data-a="warPrepareInvite" data-x="${p.id}">KATILIM TEKLİFİ HAZIRLA</button><p>${esc(p.quote?.why||'Host son koşulları denetler')}</p><button class="abtn pri" data-a="warPrepareLaunchAsk" data-x="${p.id}" ${p.quote?.ok?'':'disabled'}>SON SAVAŞ ONAYI</button><button class="abtn" data-a="warPrepareWithdraw" data-x="${p.id}:cancel">HAZIRLIĞI İPTAL ET</button>`;}
  h+='<button class="abtn" data-a="warCenter">SAVAŞ MERKEZİNE DÖN</button></div>';UI.surfaceRender(WarCenterUI.box(),h,'war-center-plan',true);
 },
 prepAct(a,x){if(!['warPrepare','warPreparation','warPrepareInvite','warPrepareCompose','warPrepareLaunchAsk','warPrepareLaunch','warPrepareWithdraw'].includes(a))return false;
  if(a==='warPrepare'){const[target,goal]=String(x).split(':');const request=++this.request;UI.openModal('<div class="mhd">KOALİSYON HAZIRLIĞI</div><div class="mbd" id="warCenterRoot">Host onayı bekleniyor…</div>','war');this.confirmPlan=-1;this.command({kind:'warPrepare',target:+target,goal},r=>{if(this.request!==request||!$('warCenterRoot'))return;this.confirmPlan=0;if(r.ok)this.open(0,null,r.extra.id);else $('warCenterRoot').textContent=r.why||r.code||'Hazırlık reddedildi';});}
  if(a==='warPreparation')this.open(0,null,+x);
  if(a==='warPrepareInvite'){const p=this.preparations.find(p=>p.id===+x);if(!p||p.owner!==0)return true;UI.openModal(`<div class="mhd">KATILIM ADAYI<button class="riX" data-a="closem">✕</button></div><div class="mbd">${G.emps.filter(e=>e.id!==0&&e.id!==p.target&&!e.dead&&!e.wild&&!e.crisisSide&&G.p.contact[e.id]).map(e=>`<button class="abtn" data-a="warPrepareCompose" data-x="${p.id}:${e.id}">${esc(e.name)}</button>`).join('')}</div>`,'war');}
  if(a==='warPrepareCompose'){const[id,member]=String(x).split(':').map(Number),p=this.preparations.find(p=>p.id===id);if(!p||p.owner!==0)return true;this.request++;UI.closeModal();UI.openDeal(member);UI.deal.give=[];UI.deal.want=[UI.warJoinItem(member,{t:'warJoin',plan:id,target:p.target})];UI.dealMsg='Hazırlık #'+id+' için müzakere. Katılım maddesini kaldırırsan taslak normal bir anlaşma olur.';UI.drawDeal();}
  if(a==='warPrepareLaunchAsk'){const p=this.preparations.find(p=>p.id===+x);if(!p?.quote?.ok)return true;this.confirmPlan=p.id;UI.openModal(`<div class="mhd">SON SAVAŞ ONAYI<button class="riX" data-a="closem">✕</button></div><div class="mbd" id="warCenterRoot"><p>${esc(this.label(p.target))} karşısında ${esc(WAR_GOALS[p.goal]?.n||p.goal)}</p><p>${p.commitments.filter(c=>c.state==='accepted').map(c=>esc(this.label(c.member))).join(' · ')}</p><p>Bütün katılımlar ve anlaşma bedelleri birlikte uygulanır. Koşul değişmişse bütün işlem geri alınır.</p><button class="abtn pri" data-a="warPrepareLaunch" data-x="${p.id}">ONAYLA · SAVAŞI BAŞLAT</button></div>`,'war');}
  if(a==='warPrepareLaunch'){const p=this.preparations.find(p=>p.id===+x);if(!p?.quote?.ok||this.confirmPlan!==p.id)return true;const request=this.request;this.command({kind:'warLaunch',id:p.id,stamp:p.quote.stamp},r=>{if(request!==this.request||!$('warCenterRoot'))return;this.confirmPlan=0;if(r.ok)this.open(r.extra.front);else{say(r.why||r.code||'Koşullar değişti');this.open(0,null,p.id);}});}
  if(a==='warPrepareWithdraw'){const[id,m]=String(x).split(':');this.command({kind:'warPrepareWithdraw',id:+id,member:m==='cancel'?null:+m},r=>{if(r.ok)this.open(0,null,+id);else say(r.why||r.code||'İşlem reddedildi');});}
  return true;
 }
});

WarCenterUI.sendInvites=function(front,enemy,ids){for(const to of ids)this.command({kind:'offer',to,give:[],want:[{t:'warJoin',front,target:enemy}]},r=>say((this.label(to)||'Devlet')+' · '+(r.ok?(r.extra?.ai||'Katılım daveti gönderildi'):r.why||r.code||'Davet reddedildi'),'dip'));};
