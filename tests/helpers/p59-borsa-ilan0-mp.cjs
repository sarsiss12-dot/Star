'use strict';
/* P59-BORSA-İLAN.0 — BI senaryosu (MP8_SCEN=BI): host + B + C (ayrı Chromium, gerçek STARS misafir arayüzü). Yerel relay + TLS vekili; fiziksel cihaz / Render DEĞİL.
   B0 fikstür (host): Konsey + borsaKur, host / B / C limanları host başkentinin komşularında, karşılıklı temas + liman tanıma.
   B1 B (800×360) gerçek dokunuşla İlan Oluştur → TEK SEFER → Mineral → İLAN VER; host'ta tek ilan, ücret bir kez (Etki), stok ayrılmaz; C aynası ilanı görür.
   B2 C gerçek dokunuşla TEKLİF HAZIRLA → Enerji → TEKLİF ET; host da kendi gerçek panelinden teklif verir. Gizlilik: C yalnız kendi teklifini,
      host yalnız kendisininkini görür; B (ilan sahibi) ikisini görür. Teklif hiçbir şey tüketmez.
   B3 B C'nin teklifine KARŞI TEKLİF (dokunuş); C KARŞI TEKLİFİ KABUL (dokunuş); B SON ONAY · KABUL (dokunuş) → tek borsa sözleşmesi (iki fiziksel kargo bacağı),
      imzada mal yazılmaz; host'un teklifi kapanır.
   B4 konvoylar: mineral B'den yüklemede düşer, C'ye yalnız varışta bir kez; karşılık enerji C'den B'ye bir kez. İkinci kabul (ham komut) reddedilir, ikinci teslim yok.
   B5 R1 kapıları MP'de: ham 'market' komutu (anlık borsa) ve B → C ham 'res' teklifi host'ta reddedilir, stok değişmez.
   P60-BORSA-DOĞAL-KABUL.0 (bilinçli güncelleme): ilan ücreti ilan anında değil, B'nin SON ONAYINDA (eşleşme) host'ta bir kez alınır:
   B1 ilan anında 0 ◈, B3 son onayda 8 ◈ (B'nin misafir görünümünde "İlan ücreti ödendi: 8 ◈"). */
