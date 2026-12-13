'use strict';
/* FED-HARITA-TICARET-UX.0 (Paket 2) — MP8_SCEN=FH: host + B + C gerçek STARS misafir arayüzü.
   A35: misafirde federasyon uzun basma yardımı gerçek dokunuşla (CDP touch); pasif seçenek, arşiv pusulası ve bir aktif karar.
   Yardım yalnız bilgi: host dünyası (federasyon, savaş, kaynak, RNG) değişmez; normal dokunuş host komutuyla uygulanır.
   B34: orta ölçek materyal simgeleri misafirde yalnız o oyuncunun bildiği yataklar (ayna kuralı strategicDepositKnown);
   host / öteki misafirin bildiği yatak ne aynaya ne haritaya girer. Çizim host dünyasını değiştirmez.
   C36: misafirin borsa satırında rota / ETA host'un kanonik hesabından (mevcut 'mkt' görünümünde yetkili route alanı; yeni ağ komutu yok):
   değer host'un doğrudan hesabıyla aynı, host dünyası değişmez; ilan rev'i / karşılık uyuşmazsa eski değer "yeniden hesaplanıyor" ile kalır
   (yeni seçime uygulanmaz); gerçek teklif sonrası yeni karşılığın rotası gelir; görünüm değişip panel yeniden çizilince taslak ve kaydırma korunur. */
