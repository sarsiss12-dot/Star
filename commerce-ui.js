'use strict';
// 96A presentation follows the existing UI action delegation and 2D camera.
const CommerceUI={selected:null,hits:[],token:null,
 boot(){
  const host=$('outMap'),emp=$('outEmp');if(!host||!emp)return;
  if(!$('convoyToggle')){const b=document.createElement('button');b.id='convoyToggle';b.className='tool';b.dataset.a='convoyToggle';b.innerHTML='▱<span>Ticaret Konvoyları</span>';host.appendChild(b);}
  if(!$('commerceBtn')){const open=document.createElement('button');open.id='commerceBtn';open.className='tool';open.dataset.a='commerce';open.innerHTML='▱<span>Ticaret sözleşmeleri</span>';emp.appendChild(open);}
  this.buttons();
 },
 modal(html){UI.openModal(html);$('modal').classList.add('commerceHost');},
 buttons(){const b=$('convoyToggle');if(b){const on=Commerce.state().visible;b.setAttribute('aria-pressed',String(on));b.className='tool'+(on?' on':'');}},
 draw(g){this.hits=[];if(!Commerce.state().visible)return;let count=0;g.save();
  for(const c of Commerce.state().convoys){if(!Commerce.visible(c))continue;const p=View.w2s(c.x,c.y);if(p.x<-15||p.y<-15||p.x>View.vw+15||p.y>View.vh+15)continue;if(count++>=128)break;
   const blocks=(View._mapLabelBlocks||[]).concat(View._territoryLabels||[]),box=View.placeMapLabel(p.x-9,p.y+12,18,18,blocks);if(!box)continue;const x=box.x+9,y=box.y+9;g.strokeStyle=G.emps[c.e].col;g.fillStyle=c.id===this.selected?'#fff2ba':G.emps[c.e].col;g.lineWidth=1.5;
   g.beginPath();g.moveTo(x-6,y-3);g.lineTo(x+6,y-3);g.lineTo(x+3,y+4);g.lineTo(x-4,y+4);g.closePath();g.fill();g.stroke();g.fillRect(x-1,y-6,3,3);
   this.hits.push({x,y,id:c.id});View._mapLabelBlocks?.push({x:x-9,y:y-10,w:18,h:20});
   if(c.id===this.selected){g.setLineDash([3,5]);g.beginPath();c.route.forEach((sid,i)=>{const sy=G.sys[sid],q=View.w2s(sy.x,sy.y);if(i)g.lineTo(q.x,q.y);else g.moveTo(q.x,q.y);});g.stroke();g.setLineDash([]);}
  }g.restore();
 },
 hit(p){if(!Commerce.state().visible)return null;return this.hits.find(h=>Math.hypot(h.x-p.x,h.y-p.y)<16);},
 open(mode='contracts',id=null){
  const st=Commerce.state(),e=G.p,contracts=st.contracts.filter(c=>c.a===e.id||c.b===e.id),convoys=st.convoys.filter(c=>c.e===e.id||c.to===e.id),stats=Commerce.stats(e.id);let h=`<div class="mhd">TİCARET SÖZLEŞMELERİ <button class="riX" data-a="closem">✕</button></div><div class="mbd"><div class="mini">Genel ticaret anlaşması izin verir. Bu ekrandaki sözleşme gerçek yük taşır. Her iki yön çıkışta birlikte yüklenir, varışları ayrıdır. Bir yön kaybolursa diğer teslimat geri alınmaz.</div><div class="mft"><button class="ch" data-a="commerce">Sözleşmeler (${contracts.length})</button><button class="ch" data-a="commerceConvoys">Konvoylar (${convoys.filter(c=>!Commerce.terminal(c)).length})</button><button class="ch" data-a="commerceNew">Yeni sözleşme</button><button class="ch" data-a="commerceTransit">Liman izinleri (${this.transitPending()})</button></div>`;
  if(mode==='transit')h+=this.transitHtml(id);
  else if(mode==='convoys'){
   if(!convoys.length)h+='<div class="mini">Henüz konvoy yok; hayali geçmiş sefer oluşturulmaz.</div>';
   const rows=convoys.filter(c=>!Commerce.terminal(c)).concat(convoys.filter(c=>Commerce.terminal(c)).slice(-40).reverse());if(id){const selected=convoys.find(c=>c.id===+id);if(selected){const i=rows.indexOf(selected);if(i>=0)rows.splice(i,1);rows.unshift(selected);}}
   for(const c of rows){const eta=this.eta(c);h+=`<div class="box"><div class="bt"><button class="abtn" data-a="commerceConvoy" data-x="${c.id}">▱ #${c.id} · ${esc(Commerce.labels[c.status])}</button><b>${c.amount.toFixed(1)} ${RES[c.r].n}</b></div><div class="mini">${esc(G.sys[c.source]?.name||'?')} → ${esc(G.sys[c.target]?.name||'?')} · ${esc(G.emps[c.e]?.name||'?')}</div><div class="mini">Konum: ${esc(G.sys[c.at]?.name||'?')}${c.t>0?' · yolda':''} · ${eta} · ${esc(c.reason)}</div><details><summary>Güzergâh</summary>${esc(this.routeText(G.emps[c.e],G.emps[c.to],c.source,c.target,c.route))}</details><div class="mini">Yüklenen ${c.loaded.toFixed(1)} · Teslim ${c.delivered.toFixed(1)} · Kayıp ${c.lost.toFixed(1)}</div><button class="abtn" data-a="commerceLocate" data-x="${c.id}">Haritada göster</button></div>`;}
  }else{
   if(!contracts.length)h+='<div class="mini">Henüz kaynak sözleşmesi yok. Ticaret anlaşmalı bir devlet ve iki liman gerekir.</div>';
   for(const c of contracts.slice().reverse()){h+=`<div class="box"><div class="bt"><b>#${c.id} · ${esc(G.emps[c.a]?.name||'?')} ↔ ${esc(G.emps[c.b]?.name||'?')}</b><span>${esc(Commerce.labels[c.status])}</span></div>`;for(const l of c.legs)h+=`<div class="mini">${esc(G.emps[l.e]?.name||'?')} → ${esc(G.emps[l.to]?.name||'?')}: <b>${l.v.toFixed(1)} ${RES[l.r].n}/sefer</b> · ${esc(G.sys[l.source]?.name||'?')} → ${esc(G.sys[l.target]?.name||'?')}</div>`;h+=`<div class="mini">${c.once?'Tek sefer':c.legs[0].every+' günde bir'} · Kalan ${Math.max(0,Math.ceil((c.until-G.day)/30))} ay · Son teslimat ${c.lastDelivery===null?'—':'gün '+c.lastDelivery.toFixed(1)}</div><div class="mini">Teslim: ${this.amounts(c.delivered)} · Kayıp: ${this.amounts(c.lost)}</div><div class="mini">${esc(c.reason)}</div>${!Commerce.closed(c)?`<button class="abtn" data-a="commerceCancel" data-x="${c.id}">Yeni seferleri iptal et</button>`:''}<button class="abtn" data-a="commercePort" data-x="${c.legs[0].source}">Çıkış limanını göster</button></div>`;}
  }
  h+=`<div class="ph">GERÇEK TİCARET SONUÇLARI</div><div class="mini">Yüklenen: ${this.amounts(stats.loaded)}<br>Teslim gönderilen: ${this.amounts(stats.sent)}<br>Gerçek alınan: ${this.amounts(stats.received)}<br>Kayıp: ${this.amounts(stats.lost)} (imha: ${this.amounts(stats.destroyed)})</div><div class="mini">Liman/ağ üretim katkısı ayrıdır; teorik sefer geliri yoktur. Kaynak yalnız fiziksel varışta eklenir. Kapalı rota/liman en çok 180 gün beklenir; sonra taşınan yük kayıptır.</div></div><div class="mft"><button class="ch" data-a="closem">Kapat</button></div>`;
  this.modal(h);$('modal').classList.add('commerceHost');const box=$('modal').querySelector('.mbd');if(box)box.style.cssText='max-height:calc(100dvh - 110px);overflow-y:auto;overscroll-behavior:contain';this.token=G.sys;this.buttons();
  if(mode==='transit'){
   $('modal').querySelector('.mbox')?.classList.add('liveWorld');
   this.transitFocus=id;this.transitStamp=this.transitStateKey();
  }
  const renew=$('transitRenewBatch');
  if(renew){box.addEventListener('change',()=>this.updateRenewButton(box));}
 },
 updateRenewButton(box){
   const n=box.querySelectorAll('.renewOwner:checked').length;
   $('transitRenewCost').textContent='Seçilen izinler: '+n+' · Toplam '+(n*Commerce.transitPay)+' ◈';
   $('transitRenewBatch').disabled=!n||n>16||!portTransitTerm($('transitRenewTerm').value);
 },
 transitStateKey(){
  const me=G.p.id;
  return JSON.stringify([this.transitMine(),G.p.portTransit,G.emps.flatMap(o=>o.portTransit?.[me]>G.day?[[o.id,o.portTransit[me],Commerce.renewable(o.portTransit[me])]]:[])]);
 },
 refreshTransit(){
  const m=$('modal'),box=m.querySelector('.mbd');
  if(m.classList.contains('hidden')||!box?.querySelector('#transitPanel'))return;
  if(this.transitStamp===this.transitStateKey()){this.token=G.sys;return;}
  const scroll=box.scrollTop,selected=[...box.querySelectorAll('.renewOwner:checked')].map(input=>input.value);
  const term=$('transitRenewTerm')?.value,feedback=$('transitRenewResult')?.textContent;
  this.open('transit',this.transitFocus);
  const next=m.querySelector('.mbd');next.scrollTop=scroll;
  if(!$('transitRenewBatch'))return;
  for(const input of next.querySelectorAll('.renewOwner'))input.checked=selected.includes(input.value);
  $('transitRenewTerm').value=term||'';$('transitRenewResult').textContent=feedback||'';
  this.updateRenewButton(next);
 },
 /* TİCARET-SON-EKSİKLER.0: çok taraflı transit talepleri ve liman izinlerinin süresi. Kararlar yalnız oyuncunun kendi payı için. */
 transitMine(){const me=G.p.id;return Commerce.transitList().filter(t=>t.by===me||Commerce.transitParties(t).includes(me));},
 transitPending(){const me=G.p.id;return this.transitMine().filter(t=>t.st==='pending'&&t.votes[me]==='pending').length;},
 transitOrder(command,run){
  const host=typeof MP1Host!=='undefined'&&MP1Host.started&&MP1Host.host;
  if(!host)return run();
  const r=host.local(command);
  return r?.ok?{ok:true,...r.extra}:{ok:false,why:r?.detail?.join(' · ')||r?.code||'Host reddetti'};
 },
 termOptions(){return '<option value="">Süre seçin</option><option value="five">5 oyun yılı (1.800 gün)</option><option value="permanent">Süresiz (iptal edilebilir)</option>';},
 renewResult(r){
  const box=$('transitRenewResult');if(!box)return;
  box.textContent=r.ok?r.results.map(l=>(G.emps[l.owner]?.name||'?')+' · '+(l.ok?(Commerce.transitStates[l.st]||'Gönderildi'):(l.why||'Reddedildi'))).join(' | '):r.why;
 },
 transitHtml(focus){
  const me=G.p.id,nm=id=>esc((id===me||G.p.contact?.[id])&&G.emps[id]?.name||'Bilinmeyen devlet'),sy=id=>esc(Commerce.known(G.p,G.sys[id])?G.sys[id].name:'Bilinmeyen sistem');
  let h='<div class="ph" id="transitPanel">ÇOK TARAFLI TRANSİT TALEPLERİ</div><div class="mini">Her liman sahibi yalnız kendi limanının iznine karar verir. Bütün onaylar gelmeden izin ve ödeme yazılmaz; son onayda koşullar yeniden denetlenir, izinler tek işlemde uygulanır.</div>';
  const list=this.transitMine().slice().sort((x,y)=>Number(y.st==='pending')-Number(x.st==='pending')||(x.id===+focus?-1:y.id===+focus?1:0)||y.id-x.id).slice(0,12);
  if(!list.length)h+='<div class="mini">Transit talebi yok.</div>';
  for(const t of list){
   const vote=t.votes[me],left=Math.max(0,Math.ceil(t.until-G.day));
   h+=`<div class="box transitReq" data-tx="${t.id}" data-st="${t.st}"><div class="bt"><b>#${t.id} · ${nm(t.a)} ↔ ${nm(t.b)}</b><span>${esc(Commerce.transitStates[t.st])}</span></div>`;
   h+=`<div class="mini">Talep eden ${nm(t.by)} · ${t.renew?'İzin yenileme · eski bitiş '+portTransitEndLabel(t.renew.end):sy(t.source)+' ⇄ '+sy(t.target)}${t.terms||t.trade?' · onaylar tamamlanınca düzenli ticaret sözleşmesi de imzalanır':''}${t.st==='pending'?' · son '+left+' gün':''}</div>`;
   for(const l of t.legs){const who=Commerce.human(G.emps[l.o])?(t.votes[l.o]==='yes'||l.o===t.by?'onayladı':t.votes[l.o]==='no'?'reddetti':'onay bekleniyor'):'AI kararı';
    h+=`<div class="mini transitLeg" data-o="${l.o}" data-c="${l.c}">⚓ ${nm(l.o)} limanı${l.s!==undefined?' ('+sy(l.s)+')':''} → <b>${nm(l.c)}</b> taşıyıcısı için ${portTransitTermLabel(t.term)} · ${nm(l.c)} öder ${l.pay} ◈${l.o===me?' · <b>sana</b>':''}${l.skip?' · gerekmedi, ödenmedi':''} · ${who}</div>`;}
   const payers=[...new Set(t.legs.map(l=>l.c))].filter(id=>id!==t.by&&Commerce.human(G.emps[id]));
   for(const id of payers)h+=`<div class="mini">${nm(id)} ödeme onayı: ${t.votes[id]==='yes'?'verdi':t.votes[id]==='no'?'reddetti':'bekleniyor'}</div>`;
   if(t.why)h+=`<div class="mini">${esc(t.why)}</div>`;
   if(t.st==='pending'&&vote==='pending')h+=`<button class="abtn" data-a="transitVote" data-x="${t.id}:1">Onayla</button><button class="abtn dgr" data-a="transitVote" data-x="${t.id}:0">Reddet</button>`;
   else if(t.st==='pending'&&(vote==='yes'||t.by===me))h+='<div class="mini transitWait">Onayın kayıtlı; diğer tarafların kararı bekleniyor. İşlem henüz uygulanmadı.</div>';
   if(t.st==='pending'&&t.by===me)h+=`<button class="abtn" data-a="transitCancel" data-x="${t.id}">Vazgeç</button>`;
   h+='</div>';
  }
  h+='<div class="ph">LİMAN TRANSİT İZİNLERİ</div><div class="mini">Son 60 gündeki izinleri seçerek yenileme isteyebilirsin. Beş yıllık uzatma, mevcut bitişe 1.800 gün ekler. Süresiz izni veren devlet geri alabilir. Süresi biten izinle yoldaki konvoy izinli başka rota arar, bulamazsa en çok 180 gün bekler.</div>';
  let n=0,renewable=0;
  for(const o of G.emps){const end=o.portTransit?.[me];if(o.id===me||!(end>G.day))continue;n++;const canRenew=Commerce.renewable(end),used=Commerce.permitUsers(o,G.p);if(canRenew)renewable++;
   h+=`<div class="box permitRow" data-o="${o.id}" data-c="${me}"><div class="bt"><b>⚓ ${nm(o.id)} limanları sana açık</b><span>${portTransitEndLabel(end)}</span></div><div class="mini">${used.length?' · kullanan sözleşme '+used.map(id=>'#'+id).join(', '):' · aktif sözleşmen bu izni kullanmıyor'}</div>${canRenew?`<label class="row"><input type="checkbox" class="renewOwner" value="${o.id}"> Yenileme listesine ekle · ${Commerce.transitPay} ◈</label>`:''}</div>`;}
  for(const [cid,end] of Object.entries(G.p.portTransit||{})){if(!(end>G.day)||!G.emps[cid])continue;n++;
   h+=`<div class="box permitRow" data-o="${me}" data-c="${cid}"><div class="bt"><b>⚓ ${nm(+cid)} için verdiğin izin</b><span>${portTransitEndLabel(end)}</span></div>${Commerce.renewable(end)?`<button class="abtn" data-a="transitExtend" data-x="${cid}">Süreyi uzat (teklif)</button>`:''}<button class="abtn dgr" data-a="commerceRevoke" data-x="${cid}">İzni geri al</button></div>`;}
  if(!n)h+='<div class="mini">Geçerli liman transit izni yok.</div>';
  if(renewable)h+=`<label class="row">Yenileme süresi <select id="transitRenewTerm">${this.termOptions()}</select></label>
   <div class="mini" id="transitRenewCost">Seçilen izinler: 0 · Toplam 0 ◈</div><button class="abtn" id="transitRenewBatch" data-a="transitRenewBatch" disabled>Yenileme isteklerini gönder</button><div class="mini" id="transitRenewResult" role="status"></div>`;
  return h;
 },
 // Yenileme mevcut müzakere masasıyla: izni isteyen taraf standart transit bedelini (36 ◈) önerir; şartlar masada değiştirilebilir.
 dealWith(o,side){if(!G.emps[o])return;UI.closeModal();UI.forgetDeal?.(+o);UI.openDeal(+o);if(UI.deal&&UI.deal.to===+o){UI.deal.give=[];UI.deal.want=[];}
  if(side==='want'&&UI.deal&&UI.deal.to===+o)UI.deal.give.push({t:'res',r:'etk',v:Commerce.transitPay});
  UI.act('dealAdd',side+':portTransit');},
 amounts(o){return Commerce.cargoResources().filter(k=>o?.[k]>0).map(k=>o[k].toFixed(1)+' '+RES[k].n).join(' · ')||'—';},
 eta(c){if(Commerce.terminal(c))return 'Sefer sonuçlandı';if(c.status==='blocked')return 'Varış belirsiz';let days=Math.max(0,c.depart-G.day);for(let i=c.step;i<c.route.length-1;i++)days+=Math.max(1,dist(G.sys[c.route[i]],G.sys[c.route[i+1]])/Commerce.speed)*(i===c.step?1-c.t:1);return '~'+Math.ceil(days)+' gün';},
 routeText(a,b,source,target,path){
  if(!path)return 'Hat engelli · Açık, izinli liman bağlantısı bulunamadı';
  const stops=Commerce.stops(a,path);
  const names=stops.map((id,i)=>{
   const s=G.sys[id];if(!Commerce.known(G.p,s))return 'Bilinmeyen sistem';
   if(i===0||i===stops.length-1)return s.name;
   const p=s.planets.find(p=>p.col?.b?.liman&&Commerce.identifiedPort(G.p,s,G.emps[p.owner])&&Commerce.portRight(G.emps[p.owner],a));
   return s.name+(p&&p.owner!==a.id?' ('+G.emps[p.owner].name+' · transit)':'');
  });
  const days=path.slice(1).reduce((n,id,i)=>n+Math.max(1,dist(G.sys[path[i]],G.sys[id])/Commerce.speed),2*Commerce.prepareDays);
  return names.join(' → ')+' · ~'+Math.ceil(days)+' gün';
 },
 form(partner){
  const e=G.p,partners=G.emps.filter(o=>o!==e&&!o.dead&&!o.wild&&!o.crisisSide&&e.contact[o.id]);const o=partners.find(o=>o.id===+partner)||partners[0];if(!o){this.modal('<div class="mhd">KAYNAK SÖZLEŞMESİ</div><div class="mbd">Diplomatik temasta olduğun ticaret ortağı yok.</div><div class="mft"><button class="ch" data-a="commerce">Geri</button></div>');return;}
  const options=xs=>xs.map(id=>`<option value="${id}">${esc(G.sys[id].name)}</option>`).join(''),res=(selected)=>Commerce.resources.map(k=>`<option value="${k}" ${k===selected?'selected':''}>${RES[k].n}</option>`).join('');
  this.modal(`<div class="mhd">YENİ KAYNAK SÖZLEŞMESİ</div><div class="mbd"><div class="mini commerceKind">Düzenli fiziksel ticaret: seçilen sıklıkta tekrarlanan gerçek sevkiyat. Her seferde mal verenin limanından yüklenir, yolda kaybolabilir, yalnız varışta alıcıya yazılır. İptal yeni yüklemeyi durdurur; yoldaki kargo kurala göre yoluna devam eder. Anlık kaynak takası için müzakere masasını kullanın.</div><div class="row">Ortak <select id="cargoPartner">${partners.map(x=>`<option value="${x.id}" ${x===o?'selected':''}>${esc(x.name)}</option>`).join('')}</select></div><div class="row">Çıkış limanı <select id="cargoSource">${options(tradeHubs(e))}</select></div><div class="row">Hedef limanı <select id="cargoTarget">${options(tradeHubs(o).filter(id=>Commerce.identifiedPort(e,G.sys[id],o)))}</select></div><div class="row">Gönder <select id="cargoGive">${res('min')}</select><input id="cargoGiveN" type="number" min="1" max="1000" value="12" style="width:65px"></div><div class="row">Karşılık <select id="cargoWant">${res('ene')}</select><input id="cargoWantN" type="number" min="1" max="1000" value="8" style="width:65px"></div><div class="row">Sıklık (gün) <input id="cargoEvery" type="number" min="30" max="180" value="30" style="width:70px"></div><div class="row">Süre (ay) <input id="cargoMonths" type="number" min="3" max="120" value="12" style="width:70px"></div><div class="mini">İki yön aynı anda yüklenir, ayrı varışlarda teslim edilir. İptal yeni yüklemeyi durdurur; yoldaki yük teslimata devam eder. Savaş/liman engelinde 180 gün sonra yük kaybedilir.</div><div id="cargoReason" class="mini" role="status"></div><div id="cargoPermit" hidden><div id="cargoPermitLegs"></div><label class="row">İzin süresi <select id="cargoPermitTerm">${this.termOptions()}</select></label><button class="abtn" id="cargoTransitAsk" data-a="transitAsk" disabled>Talepleri gönder</button></div></div><div class="mft"><button class="ch" data-a="commercePropose">Teklif et</button><button class="ch" data-a="commerce">Vazgeç</button></div>`);this.token=G.sys;
  let seq=0;const ask=$('cargoTransitAsk'),section=$('cargoPermit'),box=$('cargoReason');
  const updateButton=()=>{
   ask.disabled=!this.quote||!portTransitTerm($('cargoPermitTerm').value)||
    [...section.querySelectorAll('.cargoPermitLeg')].some(input=>!input.checked);
  };
  const update=()=>{
   const src=$('cargoSource').value,dst=$('cargoTarget').value,volA=+$('cargoGiveN').value,volB=+$('cargoWantN').value,every=+$('cargoEvery').value,token=++seq;
   this.quote=null;section.hidden=true;updateButton();
   if(src===''||dst===''){box.textContent=src===''?'Geçerli çıkış limanın yok.':'Ortağın bilinen bir varış limanı yok.';return;}
   if(!Commerce.previewVolumes(volA,volB)||!Commerce.previewInterval(every)){box.textContent='Sefer miktarı geçersiz.';return;}
   const source=+src,target=+dst;
   const paint=row=>{
    if(token!==seq||!box.isConnected)return;
    box.dataset.code=row?.code||'';
    const names=row?.stops.map(l=>G.sys[l.id]?.name||'Bilinmeyen sistem')||[];
    box.textContent=(row?.why||'Host önizlemesi bekleniyor')+(names.length?' · '+names.join(' → '):'')+(row?.days?' · ~'+row.days+' gün':'');
    if(row?.code!=='permitNeeded')return;
    const nm=id=>esc(G.emps[id]?.name||'Bilinmeyen devlet');
    $('cargoPermitLegs').innerHTML=row.missingPermitOwners.map(l=>`<label class="row"><input type="checkbox" class="cargoPermitLeg" checked> ${nm(l.o)} · ${esc(G.sys[l.s]?.name||'Bilinmeyen sistem')} → ${nm(l.c)} taşıyıcısı · ${l.pay} ◈${l.end===null?'':' · önceki bitiş '+portTransitEndLabel(l.end)}</label>`).join('')+
     `<div class="mini">Toplam ${row.missingPermitOwners.reduce((n,l)=>n+l.pay,0)} ◈ · Senin payın ${row.total} ◈. Rota için tüm seçili izinler gerekir.</div>`;
    this.quote={source,target,volA,volB,every,stamp:row.stamp};
    section.hidden=false;updateButton();
   };
   box.textContent='Rota denetleniyor…';
   if(!UI.guestCargoPreview?.(o.id,source,target,volA,volB,every,paint))paint(Commerce.preview(e,o,source,target,volA,volB,every));
  };
  for(const id of ['cargoSource','cargoTarget','cargoGiveN','cargoWantN','cargoEvery'])$(id).addEventListener('change',update);
  section.addEventListener('change',updateButton);
  update();
  $('cargoPartner').addEventListener('change',()=>this.form($('cargoPartner').value));
 },
 propose(){if(this.token!==G.sys)return;const n={from:G.p.id,to:+$('cargoPartner').value,give:[{t:'freight',r:$('cargoGive').value,v:+$('cargoGiveN').value,source:+$('cargoSource').value,target:+$('cargoTarget').value,every:+$('cargoEvery').value,months:+$('cargoMonths').value}],want:[{t:'freight',r:$('cargoWant').value,v:+$('cargoWantN').value,source:+$('cargoTarget').value,target:+$('cargoSource').value,every:+$('cargoEvery').value,months:+$('cargoMonths').value}]};
  if(UI.mpQuickOffer?.(n.to,n.give,n.want,result=>{if($('cargoReason'))$('cargoReason').textContent=result?.status==='ok'?'Teklif host tarafından işlendi':(result?.why||'Host teklifi reddetti');}))return;
  const q=dealQuote(n);if(!q.ok){$('cargoReason').textContent=q.reasons.join(' · ');return;}const result=aiRespond(G.emps[n.to],n);if(result.v==='kabul'&&executeDeal(n))this.open();else $('cargoReason').textContent=result.why||'Ortak bu teklifi kabul etmedi; miktarları yeniden değerlendir.';},
 locate(id){const c=Commerce.state().convoys.find(c=>c.id===+id&&(c.e===G.p.id||c.to===G.p.id));if(!c)return;this.selected=c.id;UI.closeModal();UI.act('closeDiplo');View.panTo(c.x,c.y);if(typeof forceRedraw==='function')forceRedraw('commerce');},
};
const commerceBoot96=UI.boot;UI.boot=function(){const r=commerceBoot96.apply(this,arguments);CommerceUI.boot();return r;};
const commerceAction96=UI.act;UI.act=function(a,x,el){switch(a){
 case 'convoyToggle':Commerce.state().visible=!Commerce.state().visible;CommerceUI.buttons();return;
 case 'commerce':CommerceUI.open();return;case 'commerceConvoys':CommerceUI.open('convoys');return;
 case 'commerceNew':CommerceUI.form(x);return;case 'commercePropose':CommerceUI.propose();return;
 case 'commerceTransit':CommerceUI.open('transit',x);return;
 case 'transitVote':{const [id,yes]=String(x).split(':').map(Number);const r=CommerceUI.transitOrder({kind:'transitVote',id,yes:yes===1},()=>Commerce.transitVote(G.p,id,yes===1));if(r&&r.why&&!r.pending)say('⚓ '+r.why,r.ok?'sci':'war');if(r!==undefined&&!r?.pending)CommerceUI.open('transit',id);return;}
 case 'transitCancel':{const r=CommerceUI.transitOrder({kind:'transitCancel',id:+x},()=>Commerce.transitCancel(G.p,+x));if(r?.why)say('⚓ '+r.why,'war');if(!r?.pending)CommerceUI.open('transit');return;}
 case 'transitAsk':{
  const quote=CommerceUI.quote,button=$('cargoTransitAsk');if(!quote||!button||button.disabled)return;
  const term=$('cargoPermitTerm').value,o=G.emps[+$('cargoPartner').value];
  const {source,target,volA,volB,every,stamp}=quote;
  const options={term,volA,volB,every,stamp};
  const r=CommerceUI.transitOrder({kind:'transitAsk',target:o.id,source,port:target,...options},()=>Commerce.transitAsk(G.p,o,source,target,options));button.disabled=true;
  if(r?.pending){$('cargoReason').textContent='Host kararı bekleniyor.';return;}
  if(r?.ok)CommerceUI.open('transit',r.id);
  else $('cargoReason').textContent=r?.why||'Talep gönderilemedi';
  return;
 }
 case 'transitRenewBatch':{
  const button=$('transitRenewBatch');if(!button||button.disabled)return;
  const owners=[...$('modal').querySelectorAll('.renewOwner:checked')].map(input=>+input.value);
  const term=$('transitRenewTerm').value;
  const r=CommerceUI.transitOrder({kind:'transitRenewBatch',owners,term},()=>Commerce.renewPermits(G.p,owners,term));button.disabled=true;
  if(r?.pending)$('transitRenewResult').textContent='Host kararı bekleniyor.';else CommerceUI.renewResult(r);
  return;
 }
 case 'transitRenewAsk':CommerceUI.dealWith(+x,'want');return;
 case 'transitExtend':CommerceUI.dealWith(+x,'give');return;
 case 'commerceRevoke':if(CommerceUI.token===G.sys){CommerceUI.transitOrder({kind:'revokePortTransit',target:+x},()=>revokePortTransit(G.p,G.emps[+x]));CommerceUI.open('transit');}return;
 case 'commerceCancel':if(CommerceUI.token===G.sys){Commerce.cancel(+x,G.p);CommerceUI.open();}return;
 case 'commerceConvoy':CommerceUI.selected=+x;CommerceUI.open('convoys',+x);return;
 case 'commerceLocate':CommerceUI.locate(+x);return;
 case 'commercePort':{const s=G.sys[+x];if(s&&pSeen(s)){UI.closeModal();View.selSys=s;View.panTo(s.x,s.y);}return;}
 default:return commerceAction96.call(this,a,x,el);
}};

const commerceDraw96=View.draw;View.draw=function(t){const r=commerceDraw96.call(this,t);if(this.g)CommerceUI.draw(this.g);return r;};
const commerceTap96=View.tap;View.tap=function(screenPos){if(!this.route&&this.rallyForSys===undefined&&this.rallyFor===undefined&&this.panoptFor===undefined&&this.aimFleet===undefined){const hit=CommerceUI.hit(screenPos);if(hit){CommerceUI.selected=hit.id;CommerceUI.open('convoys',hit.id);return;}}return commerceTap96.call(this,screenPos);};