const assert=require('assert/strict');
module.exports=async X=>{const {test,pg,metrics,sleep,shot,wait,tap,settle}=X;
 const M=metrics.p59={};const H=pg.H,B=pg.B,C=pg.C;
 const EB=await B.evaluate(()=>MP1Join.empireId),EC=await C.evaluate(()=>MP1Join.empireId);
 const closeAll=p=>p.evaluate(()=>{try{UI.closeModal();}catch{}try{if(document.getElementById('diploPane')?.classList.contains('show'))UI.act('closeDiplo');}catch{}});
 const days=n=>H.evaluate(n=>{for(let i=0;i<n*2;i++){G.day+=.5;dailyTick(.5);}MP1Host.host.publish();},n);
 /* BORSA-SADE-PANEL-İLANLAR.0 (bilinçli güncelleme): araç düğmesi sade Borsa ana ekranını açar; ilan bölümüne gerçek kullanıcı akışı olan tek İLANLAR
    girişine dokunularak geçilir (K0'da ana ekran yok → adım atlanır). */
 const pane=async p=>{await closeAll(p);await p.evaluate(()=>UI.act('marketPane'));await sleep(250);if(await p.locator('#diploPane .mktHome').count())await tap(p,'#diploPane .mktEnter [data-a="mktTab"]');};
 const res=(p,cid)=>p.waitForFunction(cid=>{const r=MP1Join.results.find(r=>r.cid===cid);return r?{status:r.status,code:r.code||null,why:r.why||null}:null;},cid,{timeout:20000,polling:150}).then(h=>h.jsonValue());
 const board=(p)=>p.evaluate(()=>UI.boardRows().map(L=>({id:L.id,by:L.by,r:L.r,v:L.v,st:L.st,rev:L.rev,bids:L.bids.map(B=>({id:B.id,by:B.by,r:B.r,v:B.v,st:B.st}))})));

 await test('B0 fikstür (host): Konsey + borsaKur, host / B / C limanları, temas ve liman tanıma',async()=>{
   M.fx=await H.evaluate(([b,c])=>{MP1Host.host.local({kind:'speed',value:0});const E=[G.p,G.emps[b],G.emps[c]];
     for(const x of E)for(const y of E)if(x!==y){x.contact[y.id]=true;x.war[y.id]=false;x.rel[y.id]=80;(x.intel||={})[y.id]=3;if(x.embargo)delete x.embargo[y.id];}
     for(const x of E){for(const k of ['min','ene','ala'])x.res[k]=3000;x.res.etk=400;}
     const hh=G.sys[G.p.home],hcol=hh.planets.find(p=>p.col&&p.owner===0);hcol.col.b.liman=1;hcol.col.pop=Math.max(hcol.col.pop,120);
     const free=hh.lanes.map(i=>G.sys[i]).filter(s=>s.owner<0&&s.planets.length&&!s.planets.some(p=>p.col));
     const ports=[];for(const [k,id] of [[0,b],[1,c]]){const n=free[k],pl=n.planets[0],X=G.emps[id];pl.owner=id;pl.col=JSON.parse(JSON.stringify(hcol.col));pl.col.e=id;pl.col.b={liman:1};pl.col.pop=120;pl.col.q=[];
       X.colonies.push({s:n.id,p:0});n.owner=id;ports.push(n.id);}
     for(const s of [hh,...ports.map(i=>G.sys[i])])for(const id of [0,b,c])if(!s.seen.includes(id))s.seen.push(id);
     G.council={name:councilName(),founder:0,members:G.emps.filter(e=>!e.dead&&!e.wild).map(e=>e.id),laws:{borsaKur:true},targeted:{},treasury:0,president:0,termStart:G.day,terms:{},voteIn:12,vote:null,dead:false};
     marketInit();updateVision();Commerce.state();MP1Host.host.publish();
     return {home:hh.id,ports,open:marketOpen(),capB:Commerce.boardOnceCap(G.emps[b]),capC:Commerce.boardOnceCap(G.emps[c])};},[EB,EC]);
   await settle('b0');const gm=await B.evaluate(()=>marketOpen());M.fx.guestOpen=gm;
   assert.equal(M.fx.open,true,'borsa açık');assert.equal(gm,true,'B aynası borsayı açık görüyor');assert.ok(M.fx.capB>=40,'B → C hattı 40 mineral taşır '+JSON.stringify(M.fx));});

 await test('B1 B (800×360) dokunuşla İLAN VER: TEK SEFER 40 Mineral; host\'ta tek ilan, ücret bir kez, stok ayrılmaz; C görür',async()=>{
   await B.setViewportSize({width:800,height:360});await pane(B);
   await tap(B,'#diploPane [data-a="mktTab"][data-x="new"]');await tap(B,'#diploPane [data-a="mktSel"][data-x="side:sell"]');await tap(B,'#diploPane [data-a="mktSel"][data-x="mode:once"]');
   await tap(B,'#diploPane [data-a="mktSel"][data-x="r:min"]');
   const v0=await B.evaluate(()=>UI.boardUi().v);for(let i=0;i<Math.max(0,Math.round((40-v0)/10));i++)await tap(B,'#diploPane [data-a="mktStep"][data-x="v:10"]');
   for(let i=0;i<Math.max(0,Math.round((v0-40)/10));i++)await tap(B,'#diploPane [data-a="mktStep"][data-x="v:-10"]');
   const v=await B.evaluate(()=>UI.boardUi().v);await shot(B,'bi-b1-ilan-800x360');
   const s0=await H.evaluate(b=>({etk:G.emps[b].res.etk,min:G.emps[b].res.min,n:(G.market.board?.list||[]).length}),EB);
   await tap(B,'#diploPane [data-a="mktPost"]');
   const L=await H.waitForFunction(b=>(G.market.board?.list||[]).filter(L=>L.by===b).map(L=>({id:L.id,r:L.r,v:L.v,mode:L.mode,price:L.price,st:L.st})).at(-1)||null,EB,{timeout:20000,polling:150}).then(h=>h.jsonValue());
   const s1=await H.evaluate(b=>({etk:G.emps[b].res.etk,min:G.emps[b].res.min,n:(G.market.board?.list||[]).length}),EB);
   await H.evaluate(()=>MP1Host.host.publish());await settle('b1');
   const seenB=await wait(B,id=>UI.boardRows().some(L=>L.id===id&&L.by===0),L.id,20000).then(()=>true).catch(()=>false);
   const seenC=await wait(C,id=>UI.boardRows().some(L=>L.id===id),L.id,20000).then(()=>true).catch(()=>false);
   const cBy=await C.evaluate(id=>UI.boardRows().find(L=>L.id===id)?.by,L.id),cExpect=await C.evaluate(b=>{const me=MP1Join.empireId;return b===me?0:b===0?me:b;},EB);
   M.lid=L.id;M.b1={v,L,s0,s1,seenB,seenC,cBy,cExpect};
   assert.deepEqual([L.r,L.v,L.mode,L.price],['min',v,'once',null]);assert.equal(s1.n,s0.n+1,'tek ilan');assert.equal(s0.etk-s1.etk,0,'P60: ilan anında ücret yok (eşleşmede)');assert.equal(s1.min,s0.min,'stok ayrılmaz');
   assert.equal(seenB,true,'B aynası kendi ilanını görüyor');assert.equal(seenC,true,'C aynası ilanı görüyor');assert.equal(cBy,cExpect,'C bakışında ilan sahibi B (π)');});

 await test('B2 C dokunuşla TEKLİF (Enerji) + host kendi panelinden teklif; gizlilik ve tüketim yok',async()=>{
   const lid=M.lid;await C.setViewportSize({width:844,height:390});await pane(C);
   await tap(C,'#diploPane [data-a="mktTab"][data-x="list"]');await tap(C,`#diploPane [data-a="mktBidOpen"][data-x^="${lid}"]`);
   await tap(C,'#diploPane [data-a="mktSel"][data-x="br:ene"]');
   const bv0=await C.evaluate(()=>UI.boardUi().bv);for(let i=0;i<Math.max(0,Math.round((30-bv0)/10));i++)await tap(C,'#diploPane [data-a="mktStep"][data-x="bv:10"]');
   const cOffer=await C.evaluate(()=>({r:UI.boardUi().br,v:UI.boardUi().bv}));await shot(C,'bi-b2-teklif-844x390');
   const c0=await H.evaluate(c=>({ene:G.emps[c].res.ene,etk:G.emps[c].res.etk}),EC);
   await tap(C,`#diploPane [data-a="mktBid"][data-x^="${lid}:"]`);
   await H.waitForFunction(([lid,c])=>Commerce.boardGet(lid).bids.some(B=>B.by===c&&B.st==='pending'),[lid,EC],{timeout:20000,polling:150});
   /* host kendi gerçek panelinden (tek oyunculu yol) */
   await closeAll(H);await H.evaluate(()=>UI.act('marketPane'));await sleep(250);
   await tap(H,'#diploPane [data-a="mktTab"][data-x="list"]');await tap(H,`#diploPane [data-a="mktBidOpen"][data-x^="${lid}"]`);await tap(H,'#diploPane [data-a="mktSel"][data-x="br:ene"]');
   await tap(H,`#diploPane [data-a="mktBid"][data-x^="${lid}:"]`);await H.evaluate(()=>{UI.act('closeMarket');MP1Host.host.publish();});
   const host=await H.evaluate(([lid,c])=>{const L=Commerce.boardGet(lid);return {bids:L.bids.map(B=>({id:B.id,by:B.by,r:B.r,v:B.v,st:B.st})),cene:G.emps[c].res.ene,cetk:G.emps[c].res.etk};},[lid,EC]);
   await settle('b2');
   const vB=await wait(B,id=>(UI.boardRows().find(L=>L.id===id)?.bids||[]).length>=2,lid,20000).then(()=>true).catch(()=>false);
   const bB=await board(B),bC=await board(C),hView=await H.evaluate(lid=>Commerce.boardView(G.p).find(L=>L.id===lid)?.bids.map(B=>B.by),lid);
   const cL=bC.find(L=>L.id===lid);M.b2={cOffer,host,c0,vB,bB:bB.find(L=>L.id===lid),cL,hView};
   assert.equal(host.bids.filter(B=>B.st==='pending').length,2,'iki bekleyen teklif (C + host)');assert.ok(host.bids.some(B=>B.by===EC&&B.r==='ene'&&B.v===cOffer.v),'C teklifi host\'ta');
   assert.equal(host.cene,c0.ene,'teklif enerji tüketmez');assert.equal(host.cetk,c0.etk,'teklif Etki tüketmez');
   assert.equal(vB,true,'ilan sahibi B iki teklifi görür');assert.deepEqual(cL.bids.map(B=>B.by),[0],'C yalnız kendi teklifini görür (π: kendisi 0)');assert.deepEqual(hView,[0],'host yalnız kendi teklifini görür');});

 await test('B3 B KARŞI TEKLİF → C KABUL → B SON ONAY (hepsi dokunuş) → tek borsa sözleşmesi; imzada mal yazılmaz; host teklifi kapanır',async()=>{
   const lid=M.lid,cb=M.b2.host.bids.find(B=>B.by===EC);
   await pane(B);await tap(B,'#diploPane [data-a="mktTab"][data-x="mine"]');
   await tap(B,`#diploPane [data-a="mktCtrOpen"][data-x^="${lid}:${cb.id}:"]`);await tap(B,'#diploPane [data-a="mktStep"][data-x="cv:10"]');
   const ctr=await B.evaluate(()=>({r:UI.boardUi().cr,v:UI.boardUi().cv}));await shot(B,'bi-b3-karsi-teklif');
   await tap(B,`#diploPane [data-a="mktCounter"][data-x^="${lid}:${cb.id}:"]`);
   await H.waitForFunction(([lid,bid])=>Commerce.boardBidOf(Commerce.boardGet(lid),bid)?.st==='countered',[lid,cb.id],{timeout:20000,polling:150});
   await H.evaluate(()=>MP1Host.host.publish());await settle('b3a');
   await wait(C,([lid,bid])=>(UI.boardRows().find(L=>L.id===lid)?.bids||[]).some(B=>B.id===bid&&B.st==='countered'),[lid,cb.id],20000);
   await pane(C);await tap(C,'#diploPane [data-a="mktTab"][data-x="list"]');
   await tap(C,`#diploPane [data-a="mktReply"][data-x^="${lid}:${cb.id}:accept:"]`);
   await H.waitForFunction(([lid,bid])=>Commerce.boardBidOf(Commerce.boardGet(lid),bid)?.st==='agreed',[lid,cb.id],{timeout:20000,polling:150});
   await H.evaluate(()=>MP1Host.host.publish());await settle('b3b');
   await wait(B,([lid,bid])=>(UI.boardRows().find(L=>L.id===lid)?.bids||[]).some(B=>B.id===bid&&B.st==='agreed'),[lid,cb.id],20000);
   const s0=await H.evaluate(([b,c])=>({bmin:G.emps[b].res.min,cmin:G.emps[c].res.min,bene:G.emps[b].res.ene,cene:G.emps[c].res.ene,betk:G.emps[b].res.etk,k:Commerce.state().contracts.length}),[EB,EC]);
   await pane(B);await tap(B,'#diploPane [data-a="mktTab"][data-x="mine"]');await shot(B,'bi-b3-son-onay');
   await tap(B,`#diploPane [data-a="mktAccept"][data-x^="${lid}:${cb.id}:"]`);
   await H.waitForFunction(lid=>Commerce.boardGet(lid).st==='matched',lid,{timeout:20000,polling:150});
   const s1=await H.evaluate(([b,c,lid])=>{const L=Commerce.boardGet(lid),cs=Commerce.state().contracts.filter(k=>k.borsa===lid);
     return {bmin:G.emps[b].res.min,cmin:G.emps[c].res.min,bene:G.emps[b].res.ene,cene:G.emps[c].res.ene,betk:G.emps[b].res.etk,paid:L.paid??null,k:Commerce.state().contracts.length,cs:cs.map(k=>({id:k.id,once:k.once,legs:k.legs.map(l=>[l.e,l.to,l.r,l.v])})),
       bids:L.bids.map(B=>({by:B.by,st:B.st})),terms:L.terms};},[EB,EC,lid]);
   M.cid=s1.cs[0]&&s1.cs[0].id;M.b3={ctr,s0,s1};M.before=s0;
   assert.equal(s1.cs.length,1,'tek borsa sözleşmesi');assert.equal(s1.k,s0.k+1);assert.deepEqual(s1.terms,{r:'ene',v:ctr.v},'şart karşı teklif');
   assert.ok(s1.cs[0].legs.some(l=>l[0]===EB&&l[1]===EC&&l[2]==='min'&&l[3]===M.b1.v)&&s1.cs[0].legs.some(l=>l[0]===EC&&l[1]===EB&&l[2]==='ene'&&l[3]===ctr.v),'iki fiziksel bacak '+JSON.stringify(s1.cs));
   assert.deepEqual([s1.bmin,s1.cmin,s1.bene,s1.cene],[s0.bmin,s0.cmin,s0.bene,s0.cene],'imzada stok yazılmaz');
   assert.ok(s1.bids.some(B=>B.by===0&&B.st!=='pending'),'host teklifi kapandı '+JSON.stringify(s1.bids));
   assert.equal(s0.betk-s1.betk,8,'P60: ilan ücreti son onayda bir kez (8 ◈)');assert.equal(s1.paid,8);
   await H.evaluate(()=>MP1Host.host.publish());await settle('b3c');
   const fee=await wait(B,lid=>{const L=UI.boardRows().find(L=>L.id===lid);return L&&L.paid===8;},lid,20000).then(()=>true).catch(()=>false);
   assert.equal(fee,true,'B misafir görünümünde ödenen ücret');});

 await test('B4 konvoy teslimi bir kez; ikinci kabul (ham komut) reddedilir, ikinci teslim yok; C aynası teslimi görür',async()=>{
   assert.ok(M.cid,'B3 sözleşmesi');let st=null;
   for(let i=0;i<60&&!(st&&st.done);i++){await days(5);st=await H.evaluate(cid=>{const vs=Commerce.state().convoys.filter(v=>v.contract===cid);return {done:vs.length>=2&&vs.every(v=>v.status==='delivered'),vs:vs.map(v=>[v.status,v.r,v.loaded])};},M.cid);}
   const after=await H.evaluate(([b,c])=>({bmin:G.emps[b].res.min,cmin:G.emps[c].res.min,bene:G.emps[b].res.ene,cene:G.emps[c].res.ene}),[EB,EC]);
   /* gelir / bakım da akar: teslimi konvoy kayıtlarından doğrula (her bacak tek konvoy, teslim edildi) */
   const del=await H.evaluate(cid=>Commerce.state().convoys.filter(v=>v.contract===cid).map(v=>({r:v.r,amount:v.amount,delivered:v.delivered,lost:v.lost,status:v.status})),M.cid);
   const lid=M.lid,cb=M.b2.host.bids.find(B=>B.by===EC);
   const dup2=await B.evaluate(([lid,bid])=>MP1Join.cmd({kind:'board',op:'accept',id:lid,bid}),[lid,cb.id]);const r2=await res(B,dup2.cid);
   const k1=await H.evaluate(lid=>Commerce.state().contracts.filter(k=>k.borsa===lid).length,lid);
   await days(60);const later=await H.evaluate(cid=>Commerce.state().convoys.filter(v=>v.contract===cid).map(v=>v.status),M.cid);
   await settle('b4');const gs=await wait(C,cid=>(G.commerce?.convoys||[]).some(v=>v.contract===cid&&v.status==='delivered'),M.cid,20000).then(()=>true).catch(()=>false);
   M.b4={st,after,del,r2,k1,later,guestDelivered:gs};
   assert.equal(st&&st.done,true,'iki konvoy teslim: '+JSON.stringify(st));
   assert.equal(del.filter(v=>v.r==='min').length,1,'tek mineral konvoyu');assert.equal(del.filter(v=>v.r==='ene').length,1,'tek enerji konvoyu');
   assert.deepEqual(del.map(v=>[v.r,v.delivered]).sort(),[['ene',M.b3.ctr.v],['min',M.b1.v]].sort(),'teslim edilen = sözleşme miktarı, kayıp yok '+JSON.stringify(del));
   assert.notEqual(r2.status,'ok','ikinci kabul reddedildi '+JSON.stringify(r2));assert.equal(k1,1,'ikinci sözleşme yok');assert.ok(later.every(s=>s==='delivered'),'ikinci teslim yok');
   assert.equal(gs,true,'C aynası teslimi görüyor');});

 await test('B5 R1 MP\'de: ham anlık borsa (market) ve ham res teklifi host\'ta reddedilir; stok değişmez',async()=>{
   const s0=await H.evaluate(([b,c])=>({bmin:G.emps[b].res.min,bene:G.emps[b].res.ene,cmin:G.emps[c].res.min,o:MP1Host.host.dip.offers.length}),[EB,EC]);
   const m=await B.evaluate(()=>MP1Join.cmd({kind:'market',sat:'min',al:'ene',amount:50}));const mr=await res(B,m.cid);
   const cl=await B.evaluate(c=>{const me=MP1Join.empireId;return c===me?0:c===0?me:c;},EC);
   const o=await B.evaluate(c=>MP1Join.cmd({kind:'offer',to:c,give:[{t:'res',r:'min',v:50}],want:[]}),cl);const or=await res(B,o.cid);
   const s1=await H.evaluate(([b,c])=>({bmin:G.emps[b].res.min,bene:G.emps[b].res.ene,cmin:G.emps[c].res.min,o:MP1Host.host.dip.offers.length}),[EB,EC]);
   M.b5={mr,or,s0,s1};
   assert.notEqual(mr.status,'ok','anlık borsa reddedildi '+JSON.stringify(mr));assert.notEqual(or.status,'ok','ham res teklifi reddedildi '+JSON.stringify(or));
   assert.deepEqual(s1,s0,'stok ve teklif deposu değişmedi');
   await closeAll(B);await closeAll(C);});
};