const assert=require('node:assert/strict');
module.exports=async({test,pg,metrics,shot,wait,tap,settle,syncCheck,sleep})=>{
 const {H,B,C}=pg,M=metrics.fht={};
 const ids=[await B.evaluate(()=>MP1Join.empireId),await C.evaluate(()=>MP1Join.empireId)];
 const hostState=()=>H.evaluate(()=>JSON.stringify({feds:G.feds.map(f=>({v:f.vote&&{yes:f.vote.yes,no:f.vote.no,motion:f.vote.motion},d:f.decisions})),w:G.emps.map(e=>e.war),r:G.emps.map(e=>e.res),rng:RND_STATE}));
 /* gerçek dokunuşla uzun basma → #fedHoldHelp; bırakınca kapanır; ekran içinde; metin aria-description ile aynı */
 const hold=async(p,sel)=>{
  const loc=p.locator(sel).first();await loc.scrollIntoViewIfNeeded();await sleep(250);
  const bb=await loc.boundingBox(),vp=p.viewportSize(),cdp=await p.context().newCDPSession(p);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:bb.x+bb.width/2,y:bb.y+bb.height/2}]});
  const tip=p.locator('#fedHoldHelp');await tip.waitFor({state:'visible',timeout:4000});
  const text=await tip.innerText(),box=await tip.boundingBox(),desc=await loc.getAttribute('aria-description');
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();await sleep(200);
  assert.equal(text,desc);assert.ok(box.x>=0&&box.y>=0&&box.x+box.width<=vp.width+1&&box.y+box.height<=vp.height+1,'ipucu ekran dışı');
  assert.equal(await tip.isVisible(),false,'bırakınca kapanmadı');
  return {text,box:[box.x,box.y,box.width,box.height].map(Math.round)};
 };
 await test('FH-A35 · host fikstürü: host + B + C federasyonu, açık başkan oyu, B önerisinde onaylı ortak saldırı kararı',async()=>{
  const fx=await H.evaluate(([b,c])=>{
   MP1Host.host.local({kind:'speed',value:0});
   const members=[0,b,c],f={id:++G.fedUid,name:'Sınama Birliği',type:'askeri',members,leader:0,founder:0,
    laws:{savasOnay:true,filo:true},charter:fedDefaultCharter('askeri'),nextVote:G.day+900,vote:null,treasury:0,fund:{ala:60,ene:3000},
    founded:G.day,typeSince:G.day,cohesion:100};
   for(const id of members){const e=G.emps[id];e.res.etk=id===c?0:400;
    for(const o of G.emps)if(o.id!==id&&!o.wild){(e.contact||={})[o.id]=true;(e.intel||={})[o.id]=3;e.rel[o.id]=70;if(members.includes(o.id))(e.ally||={})[o.id]=true;}}
   G.feds.push(f);fedNormalize(f);fedRefreshRepresentation(f,true);
   /* Ulaşım bu kapının konusu değil (Node A32 ve SP A35 ile aynı sabit erişim); uygulama ve savaş ilanı gerçek. */
   aiFedHelp=(e,o)=>e&&o?{ok:true,eta:30}:null;
   const t=G.emps.find(o=>!o.dead&&!o.wild&&!members.includes(o.id)&&fedSupportGate(G.emps[b],o).ok);
   f.decisions={k1:{id:'k1',kind:'newWar',sponsor:b,target:t.id,by:b,approved:[b,0],expires:G.day+120,state:'ready'}};
   const v=proposeFedMotion(G.p,'elect',{target:b});if(!v.ok)throw Error('oy açılmadı: '+v.why);
   MP1Host.host.publish();return {fid:f.id,t:t.id};
  },ids);
  M.fixture=fx;await syncCheck('FH-A35-fikstur');return fx;
 });
 for(const [seat,p] of [['B',B],['C',C]]){
  await test('FH-A35 · '+seat+' gerçek dokunuşla uzun basma: temsil (pasif/aktif), arşiv pusulası, karar yardımı; host dünyası değişmez',async()=>{
   const s0=await hostState();
   await p.evaluate(()=>{UI.closeModal();UI.openFed();UI.fedTab='manage';UI.openFed();for(const d of document.querySelectorAll('#diploPane .fedTabBody details'))d.open=true;});
   const temsil=await hold(p,'#diploPane [data-a="fedMotion"][data-x="charter:ballot:equal"]');
   const ballot=await p.evaluate(()=>FED_BALLOTS.equal.d);assert.ok(temsil.text.includes(ballot),'temsil açıklaması kanonik değil');assert.match(temsil.text,/bedeli 100 Etki/);
   if(seat==='C')assert.match(temsil.text,/Kullanılamıyor · /,'C (0 Etki) pasif seçenek nedeni yok');
   const rec=await p.evaluate(()=>{DiplomaticInbox.sync&&DiplomaticInbox.sync();const r=DiplomaticInbox.state().records.find(n=>n.kind==='fedvote'&&n.status==='pending');if(!r)return null;UI.closeDiplo&&UI.closeDiplo();ArchiveUI.record(r.id);return r.id;});
   assert.ok(rec,'misafirde pusula kaydı yok');
   const arsiv=await hold(p,'[data-a="inboxYes"]');assert.match(arsiv.text,/açık pusulaya evet oyu verir/);
   await p.evaluate(()=>{UI.closeModal();UI.openFed();UI.fedTab='military';UI.openFed();});
   const karar=await hold(p,'#diploPane .fedTabBody .fedReady [data-a="fedExecute"]');
   assert.match(karar.text,/^Ortak saldırı kararı · ORTAK SAVAŞI BAŞLAT\..*Uygulayabilen: başkan veya öneren/);
   if(seat==='C')assert.match(karar.text,/Kullanılamıyor · Başkan veya yetkili önerici gerekli$/);
   await shot(p,'fh-a35-'+seat);
   await settle('FH-A35-'+seat);
   assert.equal(await hostState(),s0,'misafir uzun basması host dünyasını değiştirdi');
   M[seat]={temsil:temsil.box,arsiv:arsiv.box,karar:karar.box};return M[seat];
  });
 }
 await test('FH-A35 · B normal dokunuşla kararı uygular: host gerçek savaş ilanı, tek kez',async()=>{
  const t=M.fixture.t;
  await B.evaluate(()=>{UI.closeModal();UI.openFed();UI.fedTab='military';UI.openFed();});
  await tap(B,'#diploPane .fedTabBody .fedReady [data-a="fedExecute"]');
  await wait(H,([b,t])=>G.emps[b].war[t]===true,[ids[0],t],20000);
  const r=await H.evaluate(([fid,b,t])=>({state:fedOf(fid).decisions.k1.state,war:G.emps[b].war[t],host:G.emps[0].war[t]}),[M.fixture.fid,ids[0],t]);
  assert.equal(r.state,'applied');assert.equal(r.war,true);
  await syncCheck('FH-A35-uygula');return r;
 });
 /* ── B34 ── */
 await test('FH-B34 · host fikstürü: X yalnız host, Y yalnız B, Z yalnız C yüzey araştırmalı (hepsi keşfedilmiş)',async()=>{
  const fx=await H.evaluate(([b,c])=>{
   G.cfg.strategic=true;
   const free=G.sys.filter(s=>s.owner<0&&s.planets.length>=2&&!s.planets.some(p=>p.col));
   const pick=[];for(const s of free){if(pick.every(o=>dist(o,s)>500))pick.push(s);if(pick.length===3)break;}
   const [X,Y,Z]=pick,who=[0,b,c],keys=['nul','exp','bio'];
   for(const s of G.sys)for(const p of s.planets)if(p.strategic&&p.owner<0)delete p.strategic;
   pick.forEach((s,i)=>{s.planets[0].strategic=keys[i];for(const id of who)if(!s.seen.includes(id))s.seen.push(id);s.surv=(s.surv||[]).filter(id=>!who.includes(id));s.surv.push(who[i]);});
   updateVision();MP1Host.host.publish();
   return {X:X.id,Y:Y.id,Z:Z.id};
  },ids);
  M.b34={fx};await syncCheck('FH-B34-fikstur');return fx;
 });
 const oreAt=(p,id,z)=>p.evaluate(([id,z])=>{UI.closeModal();UI.closeDiplo&&UI.closeDiplo();const s=G.sys[id];View._pan=null;View.cam.x=s.x;View.cam.y=s.y;View.cam.z=z;
  View.draw(performance.now());View.draw(performance.now());const o=View._oreMid||{boxes:[]};
  return {cfg:!!G.cfg.strategic,mine:o.boxes.filter(b=>b.s===id).map(b=>b.keys),planet:(s.planets||[]).map(q=>q.strategic||null).filter(Boolean)};},[id,z]);
 for(const [seat,p,own] of [['H',H,'X'],['B',B,'Y'],['C',C,'Z']]){
  await test('FH-B34 · '+seat+' orta ölçekte (z .25) yalnız kendi bildiği yatak; ayna yatağı taşımaz; yakın (.6) / uzak (.08) simge yok',async()=>{
   const fx=M.b34.fx,s0=await hostState(),r={},key={X:'nul',Y:'exp',Z:'bio'};
   await wait(p,()=>G.cfg.strategic===true,null,15000);
   for(const k of ['X','Y','Z']){
    const a=await oreAt(p,fx[k],.25);r[k]=a;
    assert.equal(a.cfg,true,'misafirde strategic ayarı yok');
    if(k===own){assert.deepEqual(a.mine,[key[k]],seat+' kendi yatağını görmüyor');assert.deepEqual(a.planet,[key[k]]);}
    else{assert.deepEqual(a.mine,[],seat+' '+k+' yatağını gördü (sızıntı)');if(seat!=='H')assert.deepEqual(a.planet,[],seat+' aynasında '+k+' yatağı var');}
   }
   for(const z of [.6,.08]){const a=await oreAt(p,fx[own],z);assert.deepEqual(a.mine,[],'z='+z+' simge çizildi');}
   await oreAt(p,fx[own],.25);await shot(p,'fh-b34-'+seat);
   assert.equal(await hostState(),s0,'çizim host dünyasını değiştirdi');
   M.b34[seat]=Object.fromEntries(Object.entries(r).map(([k,v])=>[k,v.mine.join(',')||'-']));return M.b34[seat];
  });
 }
 /* ── C36 ── */
 const hostHash=()=>H.evaluate(()=>{let h=0;const t=serialize()+'|'+RND_STATE;for(let i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))|0;return h;});
 const closeAll=p=>p.evaluate(()=>{try{UI.closeModal();}catch{}try{if(document.getElementById('diploPane')?.classList.contains('show'))UI.act('closeDiplo');}catch{}});
 const pane=async p=>{await closeAll(p);await p.evaluate(()=>UI.act('marketPane'));await sleep(250);if(await p.locator('#diploPane .mktHome').count())await tap(p,'#diploPane .mktEnter [data-a="mktTab"]');
  if(await p.locator('#diploPane [data-a="mktTab"][data-x="list"]:not(.pri)').count())await tap(p,'#diploPane [data-a="mktTab"][data-x="list"]');};
 const eta=(p,id)=>p.evaluate(id=>{const x=document.querySelector('#diploPane .mktRow[data-id="'+id+'"] .mktEta');return x?{st:x.dataset.state||null,ok:x.dataset.ok,t:x.textContent}:null;},id);
 await test('FH-C36 · host fikstürü: Konsey borsası, host / B / C limanları, C ilanı (40 Mineral, tek sefer)',async()=>{
  const fx=await H.evaluate(([b,c])=>{const E=[G.p,G.emps[b],G.emps[c]];
   for(const x of E)for(const y of E)if(x!==y){x.contact[y.id]=true;x.rel[y.id]=80;if(x.embargo)delete x.embargo[y.id];}
   for(const x of E){for(const k of ['min','ene','ala'])x.res[k]=3000;x.res.etk=Math.max(x.res.etk,400);}
   const hh=G.sys[G.p.home],hcol=hh.planets.find(p=>p.col&&p.owner===0);hcol.col.b.liman=1;hcol.col.pop=Math.max(hcol.col.pop,120);
   const free=hh.lanes.map(i=>G.sys[i]).filter(s=>s.owner<0&&s.planets.length&&!s.planets.some(p=>p.col));
   const ports=[];for(const [k,id] of [[0,b],[1,c]]){const n=free[k],pl=n.planets[0],X=G.emps[id];pl.owner=id;pl.col=JSON.parse(JSON.stringify(hcol.col));pl.col.e=id;pl.col.b={liman:1};pl.col.pop=120;pl.col.q=[];
    X.colonies.push({s:n.id,p:0});n.owner=id;ports.push(n.id);}
   for(const s of [hh,...ports.map(i=>G.sys[i])])for(const id of [0,b,c])if(!s.seen.includes(id))s.seen.push(id);
   G.council={name:councilName(),founder:0,members:G.emps.filter(e=>!e.dead&&!e.wild).map(e=>e.id),laws:{borsaKur:true},targeted:{},treasury:0,president:0,termStart:G.day,terms:{},voteIn:12,vote:null,dead:false,pariahs:{}};
   marketInit();updateVision();Commerce.state();
   const r=Commerce.boardPost(G.emps[c],{side:'sell',r:'min',v:40,mode:'once',price:null});if(!r.ok)throw Error('ilan: '+r.why);
   const L=Commerce.boardState().list.at(-1),i=Commerce.boardRouteInfo(L,b,Commerce.boardProbePay(L));
   MP1Host.host.publish();return {id:L.id,rev:L.rev,eta:i.eta,hops:i.hops,why:i.why||null};},ids);
  assert.equal(fx.why,null,'fikstürde rota yok');M.c36={fx};await syncCheck('FH-C36-fikstur');return fx;
 });
 await test('FH-C36 · B borsa satırında host kanonik rota / ETA ("tahmini · host hesabı"); host dünyası değişmez',async()=>{
  const {fx}=M.c36,h0=await hostHash();
  await pane(B);await wait(B,id=>!!document.querySelector('#diploPane .mktRow[data-id="'+id+'"] .mktEta[data-state="host"]'),fx.id,20000);
  const r=await eta(B,fx.id);await shot(B,'fh-c36-route');
  assert.equal(r.ok,'1');assert.ok(r.t.includes('tahmini ≈'+fx.eta+' gün · '+fx.hops+' sıçrama'),r.t);assert.match(r.t,/host hesabı/);
  assert.equal(await hostHash(),h0,'rota görünümü host dünyasını değiştirdi');M.c36.B=r;return r;
 });
 await test('FH-C36 · uyuşmayan rev / karşılık: eski değer "yeniden hesaplanıyor"; gerçek teklif sonrası yeni karşılığın host rotası',async()=>{
  const {fx}=M.c36;
  const u=await B.evaluate(id=>{const L=UI.boardRows().find(L=>L.id===id),pay={r:L.route.r,v:L.route.v},d=document.createElement('div');
   const f=(L2,p2)=>{d.innerHTML=UI.boardRouteMp(L2,G.p.id,p2);const x=d.firstChild;return {st:x.dataset.state,t:x.textContent};};
   return {same:f(L,pay),rev:f({...L,rev:L.rev+1},pay),pay:f(L,{r:pay.r,v:pay.v+7}),none:f({...L,route:undefined},pay)};},fx.id);
  assert.equal(u.same.st,'host');for(const k of ['rev','pay']){assert.equal(u[k].st,'refresh',k);assert.match(u[k].t,/yeniden hesaplanıyor/);assert.ok(u[k].t.includes('≈'+fx.eta+' gün'),k);}
  assert.equal(u.none.st,'pending');assert.match(u.none.t,/Rota bilinmiyor/);
  /* gerçek dokunuşla teklif: Etki 5 → host satırı yeni karşılıkla yeniden hesaplar */
  await tap(B,'#diploPane .mktRow[data-id="'+fx.id+'"] [data-a="mktBidOpen"]');
  await tap(B,'#diploPane [data-a="mktSel"][data-x="br:etk"]');
  for(let n=0;n<40;n++){const cur=await B.evaluate(()=>UI.boardUi().bv);if(cur<=5)break;await tap(B,'#diploPane [data-a="mktStep"][data-x="bv:'+(cur-5>=10?-10:-1)+'"]');}
  const want=await B.evaluate(()=>UI.boardUi().bv);
  await tap(B,'#diploPane [data-a="mktBid"]');
  await wait(H,([id,b])=>Commerce.boardState().list.find(L=>L.id===id).bids.some(B=>B.by===b),[fx.id,ids[0]],20000);
  await H.evaluate(()=>MP1Host.host.publish());
  await wait(B,([id,v])=>{const L=UI.boardRows().find(L=>L.id===id);return !!(L&&L.route&&L.route.r==='etk'&&L.route.v===v&&document.querySelector('#diploPane .mktRow[data-id="'+id+'"] .mktEta[data-state="host"]'));},[fx.id,want],20000);
  const canon=await H.evaluate(([id,b,v])=>{const L=Commerce.boardState().list.find(L=>L.id===id),i=Commerce.boardRouteInfo(L,b,{r:'etk',v});return {eta:i.eta,hops:i.hops};},[fx.id,ids[0],want]);
  const r=await eta(B,fx.id);assert.ok(r.t.includes('tahmini ≈'+canon.eta+' gün · '+canon.hops+' sıçrama'),r.t);
  return {u,want,canon,r:r.t};
 });
 await test('FH-C36 · yanıt gelip panel yeniden çizilince teklif taslağı (miktar) ve kaydırma korunur',async()=>{
  const {fx}=M.c36;
  const id2=await H.evaluate(c=>{const r=Commerce.boardPost(G.emps[c],{side:'sell',r:'ene',v:30,mode:'once',price:null});if(!r.ok)throw Error(r.why);MP1Host.host.publish();return r.id;},ids[1]);
  await wait(B,id=>!!document.querySelector('#diploPane .mktRow[data-id="'+id+'"] [data-a="mktBidOpen"]'),id2,20000);
  await tap(B,'#diploPane .mktRow[data-id="'+id2+'"] [data-a="mktBidOpen"]');
  await tap(B,'#diploPane [data-a="mktStep"][data-x="bv:10"]');await tap(B,'#diploPane [data-a="mktStep"][data-x="bv:10"]');
  /* gerçek kaydırıcı: satırın kaydırılabilir en yakın atası (yerinde çizimde aynı düğüm kalır) */
  const before=await B.evaluate(()=>{let n=document.querySelector('#diploPane .mktRow');while(n&&!(n.scrollHeight>n.clientHeight+4&&/auto|scroll/.test(getComputedStyle(n).overflowY)))n=n.parentElement;if(!n)return null;n.scrollTop=Math.min(80,n.scrollHeight-n.clientHeight);const M=UI.boardUi();return {bv:M.bv,bidFor:M.bidFor,top:n.scrollTop,max:n.scrollHeight-n.clientHeight};});
  assert.ok(before&&before.top>0,'kaydırılabilir borsa paneli yok '+JSON.stringify(before));
  /* host günü 5 ilerler → host rotayı yeniden hesaplar → mkt görünümü değişir → misafir paneli yerinde yeniden çizer */
  const d0=await B.evaluate(id=>UI.boardRows().find(L=>L.id===id).route.day,id2);
  await H.evaluate(()=>{G.day+=5;MP1Host.host.publish();});
  await wait(B,([id,d])=>{const L=UI.boardRows().find(L=>L.id===id);return !!(L&&L.route&&L.route.day>d);},[id2,d0],20000);await sleep(400);
  const after=await B.evaluate(()=>{let n=document.querySelector('#diploPane .mktRow');while(n&&!(n.scrollHeight>n.clientHeight+4&&/auto|scroll/.test(getComputedStyle(n).overflowY)))n=n.parentElement;const M=UI.boardUi();return {bv:M.bv,bidFor:M.bidFor,top:n?n.scrollTop:-1,shown:document.querySelector('#diploPane [data-a="mktBid"]')?.textContent||''};});
  assert.equal(after.bv,before.bv);assert.equal(after.bidFor,before.bidFor);assert.ok(Math.abs(after.top-before.top)<=2,'kaydırma '+before.top+' → '+after.top);
  assert.ok(after.shown.includes(String(before.bv)),'taslak düğmesi miktarı');
  await shot(B,'fh-c36-taslak');return {before,after};
 });
};
