'use strict';
// 96A presentation follows the existing UI action delegation and 2D camera.
const CommerceUI={selected:null,hits:[],token:null,
 boot(){
  const host=$('outMap'),emp=$('outEmp');if(!host||!emp)return;
  if(!$('convoyToggle')){const b=document.createElement('button');b.id='convoyToggle';b.className='tool';b.dataset.a='convoyToggle';b.innerHTML='▱<span>Ticaret Konvoyları</span>';host.appendChild(b);}
  if(!$('commerceBtn')){const open=document.createElement('button');open.id='commerceBtn';open.className='tool';open.dataset.a='commerce';open.innerHTML='▱<span>Ticaret sözleşmeleri</span>';emp.appendChild(open);}
  if(!$('strategicMapToggle')){const b=document.createElement('button');b.id='strategicMapToggle';b.className='tool';b.dataset.a='strategicMapToggle';b.innerHTML='✧<span>Materyal yatakları</span>';host.appendChild(b);}
  this.buttons();
 },
 modal(html){UI.openModal(html);$('modal').classList.add('commerceHost');},
 buttons(){const b=$('convoyToggle');if(b){const on=Commerce.state().visible;b.setAttribute('aria-pressed',String(on));b.className='tool'+(on?' on':'');}
  const ore=$('strategicMapToggle');if(ore){const on=View.strategicLabels!==false;ore.hidden=!G.cfg?.strategic;ore.style.display=ore.hidden?'none':'';ore.setAttribute('aria-pressed',String(on));ore.className='tool'+(on?' on':'');}},

 draw(g){this.hits=[];if(!Commerce.state().visible)return;let count=0;g.save();
  for(const c of Commerce.state().convoys){if(!Commerce.visible(c))continue;const p=View.w2s(c.x,c.y);if(p.x<-15||p.y<-15||p.x>View.vw+15||p.y>View.vh+15)continue;if(count++>=128)break;
   const blocks=(View._mapLabelBlocks||[]).concat(View._territoryLabels||[]),box=View.placeMapLabel(p.x-9,p.y+12,18,18,blocks);if(!box)continue;const x=box.x+9,y=box.y+9;g.strokeStyle=G.emps[c.e].col;g.fillStyle=c.id===this.selected?'#fff2ba':G.emps[c.e].col;g.lineWidth=1.5;
   g.beginPath();g.moveTo(x-6,y-3);g.lineTo(x+6,y-3);g.lineTo(x+3,y+4);g.lineTo(x-4,y+4);g.closePath();g.fill();g.stroke();g.fillRect(x-1,y-6,3,3);
   if(c.dim>0){const a=View.w2s(G.sys[c.route[0]].x,G.sys[c.route[0]].y),b=View.w2s(G.sys[c.route[1]].x,G.sys[c.route[1]].y);   /* KÜLTÜR-V3-BOYUTSAL.1: hat dışı seyir izi (doğru çizgi) */
    g.save();g.globalAlpha=c.id===this.selected?.95:.5;g.strokeStyle='#c9a2ff';g.lineWidth=c.id===this.selected?2:1.2;g.setLineDash([8,5]);g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();g.setLineDash([]);g.globalAlpha=1;g.beginPath();g.moveTo(x,y-11);g.lineTo(x+11,y);g.lineTo(x,y+11);g.lineTo(x-11,y);g.closePath();g.stroke();g.restore();}
   this.hits.push({x,y,id:c.id});View._mapLabelBlocks?.push({x:x-9,y:y-10,w:18,h:20});
   if(c.id===this.selected){g.setLineDash([3,5]);g.beginPath();const gates=this.gateLegs(c);c.route.forEach((sid,i)=>{const sy=G.sys[sid],q=View.w2s(sy.x,sy.y);if(i>(c.dim>0?1:0)&&!gates.has(i-1))g.lineTo(q.x,q.y);else g.moveTo(q.x,q.y);});g.stroke();
    if(gates.size){g.strokeStyle='#c9a2ff';g.setLineDash([2,6]);g.beginPath();for(const i of gates){const a=G.sys[c.route[i]],b=G.sys[c.route[i+1]],p=View.w2s(a.x,a.y),q=View.w2s(b.x,b.y);g.moveTo(p.x,p.y);g.lineTo(q.x,q.y);}g.stroke();}g.setLineDash([]);}
  }g.restore();
 },
 hit(p){if(!Commerce.state().visible)return null;return this.hits.find(h=>Math.hypot(h.x-p.x,h.y-p.y)<16);},
 open(mode='contracts',id=null){
  const st=Commerce.state(),e=G.p,contracts=st.contracts.filter(c=>c.a===e.id||c.b===e.id),convoys=st.convoys.filter(c=>c.e===e.id||c.to===e.id),stats=Commerce.stats(e.id);let h=`<div class="mhd">TİCARET SÖZLEŞMELERİ <button class="riX" data-a="closem">✕</button></div><div class="mbd"><div class="mini">Genel ticaret anlaşması izin verir. Bu ekrandaki sözleşme gerçek yük taşır. Her iki yön çıkışta birlikte yüklenir, varışları ayrıdır. Bir yön kaybolursa diğer teslimat geri alınmaz.</div><div class="mft"><button class="ch" data-a="commerce">Sözleşmeler (${contracts.length})</button><button class="ch" data-a="commerceConvoys">Konvoylar (${convoys.filter(c=>!Commerce.terminal(c)).length})</button><button class="ch" data-a="commerceNew">Yeni sözleşme</button><button class="ch" data-a="commerceTransit">Liman izinleri (${this.transitPending()})</button></div>`;
  if(mode==='transit')h+=this.transitHtml(id);
  else if(mode==='convoys'){
   if(!convoys.length)h+='<div class="mini">Henüz konvoy yok; hayali geçmiş sefer oluşturulmaz.</div>';
   const rows=convoys.filter(c=>!Commerce.terminal(c)).concat(convoys.filter(c=>Commerce.terminal(c)).slice(-40).reverse());if(id){const selected=convoys.find(c=>c.id===+id);if(selected){const i=rows.indexOf(selected);if(i>=0)rows.splice(i,1);rows.unshift(selected);}}
   for(const c of rows){const eta=this.eta(c);h+=`<div class="box"><div class="bt"><button class="abtn" data-a="commerceConvoy" data-x="${c.id}">▱ #${c.id} · ${esc(Commerce.labels[c.status])}</button><b>${c.amount.toFixed(1)} ${RES[c.r].n}</b></div><div class="mini">${esc(G.sys[c.source]?.name||'?')} → ${esc(G.sys[c.target]?.name||'?')} · ${c.firma?'Şirket yükü · sevk '+c.firma[1]:c.kredi?'Banka yükü · kredi #'+c.kredi[1]:esc(G.emps[c.e]?.name||'?')}</div><div class="mini">Konum: ${esc(G.sys[c.at]?.name||'?')}${c.t>0?' · yolda':''} · ${eta} · ${esc(c.reason)}</div><details><summary>Güzergâh</summary>${esc(c.dim!==undefined?this.hdRoute(c):this.routeText(G.emps[c.e],G.emps[c.to],c.source,c.target,c.route,c.por))}</details><div class="mini">Yüklenen ${c.loaded.toFixed(1)} · Teslim ${c.delivered.toFixed(1)} · Kayıp ${c.lost.toFixed(1)}</div><button class="abtn" data-a="commerceLocate" data-x="${c.id}">Haritada göster</button>${!Commerce.terminal(c)&&c.e===e.id&&!c.firma&&!c.kredi?this.contractPortal(st.contracts.find(k=>k.id===c.contract)):''}</div>`;}
  }else{
   if(!contracts.length)h+='<div class="mini">Henüz kaynak sözleşmesi yok. Ticaret anlaşmalı bir devlet ve iki liman gerekir.</div>';
   for(const c of contracts.slice().reverse()){h+=`<div class="box"><div class="bt"><b>#${c.id} · ${esc(G.emps[c.a]?.name||'?')} ↔ ${esc(G.emps[c.b]?.name||'?')}</b><span>${esc(Commerce.labels[c.status])}</span></div>`;for(const l of c.legs)h+=`<div class="mini">${esc(G.emps[l.e]?.name||'?')} → ${esc(G.emps[l.to]?.name||'?')}: <b>${l.v.toFixed(1)} ${RES[l.r].n}/sefer</b> · ${esc(G.sys[l.source]?.name||'?')} → ${esc(G.sys[l.target]?.name||'?')}${l.dim?' · ◇ Boyutsal, '+l.fuel+' Enerji':''}${l.por?' · portalları kullanır':''}</div>`;h+=`<div class="mini">${c.once?'Tek sefer':c.legs[0].every+' günde bir'} · Kalan ${Math.max(0,Math.ceil((c.until-G.day)/30))} ay · Son teslimat ${c.lastDelivery===null?'—':'gün '+c.lastDelivery.toFixed(1)}</div><div class="mini">Teslim: ${this.amounts(c.delivered)} · Kayıp: ${this.amounts(c.lost)}</div><div class="mini">${esc(c.reason)}</div>${!Commerce.closed(c)?`<button class="abtn" data-a="commerceCancel" data-x="${c.id}">Yeni seferleri iptal et</button>`:''}${this.contractPortal(c)}<button class="abtn" data-a="commercePort" data-x="${c.legs[0].source}">Çıkış limanını göster</button></div>`;}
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
  return JSON.stringify([this.transitMine(),G.p.portTransit,G.emps.flatMap(o=>o.portTransit?.[me]>G.day?[[o.id,o.portTransit[me],Commerce.renewable(o.portTransit[me])]]:[]),G.emps.filter(o=>o.id!==me&&!o.dead&&Commerce.pactRight(o,G.p)).map(o=>o.id)]);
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
  /* TİCARET-ACİL-EKSİKLER.0: pakt kaynaklı hak ayrı satır (kayıt değil; pakt bitince biter, geri alınamaz / yenilenmez, Etki istemez) */
  for(const o of G.emps){if(o.id===me||o.dead||!Commerce.pactRight(o,G.p))continue;n++;
   h+=`<div class="box permitRow pactTransit" data-o="${o.id}" data-c="${me}" data-src="pact"><div class="bt"><b>🤝 ${nm(o.id)} · ticaret paktı transiti</b><span>Pakt sürdükçe süresiz</span></div><div class="mini">İki yön: onun limanları / istasyonları sana, seninkiler ona açık. Ek ücret yok. Pakt feshedilirse biter; ayrı verilmiş izinler etkilenmez. Askerî geçiş hakkı değildir.</div></div>`;}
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
 /* KÜLTÜR-V3-BOYUTSAL.3 D: konvoyun portal bacakları (rota sırası), yolun portal metni ve tercih düğmeleri */
 gateLegs(c){const a=G.emps[c.e],out=new Set();if(culturePortals().length)c.route.forEach((id,i)=>{if(i<c.route.length-1&&(i===c.step&&c.t>0?c.gate:Commerce.portalLeg(id,c.route[i+1])&&(Commerce.portalOn(a,c.por)||!G.sys[id].lanes.includes(c.route[i+1]))))out.add(i);});return out;},
 gateText(pairs){return pairs.length?' · portal '+pairs.map(p=>p.map(id=>Commerce.known(G.p,G.sys[id])?G.sys[id].name:'Bilinmeyen sistem').join(' ⇢ ')).join(', ')+' (1 gün)':'';},
 pathGates(a,path,por){return path&&Commerce.portalOn(a,por)?path.slice(1).map((id,i)=>[path[i],id]).filter(([x,y])=>Commerce.portalLeg(x,y)):[];},
 portalButton(on,a,x,id=''){return culturePortals().length||on?`<button class="abtn${on?' pri':''} portalPref" ${id?`id="${id}" `:''}data-a="${a}" data-x="${x}" aria-pressed="${!!on}">${on?'☑':'☐'} Portalları kullan</button>`:'';},
 contractPortal(c){const l=Commerce.portalLegs(c,G.p)[0];return l&&(!Commerce.closed(c)||Commerce.portalLive(c,G.p).length)?this.portalButton(l.por===true,'commercePortal',c.id+':'+(l.por?0:1)):'';},
 setPortal(x){const [id,on]=String(x).split(':').map(Number);if(this.token!==G.sys)return;
  if(UI.guestCargoPortal?.(id,on))return;
  const r=Commerce.setPortal(id,G.p,on===1);say(r.ok?(on?'Sevkiyat portalları kullanacak':'Sevkiyat yalnız hat kullanacak')+(r.why?' · '+r.why:''):r.why,r.ok?'sci':'war');},
 eta(c){if(Commerce.terminal(c))return 'Sefer sonuçlandı';if(c.status==='blocked')return 'Varış belirsiz';let days=Math.max(0,c.depart-G.day);const gates=this.gateLegs(c);for(let i=c.step;i<c.route.length-1;i++)days+=(gates.has(i)?1:i===0&&c.dim>0?c.dim:Math.max(1,dist(G.sys[c.route[i]],G.sys[c.route[i+1]])/Commerce.speed))*(i===c.step?1-c.t:1);return '~'+Math.ceil(days)+' gün';},
 hdRoute(c){const n=c.route.map(id=>G.sys[id]&&Commerce.known(G.p,G.sys[id])?G.sys[id].name:'Bilinmeyen sistem');return n.join(' → ')+' · ◇ hat dışı'+(c.route.length>2?' ilk bacak':'')+(c.fuel?' · yüklemede '+c.fuel+' Enerji ödendi':'');},
 routeText(a,b,source,target,path,por){
  if(!path)return 'Hat engelli · Açık, izinli liman bağlantısı bulunamadı';
  const stops=Commerce.stops(a,path);
  const names=stops.map((id,i)=>{
   const s=G.sys[id];if(!Commerce.known(G.p,s))return 'Bilinmeyen sistem';
   if(i===0||i===stops.length-1)return s.name;
   const p=s.planets.find(p=>p.col?.b?.liman&&Commerce.identifiedPort(G.p,s,G.emps[p.owner])&&Commerce.portRight(G.emps[p.owner],a));
   return s.name+(p&&p.owner!==a.id?' ('+G.emps[p.owner].name+' · transit)':'');
  });
  const days=Commerce.pathDays(a,path,por,2*Commerce.prepareDays);
  return names.join(' → ')+this.gateText(this.pathGates(a,path,por))+' · ~'+Math.ceil(days)+' gün';
 },
 refreshTarget(){
  const target=$('cargoTarget'),partner=$('cargoPartner');
  if(!target||!partner||!G.p)return;
  const other=G.emps[+partner.value];if(!other)return;
  const ids=Commerce.knownTerminals(G.p,other).filter(id=>G.sys[id]).map(String);
  if(ids.join(',')===[...target.options].map(o=>o.value).join(',')){
   if(!ids.length)target.dispatchEvent(new Event('change'));
   return;
  }
  const selected=target.value;
  target.replaceChildren(...ids.map(id=>new Option(G.sys[id].name+(Commerce.stationOnly(+id)?' · 🏪 istasyon':''),id)));
  if(ids.includes(selected))target.value=selected;
  else if(selected!=='')target.selectedIndex=-1;
  target.dispatchEvent(new Event('change'));
 },
 form(partner){
  const e=G.p,partners=G.emps.filter(o=>o!==e&&!o.dead&&!o.wild&&!o.crisisSide&&e.contact[o.id]);const o=partners.find(o=>o.id===+partner)||partners[0];if(!o){this.modal('<div class="mhd">KAYNAK SÖZLEŞMESİ</div><div class="mbd">Diplomatik temasta olduğun ticaret ortağı yok.</div><div class="mft"><button class="ch" data-a="commerce">Geri</button></div>');return;}
  const options=xs=>xs.map(id=>`<option value="${id}">${esc(G.sys[id].name)}${Commerce.stationOnly(id)?' · 🏪 istasyon':''}</option>`).join(''),res=(selected)=>Commerce.cargoResources().map(k=>`<option value="${k}" ${k===selected?'selected':''}>${RES[k].n}</option>`).join('');
  this.modal(`<div class="mhd">YENİ KAYNAK SÖZLEŞMESİ</div><div class="mbd"><div class="mini commerceKind">Düzenli fiziksel ticaret: seçilen sıklıkta tekrarlanan gerçek sevkiyat. Her seferde mal verenin limanından yüklenir, yolda kaybolabilir, yalnız varışta alıcıya yazılır. İptal yeni yüklemeyi durdurur; yoldaki kargo kurala göre yoluna devam eder. </div>${G.cfg.strategic?'<button class="abtn" data-a="commerceRareShow">Tek seferlik özel materyal</button>':'<div class="mini">Bu galakside özel materyaller kapalı.</div>'}<div class="row">Ortak <select id="cargoPartner">${partners.map(x=>`<option value="${x.id}" ${x===o?'selected':''}>${esc(x.name)}</option>`).join('')}</select></div><div class="row">Çıkış limanı <select id="cargoSource">${options(Commerce.terminals(e))}</select></div><div class="row">Hedef limanı <select id="cargoTarget">${options(Commerce.knownTerminals(e,o))}</select></div><div class="row">Gönder <select id="cargoGive">${res('min')}</select><input id="cargoGiveN" type="number" min="1" max="1000" value="12" style="width:65px"></div><div class="row">Karşılık <select id="cargoWant">${res('ene')}</select><input id="cargoWantN" type="number" min="1" max="1000" value="8" style="width:65px"></div><div class="row">Sıklık (gün) <input id="cargoEvery" type="number" min="30" max="180" value="30" style="width:70px"></div><div class="row">Süre (ay) <input id="cargoMonths" type="number" min="3" max="120" value="12" style="width:70px"></div><div class="mini">İki yön aynı anda yüklenir, ayrı varışlarda teslim edilir. İptal yeni yüklemeyi durdurur; yoldaki yük teslimata devam eder. Savaş/liman engelinde 180 gün sonra yük kaybedilir.</div><div id="cargoReason" class="mini" role="status"></div><div id="cargoPermit" hidden><div id="cargoPermitLegs"></div><label class="row">İzin süresi <select id="cargoPermitTerm">${this.termOptions()}</select></label><button class="abtn" id="cargoTransitAsk" data-a="transitAsk" disabled>Talepleri gönder</button></div></div><div class="mft"><button class="ch" data-a="commercePropose">Teklif et</button><button class="ch" data-a="commerce">Vazgeç</button></div>`);this.token=G.sys;
  let seq=0;const ask=$('cargoTransitAsk'),section=$('cargoPermit'),box=$('cargoReason');
  const updateButton=()=>{
   ask.disabled=!this.quote||!portTransitTerm($('cargoPermitTerm').value)||
    [...section.querySelectorAll('.cargoPermitLeg')].some(input=>!input.checked);
  };
  const update=()=>{
   const src=$('cargoSource').value,dst=$('cargoTarget').value,volA=+$('cargoGiveN').value,volB=+$('cargoWantN').value,every=+$('cargoEvery').value,token=++seq;
   this.quote=null;section.hidden=true;updateButton();
   if(src===''||dst===''){box.textContent=src===''?'Geçerli çıkış limanın yok.':e.mpTradePorts?.[o.id]?.why||Commerce.pairGate(e,o,true)||'Ortağın bilinen bir varış limanı yok.';return;}
   if(!Commerce.previewVolumes(volA,volB)||!Commerce.previewInterval(every)){box.textContent='Sefer miktarı geçersiz.';return;}
   const source=+src,target=+dst,give=$('cargoGive').value,want=$('cargoWant').value,months=+$('cargoMonths').value;
   if(give===want){box.textContent='Karşılık farklı kaynak olmalı.';return;}
   if((isStrategicResource(give)&&(!Number.isInteger(volA)||volA>12))||(isStrategicResource(want)&&(!Number.isInteger(volB)||volB>12))){
    box.textContent='Özel materyal seferi 1–12 tam birim olmalı.';return;
   }
   if(!Number.isInteger(months)||months<3||months>120){box.textContent='Sözleşme süresi 3–120 ay olmalı.';return;}
   const own=Commerce.supplyForecast(e,give,volA,every,months);
   const paint=row=>{
    if(token!==seq||!box.isConnected)return;
    box.dataset.code=row?.code||'';
    const names=row?.stops.map(l=>G.sys[l.id]?.name||'Bilinmeyen sistem')||[];
    box.textContent=(row?.why||'Host önizlemesi bekleniyor')+(names.length?' · '+names.join(' → '):'')+(row?.days?' · ~'+row.days+' gün':'')+(row?.gates?this.gateText(row.gates):'');
    if(!own.ok)box.textContent+=' · '+own.why;
    if(row?.code!=='permitNeeded')return;
    const nm=id=>esc(G.emps[id]?.name||'Bilinmeyen devlet');
    $('cargoPermitLegs').innerHTML=row.missingPermitOwners.map(l=>`<label class="row"><input type="checkbox" class="cargoPermitLeg" checked> ${nm(l.o)} · ${esc(G.sys[l.s]?.name||'Bilinmeyen sistem')} → ${nm(l.c)} taşıyıcısı · ${l.pay} ◈${l.end===null?'':' · önceki bitiş '+portTransitEndLabel(l.end)}</label>`).join('')+
     `<div class="mini">Toplam ${row.missingPermitOwners.reduce((n,l)=>n+l.pay,0)} ◈ · Senin payın ${row.total} ◈. Rota için tüm seçili izinler gerekir.</div>`;
    this.quote={source,target,volA,volB,every,stamp:row.stamp};
    section.hidden=false;updateButton();
   };
   box.textContent='Rota denetleniyor…';
   const por=$('cargoPortal')?.getAttribute('aria-pressed')==='true'||undefined;
   if(!UI.guestCargoPreview?.(o.id,source,target,volA,volB,every,paint,por))paint(Commerce.preview(e,o,source,target,volA,volB,every,por));
  };
  for(const id of ['cargoSource','cargoTarget','cargoGive','cargoWant','cargoGiveN','cargoWantN','cargoEvery','cargoMonths'])$(id).addEventListener('change',update);
  section.addEventListener('change',updateButton);
  update();
  $('cargoPartner').addEventListener('change',()=>this.form($('cargoPartner').value));
 },
 propose(){
  if(this.token!==G.sys)return;
  const reason=$('cargoReason'),source=$('cargoSource').value,target=$('cargoTarget').value;
  const every=+$('cargoEvery').value,months=+$('cargoMonths').value;
  const por=$('cargoPortal')?.getAttribute('aria-pressed')==='true'?{por:true}:{};
  const n={from:G.p.id,to:+$('cargoPartner').value,
   give:[{t:'freight',r:$('cargoGive').value,v:+$('cargoGiveN').value,source:+source,target:+target,every,months,...por}],
   want:[{t:'freight',r:$('cargoWant').value,v:+$('cargoWantN').value,source:+target,target:+source,every,months,...por}]};
  if(UI.mpQuickOffer?.(n.to,n.give,n.want,result=>{if(reason.isConnected)reason.textContent=result?.status==='ok'?'Teklif host tarafından işlendi':(result?.why||'Host teklifi reddetti');}))return;
  const q=dealQuote(n);if(!q.ok){reason.textContent=q.reasons.join(' · ');return;}
  const result=aiRespond(G.emps[n.to],n);
  if(result.v==='kabul'&&executeDeal(n))this.open();
  else reason.textContent=result.why||'Ortak bu teklifi kabul etmedi. Miktarları yeniden değerlendir.';
 },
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
 case 'commercePortal':CommerceUI.setPortal(x);if(!UI.guestCargoPortal)CommerceUI.open(String(el?.closest?.('.box')?.querySelector('[data-a="commerceConvoy"]')?'convoys':'contracts'));return;
 case 'cargoPortalSet':{const b=$('cargoPortal');if(!b)return;const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',String(on));b.classList.toggle('pri',on);b.textContent=(on?'☑':'☐')+' Portalları kullan';$('cargoSource')?.dispatchEvent(new Event('change'));return;}
 case 'dealPortal':{const d=UI.deal;if(!d||!['give','want'].includes(x))return;(d.por||(d.por={}))[x]=!d.por[x];UI.drawDeal();return;}
 case 'giftPortal':UI._giftPor=UI._giftPor===+x?null:+x;UI.giftMenu(+x);return;
 case 'commerceConvoy':CommerceUI.selected=+x;CommerceUI.open('convoys',+x);return;
 case 'commerceLocate':CommerceUI.locate(+x);return;
 case 'commercePort':{const s=G.sys[+x];if(s&&pSeen(s)){UI.closeModal();View.selSys=s;View.panTo(s.x,s.y);}return;}
 default:return commerceAction96.call(this,a,x,el);
}};

const commerceDraw96=View.draw;View.draw=function(t){const r=commerceDraw96.call(this,t);if(this.g)CommerceUI.draw(this.g);return r;};
const commerceTap96=View.tap;View.tap=function(screenPos){if(!this.route&&this.rallyForSys===undefined&&this.rallyFor===undefined&&this.panoptFor===undefined&&this.aimFleet===undefined){const hit=CommerceUI.hit(screenPos);if(hit){CommerceUI.selected=hit.id;CommerceUI.open('convoys',hit.id);return;}}return commerceTap96.call(this,screenPos);};

/* ═══ LİMAN-HARİTA-SEÇİM.0 — haritadan çıkış / varış limanı seçimi ═══
   Üç akış: düzenli kaynak sözleşmesi (CommerceUI.form select'leri), müzakere masasında tek seferlik kargo (UI.deal.ports[yön]) ve hediye
   (UI._giftPorts). Kip yalnız görünüm + taslaktır: teklif göndermez, mal / Etki kesmez, konvoy kurmaz, Save8'e yazılmaz.
   Adaylar: kendi limanların (tradeHubs) ve karşı tarafın SENİN TANIDIĞIN limanları (Commerce.identifiedPort; mevcut liste kuralı).
   Kare başına yalnız kadraj içindeki aday işaretleri çizilir; rota sorgusu yalnız seçimde (önizleme), çizimde YOK.
   Kesin karar host'ta: SP/host Commerce.preview / freightPlan, misafir mevcut salt-okunur cargoPreview / quote komutları. */
const PortPick={s:null,drawn:0,
 cands(owner){const me=G.p;if(!owner||owner.dead||!me)return [];return Commerce.knownTerminals(me,owner);},   /* TİCARET-ACİL-EKSİKLER.0: istasyon uçları dahil */
 guest(){return typeof MP6Stars!=='undefined'&&!!MP6Stars.S?.on;},
 alive(){const s=this.s;if(!s)return false;const o=G.emps[s.partner];if(!o||o.dead||!G.p||G.p.dead)return false;
  if(this.guest()){const J=MP6Stars.S.J;return !!(J?.ws&&J.ws.readyState===1&&J.hostOnline);}
  return s.sys===G.sys&&s.me===G.p;},
 ends(s){const me=G.p,o=G.emps[s.partner];return s.side==='want'?{from:o,to:me}:{from:me,to:o};},
 start(kind,opt){
  this.cancel(null,false);
  const me=G.p,o=G.emps[+opt.partner];if(!me||!o||o.dead){say('Liman seçimi için geçerli bir ortak yok','war');return false;}
  const s={kind,partner:o.id,side:opt.side||'give',source:Number.isInteger(opt.source)?opt.source:null,target:Number.isInteger(opt.target)?opt.target:null,
   step:opt.step==='target'?'target':'source',back:opt.back,ctx:opt.ctx||{},evals:new Map(),res:null,seq:0,open:true,sys:G.sys,me:G.p,
   mode0:MAP_MODE,cam:{x:View.cam.x,y:View.cam.y,z:View.cam.z},msg:''};
  const {from,to}=this.ends(s);s.sources=this.cands(from);s.targets=this.cands(to);
  if(!s.sources.length){say(from===me?'Çıkış için kendi Ticaret Limanın / Ticaret İstasyonun yok':'Karşı tarafın bildiğin bir çıkış limanı yok','war');return false;}
  if(!s.targets.length){say(to===me?'Varış için kendi Ticaret Limanın / Ticaret İstasyonun yok':'Karşı tarafın bildiğin bir varış limanı yok','war');return false;}
  if(s.source!==null&&!s.sources.includes(s.source))s.msg='Önceki çıkış limanı artık seçilebilir değil; yeniden seç.';
  if(s.target!==null&&!s.targets.includes(s.target))s.msg='Önceki varış limanı artık seçilebilir değil; yeniden seç.';
  /* yalnız gerçekten açık pencere kapanır: UI.closeModal açık pencere yokken de hızı modalPrevSpeed'e döndürür (duraklatılmış oyun kendiliğinden akardı) */
  this._internal=true;try{if(!$('modal')?.classList.contains('hidden'))UI.closeModal();if($('diploPane')?.classList.contains('show'))UI.act('closeDiplo');}finally{this._internal=false;}
  this.s=s;this.mode('diplomasi');
  const focus=G.sys[s.step==='source'?(s.source??s.sources[0]):(s.target??s.targets[0])];if(focus)View.panTo(focus.x,focus.y);
  if(!this.keyBound){this.keyBound=true;document.addEventListener('keydown',ev=>{if(!this.s||ev.key!=='Escape'&&ev.key!=='Esc')return;ev.preventDefault();ev.stopImmediatePropagation();this.cancel(null,true);},true);}
  if(s.source!==null&&s.target!==null)this.evaluate();
  this.bar();return true;
 },
 /* harita kipi: geçici Diplomasi zemini; bitişte önceki zemin (toast / grup kapatma olmadan) */
 mode(x){if(MAP_MODE===x)return;MAP_MODE=x;['siyasi','diplomasi','savas'].forEach(k=>{const b=$('mm_'+k);if(b)b.className='tool mapMode'+(k===x?' on':'');});
  const dot=$('mapDot');if(dot)dot.textContent={siyasi:'🌐',diplomasi:'🤝',savas:'🔥'}[x]||'🌐';View.invalidateRenderCaches('mapMode');},
 end(pick,reopen){
  const s=this.s;if(!s)return;this.s=null;this.drawn=0;const b=$('portPickBar');if(b)b.remove();
  this.mode(s.mode0);View._pan=null;View.cam.x=s.cam.x;View.cam.y=s.cam.y;View.cam.z=s.cam.z;if(typeof View.clampCam==='function')View.clampCam();
  if(reopen&&typeof s.back==='function'){this._internal=true;try{s.back(pick);}finally{this._internal=false;}}
 },
 cancel(why,reopen){if(!this.s)return;if(why)say('⚓ Liman seçimi iptal edildi: '+why,'war');this.end(null,reopen);},
 done(){const s=this.s;if(!s)return;
  if(s.source===null||s.target===null){s.msg='Önce çıkış ve varış limanını seç.';this.bar();return;}
  const r=s.evals.get(s.source+':'+s.target);if(r&&r.state==='blocked'){s.msg='Bu çift kullanılamaz: '+r.why+' — başka liman seç ya da VAZGEÇ.';this.bar();return;}
  this.end({source:s.source,target:s.target},true);},
 role(id){const s=this.s;return s.step==='source'?s.sources:s.targets;},
 status(id){const s=this.s,sy=G.sys[id];if(!sy)return 'blocked';
  if(sy.cr>0&&(pVis(sy)||s.sources.includes(id)&&this.ends(s).from===G.p||s.targets.includes(id)&&this.ends(s).to===G.p))return 'blocked';
  const key=s.step==='source'?(s.target===null?null:id+':'+s.target):(s.source===null?null:s.source+':'+id),r=key&&s.evals.get(key);
  return r?(r.state==='blocked'?'blocked':r.state==='pending'?'unknown':'ok'):'unknown';},
 /* dokunuş: yalnız seçim; filo emri / ralli / hedef / fetih / konvoy / bölge etiketi YOK */
 tap(sp){const s=this.s;if(!s)return false;if(!this.alive()){this.cancel('dünya / bağlantı değişti',false);return true;}
  let best=null,bd=24;for(const id of this.role()){const sy=G.sys[id],p=View.w2s(sy.x,sy.y),d=Math.hypot(p.x-sp.x,p.y-sp.y);if(d<bd){bd=d;best=id;}}
  if(best===null){const h=View.hit(sp);s.msg=h.s?esc(h.s.name)+': bu adım için seçilebilir liman değil.':'Bir ⚓ işaretine dokun.';this.bar();return true;}
  const sy=G.sys[best];
  if(sy.cr>0&&this.status(best)==='blocked'&&(s.step==='source'?s.target:s.source)===null){s.msg=esc(sy.name)+': aktif çatışma / abluka.';this.bar();return true;}
  if(s.step==='source'){s.source=best;s.step='target';}else s.target=best;
  s.msg='';if(typeof UI.pulse==='function')try{UI.pulse(sy);}catch{}
  if(s.source!==null&&s.target!==null)this.evaluate();this.bar();return true;},
 /* önizleme yalnız seçim değişince (kare başına değil) */
 evaluate(){const s=this.s;if(!s||s.source===null||s.target===null)return;const key=s.source+':'+s.target,token=++s.seq,me=G.p,o=G.emps[s.partner];
  const put=(state,why,stops,days)=>{if(this.s!==s||s.seq!==token)return;s.evals.set(key,{state,why});s.res={key,state,why:why||'',stops:(stops||[]).filter(id=>G.sys[id]&&pSeen(G.sys[id])),days:days||0};this.bar();};
  s.evals.set(key,{state:'pending'});s.res={key,state:'pending',why:'Önizleme bekleniyor…',stops:[],days:0};
  if(s.kind==='freight'){const c=s.ctx,paint=row=>{if(!row)return put('pending','Host önizlemesi alınamadı; teklifte yeniden denetlenir');
    put(row.code==='open'?'ok':row.code==='permitNeeded'?'permit':'blocked',row.why,(row.stops||[]).map(x=>x.id),row.days);};
   if(!UI.guestCargoPreview?.(o.id,s.source,s.target,c.volA,c.volB,c.every,paint,c.por))paint(Commerce.preview(me,o,s.source,s.target,c.volA,c.volB,c.every,c.por));return;}
  const items=(s.ctx.items?.()||[]).filter(i=>i.t==='cargo').map(i=>({t:'cargo',r:i.r,v:i.v,source:s.source,target:s.target,...(i.dim?{dim:true}:i.por?{por:true}:{})}));
  if(!items.length)return put('pending','Kargo maddesi yok; limanlar teklif eklendiğinde denetlenir');
  const give=s.side==='want'?[]:items,want=s.side==='want'?items:[];
  if(UI.guestDealQuote?.(o.id,give,want,q=>{if(!q)return put('pending','Host önizlemesi alınamadı; teklifte yeniden denetlenir');put(q.ok?'ok':'blocked',q.ok?'Host: hat uygun':(q.reasons[0]||'Host reddetti'));}))return;
  const n=normalizeDeal({from:me.id,to:o.id,give,want});if(n.errors.length)return put('blocked',n.errors[0]);
  const plan=Commerce.freightPlan(n,{proposal:true});if(plan.why)return put('blocked',plan.why);
  const l=plan.legs[0],a=G.emps[l.e],b=G.emps[l.to],path=l.dim?[]:Commerce.route(a,b,l.source,l.target,{extended:!!l.extended,portal:l.por})||[];
  if(l.dim){const q=cultureHdView(a,b,l.source,l.target,l.r,l.v);return put(q.ok?'ok':'blocked',q.why||'Boyutsal sevkiyat · '+cultureHdNum(q.d)+' D · '+q.ene+' Enerji',[l.source,l.target],q.eta);}
  put('ok',l.extended?'Genişletilmiş stratejik rota (yakıt '+l.fuel+' enerji)':'Hat açık'+CommerceUI.gateText(CommerceUI.pathGates(a,path,l.por)),path.length?Commerce.stops(a,path):[],path.length?Math.ceil(Commerce.pathDays(a,path,l.por,2*Commerce.prepareDays)):0);},
 name(id){const sy=G.sys[id];return sy&&pSeen(sy)?esc(sy.name)+(Commerce.stationOnly(id)?' 🏪':''):'—';},
 bar(){const s=this.s;let b=$('portPickBar');if(!s){if(b)b.remove();return;}
  if(!b){b=document.createElement('div');b.id='portPickBar';b.className='portPickBar';b.setAttribute('role','dialog');b.setAttribute('aria-label','Haritadan liman seçimi');($('app')||document.body).appendChild(b);}
  const o=G.emps[s.partner],dir=s.kind==='gift'?'Hediye':s.kind==='freight'?'Kaynak sözleşmesi':s.side==='want'?'Karşı sefer':'Senin seferin';
  const r=s.res&&s.res.key===s.source+':'+s.target?s.res:null,st=r?.state||'';
  const stops=r?.stops?.length>2?r.stops.slice(1,-1).map(id=>this.name(id)).join(', '):'';
  const hint=s.step==='source'?'ÇIKIŞ limanını seç: ⚓ işaretli sisteme dokun':'VARIŞ limanını seç: ⚓ işaretli sisteme dokun';
  b.dataset.step=s.step;b.dataset.state=st||'none';b.classList.toggle('collapsed',!s.open);
  b.innerHTML=`<div class="ppTop"><b>⚓ ${dir} · ${esc(o?.name||'?')}</b><button class="abtn ppMin" data-a="portPickToggle" aria-expanded="${s.open}" title="Şeridi daralt / aç">${s.open?'▾':'▴'}</button></div>`+
   `<div class="ppSel"><button class="abtn ppStep${s.step==='source'?' on':''}" data-a="portPickStep" data-x="source" aria-pressed="${s.step==='source'}">ÇIKIŞ — <span id="ppSource">${s.source===null?'seçilmedi':this.name(s.source)}</span></button>`+
   `<button class="abtn ppStep${s.step==='target'?' on':''}" data-a="portPickStep" data-x="target" aria-pressed="${s.step==='target'}">VARIŞ — <span id="ppTarget">${s.target===null?'seçilmedi':this.name(s.target)}</span></button></div>`+
   (s.open?`<div class="mini ppHint">${hint}</div><div class="mini ppWhy" id="ppWhy" role="status">${s.msg?s.msg:r?(st==='ok'?'✓ ':st==='permit'?'⚠ izin gerekli · ':st==='blocked'?'✕ ':'… ')+esc(r.why)+(stops?' · aktarma: '+stops:'')+(r.days?' · ~'+r.days+' gün':''):''}</div>`+
   '<div class="mini ppLegend">⚓◯ seçilebilir · ⚓✕ engelli · ⚓◌ değerlendirilmedi · onay teklif göndermez</div>':'')+
   `<div class="ppBtns"><button class="abtn pri" data-a="portPickDone" id="ppDone"${s.source===null||s.target===null||st==='blocked'?' disabled':''}>ONAYLA</button><button class="abtn" data-a="portPickCancel" id="ppCancel">VAZGEÇ</button></div>`;
 },
 draw(g,t){const s=this.s;this.drawn=0;if(!s)return;
  if(!this.alive()){this.cancel(this.guest()?'host bağlantısı kesildi':'dünya değişti',false);return;}
  if(MAP_MODE!=='diplomasi'||$('diploPane')?.classList.contains('show')){this.cancel('başka panel / harita kipi açıldı',false);return;}
  const W=View.vw,H=View.vh,on=p=>p.x>-20&&p.y>-20&&p.x<W+20&&p.y<H+20;g.save();
  const r=s.res&&s.res.key===s.source+':'+s.target?s.res:null;
  if(r?.stops?.length>1){g.setLineDash([4,6]);g.strokeStyle='rgba(255,226,140,.5)';g.lineWidth=1.6;g.beginPath();r.stops.forEach((id,i)=>{const sy=G.sys[id],p=View.w2s(sy.x,sy.y);if(i)g.lineTo(p.x,p.y);else g.moveTo(p.x,p.y);});g.stroke();g.setLineDash([]);
   for(const id of r.stops.slice(1,-1)){const sy=G.sys[id],p=View.w2s(sy.x,sy.y);if(!on(p))continue;g.strokeStyle='#ffe28c';g.lineWidth=1.4;g.beginPath();g.moveTo(p.x,p.y-7);g.lineTo(p.x+7,p.y);g.lineTo(p.x,p.y+7);g.lineTo(p.x-7,p.y);g.closePath();g.stroke();g.fillStyle='#ffe28c';g.font='bold 9px sans-serif';g.textAlign='center';g.fillText('A',p.x,p.y-10);}}
  const pulse=1.5+1.5*Math.sin((t||0)/240);g.textAlign='center';g.textBaseline='middle';
  for(const id of this.role()){const sy=G.sys[id],p=View.w2s(sy.x,sy.y);if(!on(p))continue;this.drawn++;const st=this.status(id);
   g.lineWidth=2;g.fillStyle=st==='blocked'?'rgba(40,42,48,.92)':'rgba(8,20,36,.92)';g.strokeStyle=st==='blocked'?'#8a8f99':'#7fe3ff';
   if(st==='unknown')g.setLineDash([3,3]);g.beginPath();g.arc(p.x,p.y,10+(st==='blocked'?0:pulse),0,Math.PI*2);g.fill();g.stroke();g.setLineDash([]);
   g.fillStyle=st==='blocked'?'#9aa0aa':'#ffffff';g.font='bold 11px sans-serif';g.fillText(Commerce.stationOnly(id)?'🏪':'⚓',p.x,p.y+1);
   if(st==='blocked'){g.strokeStyle='#ff6b6b';g.lineWidth=1.6;g.beginPath();g.moveTo(p.x+6,p.y-12);g.lineTo(p.x+12,p.y-6);g.moveTo(p.x+12,p.y-12);g.lineTo(p.x+6,p.y-6);g.stroke();}}
  for(const [id,label,col] of [[s.source,'Ç','#65e08a'],[s.target,'V','#f2d452']]){if(id===null)continue;const sy=G.sys[id];if(!sy)continue;const p=View.w2s(sy.x,sy.y);if(!on(p))continue;
   g.strokeStyle=col;g.lineWidth=2.4;g.strokeRect(p.x-13,p.y-13,26,26);g.fillStyle=col;g.font='bold 11px sans-serif';g.fillText(label,p.x,p.y-20);}
  g.restore();
 },
};
const portPickDraw0=View.draw;View.draw=function(t){const r=portPickDraw0.call(this,t);if(this.g&&PortPick.s)PortPick.draw(this.g,t);else PortPick.drawn=0;return r;};
const portPickTap0=View.tap;View.tap=function(screenPos){if(PortPick.s&&PortPick.tap(screenPos))return;return portPickTap0.call(this,screenPos);};
const portPickModal0=UI.openModal;UI.openModal=function(){if(PortPick.s&&!PortPick._internal)PortPick.cancel(null,false);return portPickModal0.apply(this,arguments);};
const PORT_PICK_KEEP=new Set(['spd','fit','cameraReset','portPickStep','portPickDone','portPickCancel','portPickToggle']);
const portPickAct0=UI.act;UI.act=function(a,x,el){
 if(PortPick.s&&!PortPick._internal&&!PORT_PICK_KEEP.has(a))PortPick.cancel(null,false);
 switch(a){
  case 'portPickStep':if(PortPick.s){PortPick.s.step=x==='target'?'target':'source';PortPick.s.msg='';const id=x==='target'?PortPick.s.target:PortPick.s.source;if(id!==null&&G.sys[id])View.panTo(G.sys[id].x,G.sys[id].y);PortPick.bar();}return;
  case 'portPickDone':PortPick.done();return;
  case 'portPickCancel':PortPick.cancel(null,true);return;
  case 'portPickToggle':if(PortPick.s){PortPick.s.open=!PortPick.s.open;PortPick.bar();}return;
  case 'portPickForm':CommerceUI.pickPorts(x);return;
  case 'portPickFormAuto':CommerceUI.autoPorts();return;
  case 'portPickDeal':UI.dealPickPorts?.(x);return;
  case 'portPickDealAuto':UI.dealAutoPorts?.(x);return;
  case 'portPickGift':UI.giftPickPorts?.(x);return;
  case 'hdOn':UI.hdSet?.(x,true);return;case 'hdOff':UI.hdSet?.(x,false);return;   /* KÜLTÜR-V3-BOYUTSAL.1 */
  case 'portPickGiftAuto':UI.giftAutoPorts?.(x);return;
  default:return portPickAct0.call(this,a,x,el);
 }};
/* LİMAN-HARİTA-SEÇİM.0 · düzenli kaynak sözleşmesi: mevcut #cargoSource / #cargoTarget select'leri KALIR (erişilebilir yedek); harita yalnız
   value'larını ayarlar ve formun kanonik update() önizlemesini (change olayı) tetikler. Elle seçilen liman geçersizleşirse sessizce başka
   limana çevrilmez: geçersiz seçenek seçili kalır, gerekçe görünür, "Otomatik uygun liman bul" bilinçli dönüştür. */
CommerceUI.ports=null;
CommerceUI.formSnap=function(){const v=id=>$(id)?.value;const box=$('modal').querySelector('.mbd');
 return {partner:+v('cargoPartner'),give:v('cargoGive'),giveN:v('cargoGiveN'),want:v('cargoWant'),wantN:v('cargoWantN'),every:v('cargoEvery'),months:v('cargoMonths'),por:$('cargoPortal')?.getAttribute('aria-pressed')==='true'||undefined,scroll:box?box.scrollTop:0};};
CommerceUI.formRestore=function(snap,focus){
 this.form(snap.partner);if(+$('cargoPartner')?.value!==snap.partner)return;
 for(const [id,k] of [['cargoGive','give'],['cargoGiveN','giveN'],['cargoWant','want'],['cargoWantN','wantN'],['cargoEvery','every'],['cargoMonths','months']])if($(id)&&snap[k]!==undefined)$(id).value=snap[k];
 if(snap.por&&$('cargoPortal')?.getAttribute('aria-pressed')==='false')UI.act('cargoPortalSet');
 this._ppSilent=true;try{$('cargoSource')?.dispatchEvent(new Event('change'));}finally{this._ppSilent=false;}
 const box=$('modal').querySelector('.mbd');if(box)box.scrollTop=snap.scroll||0;if(focus&&$(focus))try{$(focus).focus({preventScroll:true});}catch{}};
CommerceUI.portRow=function(){
 const src=$('cargoSource'),dst=$('cargoTarget');if(!src||!dst||$('cargoPortMode'))return;
 const partner=+$('cargoPartner').value,P=this.ports&&this.ports.partner===partner?this.ports:null,bad=[];
 const pin=(sel,id,label)=>{if(id===undefined||id===null)return;if([...sel.options].some(op=>+op.value===id&&op.value!=='')){sel.value=String(id);return;}
  const op=document.createElement('option');op.value='';op.dataset.invalid='1';op.textContent='— '+label+' artık seçilebilir değil —';sel.prepend(op);sel.value='';bad.push(label);};
 if(P){pin(src,P.source,'seçilen çıkış limanı');pin(dst,P.target,'seçilen varış limanı');}
 dst.closest('.row').insertAdjacentHTML('afterend',`<div class="row ppFormRow"><button class="abtn" data-a="portPickForm" data-x="source" id="cargoPickSource">HARİTADAN ÇIKIŞ LİMANI SEÇ</button><button class="abtn" data-a="portPickForm" data-x="target" id="cargoPickTarget">HARİTADAN VARIŞ LİMANI SEÇ</button><button class="abtn" data-a="portPickFormAuto" id="cargoPickAuto"${P?'':' hidden'}>Otomatik uygun liman bul</button></div>${this.portalButton(false,'cargoPortalSet','','cargoPortal')}<div class="mini ppMode" id="cargoPortMode" role="status"></div>`);
 const paint=()=>{const m=$('cargoPortMode');if(!m)return;const Q=this.ports&&this.ports.partner===partner?this.ports:null,nm=sel=>esc(sel.selectedOptions[0]?.textContent||'—');
  m.dataset.mode=bad.length?'invalid':Q?Q.how:'auto';
  m.innerHTML=bad.length?'✕ Elle seçilen liman geçersiz: '+esc(bad.join(', '))+'. Haritadan yeniden seç ya da “Otomatik uygun liman bul”. Teklif bu hâliyle gönderilmez.':
   Q?(Q.how==='map'?'⚓ <b>Elle seçildi</b> (harita): ':'⚓ <b>Elle seçildi</b> (liste): ')+nm(src)+' → '+nm(dst):'⚓ <b>Otomatik seçildi</b>: listedeki ilk uygun liman çifti · '+nm(src)+' → '+nm(dst);
  const a=$('cargoPickAuto');if(a)a.hidden=!Q&&!bad.length;};
 for(const sel of [src,dst])sel.addEventListener('change',()=>{if(this._ppSilent)return;bad.length=0;for(const op of [...sel.querySelectorAll('option[data-invalid]')])if(!op.selected)op.remove();
  this.ports={partner,source:src.value===''?null:+src.value,target:dst.value===''?null:+dst.value,how:'list'};paint();});
 paint();
 if(P){this._ppSilent=true;try{src.dispatchEvent(new Event('change'));}finally{this._ppSilent=false;}}
};
CommerceUI.pickPorts=function(step){if(this.token!==G.sys||!$('cargoSource'))return;
 const snap=this.formSnap(),src=$('cargoSource').value,dst=$('cargoTarget').value;
 PortPick.start('freight',{partner:snap.partner,side:'give',step,source:src===''?null:+src,target:dst===''?null:+dst,ctx:{volA:+snap.giveN,volB:+snap.wantN,every:+snap.every,por:snap.por},
  back:pick=>{if(pick)this.ports={partner:snap.partner,source:pick.source,target:pick.target,how:'map'};this.formRestore(snap,step==='target'?'cargoPickTarget':'cargoPickSource');}});};
CommerceUI.autoPorts=function(){if(!$('cargoSource'))return;const snap=this.formSnap();this.ports=null;this.formRestore(snap,'cargoPickAuto');};
{const form0=CommerceUI.form;CommerceUI.form=function(partner){const r=form0.call(this,partner);this.portRow();return r;};
 const propose0=CommerceUI.propose;CommerceUI.propose=function(){if($('cargoSource')?.value===''||$('cargoTarget')?.value===''){if($('cargoReason'))$('cargoReason').textContent='Çıkış ve varış limanı geçerli seçilmeli; geçersiz elle seçim otomatik değiştirilmez.';return;}return propose0.apply(this,arguments);};}
/* LİMAN-HARİTA-SEÇİM.0 · müzakere masası (tek seferlik normal / stratejik kargo): yön başına açık çift UI.deal.ports[yön] (oturum taslağı,
   Save8 dışı); çizimde o yöndeki bütün kargo maddelerine yazılır → normalizeDeal / dealQuote / dealSend / misafir dealItems / MP offer-counter
   aynı alanları taşır. Seçim yoksa maddeler eski {t,r,v} biçiminde kalır (otomatik freightPlan aynen). */
UI.dealPortsSync=function(d){if(!d)return;
 if(!d.ports){d.ports={};for(const side of ['give','want']){const c=d[side].find(i=>i&&i.t==='cargo'&&i.source!==undefined);if(c)d.ports[side]={source:c.source,target:c.target,...(c.dim?{dim:true}:{})};}}
 if(!d.por){d.por={};for(const side of ['give','want'])if(d[side].some(i=>i?.t==='cargo'&&i.por))d.por[side]=true;}
 for(const side of ['give','want']){const P=d.ports[side];for(const it of d[side]){if(!it)continue;
  if(it.t==='cargo'&&d.por[side]&&!P?.dim)it.por=true;else if(it.t==='cargo'||it.t==='res')delete it.por;
  if(it.t==='cargo'&&P){it.source=P.source;it.target=P.target;}else if(it.t==='cargo'||it.t==='res'){delete it.source;delete it.target;}
  if(it.t==='cargo'&&P?.dim)it.dim=true;else if(it.dim)delete it.dim;}}};
UI.dealPortsHtml=function(d,side,o){
 if(!d||!d[side].some(i=>i&&i.t==='cargo'))return '';const P=d.ports?.[side],me=G.p,from=side==='give'?me:o,to=side==='give'?o:me;
 const bad=P&&(!PortPick.cands(from).includes(P.source)||!PortPick.cands(to).includes(P.target));
 return `<div class="ppDeal mini" data-side="${side}" data-mode="${bad?'invalid':P?'map':'auto'}"><div>⚓ ${side==='give'?'Senin seferin (çıkış senin limanın)':'Karşı sefer (çıkış '+esc(o.name)+' limanı)'}: `+
  (P?`<b>Elle seçildi</b> · ${PortPick.name(P.source)} → ${PortPick.name(P.target)}${bad?' · <b style="color:#ff5f6d">✕ seçilen liman artık seçilebilir değil; teklif gönderilmez</b>':''}`:'<b>Otomatik seçildi</b> · imzada uygun liman çifti seçilir')+`</div>`+
  `<button class="abtn" data-a="portPickDeal" data-x="${side}:source">HARİTADAN ÇIKIŞ LİMANI SEÇ</button><button class="abtn" data-a="portPickDeal" data-x="${side}:target">HARİTADAN VARIŞ LİMANI SEÇ</button>`+
  (P?`<button class="abtn" data-a="portPickDealAuto" data-x="${side}">Otomatik uygun liman bul</button>`:'')+(P?.dim?'':CommerceUI.portalButton(!!d.por?.[side],'dealPortal',side)+(d.por?.[side]?CommerceUI.cargoPlanHtml(me,o,side,d[side]):''))+`</div>`+(side==='give'?this.hdHtml(o,P,d.give.filter(i=>i&&i.t==='cargo'),'deal'):'');};
UI.dealPickPorts=function(x){const [side,step]=String(x).split(':'),d=this.deal;if(!d||!['give','want'].includes(side))return;const to=d.to,P=d.ports?.[side];
 this.stashDiploDraft();
 PortPick.start('cargo',{partner:to,side,step,source:P?.source,target:P?.target,ctx:{items:()=>{const dd=this._diploDrafts?.[to]?.deal||this.deal;return dd?dd[side].slice():[];}},
  back:pick=>{this.openDeal(to);if(pick&&this.deal&&this.deal.to===to){(this.deal.ports||(this.deal.ports={}))[side]={source:pick.source,target:pick.target,...(P?.dim?{dim:true}:{})};this.drawDeal();}}});};
UI.dealAutoPorts=function(side){const d=this.deal;if(!d||!d.ports)return;delete d.ports[side];this.drawDeal();};
/* LİMAN-HARİTA-SEÇİM.0 · hediye: "Otomatik liman" (eski sendGift) ya da haritadan açık çift (UI._giftPorts, oturum). Tek yönlü; ters bacak yok. */
UI._giftPorts=null;
/* KÜLTÜR-V3-BOYUTSAL.3 D: portallı tek sefer / hediye önizlemesi (toplam süre, portal bacağı, hatla kıyas). Misafirde kesin süre host teklifinde. */
CommerceUI.cargoPlanHtml=function(me,o,side,items){
 const cargo=items.filter(i=>i&&i.t==='cargo');if(!cargo.length||PortPick.guest())return cargo.length?'<div class="mini cargoPlan" data-days="">Rota ve süre gönderimde host tarafından hesaplanır.</div>':'';
 const plan=on=>{const list=cargo.map(({por,...i})=>on?{...i,por:true}:i),n=normalizeDeal({from:me.id,to:o.id,give:side==='give'?list:[],want:side==='give'?[]:list});if(n.errors.length)return {why:n.errors[0]};
  const p=Commerce.freightPlan(n,{proposal:true});if(p.why)return p;const l=p.legs[0],a=G.emps[l.e],path=Commerce.route(a,G.emps[l.to],l.source,l.target,{volume:cargo.reduce((n,i)=>n+i.v,0),extended:!!l.extended,portal:l.por})||[];
  return {days:Math.ceil(Commerce.pathDays(a,path,l.por,2*Commerce.prepareDays)),gates:CommerceUI.pathGates(a,path,l.por)};};
 const P=plan(true),N=plan(false);
 return `<div class="mini cargoPlan" data-days="${P.days??''}" data-lane="${N.days??''}">${P.why?'✕ '+esc(P.why):'Toplam ~'+P.days+' gün'+esc(CommerceUI.gateText(P.gates))+(P.gates.length?'':' · portal bu yük için daha kısa değil')} · yalnız hatla: ${N.why?'açık yol yok':'~'+N.days+' gün'}</div>`;};
UI.giftPortsFor=function(id){const P=this._giftPorts;return P&&P.to===id?{source:P.source,target:P.target,...(P.dim?{dim:true}:{})}:undefined;};
UI.giftPortsHtml=function(id){const o=G.emps[id],me=G.p;if(!o)return '';const P=this.giftPortsFor(id);
 const bad=P&&(!PortPick.cands(me).includes(P.source)||!PortPick.cands(o).includes(P.target));
 let route='';const por=this._giftPor===id&&!P?.dim||undefined;if(P?.dim)route=' · ◇ hat dışı';else if(P&&!bad&&!PortPick.guest()){const rare=isStrategicResource(this._giftSel?.r),target=Commerce.route(me,o,P.source,P.target,{portal:por})
   ||(rare&&Commerce.route(me,o,P.source,P.target,{extended:true,portal:por}));route=' · '+esc(CommerceUI.routeText(me,o,P.source,P.target,target,por));}else if(P&&!bad)route=' · rota gönderimde host tarafından denetlenir';
 return `<div class="ppGift mini" data-mode="${bad?'invalid':P?'map':'auto'}"><div>⚓ Liman: `+(P?`<b>Elle seçildi</b> · ${PortPick.name(P.source)} → ${PortPick.name(P.target)}${route}${bad?' · <b style="color:#ff5f6d">✕ seçilen liman artık seçilebilir değil; hediye bu limanlarla gönderilemez</b>':''}`:'<b>Otomatik liman</b> · gönderimde uygun çift seçilir')+`</div>`+
  `<button class="abtn${P?'':' pri'}" data-a="portPickGiftAuto" data-x="${id}" aria-pressed="${!P}">Otomatik liman</button><button class="abtn" data-a="portPickGift" data-x="${id}:source">HARİTADAN ÇIKIŞ LİMANI SEÇ</button><button class="abtn" data-a="portPickGift" data-x="${id}:target">HARİTADAN VARIŞ LİMANI SEÇ</button>${P?.dim?'':CommerceUI.portalButton(!!por,'giftPortal',id)}${por&&this._giftSel?.to===id?CommerceUI.cargoPlanHtml(me,o,'give',[{t:'cargo',r:this._giftSel.r,v:this._giftSel.v,...(P?{source:P.source,target:P.target}:{})}]):''}</div>`+(this._giftSel?.to===id?this.hdHtml(o,P,[{t:'cargo',r:this._giftSel.r,v:this._giftSel.v}],'gift'):'');};
UI.giftPickPorts=function(x){const [id,step]=String(x).split(':').map((v,i)=>i?v:+v),o=G.emps[id];if(!o)return;const P=this.giftPortsFor(id),e=G.p;
 /* TİCARET-ACİL-EKSİKLER.0: önizleme hediye menüsünde SEÇİLİ gerçek mal + miktarla (eski sabit 200 birim kaldırıldı) */
 const S=this._giftSel&&this._giftSel.to===id&&(e.res[this._giftSel.r]||0)>=this._giftSel.v?this._giftSel:null;
 const r=S?S.r:(['min','ene','ala','tuk','yiy'].find(k=>(e.res[k]||0)>=200)||'min'),v=S?S.v:200;
 PortPick.start('gift',{partner:id,side:'give',step,source:P?.source,target:P?.target,ctx:{items:()=>[{t:'cargo',r,v,...(P?.dim?{dim:true}:this._giftPor===id?{por:true}:{})}]},
  back:pick=>{if(pick)this._giftPorts={to:id,source:pick.source,target:pick.target,...(P?.dim?{dim:true}:{})};this.giftMenu(id);}});};
/* ═══ KÜLTÜR-V3-BOYUTSAL.1 (BB2) — Boyutsal Sevkiyat seçeneği: masadaki "SEN VERİYORSUN" kargosu ve hediye. Yalnız görünüm + taslak; emir normal teklif / hediye
   yolundan gider. Değerler SP / host'ta cultureHdView, misafirde host'un salt okunur hdQuote yanıtıdır. */
UI.hdBest=function(o){const me=G.p,all=[];for(const s of Commerce.terminals(me))for(const t of PortPick.cands(o))if(s!==t)all.push([dist(G.sys[s],G.sys[t]),s,t]);all.sort((a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2]);
 const b=!PortPick.guest()&&all.slice(0,24).find(x=>!cultureHdIssue(me,o,x[1],x[2]))||all[0];return b?{source:b[1],target:b[2]}:null;};
UI.hdHtml=function(o,P,items,where){
 const me=G.p;if(!o||!items.length||typeof cultureOn!=='function'||!cultureHas(me,'BB0'))return '';
 const wrap=(state,body,key='')=>`<div class="hdBox mini" data-state="${state}" data-hd="${esc(key)}"><b>◇ BOYUTSAL SEVKİYAT</b>${body}</div>`,x=where+':'+o.id;
 const off=P?.dim?`<button class="abtn" data-a="hdOff" data-x="${x}">NORMAL HATTA DÖN</button>`:'';
 if(!cultureHas(me,'BB2'))return wrap('locked','<div>Kapalı: önce Boyutsal Lojistik benimsenmeli.</div>'+off);
 if(items.length>1)return wrap('blocked','<div>Tek yük taşır; bu yönde bir mal bırak.</div>'+off);
 const it=items[0];
 if(!P)return wrap('idle',`<div>Hiperyol kullanmadan en çok ${CULTURE_WARP.range} D uzağa tek yük.</div><button class="abtn" data-a="hdOn" data-x="${x}">EN YAKIN LİMAN ÇİFTİNİ SEÇ</button>`);
 const key=[where,o.id,P.source,P.target,it.r,it.v].join(':'),H=this._hd||(this._hd={}),day=Math.floor(G.day);let q=null;
 if(PortPick.guest()){
  if(H.key===key)q=H.view;
  if(H.key!==key||H.day!==day){this._hd={key,day,view:q,on:!!P.dim};if(!UI.guestHdQuote?.(o.id,P.source,P.target,it.r,it.v,v=>{const h=UI._hd;if(!h||h.key!==key)return;h.view=v||{ok:false,why:'Host yanıt vermedi'};
   const el=[...document.querySelectorAll('.hdBox')].find(e=>e.dataset.hd===key);if(el)el.outerHTML=UI.hdHtml(o,where==='deal'?UI.deal?.ports?.give:UI.giftPortsFor(o.id),items,where);}))q={ok:false,why:'Host bağlı değil'};}
 }else q=cultureHdView(me,o,P.source,P.target,it.r,it.v);
 if(!q)return wrap('pending','<div>Host mesafe, süre ve bedeli hesaplıyor…</div>'+off,key);
 const n=v=>String(v),row=(a,b)=>`<div class="hdRow"><span>${a}</span><b>${b}</b></div>`;
 const body=row('Hat',`${PortPick.name(P.source)} → ${PortPick.name(P.target)}`)+(q.d===undefined?'':
  row('Mesafe',cultureHdNum(q.d)+' / '+CULTURE_WARP.range+' D')+row('Varış','yaklaşık '+n(q.eta)+' gün ('+n(q.prep)+' hazırlık, '+n(q.days)+' seyir)')+
  row('Yük / kapasite',esc(it.v+' '+RES[it.r].n)+' / '+n(q.cap))+row('Enerji bedeli',n(q.ene)+' · yüklemede bir kez, geri verilmez')+
  row('Normal hat',q.normal===null?'açık bağlantı yok':'yaklaşık '+n(q.normal)+' gün, enerji istemez'))+
  (q.why?`<div class="hdWhy">✕ ${esc(q.why)}</div>`:q.normal!==null&&q.normal!==undefined&&q.normal<=q.eta?'<div class="hdWhy">Normal hat bu yük için daha hızlı ve enerjisiz.</div>':'');
 return wrap(P.dim?'on':q.ok?'ok':'blocked',body+(P.dim?'<div>Seçildi. Konvoy yolda saldırıya uğrayabilir; izin ya da liman kapanırsa bekler, 180 günde kaybolur.</div>'+off:
  `<button class="abtn pri" data-a="hdOn" data-x="${x}" ${q.ok?'':'disabled'}>BOYUTSAL SEVKİYAT SEÇ</button>`),key);};
UI.hdSet=function(x,on){const [where,id]=String(x).split(':'),o=G.emps[+id];if(!o)return;
 if(where==='deal'){const d=this.deal;if(!d||d.to!==o.id)return;d.ports=d.ports||{};const P=d.ports.give;
  if(!P){const b=on&&this.hdBest(o);if(!b){say('Boyutsal sevkiyat için bilinen liman çifti yok','war');return;}d.ports.give=b;}
  else if(on)P.dim=true;else delete P.dim;this.drawDeal();return;}
 const P=this._giftPorts?.to===o.id?this._giftPorts:null;
 if(!P){const b=on&&this.hdBest(o);if(!b){say('Boyutsal sevkiyat için bilinen liman çifti yok','war');return;}this._giftPorts={to:o.id,...b};}
 else if(on)P.dim=true;else delete P.dim;this.giftMenu(o.id);};
UI.giftAutoPorts=function(id){id=+id;if(this._giftPorts?.to===id)this._giftPorts=null;this.giftMenu(id);};
/* ═══ TİCARET-ACİL-EKSİKLER.0 — kaynak sözleşmesi formu: stok / aylık net, tek seferlik özel materyal kargosu, mobil alt çubuk ═══
   Veri tek yetki kuralından (Commerce.econView): kendi devlet her zaman; ortak yalnız karşılıklı ticaret paktı ya da istihbarat ≥3 ile,
   yoksa '?' (asla 0). MP misafirinde ortağın verisi yalnız host'un yetkiyle gönderdiği G.p.mpEcon'dan gelir. Form açıkken UI.tick
   (0,4 sn) yalnız görünüm imzası değişince yeniden boyar: pakt bozulunca ortak sayıları aynı tick içinde '?' olur. Dünyaya yazmaz. */
CommerceUI.econFmt=function(n,sign){if(n===null||n===undefined||!Number.isFinite(+n))return '?';const v=Math.round(+n*10)/10;return (sign&&v>0?'+':'')+(Math.abs(v)>=1000?fmt(v):String(v).replace('.',','));};
CommerceUI.econSig=function(){const o=G.emps[+$('cargoPartner')?.value];if(!o)return '';return JSON.stringify([Commerce.econView(G.p,G.p),Commerce.econView(G.p,o),$('cargoGive')?.value,$('cargoWant')?.value,$('cargoGiveN')?.value,$('cargoWantN')?.value,$('cargoEvery')?.value,$('cargoSource')?.value,$('cargoTarget')?.value]);};
CommerceUI.econHtml=function(o){
 const me=Commerce.econView(G.p,G.p),pv=Commerce.econView(G.p,o),F=this.econFmt,give=$('cargoGive')?.value,want=$('cargoWant')?.value;
 const every=Math.max(1,+$('cargoEvery')?.value||30),gn=+$('cargoGiveN')?.value||0,wn=+$('cargoWantN')?.value||0;
 const lvl={pact:'ticaret paktı',intel:'istihbarat ≥3'}[pv?.level]||null;
 let h=`<div class="ph">STOK VE AYLIK DEĞİŞİM</div><div class="mini cargoEconWho" data-level="${pv?.level||'none'}">${lvl?esc(o.name)+' verisi: '+lvl+' hakkıyla':esc(o.name)+' stok / aylık değişimi bilinmiyor (?) · ticaret paktı ya da istihbarat ≥3 gerekir'}</div>`;
 h+=`<table class="cargoEconT"><thead><tr><th>Mal</th><th>Senin stok</th><th>Senin /ay</th><th>${esc(o.name)} stok</th><th>${esc(o.name)} /ay</th></tr></thead><tbody>`;
 for(const k of Commerce.resources){const role=k===give?'give':k===want?'want':'';const ci=me.contracts||{out:{},in:{}};
  const cc=(ci.out[k]?' <span class="cEcC" title="Mevcut sözleşmelerle aylık giden">−'+F(ci.out[k])+'</span>':'')+(ci.in[k]?' <span class="cEcC" title="Mevcut sözleşmelerle aylık gelen">+'+F(ci.in[k])+'</span>':'');
  h+=`<tr data-r="${k}" data-role="${role}"><td>${RES[k].ico} ${RES[k].n}${role==='give'?' ⇢':role==='want'?' ⇠':''}</td><td>${F(me.res[k])}</td><td class="${(me.inc[k]||0)<0?'neg':''}">${F(me.inc[k],true)}${cc}</td>`+
   `<td data-k="ps">${pv?.level?F(pv.res[k]):'?'}</td><td data-k="pn" class="${pv?.level&&(pv.inc[k]||0)<0?'neg':''}">${pv?.level?F(pv.inc[k],true):'?'}</td></tr>`;}
 h+='</tbody></table>';
 const m=x=>Math.round(x*30/every*10)/10;
 h+=`<div class="mini cargoEconPlan">Bu sözleşme · gönderdiğin ${RES[give]?.n||'?'}: ${gn} / ${every} gün → 30 gün ${F(m(gn))} · 60 gün ${F(m(gn)*2)} · 180 gün ${F(m(gn)*6)} · aldığın ${RES[want]?.n||'?'}: ${wn} / ${every} gün → 30 gün ${F(m(wn))} · 60 gün ${F(m(wn)*2)} · 180 gün ${F(m(wn)*6)}. Aylık değişim geçen ayın gerçek ekonomisidir; gelecek üretim garantisi değildir.</div>`;
 const src=$('cargoSource')?.value,dst=$('cargoTarget')?.value;if(src!==''&&dst!==''&&src!==undefined&&dst!==undefined&&G.sys[+src]&&G.sys[+dst]){const cap=Math.floor(Commerce.volume(G.p,+src,+dst));
  h+=`<div class="mini cargoEconCap" data-cap="${cap}">Seçili hat sefer kapasitesi: ${cap} birim/sefer (iki yönde ayrı ayrı)${gn>cap||wn>cap?' · <b class="neg">bu miktar sığmaz</b>':''} · rezerv: gönderdiğin mal deponda kalır, her sefer yüklemede düşer.</div>`;}
 if(G.cfg.strategic){
  const yes=b=>b===null||b===undefined?'?':b?'var':'yok';
  h+='<div class="mini cargoEconRare">'+STRATEGIC_IDS.map(k=>{const a=me.strat?.[k],b=pv?.strat?.[k];
   return `<div data-rare="${k}">${RES[k].ico} ${RES[k].n} · senin depon ${F(a?.amount)}${a?.produce?' · üretiyorsun':''} | ${esc(o.name)}: `+(pv?.level&&b?`yatak ${yes(b.deposit)} · depoda ${b.amount!==null?F(b.amount):yes(b.stock)} · üretim ${yes(b.produce)} · satışa uygun ${yes(b.sell)}`:'?')+'</div>';}).join('')+'</div>';
 }
 return h;
};
CommerceUI.econPaint=function(){const box=$('cargoEcon');if(!box)return;const o=G.emps[+$('cargoPartner')?.value];if(!o)return;const sig=this.econSig();if(sig===box.dataset.sig)return;box.dataset.sig=sig;box.innerHTML=this.econHtml(o);};
CommerceUI.rareHtml=function(o){
 if(!G.cfg.strategic)return '';const me=G.p,ev=Commerce.econView(me,o);
 return `<div class="cargoRare" id="cargoRare"><div class="ph">TEK SEFERLİK ÖZEL MATERYAL KARGOSU</div><div class="mini">Özel materyal düzenli aylık sözleşmeyle taşınamaz (motor reddeder). Burada yalnız tek seferlik fiziksel kargo hazırlanır: 1–12 tam birim. Genişletilmiş hat iki tarafta Galaktik Lojistik ve yakıt ister. Kısa, izinli liman hattı bu araştırmayı gerektirmez, konvoy yalnız varışta teslim eder. Teklif müzakere masasında karşılığıyla tamamlanır ve oradan gönderilir.</div>`+
  `<div class="row">Yön <select id="rareDir"><option value="give">Gönder (senin deponden)</option><option value="want">İste (${esc(o.name)} deposundan)</option></select></div>`+
  `<div class="row">Malzeme <select id="rareRes">${STRATEGIC_IDS.map(k=>`<option value="${k}">${RES[k].ico} ${RES[k].n} · senin depon ${typeof strategicStockText==='function'?strategicStockText(me,k).replace(/^stok /,''):Math.floor(me.res[k]||0)}${ev?.level&&ev.strat?.[k]?' · onun: '+(ev.strat[k].amount!==null?ev.strat[k].amount:ev.strat[k].stock?'var':'yok'):''}</option>`).join('')}</select> Miktar <input id="rareN" type="number" min="1" max="12" step="1" value="1" inputmode="numeric" style="width:58px"></div>`+
  `<div class="mini" id="rareWhy" role="status"></div><button class="abtn" id="rareOpen" data-a="commerceRareDeal">MÜZAKERE MASASINDA TEKLİF HAZIRLA</button></div>`;
};
CommerceUI.rareCheck=function(){const why=$('rareWhy'),btn=$('rareOpen');if(!why||!btn)return null;const me=G.p,o=G.emps[+$('cargoPartner')?.value];
 const dir=$('rareDir').value,r=$('rareRes').value,n=+$('rareN').value,errs=[];
 if(!Number.isInteger(n)||n<1||n>12)errs.push('Miktar 1–12 tam birim olmalı');
 const gate=Commerce.pairGate(me,o,true);if(gate)errs.push(gate);
 if(dir==='give'&&(me.res[r]||0)<n)errs.push('Deponda yeterli '+RES[r].n+' yok ('+Math.floor(me.res[r]||0)+')');
 if(dir==='want'){const ev=o&&Commerce.econView(me,o);if(ev?.level&&ev.strat?.[r]&&!ev.strat[r].stock)errs.push(o.name+' deposunda '+RES[r].n+' yok');}
 why.textContent=errs.length?'✕ '+errs.join(' · '):'Liman, rota, genişletilmiş hat için Lojistik, yakıt ve izinler teklifte '+(PortPick.guest()?'host tarafından ':'')+'kanonik olarak denetlenir.';
 btn.disabled=!!errs.length;return errs.length?null:{dir,r,n,o};};
CommerceUI.rareDeal=function(){const c=this.rareCheck();if(!c)return;const {dir,r,n,o}=c,src=$('cargoSource')?.value,dst=$('cargoTarget')?.value;
 const it={t:'cargo',r,v:n},ports=src!==''&&dst!==''&&src!==undefined&&dst!==undefined?(dir==='give'?{source:+src,target:+dst}:{source:+dst,target:+src}):null;
 UI.closeModal();UI.forgetDeal?.(o.id);UI.openDeal(o.id);
 if(UI.deal&&UI.deal.to===o.id){UI.deal.give=dir==='give'?[it]:[];UI.deal.want=dir==='want'?[it]:[];if(ports)(UI.deal.ports={})[dir]=ports;UI.drawDeal();}};
CommerceUI.acilExtras=function(){
 const mbd=$('modal')?.querySelector('.mbd');if(!mbd||!$('cargoWant')||$('cargoEcon'))return;const o=G.emps[+$('cargoPartner').value];if(!o)return;
 const kind=mbd.querySelector('.commerceKind');if(kind&&kind.tagName!=='DETAILS'){const d=document.createElement('details');d.className='mini commerceKind';d.innerHTML='<summary>Düzenli fiziksel ticaret nasıl işler?</summary>'+kind.innerHTML;kind.replaceWith(d);}
 const want=$('cargoWant').closest('.row');want.insertAdjacentHTML('afterend','<div id="cargoEcon" class="cargoEcon"></div>');
 const why=$('cargoReason');if(why)why.insertAdjacentHTML('beforebegin',this.rareHtml(o));
 for(const id of ['cargoGive','cargoWant','cargoGiveN','cargoWantN','cargoEvery','cargoSource','cargoTarget'])$(id)?.addEventListener('change',()=>this.econPaint());
 for(const id of ['rareDir','rareRes','rareN'])$(id)?.addEventListener('change',()=>this.rareCheck());
 this.econPaint();this.rareCheck();this.mobileFit();
};
/* Android yatay + ekran klavyesi: alt çubuk (Teklif et / Vazgeç) her zaman görünür; görsel görüş alanı küçülünce pencere ona sığar, odaklanan alan görünür kalır */
CommerceUI.mobileFit=function(){const m=$('modal'),box=m?.querySelector('.mbox');if(!box)return;const vv=window.visualViewport;
 if(vv&&m.classList.contains('commerceHost'))box.style.maxHeight=Math.max(200,Math.floor(vv.height))+'px';else box.style.maxHeight='';};
if(typeof window!=='undefined'&&window.visualViewport&&!window._acilVV){window._acilVV=true;window.visualViewport.addEventListener('resize',()=>{if($('cargoEcon'))CommerceUI.mobileFit();});}
if(typeof document!=='undefined'&&!document._acilFocus){document._acilFocus=true;document.addEventListener('focusin',ev=>{const t=ev.target;if(t&&t.closest&&t.closest('#modal.commerceHost .mbd')&&/^(INPUT|SELECT)$/.test(t.tagName))setTimeout(()=>{try{t.scrollIntoView({block:'nearest'});}catch{}},250);});}
try{if(typeof document!=='undefined'&&document.head&&!document.getElementById('acilCommerceCss')){const st=document.createElement('style');st.id='acilCommerceCss';st.textContent=
 '#modal.commerceHost .mft{flex-direction:row;flex-wrap:wrap;gap:6px;padding:6px 10px calc(6px + env(safe-area-inset-bottom,0px));border-top:1px solid var(--line,#2a3b55)}'+
 '#modal.commerceHost .mft>.ch{flex:1 1 120px;min-height:44px;text-align:center}'+
 '#modal.commerceHost input,#modal.commerceHost select{min-height:34px;background:#0d1a2b;color:#eef4ff;border:1px solid #3a5272}'+
 '#modal.commerceHost .abtn{min-height:40px}'+
 '.cargoEconT{width:100%;border-collapse:collapse;font-size:11px;margin:4px 0}.cargoEconT th,.cargoEconT td{padding:2px 4px;text-align:right;border-bottom:1px solid rgba(120,150,190,.18);white-space:nowrap}'+
 '.cargoEconT th:first-child,.cargoEconT td:first-child{text-align:left}.cargoEconT tr[data-role=give] td{color:#ffd88a}.cargoEconT tr[data-role=want] td{color:#9fe7ff}.cargoEconT .neg{color:#ff8a8a}.cEcC{opacity:.75;font-size:10px}'+
 '.cargoEcon{overflow-x:auto}.cargoRare{margin-top:8px;border-top:1px solid rgba(120,150,190,.25);padding-top:6px}details.commerceKind summary{cursor:pointer;min-height:28px}'+
 '.hdBox{margin:6px 0;padding:6px 8px;border:1px solid #7a5cad;border-radius:6px;background:rgba(60,38,96,.28)}.hdBox[data-state=on]{border-color:#c9a2ff}.hdRow{display:flex;justify-content:space-between;gap:10px}.hdRow b{text-align:right}.hdWhy{color:#ffb37a}.hdBox .abtn{min-height:40px;margin-top:4px}'+
 '.giftOver{opacity:.55}';document.head.appendChild(st);}}catch{}
{const form1=CommerceUI.form;CommerceUI.form=function(partner){const r=form1.call(this,partner);try{this.acilExtras();}catch(err){console.error(err);}return r;};}
{const tick0=UI.tick;UI.tick=function(){const r=tick0.apply(this,arguments);if($('cargoEcon'))try{CommerceUI.econPaint();}catch{}return r;};}
{const act0=UI.act;UI.act=function(a,x,el){if(a==='strategicMapToggle'){View.strategicLabels=View.strategicLabels===false;CommerceUI.buttons();View.invalidateRenderCaches('strategicLabels');return;}if(a==='commerceRareDeal'){CommerceUI.rareDeal();return;}if(a==='commerceRareShow'){$('cargoRare')?.scrollIntoView({block:'start'});return;}return act0.call(this,a,x,el);};}
