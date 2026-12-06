'use strict';
/* BORSA-SADE-PANEL-İLANLAR.0 — BS senaryosu (MP8_SCEN=BS): host (844×390) + B (800×360) + C (915×412), ayrı Chromium, gerçek STARS misafir arayüzü,
   yerel relay + TLS vekili + oyuncu başına kesilebilir hat; fiziksel cihaz / internet / Render DEĞİL.
   BS0 fikstür (host): Konsey + borsaKur, host / B / C limanları, PR #96 sentetik ilanları (4 karşılıklı temaslı AI ilanı + 1 temassız).
   BS1 B sade ana ekran → tek İLANLAR → 4 ilan (beşinci yok) → İLAN OLUŞTUR; 30 karışık form dokunuşu: #diploPane / .mktBoard / #mktForm aynı
       düğüm, panel değiştirme 0, host'a komut 0, kart = taslak; arada host ve C kendi panellerinde bağımsız gezinir (B formu etkilenmez).
   BS2 host ilan defteri değişir (yeni AI ilanı) → B aynası güncellenir: B formu yerinde, taslak / düğüm / kaydırma aynı; LİSTE'de 5 ilan.
   BS3 B hattı kesilir: "MP senkronu bekleniyor" (form ve İLAN VER yok); bu sırada host B ile bir satıcının temasını düşürür. Hat geri gelince
       form aynı taslakla döner; B'nin host paketinde teması kopan ve temassız ilan yok, C'de kopan ilan var. Temas geri → B yeniden görür.
   BS4 B İLAN VER'e dokunur (insan son onayı) → host'ta tek ilan (B'nin, ücret eşleşmede), Etki / stok değişmez; C ilanı görür, C taslağı değişmez. */
