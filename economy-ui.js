'use strict';
/* Left workspace, using the existing global-pane navigation and action delegate. */
const EconomyUI={resource:'ene',filter:'selected',world:null,scroll:0,charts:new Map(),lastDay:null,
 eventLabel(event){
  if(event.kind==='unexplained')return 'Açıklanamayan stok farkı';
  const names={aiDisbandTick:'Filo dağıtma / geri kazanım',aiIntelPactTick:'İstihbarat anlaşması',aiSubmitTick:'Himaye başvurusu',aiTurn:'Diğer devlet işlemleri',applyDamage:'Savaş ganimeti',battleRound:'Muharebe sonucu',blackmailLeader:'Lider şantajı',blackmailVote:'Konsey oyu şantajı',bribeVote:'Konsey oyuna rüşvet',buildHabitat:'Habitat inşası',captureSystem:'Sistem ele geçirme sonucu',claimPermanent:'Kalıcı konsey koltuğu',councilTick:'Konsey fon işlemleri',counterPanopticon:'Gözlemevine karşı istihbarat',crisisResolved:'Kriz sonu ödülü',deepInvestigate:'Derin soruşturma',demandVassal:'Vasallık talebi',devourPlanet:'Gezegen tüketimi',doReform:'Devlet reformu',doSabotage:'Sabotaj operasyonu',doSurvey:'Araştırma / keşif ödülü',edictTick:'Ferman sürdürme maliyeti',falseFlagOp:'Sahte bayrak operasyonu',fedFundTick:'Federasyon ortak fonu',fedTick:'Federasyon katkıları',foundCouncil:'Konsey kuruluşu',foundFederation:'Federasyon kuruluşu',fundSeparatists:'Ayrılıkçı finansmanı',grantFed:'Federasyon hibesi',inciteRebellion:'İsyan kışkırtma',issueEdict:'Ferman ilanı',offerPatronage:'Hamilik teklifi',offerShareVision:'Sensör paylaşımı teklifi',proposeBill:'Konsey tasarısı',proposeFedLaw:'Federasyon yasası teklifi',proposeFedMotion:'Federasyon önergesi',rebuildThrone:'Taht gemisi yeniden inşası',recruitLeader:'Lider alımı',runOp:'Casusluk operasyonu',runWhisper:'Gizli diplomasi operasyonu',seekProtection:'Koruma başvurusu',sendUltimatum:'Ültimatom bedeli',setWarGoal:'Savaş hedefi / ilan bedeli',situationsTick:'Devam eden özel durum',starName:'Sistem adlandırma',startTerraform:'Terraform projesi',stealTech:'Teknoloji casusluğu',supportIndep:'Bağımsızlık desteği',trySabotage:'Sabotaj girişimi',warSubsidyTick:'Savaş yardımı'};
  if(event.label.startsWith('Doğrulanmış işlem: '))return names[event.label.slice(19)]||'Diğer doğrulanmış kaynak işlemi';
  if(event.label.startsWith('Onay işlemi: '))return 'Onaylanan kaynak işlemi';
  if(event.label.startsWith('Arayüz işlemi: '))return 'Oyuncu kaynak işlemi';
  return event.label;
 },
 number(n){return Number.isFinite(n)?n.toLocaleString('tr-TR',{maximumFractionDigits:1}):'—';},
 signed(n){return Number.isFinite(n)?(n>0?'+':'')+this.number(n):'—';},
 color(n){return n<0?'n':n>0?'p':'';},
 state(){if(this.world!==G.p){this.world=G.p;this.resource='ene';this.filter='selected';this.scroll=0;this.charts.clear();}return EconomyLedger.view(G.p);},
 eta(stock,net){return stock>=0&&net<0?stock/-net:null;},
 warning(e,r){const stock=EconomyLedger.clean(e.res[r]),net=EconomyLedger.clean(e.inc?.[r]),months=this.eta(stock,net);if(r!=='ara'&&stock<=0)return net<0?'⚠ Stok yok; üretim tüketimi karşılamıyor':'⚠ Depo boş; sonraki üretim henüz stoka gelmedi';if(months!==null&&months<=6)return '⚠ Mevcut oranla yaklaşık '+this.number(months)+' ay';return net<0?'Aylık açık var':'';},
 chart(months,r,key,title){
  if(!months.length)return '<div class="mini">Henüz tamamlanmış dönem yok.</div>';
  const values=months.map(m=>m[key][r]),id=JSON.stringify([r,key,values]);if(this.charts.has(id))return this.charts.get(id);
  const min=Math.min(0,...values),max=Math.max(1,...values),pts=values.map((v,i)=>[(i+0.5)*300/values.length,66-(v-min)/(max-min)*55]),svg=`<figure class="ecoChart"><figcaption>${esc(title)} · ${values.length} dönem · ${this.number(values.at(-1))}</figcaption><svg viewBox="0 0 300 74" role="img" aria-label="${esc(title)}"><path d="M0 ${66-(0-min)/(max-min)*55}H300" stroke="#53647a"/><polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="#6ff2c8" stroke-width="2"/>${pts.map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="2.5" fill="#f2d452"><title>${this.number(values[i])} · gün ${months[i].end}</title></circle>`).join('')}</svg><div class="mini">Gün ${months[0].end} → ${months.at(-1).end}</div></figure>`;
  if(this.charts.size>=28)this.charts.clear();this.charts.set(id,svg);return svg;
 },
 trade(e){const st=G.commerce;if(!st)return '<div class="mini">Ticaret verisi yok.</div>';const contracts=st.contracts.filter(c=>c.a===e.id||c.b===e.id),live=st.convoys.filter(v=>(v.e===e.id||v.to===e.id)&&!Commerce.terminal(v)),stats=st.stats[e.id]||{};
  const amount=o=>CommerceUI.amounts(o),moving=EconomyLedger.zero();for(const c of live)moving[c.r]+=c.amount;
  return `<section><h3>Gerçek ticaret</h3><div class="mini">Aktif sözleşme: ${contracts.filter(c=>!Commerce.closed(c)).length} · Yoldaki konvoy: ${live.length} · Bekleyen / engelli sözleşme: ${contracts.filter(c=>['waiting','blocked'].includes(c.status)).length}</div><div class="mini">Yolda: ${amount(moving)}<br>Yüklenen (depodan ayrılmış): ${amount(stats.loaded)}<br>Gerçek teslim alınan: ${amount(stats.received)}<br>Teslim gönderilen: ${amount(stats.sent)}<br>Kayıp: ${amount(stats.lost)} · Yağmalanan: ${amount(stats.plundered)}</div><div class="mini">Ağ üretim katkısı: %${this.number((e.trade?.mul||0)*100)}. Bu yüzde üretime dahildir; kargo teslimatları üretime eklenmez.</div><div class="ecoActions"><button class="abtn" data-a="commerce">Sözleşmelere git</button><button class="abtn" data-a="commerceConvoys">Aktif konvoylar</button></div>${contracts.filter(c=>c.reason&&['blocked','waiting'].includes(c.status)).slice(0,4).map(c=>`<p class="mini">#${c.id}: ${esc(c.reason)}</p>`).join('')}</section>`;
 },
 pending(e,r){let paid=0,pending=0;for(const sy of G.sys){for(const q of sy.queue||[])if(q.e===e.id)paid+=q.paid?.[r]||0;for(const pl of sy.planets)if(pl.owner===e.id)for(const q of pl.col?.q||[])paid+=q.paid?.[r]||0;}
  for(const c of G.commerce?.contracts||[])if(!Commerce.closed(c))for(const leg of c.legs)if(leg.e===e.id&&leg.r===r)pending+=leg.v;
  const held=typeof cultureReserveOf==='function'?cultureReserveOf(e)[r]||0:0;
  return (held?`<p class="mini" data-eco="soz">Açık sözleşme önerilerinde ayrılmış: <b>${this.number(held)}</b> (depodan düştü; imzada ödenir, öneri kapanırsa geri döner).</p>`:'')+`<p class="mini">Devam eden gemi/bina işlerine ödenmiş: ${this.number(paid)} (stokta ikinci kez ayrılmaz). Sözleşmelerin sonraki yük talebi: ${this.number(pending)} (rezerv değildir; yüklemede stok/kota tekrar denetlenir).</p>`;
 },
 advice(e,r,detail){const tips=[];if((e.inc?.[r]||0)<0){if(r==='ene'&&(e.fleetUp||0)>0)tips.push('Filo enerji bakımını ve yönetim giderini incele.');if(r==='ala'&&(e.fleetAlloyUp||0)>0)tips.push('Alaşım tüketen donanma bakımını incele.');const candidates=Object.entries(BUILDINGS).filter(([k,b])=>(b.g?.[r]||0)>0&&(!b.tech||e.techs[b.tech]));if(candidates.length)tips.push(candidates.slice(0,2).map(([k,b])=>b.n).join(' / ')+' üretim seçeneklerini kolonilerde incele; kaynak, işgücü ve yer gerekir.');if(e.trade?.cut)tips.push('Kesilen ticaret yollarını / ambargoyu incele.');}if(r==='ara')tips.push('Bilim deposu, etkin dalların ilerlemesi ve askıdaki teknoloji bankası ayrı hesaplardır.');return tips.map(t=>`<p class="mini">${esc(t)}</p>`).join('');},
 render(){
  const v=this.state(),e=G.p,r=this.resource,inc=e.inc||{},detail=e._incomeDetail,last=v.last,rows=detail?.rows.filter(x=>x.r===r)||[],sum=detail?.sum[r];
  let h=`<div class="ecoSticky"><span>${RES[r].ico} ${RES[r].n}</span><div class="ecoActions">${EconomyLedger.keys.map(k=>`<button class="ecoChip ${k===r?'on':''}" data-a="ecoPick" data-x="${k}" aria-label="${RES[k].n}" aria-pressed="${k===r}">${RES[k].ico}</button>`).join('')}</div></div><table class="ecoTable"><thead><tr><th>Kaynak</th><th>Depo</th><th>Aylık net</th><th>Son ay Δ</th></tr></thead><tbody>`;
  for(const k of EconomyLedger.keys){
    const ore=isStrategicResource(k)?EconomyLedger.resourceSummary(e,k):null;
    const yieldText=ore?(ore.production===null?'—':'+'+this.number(ore.production)+' çıkarım') : this.signed(inc[k]);
    h+=`<tr class="${k===r?'selected':''}"><th><button data-a="ecoPick" data-x="${k}" title="${esc(this.warning(e,k))}">${RES[k].ico} ${RES[k].n}${this.warning(e,k)?' ⚠':''}</button></th><td data-stock="${k}">${this.number(e.res[k])}</td><td class="${this.color(inc[k])}" data-net="${k}">${yieldText}</td><td class="${this.color(last?.delta[k])}" data-delta="${k}">${last?this.signed(last.delta[k]):'—'}</td></tr>`;
  }
  h+=`</tbody></table><p class="mini">Aylık net, son simülasyon hesabıdır. Son ay Δ gerçek stok farkıdır; peşin harcama, teslimat ve bilim aktarımı içerir. ${last&&!last.full?'İlk dönem kısmi aydır.':''} Yeni yapılar ve değişen koşullar bir sonraki ekonomik hesapta orana yansır.</p><h3>${RES[r].n} ayrıntısı</h3><div class="ecoSummary"><span>Stok <b>${this.number(e.res[r])}</b></span><span>Üretim / pozitif katkı <b class="p">${sum?this.signed(sum.production):'—'}</b></span><span>Tüketim / üretim azalması <b class="n">${sum?this.signed(-sum.consumption):'—'}</b></span><span>Net <b class="${this.color(inc[r])}">${this.signed(inc[r])}/ay</b></span></div>`;
  if(sum&&Math.abs(sum.difference)>1e-6)h+='<p class="mini n">Döküm farkı: '+this.signed(sum.difference)+'; açıklanamayan üretim farkı.</p>';
  const warn=this.warning(e,r);if(warn)h+=`<p class="mini n">${esc(warn)}. Tahmin sabit aylık nete dayanır; inşaat, teslimat, savaş ve kriz bunu değiştirebilir.</p>`;
  const previousNet=v.months.at(-2)?.net[r];if(Number.isFinite(previousNet)&&previousNet>0&&(inc[r]||0)<previousNet*.7&&previousNet-(inc[r]||0)>5)h+='<p class="mini n">⚠ Aylık net önceki dönem kaydına göre düştü: '+this.signed(previousNet)+' → '+this.signed(inc[r])+'. Aşağıdaki üretim çarpanlarını ve bakımı incele.</p>';
  h+=this.advice(e,r,detail)+this.pending(e,r);
  const modifierKeys=r==='tuk'?['minMul']:r==='etk'?['etkFlat']:[r+'Mul'];
  const sources=(e._modSources||[]).filter(x=>modifierKeys.includes(x.key));
  if(sources.length)h+='<details><summary>Devlet çarpanının gerçek bileşenleri</summary><div class="mini">Aşağıdaki katsayılar yukarıdaki çarpan satırına dahildir; ikinci kez gelire eklenmez.</div>'+sources.map(x=>'<div class="ecoLine"><span>'+esc(this.eventLabel(x))+'</span><b>'+this.signed(x.value* (x.key.endsWith('Mul')?100:1))+(x.key.endsWith('Mul')?'%':'')+'</b></div>').join('')+'</details>';
  h+='<details class="ecoBreakdown" open><summary>Gerçek gelir / gider kaynakları</summary>'+(rows.length?rows.map(x=>`<div class="ecoLine"><span>${esc(x.name)}${x.system!==null?` <button class="ecoLink" data-a="ecoSystem" data-x="${x.system}">${esc(G.sys[x.system]?.name||'?')} ›</button>`:''}</span><b class="${this.color(x.n)}">${this.signed(x.n)}</b></div>`).join(''):'<p class="mini">Ayrıntı bir sonraki ekonomik hesapta kullanılabilir.</p>')+'</details>';
  if(r==='ara'){h+='<h3>Araştırmaya kullanım</h3><div class="mini">Bilim deposu: '+this.number(e.res.ara)+' · aylık net bilim: '+this.signed(inc.ara)+'. Etkin dallara aktarım stoktan çıkıştır; teknoloji tamamlanması yeni stok geliri değildir.</div>';for(const [b,B]of Object.entries(BRANCH))h+=`<div class="ecoLine"><span>${B.n}: ${esc(TECHS[e.rq[b]]?.n||'Boş / tamamlandı')}</span><b>${this.number(e.rp[b])}</b></div>`;const bank=Object.entries(e.research?.bank||{});h+='<div class="mini">Askıdaki teknoloji bankası: '+(bank.map(([id,n])=>esc(TECHS[id]?.n||id)+' '+this.number(n)).join(' · ')||'—')+'</div><button class="abtn" data-a="globalPane" data-x="bilim">Bilim ekranı</button>';}
  if(last)h+=`<h3>Son tamamlanan dönem muhasebesi</h3><div class="mini">Gün ${last.start} → ${last.end}: ${this.number(last.opening[r])} + stok artışı ${this.number(last.in[r])} − stok azalışı ${this.number(last.out[r])} = ${this.number(last.closing[r])}. Gerçek fark ${this.signed(last.delta[r])}. Sıfır stok sınırı düzeltmesi varsa ayrı olaydır; üretim veya yeni mal değildir.</div>`;
  if(Math.abs(v.unexplained[r])>1e-8)h+=`<p class="mini n">Henüz ayrıştırılmamış gerçek stok farkı: ${this.signed(v.unexplained[r])}. Sebep uydurulmaz; sonraki simülasyon kontrolünde ayrı kayıt edilir.</p>`;
  h+='<h3>Son 12 dönem</h3><p class="mini">Ekonomi geçmişi bu sürümden itibaren kaydediliyor. Eski aylara ait sayı oluşturulmaz.</p>'+this.chart(v.months,r,'closing','Dönem sonu stok')+this.chart(v.months,r,'net','Aylık net üretim');
  h+=`<div class="ecoSticky ecoEventFilter"><span>Olaylar</span>${[['selected','Bu kaynak'],['all','Tümü'],['loss','Çıkış / kayıp'],...(v.events.some(x=>x.link?.soz)?[['soz','Sözleşme']]:[])].map(([k,n])=>`<button class="abtn ${this.filter===k?'pri':''}" data-a="ecoFilter" data-x="${k}" aria-pressed="${this.filter===k}">${n}</button>`).join('')}</div>`;
  const events=v.events.filter(x=>this.filter==='soz'?!!x.link?.soz:this.filter==='all'||this.filter==='loss'?(this.filter==='all'||Object.values(x.changes).some(n=>n<0)||x.cargo?.lost>0):(x.changes[r]!==undefined||x.cargo?.r===r));
  h+='<div class="ecoEvents">'+events.slice(-48).reverse().map(x=>`<article><div><b>${esc(this.eventLabel(x))}</b><span>gün ${this.number(x.day)}</span></div><div class="mini">${Object.entries(x.changes).map(([k,n])=>`<span class="${this.color(n)}">${RES[k].n} ${this.signed(n)}</span>`).join(' · ')}${x.cargo?`Kargo ${RES[x.cargo.r].n}: kayıp ${this.number(x.cargo.lost)}, yağma ${this.number(x.cargo.plundered)}`:''}${x.note?' · '+esc(x.note):''}</div>${x.link?.convoy?`<button class="ecoLink" data-a="commerceLocate" data-x="${x.link.convoy}">Konvoy ›</button>`:''}${x.link?.soz?`<button class="ecoLink" data-a="sozRecord" data-x="${x.link.soz[0]}:${x.link.soz[1]}">Sözleşme ${esc(x.link.soz[0]===e.id?'':(G.emps[x.link.soz[0]]?.name||'?')+' ')}#${x.link.soz[1]} ›</button>`:''}</article>`).join('')+'</div>';
  const greatest=v.events.filter(x=>(x.changes[r]||0)<0).sort((a,b)=>a.changes[r]-b.changes[r]).slice(0,3);h+='<h3>En büyük kayıtlı stok çıkışları</h3>'+greatest.map(x=>`<p class="mini">${esc(this.eventLabel(x))}: ${this.signed(x.changes[r])}</p>`).join('');
  h+=this.trade(e)+'<h3>Üretim / bakım konumları</h3><div class="ecoActions">'+e.colonies.slice(0,24).map(c=>`<button class="abtn" data-a="ecoSystem" data-x="${c.s}">${esc(G.sys[c.s].name)} · koloni / tersane</button>`).join('')+G.fleets.filter(f=>f.e===e.id).slice(0,12).map(f=>`<button class="abtn" data-a="ecoFleet" data-x="${f.id}">${esc(f.name)} · filo</button>`).join('')+'</div>';
  return h;
 },
 open(reset=false,automatic=false){
  this.state();const old=$('economyScroll'),scroll=reset?0:old?.scrollTop??this.scroll;UI.globalCur='ekonomi';const nav=Object.entries(GLOBAL_PANES).map(([k,p])=>`<button class="gpTab ${k==='ekonomi'?'on':''}" data-a="globalPane" data-x="${k}">${p.ico} ${p.n}</button>`).join('')+(cultureOn()?`<button class="gpTab" data-a="firmOpen">${CULTURE_FIRM.ico} ŞİRKETLER</button><button class="gpTab" data-a="bankOpen">🏦 BANKALAR / KREDİLER</button>`:'');
  UI.surfaceRender($('diploPane'),`<section class="dpBox economyBox"><header class="dpHd"><span>📊 EKONOMİ MERKEZİ</span><button class="riX" data-a="closeDiplo" aria-label="Ekonomiyi kapat">✕</button></header><nav class="gpTabs">${nav}</nav><div class="dpBody" id="economyScroll">${this.render()}</div></section>`,'economy',automatic);$('diploPane').classList.add('show');if(!automatic&&(!old||reset))$('economyScroll').scrollTop=scroll;this.scroll=scroll;this.lastDay=Math.floor(G.day);
 },
 boot(){if($('economyBtn'))return;const host=$('outEmp');if(host){const b=document.createElement('button');b.id='economyBtn';b.className='tool';b.dataset.a='globalPane';b.dataset.x='ekonomi';b.innerHTML='📊<span>Ekonomi</span>';host.appendChild(b);
  const f=document.createElement('button');f.id='firmBtn';f.className='tool hidden';f.dataset.a='firmOpen';f.title='Şirketler: yabancı sistemde izinli tesis';f.innerHTML='⛏<span>Şirketler</span>';host.appendChild(f);}},   /* KÜLTÜR-V3-KALİTE.3 */
};
GLOBAL_PANES.ekonomi={ico:'📊',n:'EKONOMİ',fn:'p_ekonomi'};
const economyBoot96=UI.boot;UI.boot=function(){const r=economyBoot96.apply(this,arguments);EconomyUI.boot();return r;};
const economyGlobal96=UI.openGlobal;UI.openGlobal=function(key){if(key==='ekonomi'){EconomyUI.open();return;}return economyGlobal96.apply(this,arguments);};
const economyAct96=UI.act;UI.act=function(action,x,el){
 if(action==='ecoPick'&&EconomyLedger.keys.includes(x)){EconomyUI.resource=x;EconomyUI.open();return;}
 if(action==='ecoFilter'&&['all','selected','loss','soz'].includes(x)){const y=$('economyScroll')?.scrollTop||0;EconomyUI.filter=x;EconomyUI.open();$('economyScroll').scrollTop=y;return;}
 if(action==='ecoSystem'){const sy=G.sys[+x];if(sy&&G.p.colonies.some(c=>c.s===sy.id)){this.act('closeDiplo');View.selSys=sy;View.panTo(sy.x,sy.y);this.tab('sistem');}return;}
 if(action==='ecoFleet'){const f=G.fleets.find(f=>f.id===+x&&f.e===G.p.id);if(f){this.act('closeDiplo');View.sel=f;View.panTo(f.x,f.y);this.tab('filo');}return;}
 if(action==='closeDiplo'&&$('economyScroll'))EconomyUI.scroll=$('economyScroll').scrollTop;
 return economyAct96.apply(this,arguments);
};
const economyImp96=UI.p_imp;UI.p_imp=function(){return '<button class="abtn" data-a="globalPane" data-x="ekonomi">📊 Ekonomi Merkezi · yedi kaynak ve gerçek stok değişimleri</button>'+economyImp96.apply(this,arguments);};
const economyTickUI96=UI.tick;UI.tick=function(){const result=economyTickUI96.apply(this,arguments);if(this.globalCur==='ekonomi'&&$('diploPane').classList.contains('show')&&$('economyScroll')&&EconomyUI.lastDay!==Math.floor(G.day))EconomyUI.open(false,true);return result;};
// 96C regression: the economy workspace has a higher layer than ordinary
// modals. Yield its surface before an inbox/trade confirmation is opened.
const economyModal96C=UI.openModal;UI.openModal=function(){
 if(this.globalCur==='ekonomi'&&$('diploPane').classList.contains('show')&&$('economyScroll')){
  EconomyUI.scroll=$('economyScroll').scrollTop;this.act('closeDiplo');
 }
 return economyModal96C.apply(this,arguments);
};
EconomyLedger.install();

/* BETA-BOARD.2: own-colony presentation. All yields come from colonyOutput's
   existing trace; empire-wide modifiers/shared costs are explicitly unallocated. */
const ColonyInfo={
 keys:['min','ene','yiy','ala','ara','etk','tuk'],
 read(fn){const keys=['_powAt','_powC','_pressAt','_press'],saved=G.emps.map(e=>keys.map(k=>[k,Object.hasOwn(e,k),e[k]]));try{return fn();}finally{G.emps.forEach((e,i)=>saved[i].forEach(([k,has,v])=>{if(has)e[k]=v;else delete e[k];}));}},
 economy(e,s,p,detail=true){
  if(!e||p?.owner!==e.id||!p.col)return null;
  const rows=[],trace={colony(sys,pl,o){let prior={...o};return label=>{const delta={};for(const k of ColonyInfo.keys)delta[k]=(o[k]||0)-(prior[k]||0);rows.push({label,delta});prior={...o};};}};
  const {o,use}=colonyOutput(e,s,p,detail?trace:null),maintenance=Object.entries(p.col.b).reduce((n,[k,v])=>n+(BUILDINGS[k]?.up||0)*v*1.6,0);
  const net=Object.fromEntries(this.keys.map(k=>[k,(o[k]||0)-(use[k]||0)-(k==='ene'?maintenance:0)]));
  const buildings=(detail?Object.entries(p.col.b):[]).filter(([k,n])=>n&&BUILDINGS[k]).map(([k,n])=>{const b=BUILDINGS[k],r=rows.find(r=>r.label==='Bina üretimi: '+b.n);return {key:k,name:b.n,count:n,production:r?.delta||{},input:Object.fromEntries(Object.entries(b.u||{}).map(([r,v])=>[r,v*n*colonyStaffing(p.col)])),maintenance:(b.up||0)*n*1.6,effects:b.d||''};});
  return {production:o,input:use,maintenance,net,buildings,rows,scope:'Yerel koloni neti: üretim − bina girdileri − bina enerji bakımı. Devlet çarpanları, nüfus tüketimi, donanma, yönetim ve ortak gelir/giderler ayrıca devlet bilançosundadır; kolonilere keyfî dağıtılmaz.'};
 },
 known(e,s,p){return !!(e&&s&&p&&(p.owner===e.id||s.surv.includes(e.id)&&this.read(()=>humanVisionContext(e).visible.has(s.id))));},
 colonize(e,s,p){return this.read(()=>{
  if(!this.known(e,s,p))return {allowed:false,why:['Tarama veya canlı görüş bilgisi yetersiz']};
  const why=[];if(p.shattered)why.push('Parçalanmış dünya');if(p.owner>=0)why.push('Gezegen zaten sahipli');
  const hab=habOf(e,p);if(hab<35)why.push('Yaşanabilirlik %35 altında');if(s.owner>=0&&s.owner!==e.id)why.push('Yabancı sistem hâkimiyeti');
  const claim=claimOf(s);if(claim>=0&&claim!==e.id&&!e.war[claim])why.push('Başka devletin barış zamanı sistem hakkı');
  const ships=G.fleets.filter(f=>f.e===e.id&&fleetHasRole(f,'koloni'));if(!ships.length)why.push('Koloni gemisi yok');else if(!ships.some(f=>f.sys===s.id&&!f.mv))why.push('Koloni gemisi henüz bu sistemde değil');
  return {allowed:canColonize(e,s,p),hab,ship:ships.some(f=>f.sys===s.id&&!f.mv),why,cost:'Kolonileştirme anında ayrı kaynak bedeli yok; mevcut koloni gemisi tüketilir. Gemi üretim bedeli ayrıdır.'};
 });},
 rebellion(e,s,p,systemCount=null){
  if(!e||p?.owner!==e.id||!p.col)return null;const c=p.col,small=(systemCount??G.sys.filter(s=>s.owner===e.id).length)<SECESSION_SIZE;
  const reasons=[];if(e.home===s.id)reasons.push('Anavatan ayrılmaz');if(p.martial_law>0||p.recent_conquest>0)reasons.push('Fetih/sıkıyönetim koruması; sayaç ayda 2 azalır');if(small&&!c.unrest)reasons.push('Küçük devlet: doğal ayrılık işlemez');
  const rising=!reasons.length&&c.stab<SECESSION_STAB,factors=[];
  if(e.crisis)factors.push('Kaynak krizi istikrar hedefini 22 düşürür');if(e.shortage&&!hasPerk(e,'faith'))factors.push('Tüketim malı kıtlığı');if(c.unrest||c.incited>(G.memAge||0))factors.push('Yerel huzursuzluk; kaynağı bu görünümde açıklanmaz');if(c.scorched)factors.push('Bombardıman izleri');if(c.bombed>=(G.memAge||0)&&c.bombed)factors.push('Bombardıman toparlanmayı engelleyebilir');
  return {stability:c.stab,counter:c.secede||0,limit:SECESSION_LIMIT,rising,reasons,factors,advice:'Haritadaki ! devam eden ayrılık sayacını gösterir. İstikrarı 40 ve üzerine çıkar; kaynak krizini ve tüketim malı kıtlığını gider. Koruma koşulları yoksa sağlıklı ayda sayaç 2 azalır. Bu kesin isyan tarihi değildir.'};
 },
 conquest(e,s,p){
  if(!this.known(e,s,p)||!p.col)return null;
  const own=G.fleets.filter(f=>f.e===e.id&&f.sys===s.id&&!f.mv),armed=own.some(isArmed),ground=own.reduce((n,f)=>n+(isTransport(f)?groundPower(f):0),0),war=!!e.war[p.owner],shield=p.col.shield||0,blockers=[];
  if(!war)blockers.push('Gezegen sahibiyle savaş yok');if(!armed&&!ground)blockers.push('Sistemde askerî filo veya kara ordusu yok');if(shield>5)blockers.push('Kalkan 5 üstünde; kara çıkarması engelli');if(!ground)blockers.push('Kara ordusu yok; yalnız bombardıman yolu mümkün');
  const contested=G.fleets.some(f=>f.e!==e.id&&e.war[f.e]&&f.sys===s.id&&!f.mv&&isArmed(f));if(contested)blockers.push('Yörüngede görülebilen düşman askerî gücü var');
  return {war,armed,ground,shield,garrison:p.col.garrison||0,siege:p.col.siege??null,contested,blockers,eta:null,mode:war&&ground&&shield<=5?'Motorun aylık yüzey savaşı koşulları mevcut':war&&armed?'Bombardıman koşulları mevcut':'Aktif fetih koşulu yok',note:'Taarruz ordusu çıkarma koşulunda motor tarafından otomatik uygulanır; ayrı istila emri yok. Yalnız bombardımanda kalkan ve garnizon sıfır kalırsa 6 aylık kuşatma gerekir. Kesin ETA bilinmiyor.'};
 }
};
const ColonyUI={sort:'name',reverse:false,selected:null,details:false,
 vector(o){return ColonyInfo.keys.filter(k=>Math.abs(o[k]||0)>1e-8).map(k=>`<span class="${o[k]<0?'n':'p'}">${RES[k].ico} ${EconomyUI.signed(o[k])}</span>`).join(' · ')||'0';},
 rows(detail=false){const e=G.p,count=G.sys.filter(s=>s.owner===e.id).length;return e.colonies.map(c=>{const s=G.sys[c.s],p=s?.planets[c.p];if(!p?.col||p.owner!==e.id)return null;return {s,p,id:s.id+':'+p.i,econ:ColonyInfo.economy(e,s,p,detail),risk:ColonyInfo.rebellion(e,s,p,count)};}).filter(Boolean);},
 html(){let rows=this.rows();const value=r=>this.sort==='name'?(r.p.col.name||r.p.name):this.sort==='pop'?r.p.col.pop:this.sort==='stab'?r.p.col.stab:this.sort==='build'?(r.p.col.q||[]).length:r.econ.net[this.sort]||0;
  rows.sort((a,b)=>{const x=value(a),y=value(b),n=typeof x==='string'?x.localeCompare(y,'tr'):x-y;return (this.reverse?-1:1)*n||a.s.id-b.s.id||a.p.i-b.p.i;});
  let h='<div class="dpBox"><div class="dpHd"><span>GEZEGENLER / HABİTATLAR · '+rows.length+'</span><button class="riX" data-a="closeDiplo">✕</button></div><div class="dpBody"><div class="mini">Yerel koloni neti; devletin ortak giderleri ve genel çarpanları ayrı bilançodadır. İnşa bedeli aylık gider değildir. Sağdaki yönetim paneli açık kalır.</div><div class="colonySort">';
  for(const [k,n]of Object.entries({name:'Ad',pop:'Nüfus',stab:'İstikrar',build:'İnşa',min:'Maden',ene:'Enerji',ala:'Alaşım',ara:'Bilim',yiy:'Gıda',tuk:'Tüketim',etk:'Etki'}))h+=`<button class="abtn" data-a="colonySort" data-x="${k}">${n}${k===this.sort?(this.reverse?' ▾':' ▴'):''}</button>`;
  h+='</div><div id="colonyTable" class="colonyTable"><table><thead><tr><th>Koloni / Tür</th><th>Nüfus</th><th>İstikrar</th><th>İnşa / Otomasyon</th><th>Yerel aylık net</th></tr></thead><tbody>';
  for(const r of rows){const c=r.p.col,ds=directiveStatus(G.p,c);h+=`<tr class="${this.selected===r.id?'selected':''}"><td><button data-a="colonySelect" data-x="${r.id}">${esc(c.name||r.p.name)}</button><small>${esc(PLANETS[r.p.t].n)}${r.p.hab?' · Habitat':''}</small><button data-a="colonyMap" data-x="${r.id}">⌖ Göster</button></td><td>${c.pop.toFixed(1)}</td><td>${Math.round(c.stab)}${r.risk.rising?' ⚠ '+r.risk.counter+'/'+r.risk.limit:''}</td><td>${c.q?.length?esc(BUILDINGS[c.q[0].key??c.q[0].k]?.n||(c.q[0].key??c.q[0].k)||'İnşa sürüyor')+' · '+c.q.length:'Boş'}<small>${c.auto?'AÇIK · '+esc(ds.text||ds.why||(ds.bina?'Sıradaki: '+BUILDINGS[ds.bina].n:'Otomatik')):'KAPALI · Manuel'}</small></td><td>${this.vector(r.econ.net)}</td></tr>`;}
  h+='</tbody></table></div><button class="abtn" data-a="colonyDetails">'+(this.details?'EKONOMİ AYRINTISINI GİZLE':'SEÇİLİ KOLONİ EKONOMİSİ')+'</button>';
  const selected=rows.find(r=>r.id===this.selected);if(this.details&&selected){const q=ColonyInfo.economy(G.p,selected.s,selected.p);h+='<section class="box"><b>'+esc(selected.p.name)+' · GERÇEK YEREL ÜRETİM</b><p>'+this.vector(q.production)+'</p><p>Bina girdileri: '+this.vector(Object.fromEntries(Object.entries(q.input).map(([k,n])=>[k,-n])))+' · Enerji bakımı −'+EconomyUI.number(q.maintenance)+'</p><p class="mini">'+esc(q.scope)+'</p>';
   for(const b of q.buildings)h+='<details><summary>'+esc(b.name)+' ×'+b.count+'</summary><p>Çıplak bina üretimi (sonraki çarpanlar hariç): '+this.vector(b.production)+'</p><p>Girdi: '+this.vector(Object.fromEntries(Object.entries(b.input).map(([k,n])=>[k,-n])))+' · Enerji bakımı −'+EconomyUI.number(b.maintenance)+'</p><p>'+esc(b.effects)+'</p></details>';
   h+='<details><summary>Motor çarpan adımları</summary>'+q.rows.map(r=>'<p>'+esc(r.label)+': '+this.vector(r.delta)+'</p>').join('')+'</details></section>';}
  return h+'</div></div>';
 },
 layout(){const p=$('diploPane');if(!p.classList.contains('colonyWorkspace')||p._surfaceKey!=='colony-workspace')return;const side=$('sidebar'),right=side.classList.contains('off')?innerWidth:side.getBoundingClientRect().left,z=UI.getUIScale().effective/100;p.style.width=Math.max(1,Math.min(620,(right-12)/z))+'px';},
 open(){this.minimized=false;document.getElementById('colonyRestoreChip')?.remove();const p=$('diploPane');p.classList.add('colonyWorkspace');UI.surfaceReplace(p,this.html(),'colony-workspace');p.classList.add('show');this.layout();if(this.savedScroll!==undefined)requestAnimationFrame(()=>{const t=$('colonyTable');if(t)t.scrollTop=this.savedScroll;});},
 refresh(){const p=$('diploPane');this.layout();if(p.classList.contains('show')&&p.classList.contains('colonyWorkspace')&&p._surfaceKey==='colony-workspace')UI.surfaceRender(p,this.html(),'colony-workspace',true);},
 act(a,x){if(a==='colonies'){this.open();return true;}if(!['colonySelect','colonyMap','colonySort','colonyDetails'].includes(a))return false;
  if(a==='colonySort'){if(['name','pop','stab','build',...ColonyInfo.keys].includes(x)){this.reverse=this.sort===x?!this.reverse:false;this.sort=x;}}
  else if(a==='colonyDetails')this.details=!this.details;
  else{const[sid,pid]=String(x).split(':').map(Number),s=G.sys[sid],p=s?.planets[pid];if(!p?.col||p.owner!==G.p.id)return true;this.selected=x;View.sel=null;View.selSys=s;UI.tab('sistem');for(const pl of s.planets)if(pl.col){const key=sid+':'+pl.i;if(pl.i===pid)UI.planetFolds().delete(key);else UI.planetFolds().add(key);}UI.refresh();if(a==='colonyMap'){View.center(s.x,s.y);UI.pulse(s);this.minimize();}requestAnimationFrame(()=>document.querySelector('[data-colony-planet="'+x+'"]')?.scrollIntoView({block:'nearest'}));}
  this.refresh();return true;
 },
 minimize(){this.savedScroll=$('colonyTable')?.scrollTop||0;this.minimized=true;$('diploPane').classList.remove('show');let chip=document.getElementById('colonyRestoreChip');if(!chip){chip=document.createElement('button');chip.id='colonyRestoreChip';chip.className='abtn';chip.dataset.a='colonies';document.getElementById('game').appendChild(chip);}chip.textContent='🌍 Gezegenler / Habitatlar · '+this.rows().length;},
 stabilityNote(e,s,p){if(!p.col||p.owner!==e.id)return '';const target=ColonyInfo.read(()=>colonyStabilityTarget(e,s,p)),r=ColonyInfo.rebellion(e,s,p);let text='';if(target<p.col.stab)text='⚠ İstikrar düşüyor: '+(r.factors.slice(0,3).join(' · ')||'Mevcut istikrar hedefi '+Math.round(target));else if(p.col.stab<40)text='⚠ Düşük istikrar'+(r.factors.length?': '+r.factors.slice(0,3).join(' · '):' · Hedef '+Math.round(target));return '<div class="stabilityNote mini">'+esc(text)+'</div><button class="sBtn" data-a="crisisManage" data-x="'+s.id+':'+p.i+'">İç istikrar · Ayrıntılar / önlemler</button>';},
 planet(e,s,p){if(!ColonyInfo.known(e,s,p)||p.col&&p.owner===e.id)return '';
  if(!p.col){const q=ColonyInfo.colonize(e,s,p);return '<div class="mini colonyAccess">'+esc(q.allowed&&!q.why.length?'Kolonileştirilebilir':'Kolonileştirilemiyor: '+(q.why[0]||'Motor koşulları sağlanmıyor'))+'</div>';}
  const q=ColonyInfo.conquest(e,s,p);if(!q)return '';return '<details class="colonyExplanation"><summary>'+esc(q.war&&q.siege?'Kuşatma sürüyor · '+q.siege+'/6':'Fetih engeli: '+(q.blockers[0]||q.mode))+'</summary><p>Kalkan '+q.shield+' · Garnizon '+q.garrison+' · '+esc(q.blockers.join(' · '))+'</p><p>'+esc(q.note)+'</p></details>';
 }
};

const InternalUI={serial:0,
 open(sid,pid){const e=G.p,s=G.sys[sid],p=s?.planets[pid];if(!p?.col||p.owner!==e.id)return;const r=ColonyInfo.rebellion(e,s,p),trace=[],target=ColonyInfo.read(()=>colonyStabilityTarget(e,s,p,false,trace));let h='<div class="mhd">'+esc(p.col.name||p.name)+' · İÇ İSTİKRAR</div><div class="mbd"><p>İstikrar '+Math.round(p.col.stab)+'/100 · gerçek hedef '+Math.round(target)+' · Ayrılık '+(p.col.secede||0)+'/30</p><p>'+esc(r.reasons.join(' · ')||'Normal eşik 40; düşük istikrarda ayda +1, sağlıklı işlenen ayda −2. Kesin kopuş tarihi değildir.')+'</p><p>'+esc(r.factors.join(' · ')||'Bilinen özel baskı yok')+'</p><p>Mevcut yollar: kaynak ve tüketim malı krizini gider; Birlik Ritüelleri teknolojisini ve istikrar sağlayan valiyi değerlendir. Dosyalardaki şüphe için derin soruşturma kullan. Sıkıyönetim/fetih koruması varsa sayaç ayda 2 azalır; mevcut sıkıyönetim üretimi yarıya indirir.</p>';
 h+='<div class="box"><b>Gerçek hedefin bileşenleri</b>'+trace.filter(r=>r.delta).map(r=>'<p>'+esc(r.label)+' · '+sgn(r.delta)+'</p>').join('')+'</div>';
 for(const[k,d]of Object.entries(INTERNAL_POLICIES)){const q=internalPolicyQuote(e,s,p,k);h+='<div class="box"><b>'+d.n+'</b><p>'+d.d+'</p><p>Bedel: '+Object.entries(d.cost).map(([r,v])=>v+' '+RES[r].n).join(' · ')+' · bekleme '+d.cooldown+' gün</p><button class="abtn" data-a="internalPolicyAsk" data-x="'+sid+':'+pid+':'+k+'">ÖNİZLE</button><p>'+esc(q.ok?'Koşullar uygun; onayda yeniden doğrulanır':q.why)+'</p></div>';}
 UI.openModal(h+'<button class="abtn" data-a="internalColonyGo" data-x="'+sid+':'+pid+'">GEZEGENE / HARİTAYA GİT</button><button class="abtn" data-a="closem">KAPAT</button></div>','sci liveWorld');},
 risks(){const r=internalRiskSummary(G.p);let h='<div class="mhd">İÇ İSTİKRAR · ERKEN UYARI</div><div class="mbd"><h3>KOLONİ AYRILIKÇILIĞI</h3>';for(const c of r.colonies)h+='<div class="box"><b>'+esc(c.name)+' · '+c.stage+'</b><p>İstikrar '+Math.round(c.stability)+' · '+c.counter+'/30 · '+c.direction+'</p><button class="abtn" data-a="crisisManage" data-x="'+c.system+':'+c.planet+'">KOLONİ / ÖNLEMLER</button></div>';if(!r.colonies.length)h+='<p>Devam eden yerel ayrılık sayacı yok.</p>';
 h+='<h3>İDEOLOJİK BÖLÜNME</h3><p>Ortalama istikrar '+Math.round(r.schism.average)+' · sayaç '+r.schism.counter+'/48 · 25 altında '+r.schism.low+' koloni. En az 4 sistem gerekir; düşük ortalamada +1 ve mevcut dış baskı hızlandırması, toparlanmada −2. Koloni ayrılığından ayrı motordur.</p><h3>VASAL BAĞIMSIZLIĞI</h3>';
 for(const v of r.subjects)h+='<div class="box"><b>'+esc(v.name)+'</b><p>Öfke '+Math.round(v.anger)+' · sadakat '+Math.round(v.loyalty)+'</p><p>'+esc(v.note)+'</p><button class="abtn" data-a="openDiplo" data-x="'+v.id+'">SÖZLEŞME / DİPLOMASİ</button></div>';if(r.ownVassal)h+='<p>Kendi vasal durumun: öfke '+Math.round(r.ownVassal.anger)+' · sadakat '+Math.round(r.ownVassal.loyalty)+'</p>';UI.openModal(h+'<button class="abtn" data-a="closem">KAPAT</button></div>','sci liveWorld');},
 request(sid,pid,kind){const s=G.sys[sid],p=s?.planets[pid],q=internalPolicyQuote(G.p,s,p,kind);this.preview(sid,pid,kind,q);},
 preview(sid,pid,kind,q){if(!q.ok){say(q.why);return;}const token=String(++this.serial);UI.openModal('<div class="mhd">'+INTERNAL_POLICIES[kind].n+' · SON ONAY</div><div class="mbd"><p>'+esc(q.description)+'</p><p>'+Object.entries(q.cost).map(([r,v])=>v+' '+RES[r].n).join(' · ')+'</p><p>Etki '+q.days+' gün · tekrar bekleme '+q.cooldown+' gün. Kesin isyan engeli değildir.</p><button class="abtn pri" data-a="internalPolicyGo" data-x="'+token+'">ONAYLA</button><button class="abtn" data-a="closem">VAZGEÇ</button></div>','sci');UI._riskDecision={sid,pid,kind,stamp:q.stamp,token};},
 commit(token){const d=UI._riskDecision;if(!d||d.token!==token)return;UI._riskDecision=null;const s=G.sys[d.sid],p=s?.planets[d.pid];let r;if(globalThis.MP1Host?.started)r=MP1Host.host.local({kind:'internalPolicy',sys:d.sid,planet:d.pid,policy:d.kind,stamp:d.stamp});else r=applyInternalPolicy(G.p,s,p,d.kind,d.stamp);say(r.ok?'Müdahale uygulandı':r.why||r.code);UI.closeModal();UI.refresh();}
};
const internalAct=UI.act;UI.act=function(a,x,el){if(a==='internalColonyGo'){this.closeModal();this.act('colonyMap',x);return;}if(a==='internalRisk'){InternalUI.risks();return;}if(a==='crisisManage'){const[s,p]=String(x).split(':').map(Number);InternalUI.open(s,p);return;}if(a==='internalPolicyAsk'){const[s,p,k]=String(x).split(':');InternalUI.request(+s,+p,k);return;}if(a==='internalPolicyGo'){InternalUI.commit(String(x));return;}return internalAct.call(this,a,x,el);};
const internalPlanet=ColonyUI.planet;ColonyUI.planet=function(e,s,p){return internalPlanet.call(this,e,s,p)+(p.owner===e.id&&p.col?'<button class="abtn" data-a="crisisManage" data-x="'+s.id+':'+p.i+'">⚠ İÇ İSTİKRAR / MÜDAHALELER</button>':'');};
/* Reuse the existing inbox and result preferences. The canonical warning is
   its private news record; showing a card never applies a political decision. */
UI.internalCards=function(){if(this._internalCardBusy||!G.p||!G.news)return;const risk=internalRiskSummary(G.p),me=globalThis.MP1Join?.empireId,local=id=>Number.isInteger(me)?id===me?0:id===0?me:id:id;G.inbox=(G.inbox||[]).filter(n=>n.kind!=='internalrisk'||n.data?.type==='secession'&&G.sys[n.data.system]?.planets[n.data.planet]?.owner===G.p.id&&G.sys[n.data.system].planets[n.data.planet].col?.secede>0||n.data?.type==='schism'&&risk.schism.counter>0||n.data?.type==='vassal'&&(risk.subjects.some(v=>v.id===local(n.data.subject))||local(n.data.subject)===G.p.id&&risk.ownVassal?.anger>=50));const sig=G.news.records.length+':'+G.news.records.at(-1)?.key;if(this._internalWorld===G.emps&&this._internalSig===sig)return;this._internalWorld=G.emps;this._internalSig=sig;this._internalCardBusy=true;try{const latest=new Set();for(const r of G.news.records.slice().reverse()){if(!/^(internal-(secession|schism|vassal)|secession):/.test(r.key))continue;const normalized=r.key.replace(/^internal-/,''),group=normalized.split(':').slice(0,normalized.startsWith('secession:')?4:3).join(':');if(latest.has(group)){r.read=true;continue;}latest.add(group);if(r.read||this.fedResultSeen('internal:'+r.key))continue;r.read=true;this.notify({kind:'internalrisk',key:r.key,data:{type:normalized.split(':')[0],system:r.system?.id,planet:r.planet?.id,subject:+normalized.split(':')[2]},ico:'⚠',pause:false,title:r.title,sub:r.text});if(latest.size>=12)break;}}finally{this._internalCardBusy=false;}};
const internalTick=UI.tick;UI.tick=function(){const r=internalTick.apply(this,arguments);this.internalCards();return r;};

/* Galaktik Banka. Form taslağı yereldir; bütün emirler ortak cultureCommand kapısından geçer. */
const BANK_TABS={directory:'Dizin',own:'Bankam',offers:'Başvurular',loans:'Krediler',archive:'Geçmiş'};
const BANK_LABEL={reserve:'Anapara rezervde',principal:'Anapara yolda',partial:'Kısmi teslim · yeni rıza gerekli',returning:'Kısmi mal geri yolda',
 active:'Etkin',paid:'Ödendi',forgiven:'Affedildi',cancelled:'İptal',lost:'Anapara kayboldu',returned:'Kısmi mal geri sevk edildi',eliminated:'Taraf elendi'};
const BANK_VIEW_ACTIONS=['bankOpen','bankTab','bankDraft','bankPage','bankReview','bankSend','bankAction','bankSite'];
const bankAction=(label,op,...args)=>`<button class="abtn" data-a="bankAction" data-x="${[op,...args].join(':')}">${esc(label)}</button>`;
const bankField=(label,k,input)=>`<label class="bankField">${label}${input.replace(' data-bank ', ' data-bank="'+k+'" ')}</label>`;
const bankNumber=(label,k,n,min=1,max=1000000)=>bankField(label,k,`<input data-bank type="number" min="${min}" max="${max}" step="1" value="${n}">`);
const bankSelect=(label,k,items,value)=>bankField(label,k,`<select data-bank >${items.map(([v,t])=>`<option value="${esc(String(v))}" ${String(v)===String(value)?'selected':''}>${esc(String(t))}</option>`).join('')}</select>`);
const bankGoods=()=>Commerce.cargoResources().map(r=>[r,RES[r].n]);
const bankSend=(s,op)=>`<button class="abtn pri" data-a="bankSend" data-x="${op}">${esc(s)}</button>`;
const bankCard=(title,body)=>`<article class="box bankCard"><div class="bt">${esc(title)}</div>${body}</article>`;
const BankUI={
 current:'directory',page:0,notice:'',draft:null,confirmation:null,day:-1,
 own(e){
  const b=bankSelf(e),why=b?.why??GalacticBank.status(e,b),goods=bankGoods();
  if(!b){
   if(!cultureHas(e,'ET3'))return bankCard('Galaktik Banka','<p>Kurmak için Ticaret Tahkimi (ET3) tamamlanmalı. Kredi istemek için banka gerekmez.</p><button class="abtn" data-a="cultureOpen" data-x="ET3">Ticaret Tahkimi</button>');
   const sites=Commerce.terminals(e).filter(id=>G.sys[id].owner===e.id);
   return bankCard('Galaktik Banka kur','<p>Kendi ticaret limanında ortak inşaat kuyruğunu kullan. Taban 280 Mineral, 60 Alaşım, 9 ay.</p>'+
    (sites.map(id=>`<button class="abtn" data-a="bankSite" data-x="${id}">${esc(G.sys[id].name)} · Yapı kataloğu</button>`).join('')||'<p>Geçerli liman bulunamadı.</p>'));
  }
  const rows=Object.entries(b.cash).map(([r,n])=>`<span>${RES[r].n} <b>${bankFormat(n)}</b></span>`).join(' · ');
  let out=bankCard(G.sys[b.s].name+' · '+(b.open&&!why?'Başvuru açık':'Başvuru kapalı'),`<p>${esc(why||'Tesis çalışıyor')} · ${b.loans.filter(bankLive).length} / ${BANK_LIMIT.live} canlı kredi</p>
   <p>Serbest hazine · ${rows||'Boş'}</p><p>Tahsis ana stoktan düşer. Yalnız serbest bakiye çekilebilir.</p>
   <div class="bankForm">${bankSelect('Mal','r',goods,'min')}${bankNumber('Tam birim','n',100)}${why?'':bankSend('Sermaye ayır','fund')}${bankSend('Hazineyi çek','pull')}</div>
   ${!why?bankAction(b.open?'Başvuruyu kapat':'Başvuruyu aç','banka_acik',b.open?0:1):''}`);
  if(why)return out;
  const products=Object.entries(b.products);
  out+=bankCard('Kredi ürünleri',products.map(([r,[min,max,rate,months,budget]])=>`<div class="bankRow">${RES[r].n} · ${min}–${max} · %${rate} · ${months} ay · bütçe ${budget}
    ${bankAction('Ürünü kaldır','banka_urun',r,0,0,0,0,0)}</div>`).join('')+
   `<div class="bankForm">${bankSelect('Mal','r',goods,'min')}${bankNumber('En az','min',1,1,100)}${bankNumber('En çok','max',30,1,100)}
    ${bankSelect('Toplam faiz','rate',BANK_INTEREST.map(n=>[n,'%'+n]),10)}${bankSelect('En uzun vade','months',BANK_MONTHS.map(n=>[n,n+' ay']),12)}
    ${bankNumber('Portföy bütçesi','budget',200)}${bankSend('Ürünü kaydet','product')}</div>`);
  const contacts=cultureContacts(e).filter(o=>Commerce.knownTerminals(e,o).length);
  if(contacts.length&&products.length)out+=bankCard('Özel kredi teklifi',contacts.map(o=>
   `<button class="abtn" data-a="bankDraft" data-x="${o.id}:1:${products[0][0]}">${esc(o.name)}</button>`).join(''));
  return out;
 },
 list(e){
  const list=GalacticBank.directory(e);
  return this.pages(list,b=>bankCard(G.emps[b.by].name+' · '+G.sys[b.s].name,Object.entries(b.products).map(([r,p])=>
   `<div class="bankRow"><span>${RES[r].n} · ${p[0]}–${p[1]} · %${p[2]} · en çok ${p[3]} ay</span>
    <button class="abtn" data-a="bankDraft" data-x="${b.by}:0:${r}">Başvuru hazırla</button></div>`).join('')),'Bilinen açık banka yok.');
 },
 pages(rows,render,empty){
  if(!rows.length)return '<p>'+esc(empty)+'</p>';
  const last=Math.ceil(rows.length/6)-1,page=clamp(this.page,0,last);
  return rows.slice(page*6,page*6+6).map(render).join('')+(last?`<div class="cuActs">
   <button class="abtn" data-a="bankPage" data-x="${page-1}" ${page===0?'disabled':''}>Önceki</button><b>${page+1} / ${last+1}</b>
   <button class="abtn" data-a="bankPage" data-x="${page+1}" ${page===last?'disabled':''}>Sonraki</button></div>`:'');
 },
 form(e,d){
  const o=G.emps[d.by],account=bankSelf(e),publicRow=GalacticBank.directory(e).find(b=>b.by===d.by);
  const products=d.direction===1?account?.products:publicRow?.products,r=d.r,p=products?.[r];
  const ports=d.direction===1?Commerce.knownTerminals(e,o):Commerce.terminals(e);
  if(!o||!p||!ports.length)return bankCard('Kredi başvurusu','<p>Seçilen ürün, bilinen liman veya rota yok.</p>');
  const planOptions=BANK_MONTHS.filter(n=>n<=p[3]).flatMap(n=>[[n,n+' ay · tek vade'],[100+n,n+' ay · 3 taksit']]);
  return bankCard(d.edit?'Kredi şartlarını güncelle':d.counter?'Karşı teklif':o.name+' · '+RES[r].n,`<p>Anapara tam varışta kullanılabilir; kısmi varış için ayrı imza gerekir. Eski sürüme dönüş için banka öncesi kayıt sakla.</p>
   <div class="bankForm">${bankNumber('Anapara · '+RES[r].n,'n',d.n??p[0],p[0],p[1])}
   ${bankSelect('Ödeme malı','pay',bankGoods(),d.pay??r)}${bankSelect('Vade planı','plan',planOptions,d.plan??p[3])}
   ${bankSelect('Sabit toplam faiz','rate',(d.direction===1?BANK_INTEREST:[p[2]]).map(n=>[n,'%'+n]),d.rate??p[2])}
   ${bankSelect('Borçlu limanı','port',ports.map(id=>[id,G.sys[id].name]),d.port??ports[0])}
   <button class="abtn pri" data-a="bankReview">Şartları incele</button></div>`);
 },
 offers(e){
  const incoming=GalacticBank.incoming(e);
  const own=cultureOps(e).filter(w=>w.t==='banka_kredi'||w.t==='banka_duzenle');
  return this.pages([...incoming.map(r=>({incoming:r})),...own.map(w=>({own:w}))],x=>{
   if(x.incoming){const r=x.incoming,rev=r.rev||0,p=r.direction===0?r:null;
    return bankCard(r.direction===undefined?'Kredi şartları · '+G.emps[r.by]?.name:'Kredi başvurusu · '+G.emps[r.by]?.name,`<p>${esc(r.x)} · ${Math.max(0,Math.ceil(r.end-G.day))} gün</p>`+
     bankAction('Kabul et','yanit',r.by,r.u,1,rev)+bankAction('Reddet','yanit',r.by,r.u,0,rev)+
     (p?`<button class="abtn" data-a="bankDraft" data-x="${r.by}:1:${p.r}:counter:${r.u}:${rev}:${p.n}:${p.pay}:${p.rate}:${p.plan}:${p.port}">Karşı teklif</button>`:''));
   }
   const w=x.own,other=w.p[0];
   return bankCard('Gönderildi · '+G.emps[other]?.name,'<p>'+esc(w.t==='banka_kredi'?bankBrief(w):w.mode===0?'Vade uzatma':'Kısmi yeniden imza')+'</p>'+
    bankAction('Geri çek','geri_cek',w.u)+(w.t==='banka_kredi'?`<button class="abtn" data-a="bankDraft"
    data-x="${other}:${w.direction}:${w.r}:edit:${w.u}:${w.rev||0}:${w.n}:${w.pay}:${w.rate}:${w.plan}:${w.port}">Şartları düzenle</button>`:''));
  },'Açık kredi başvurusu yok.');
 },
 loans(e,archive=false){
  const all=[...(bankSelf(e)?.loans||[]).map(loan=>({by:e.id,loan})),...GalacticBank.debts(e)]
   .filter(({loan})=>bankLive(loan)!==archive).reverse();
  return this.pages(all,({by,loan:l})=>{
   const owner=by===e.id,other=owner?l.borrower:by,key=owner?'Alacak':'Borç',due=l.start!==undefined?GalacticBank.due(l,l.closed??G.day):null;
   const currency=RES[l.pay].n,team=G.emps[other]?.name||'Devlet';
   const status=l.status==='active'&&G.day>l.due?'Vade geçti · ceza uygulanmaz':BANK_LABEL[l.status];
   const terms=l.initial===undefined?l:{...l,n:l.flows.principal.received,nominal:l.initial};
   let lines=`<p>${esc(status)} · ${bankBrief(terms)}</p>`;
   if(due)lines+=`<p>Kalan ${bankFormat(due.total)} ${currency} · anapara ${l.p} · hak edilmiş faiz ${due.interest} · vade günü ${l.due}</p>`+
    (l.plan>=100?`<p>Üç taksit günleri ${[1,2,3].map(i=>l.start+Math.ceil((l.due-l.start)*i/3)).join(' · ')}. Son tutar gerçekleşen faiz ve teslimlere göre güncellenir.</p>`:'');
   if(l.job)lines+=`<p>${l.job.n} ${RES[l.job.r].n} · ${l.job.ship?'Yüklendi / yolda':'Rezervde'} ${esc(l.job.why||'')}</p>`+
    (l.job.ship?`<button class="abtn" data-a="commerceLocate" data-x="${l.job.ship}">Konvoyu izle</button>`:
     (l.job.kind==='principal'?owner:!owner)?bankAction('Yüklenmemiş rezervi iptal et','banka_yuk_iptal',by,l.id,l.rev):'');
   if(l.held)lines+=`<p>Harcanamaz kısmi teslim ${l.held} ${RES[l.r].n}</p>`+
    (l.returnRequested?'İade rotası bekleniyor':bankAction('Bu miktar için yeni imza iste','banka_duzenle',other,by,l.id,l.rev,l.held,1)+
     bankAction('Gerçek geri sevk iste','banka_iade',by,l.id,l.rev));
   if(l.status==='active'&&!l.job){
    const max=owner?due.total:Math.min(due.total,bankPacket(l.pay));
    lines+=`<div class="bankForm" data-loan="${by}:${l.id}:${l.rev}">${bankNumber(owner?'İndirim tutarı':'Ödeme tutarı', 'n',max,1,max)}
     ${bankSend(owner?'İndir / affet':'Fiziksel ödeme emri',owner?'forgive':'pay')}</div>`+
     [3,6,12].map(n=>l.due+n*30-l.start<=1080?bankAction(n+' ay uzatma öner','banka_duzenle',other,by,l.id,l.rev,n,0):'').join('')+
     (!owner?bankAction(l.autopay?'Otomatik ödemeyi kapat':'Otomatik taksit talimatı ver','banka_otomatik',by,l.id,l.rev,l.autopay?0:1):'');
   }
   const last=l.receipts.at(-1);
   if(last)lines+=`<details><summary>Makbuzlar (${l.receipts.length})</summary>${l.receipts.slice().reverse().map(r=>
    `<p>#${r.ship??r.seq} · ${bankFormat(r.done)}. gün · varan ${r.received} · kayıp ${r.lost} · iade ${r.back} ${RES[r.r].n} · ${esc(r.why)}</p>`).join('')}</details>`;
   return bankCard(key+' #'+l.id+' · '+team,lines);
  },archive?'Kapanmış kredi yok.':'Canlı kredi yok.');
 },
 render(automatic=false){
  const e=G.p,pane=$('diploPane'),tabs=Object.entries(BANK_TABS).map(([k,v])=>
   `<button class="gpTab ${k===this.current?'on':''}" data-a="bankTab" data-x="${k}">${v}</button>`).join('');
  let h=this.draft?this.form(e,this.draft):this.current==='own'?this.own(e):this.current==='offers'?this.offers(e):
   this.current==='loans'||this.current==='archive'?this.loans(e,this.current==='archive'):this.list(e);
  if(this.confirmation)h=bankCard('Kredi şartları',`<p>${esc(this.confirmation.text)}</p><p>Rezerv ancak geçerli iki imzayla bağlanır. Kayıp teslimden önce borç doğurmaz.</p>
   <button class="abtn pri" data-a="bankSend" data-x="confirm">Bu şartları gönder</button>`)+h;
  UI.globalCur=null;UI.surfaceRender(pane,`<section class="dpBox economyBox bankBox"><header class="dpHd"><span>🏦 BANKALAR / KREDİLER</span>
   <button class="riX" data-a="closeDiplo" aria-label="Bankayı kapat">✕</button></header><nav class="gpTabs">${tabs}</nav>
   <div class="dpBody" id="bankScroll">${this.notice?'<p class="cuWhy" role="status">'+esc(this.notice)+'</p>':''}${h}</div></section>`,'bank',automatic);
  pane.classList.add('show');this.day=Math.floor(G.day);
 },
 command(op,args){
  const key=JSON.stringify([op,args]),now=performance.now();
  if(this.last?.key===key&&now-this.last.at<700)return;
  this.last={key,at:now};
  const r=cultureCommand(G.p,op,args);
  this.notice=r.note||r.why||r.text||(r.ok?'Emir iletildi':'Emir reddedildi');
  if(r.ok){this.draft=null;this.confirmation=null;}
  this.render();
 },
 act(action,x,el){
  if(!cultureOn())return;
  if(action==='bankOpen'||action==='bankTab'){this.current=Object.hasOwn(BANK_TABS,x)?x:'directory';this.page=0;this.notice='';this.draft=null;this.confirmation=null;this.render();return;}
  if(action==='bankPage'){this.page=+x;this.render();return;}
  if(action==='bankSite'){const s=G.sys[+x];UI.act('closeDiplo');View.selSys=s;View.panTo(s.x,s.y);UI.tab('sistem');return;}
  if(action==='bankDraft'){
   const [by,dir,r,mode,u,rev,n,pay,rate,plan,port]=x.split(':');
   this.draft={by:+by,direction:+dir,r,...(mode?{[mode]:true,u:+u,rev:+rev,n:+n,pay,rate:+rate,plan:+plan,port:+port}:{})};
   this.notice='';this.confirmation=null;this.render();return;
  }
  if(action==='bankAction'){
   const [op,...args]=x.split(':');this.command(op,args.map(v=>/^\d+$/.test(v)?+v:v));return;
  }
  if(action==='bankSend'&&x==='confirm'&&this.confirmation){const {op,args}=this.confirmation;this.command(op,args);return;}
  const form=el?.closest('.bankForm');
  if(!form)return;
  const get=k=>form.querySelector('[data-bank="'+k+'"]')?.value;
  const n=+get('n'),r=get('r');
  if(action==='bankReview'){
   const d=this.draft;if(!d)return;
   Object.assign(d,{n,pay:get('pay'),rate:+get('rate'),plan:+get('plan'),port:+get('port')});
   const a=[d.by,d.direction,d.r,d.n,d.pay,d.rate,d.plan,d.port];
   const op=d.edit?'banka_revize':d.counter?'banka_karsi':'banka_kredi';
   const args=d.edit?[d.u,d.rev,...a.slice(2)]:d.counter?[d.by,d.u,d.rev,d.n,d.pay,d.rate,d.plan]:a;
   if(!bankTerms(d)){this.notice='Şartları ve miktarı kontrol et';this.render();return;}
   let description=bankBrief(d),gate='';
   if(!cultureMirror()){
    const q=cultureOpQuote(G.p,op,args);gate=q.why||'';
    if(q.ok)description=GalacticBank.viewPlan(G.p,{...d,p:[d.by]});
   }
   this.notice=gate;if(!gate)this.confirmation={op,args,text:description};this.render();return;
  }
  if(x==='fund'||x==='pull')this.command('banka_kasa',[x==='fund'?0:1,r,n]);
  else if(x==='product')this.command('banka_urun',[r,+get('min'),+get('max'),+get('rate'),+get('months'),+get('budget')]);
  else if(form.dataset.loan){
   const [by,id,rev]=form.dataset.loan.split(':').map(Number);
   this.command(x==='pay'?'banka_ode':'banka_af',x==='pay'?[by,id,rev,n]:[id,rev,n]);
  }
 }
};
const bankAct=UI.act,bankTick=UI.tick;
UI.act=function(a,x,el){if(BANK_VIEW_ACTIONS.includes(a))return BankUI.act(a,x,el);return bankAct.apply(this,arguments);};
UI.tick=function(){
 const value=bankTick.apply(this,arguments),pane=$('diploPane');
 if(cultureOn()&&pane?._surfaceKey==='bank'&&pane.classList.contains('show')&&!BankUI.draft&&
  !document.activeElement?.closest?.('.bankForm')&&(cultureMirror()||BankUI.day!==Math.floor(G.day)))BankUI.render(true);
 return value;
};