const assert=require('assert/strict');
module.exports=async X=>{const {test,pg,metrics,sleep,shot,wait,tap,settle,lanes}=X;
 const M=metrics.bs={};const H=pg.H,B=pg.B,C=pg.C;
 const EB=await B.evaluate(()=>MP1Join.empireId),EC=await C.evaluate(()=>MP1Join.empireId);
 const closeAll=p=>p.evaluate(()=>{try{UI.closeModal();}catch{}try{if(document.getElementById('diploPane')?.classList.contains('show'))UI.act('closeDiplo');}catch{}});
 const instr=p=>p.evaluate(()=>{if(window.__bsp)return;const c=window.__bsp={n:{},cmds:[]};
   const sr=UI.surfaceReplace;UI.surfaceReplace=function(el){if(el&&el.id==='diploPane')c.n.diploReplace=(c.n.diploReplace||0)+1;return sr.apply(this,arguments);};
   if(typeof MP1Join!=='undefined'&&MP1Join.cmd){const f=MP1Join.cmd;MP1Join.cmd=function(cmd){c.cmds.push(cmd&&cmd.kind);return f.apply(this,arguments);};}});
 const draft=p=>p.evaluate(()=>{const M=UI.boardUi();return JSON.stringify({tab:M.tab,filter:M.filter,side:M.side,mode:M.mode,r:M.r,v:M.v,pmode:M.pmode,pr:M.pr,pv:M.pv,every:M.every,months:M.months,days:M.days});});
 const pane=async p=>{await closeAll(p);await p.evaluate(()=>UI.act('marketPane'));await sleep(250);};
 const ref=p=>p.evaluate(()=>{const d=document.getElementById('diploPane');window.__bspRef={pane:d,box:d.querySelector('.mktBoard'),form:d.querySelector('#mktForm')};window.__bsp.n={};window.__bsp.cmds=[];});
 const same=p=>p.evaluate(()=>{const d=document.getElementById('diploPane'),R=window.__bspRef,live=d.querySelector('#mktForm');let synced=null;
   if(live){const t=document.createElement('template');t.innerHTML=UI.boardFormHtml();const n=h=>h.replace(/\s+/g,' ');synced=n(live.innerHTML)===n(t.innerHTML);}
   return {pane:d===R.pane,box:d.querySelector('.mktBoard')===R.box,form:!!live&&live===R.form,synced,replace:window.__bsp.n.diploReplace||0,cmds:window.__bsp.cmds.slice()};});
 const hostBoard=()=>H.evaluate(()=>JSON.stringify({b:G.market.board,res:G.emps.map(e=>e.res)}));
 let fx=null;
 await test('BS0 fikstür: Konsey + borsaKur, host / B / C limanları, 4 temaslı AI ilanı + 1 temassız (PR #96 yardımcısı)',async()=>{
   const {seedBoard}=require('./ticari-transit-ilan0.cjs');
   for(const p of [H,B,C])await instr(p);
   await H.evaluate(([b,c])=>{const E=[G.emps[0],G.emps[b],G.emps[c]];
     for(const x of E)for(const y of E)if(x!==y){x.contact[y.id]=true;x.war[y.id]=false;x.rel[y.id]=80;(x.intel||={})[y.id]=3;if(x.embargo)delete x.embargo[y.id];}
     for(const x of E){for(const k of ['min','ene','ala','yiy'])x.res[k]=3000;x.res.etk=400;}
     const hh=G.sys[G.p.home],hcol=hh.planets.find(p=>p.col&&p.owner===0);hcol.col.b.liman=1;hcol.col.pop=Math.max(hcol.col.pop,120);
     const free=hh.lanes.map(i=>G.sys[i]).filter(s=>s.owner<0&&s.planets.length&&!s.planets.some(p=>p.col));
     for(const [k,id] of [[0,b],[1,c]]){const n=free[k],pl=n.planets[0],X=G.emps[id];pl.owner=id;pl.col=JSON.parse(JSON.stringify(hcol.col));pl.col.e=id;pl.col.b={liman:1};pl.col.pop=120;pl.col.q=[];
       X.colonies.push({s:n.id,p:0});n.owner=id;for(const s of [hh,n])for(const e of [0,b,c])if(!s.seen.includes(e))s.seen.push(e);}
     updateVision();Commerce.state();},[EB,EC]);
   fx=await H.evaluate(seedBoard,[0,EB,EC]);
   await H.evaluate(()=>MP1Host.host.publish());await settle('bs0');
   for(const p of [B,C])await wait(p,()=>UI.boardRows().length===4);
   assert.equal(fx.raw.length,5);for(const v of fx.viewer)assert.deepEqual(v,fx.raw.slice(0,4));
   M.fx=fx;});
 await test('BS1 B: sade ana ekran → tek İLANLAR → 4 ilan → İLAN OLUŞTUR; 30 form dokunuşu yerinde (panel değiştirme 0, host komutu 0); host ve C bağımsız gezinir',async()=>{
   await pane(B);
   const home=await B.evaluate(()=>{const d=document.getElementById('diploPane');return {home:!!d.querySelector('.mktHome'),tabs:[...d.querySelectorAll('[data-a="mktTab"]')].map(b=>b.dataset.x),
     form:d.querySelectorAll('#mktForm,[data-a="mktPost"],[data-a="mktTrade"]').length,txt:d.textContent.replace(/\s+/g,' ')};});
   assert.ok(home.home);assert.deepEqual(home.tabs,['list']);assert.equal(home.form,0);assert.match(home.txt,/Görebildiğin açık ilan\s*4/);
   await shot(B,'bs1-b-ana-800x360');
   await tap(B,'#diploPane .mktEnter [data-a="mktTab"]');
   const rows=await B.evaluate(()=>[...document.querySelectorAll('#diploPane .mktRow')].map(r=>+r.dataset.id));
   assert.deepEqual(rows.slice().sort((a,b)=>a-b),fx.raw.slice(0,4).slice().sort((a,b)=>a-b),'B: 4 ilan, temassız beşinci yok');
   await tap(B,'#diploPane .mktMain [data-a="mktTab"][data-x="new"]');
   const h0=await hostBoard(),c0=await draft(C);await ref(B);
   const seq=[['mktSel','side:buy'],['mktSel','mode:monthly'],['mktStep','every:30'],['mktStep','months:12'],['mktStep','months:-1'],['mktSel','r:min'],['mktStep','v:10'],['mktStep','v:-1'],
     ['mktSel','pmode:fixed'],['mktSel','pr:ene'],['mktStep','pv:10'],['mktStep','pv:-1'],['mktStep','days:30'],['mktStep','days:-30'],['mktSel','mode:once'],['mktSel','side:sell'],
     ['mktSel','r:yiy'],['mktStep','v:100'],['mktStep','v:-10'],['mktSel','pmode:free'],['mktStep','days:30'],['mktSel','r:ala'],['mktStep','v:1'],['mktSel','side:buy'],
     ['mktQuick','monthly'],['mktStep','pv:1'],['mktStep','months:1'],['mktQuick','free'],['mktSel','pmode:fixed'],['mktSel','pr:min']];
   const bad=[];let i=0;
   for(const [a,x] of seq){await tap(B,`#diploPane [data-a="${a}"][data-x="${x}"]`);await sleep(120);const s=await same(B);
     if(!s.pane||!s.box||!s.form||s.synced!==true||s.replace||s.cmds.some(k=>k==='board'||k==='market'))bad.push({a,x,...s});
     if(++i===10){await pane(C);await tap(C,'#diploPane .mktEnter [data-a="mktTab"]');await tap(C,'#diploPane [data-a="mktSel"][data-x="filter:sell"]');}
     if(i===20){await pane(H);await tap(H,'#diploPane .mktEnter [data-a="mktTab"]');await tap(H,'#diploPane .mktSub [data-a="mktTab"][data-x="mine"]');}}
   await shot(B,'bs1-b-form-800x360');await shot(C,'bs1-c-liste-915x412');await shot(H,'bs1-h-ilanlarim-844x390');
   const h1=await hostBoard(),c1=JSON.parse(await draft(C)),cExp=JSON.parse(c0);
   assert.deepEqual(bad,[],'her dokunuşta aynı düğümler, yerinde güncelleme, komut yok');
   assert.equal(h1,h0,'host ilan defteri / kaynaklar değişmedi');
   assert.deepEqual({...c1,tab:cExp.tab,filter:cExp.filter},cExp,'C form taslağı değişmedi (yalnız kendi gezinmesi)');assert.equal(c1.filter,'sell');
   const cRows=await C.evaluate(()=>document.querySelectorAll('#diploPane .mktRow').length);assert.equal(cRows,2,'C süzgeci kendi panelinde (Satılık = 2)');
   M.bs1={taps:seq.length,bad:bad.length,bDraft:JSON.parse(await draft(B))};});
 await test('BS2 host ilan defteri değişir → B aynası güncellenir; B formu yerinde (düğüm / taslak / kaydırma aynı); LİSTE 5 ilan',async()=>{
   const d0=await draft(B);
   const y0=await B.evaluate(()=>{const s=document.querySelector('#diploPane .dpBody');s.scrollTop=Math.min(60,s.scrollHeight-s.clientHeight);return s.scrollTop;});
   await ref(B);
   const nid=await H.evaluate(seller=>{const r=Commerce.boardPost(G.emps[seller],{side:'sell',r:'ene',v:30,mode:'once',days:120,price:{r:'min',v:20}});MP1Host.host.publish();return r.ok?r.id:r.why;},await H.evaluate(id=>Commerce.boardGet(id).by,fx.raw[1]));
   assert.equal(typeof nid,'number','yeni AI ilanı '+nid);
   await wait(B,id=>UI.boardRows().some(L=>L.id===id),nid,20000);await sleep(400);
   const s=await same(B),y1=await B.evaluate(()=>document.querySelector('#diploPane .dpBody').scrollTop),d1=await draft(B);
   assert.equal(s.pane&&s.box&&s.form,true,'B formu aynı düğümler '+JSON.stringify(s));assert.equal(s.replace,0,'tam panel değiştirme yok');assert.equal(s.synced,true);
   assert.equal(d1,d0,'taslak korunur');assert.equal(y1,y0,'kaydırma korunur');
   await tap(B,'#diploPane .mktMain [data-a="mktTab"][data-x="list"]');
   await wait(B,()=>document.querySelectorAll('#diploPane .mktRow').length===5);
   M.bs2={nid,y0,y1};});
 await test('BS3 B hattı kopar: senkron bekleme (form yok); host temas düşürür; hat geri → aynı taslakla form, gizlilik; temas geri → yeniden görünür',async()=>{
   await tap(B,'#diploPane .mktMain [data-a="mktTab"][data-x="new"]');await tap(B,'#diploPane [data-a="mktSel"][data-x="side:sell"]');await tap(B,'#diploPane [data-a="mktSel"][data-x="mode:once"]');
   await tap(B,'#diploPane [data-a="mktSel"][data-x="r:min"]');await tap(B,'#diploPane [data-a="mktSel"][data-x="pmode:free"]');
   const d0=await draft(B);const seller=await H.evaluate(id=>Commerce.boardGet(id).by,fx.raw[0]);let during=null;
   await lanes.B.down();
   try{
     await wait(B,()=>/MP senkronu bekleniyor/.test(document.getElementById('diploPane').textContent),undefined,30000);
     during=await B.evaluate(()=>({form:document.querySelectorAll('#diploPane #mktForm,#diploPane [data-a="mktPost"]').length}));
     await H.evaluate(([s,b])=>{G.emps[s].contact[b]=false;G.emps[b].contact[s]=false;MP1Host.host.publish();},[seller,EB]);
   }finally{await lanes.B.up();}
   await wait(B,()=>MP1Join.hostOnline&&!!document.querySelector('#diploPane #mktForm'),undefined,60000);await settle('bs3');
   const d1=await draft(B),s=await B.evaluate(()=>{const live=document.querySelector('#diploPane #mktForm'),t=document.createElement('template');t.innerHTML=UI.boardFormHtml();return live.innerHTML.replace(/\s+/g,' ')===t.innerHTML.replace(/\s+/g,' ');});
   const rawB=await B.evaluate(()=>(MP1Join.game.view.mkt.board||[]).map(L=>L.id)),rawC=await C.evaluate(()=>(MP1Join.game.view.mkt.board||[]).map(L=>L.id));
   assert.equal(during.form,0,'kopukken form / İLAN VER yok');assert.equal(d1,d0,'hat geri gelince taslak aynı');assert.equal(s,true,'form taslağı gösteriyor');
   assert.ok(!rawB.includes(fx.raw[0]),'teması kopan ilan B paketinde yok');assert.ok(!rawB.includes(fx.raw[4])&&!rawC.includes(fx.raw[4]),'temassız ilan hiçbir pakette yok');assert.ok(rawC.includes(fx.raw[0]),'C görür');
   await H.evaluate(([s,b])=>{G.emps[s].contact[b]=true;G.emps[b].contact[s]=true;MP1Host.host.publish();},[seller,EB]);
   await wait(B,id=>UI.boardRows().some(L=>L.id===id),fx.raw[0],20000);
   assert.equal(await draft(B),d0,'temas değişimi taslağı sıfırlamaz');
   M.bs3={during,rawB,rawC};});
 await test('BS4 B İLAN VER (insan son onayı) → host\'ta tek ilan (ücret eşleşmede), Etki / stok aynı; C görür, C taslağı aynı',async()=>{
   const cap=await H.evaluate(b=>Commerce.boardOnceCap(G.emps[b]),EB);assert.ok(cap>=20,'B hattı '+cap);
   const v=await B.evaluate(()=>UI.boardUi().v);
   for(let k=0;k<Math.max(0,Math.round((v-20)/10));k++)await tap(B,'#diploPane [data-a="mktStep"][data-x="v:-10"]');
   const c0=await draft(C);
   const h0=await H.evaluate(b=>({n:G.market.board.list.length,etk:G.emps[b].res.etk,min:G.emps[b].res.min}),EB);
   const dis=await B.evaluate(()=>({dis:document.querySelector('#diploPane [data-a="mktPost"]').classList.contains('dis'),why:Commerce.boardSpecIssue(G.p,Commerce.boardNorm(UI.boardSpec())),spec:UI.boardSpec(),cap:Commerce.boardOnceCap(G.p)}));
   /* Misafir formu boardSpecIssue'yu kendi aynasından hesaplar (K0 ile aynı form kodu); başka devletlerin liman hattını göremediğinde yerel önizleme
      "Uygun rota yok" diyebilir, karar host'undur (BI B1 ile aynı akış). Yerel önizleme kayda geçer, iddia edilmez. */
   M.bs4guest=dis;
   await shot(B,'bs4-b-son-onay-800x360');
   await tap(B,'#diploPane [data-a="mktPost"]');
   await H.waitForFunction(([n,b])=>G.market.board.list.length===n+1&&G.market.board.list.at(-1).by===b,[h0.n,EB],{timeout:20000,polling:150});
   await sleep(1500);
   const h1=await H.evaluate(b=>({n:G.market.board.list.length,etk:G.emps[b].res.etk,min:G.emps[b].res.min,L:G.market.board.list.at(-1)}),EB);
   assert.equal(h1.n,h0.n+1,'tek ilan');assert.equal(h1.L.due,true,'ücret eşleşmede');assert.equal(h1.etk,h0.etk);assert.equal(h1.min,h0.min,'stok ayrılmaz');
   await H.evaluate(()=>MP1Host.host.publish());
   await wait(C,id=>UI.boardRows().some(L=>L.id===id),h1.L.id,20000);
   assert.equal(await draft(C),c0,'C taslağı değişmedi');
   const tab=await B.evaluate(()=>UI.boardUi().tab);assert.equal(tab,'mine','B host yanıtıyla İlanlarım');
   M.bs4={L:{id:h1.L.id,by:h1.L.by,r:h1.L.r,v:h1.L.v,mode:h1.L.mode},guestPreview:M.bs4guest};});
};
