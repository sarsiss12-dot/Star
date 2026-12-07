'use strict';
/* BORSA-İLAN-SÜRESİ-SÜRESİZ.0 — BZ senaryosu (MP8_SCEN=BZ): host (844×390) + B (800×360) + C (915×412), ayrı Chromium, gerçek STARS misafir arayüzü,
   yerel relay + TLS vekili + oyuncu başına kesilebilir hat; fiziksel cihaz / internet / Render DEĞİL.
   BZ0 fikstür (host): Konsey + borsaKur, host / B / C limanları, PR #96 sentetik ilanları (BS0 ile aynı).
   BZ1 B İlan Oluştur: hazır 90 gün, Süresiz aç → kapat → aç (90 geri gelir) ve karışık dokunuşlar yerinde (panel değiştirme 0, host komutu 0, kart = taslak);
       host ilan defteri ve C taslağı değişmez.
   BZ2 B süresiz ilanı dokunuşla verir → host'ta until = Commerce.boardOpenEnd (ağ alanı yok: mevcut 'board' komutu, spec.days 0), ücret eşleşmede, Etki aynı;
       B İlanlarım "Süresiz"; C Pazar "Süresiz", C taslağı aynı; büyük sayı / NaN yok.
   BZ3 C sonlu 90 gün ilan verir → B "90 gün"; B hattı kopar / geri gelir → B ilanı hâlâ "Süresiz"; host 2000 gün ileri → B ilanı açık, C ilanı süresi doldu.
   BZ4 host kaydeder → kapanış → relay yeniden → YENİ oda → DEVAM ET: ilan defteri birebir (until 9e15); B yeni kodla döner, "Süresiz" görür;
       B İLANI İPTAL ET → host cancelled, ücret yok. */
const assert=require('assert/strict');
module.exports=async X=>{const {test,pg,metrics,sleep,shot,wait,tap,settle,lanes,origin,open,ctx,startRelay,stopRelay,getCode,setCode,CANON,HOSTLIB,GUESTLIB,TIMERS}=X;
 const M=metrics.bz={};const H=()=>pg.H,B=()=>pg.B,C=()=>pg.C;
 const EB=await B().evaluate(()=>MP1Join.empireId),EC=await C().evaluate(()=>MP1Join.empireId);
 const closeAll=p=>p.evaluate(()=>{try{UI.closeModal();}catch{}try{if(document.getElementById('diploPane')?.classList.contains('show'))UI.act('closeDiplo');}catch{}});
 const instr=p=>p.evaluate(()=>{if(window.__bsp)return;const c=window.__bsp={n:{},cmds:[]};
   const sr=UI.surfaceReplace;UI.surfaceReplace=function(el){if(el&&el.id==='diploPane')c.n.diploReplace=(c.n.diploReplace||0)+1;return sr.apply(this,arguments);};
   if(typeof MP1Join!=='undefined'&&MP1Join.cmd){const f=MP1Join.cmd;MP1Join.cmd=function(cmd){c.cmds.push(cmd&&cmd.kind);return f.apply(this,arguments);};}});
 const draft=p=>p.evaluate(()=>{const M=UI.boardUi();return JSON.stringify({side:M.side,mode:M.mode,r:M.r,v:M.v,pmode:M.pmode,pr:M.pr,pv:M.pv,every:M.every,months:M.months,days:M.days,forever:!!M.forever});});
 const pane=async p=>{await closeAll(p);await p.evaluate(()=>UI.act('marketPane'));await sleep(250);};
 const toForm=async p=>{await pane(p);if(await p.locator('#diploPane .mktEnter [data-a="mktTab"]').count())await tap(p,'#diploPane .mktEnter [data-a="mktTab"]');await tap(p,'#diploPane .mktMain [data-a="mktTab"][data-x="new"]');};
 const ref=p=>p.evaluate(()=>{const d=document.getElementById('diploPane');window.__bspRef={pane:d,box:d.querySelector('.mktBoard'),form:d.querySelector('#mktForm')};window.__bsp.n={};window.__bsp.cmds=[];});
 const same=p=>p.evaluate(()=>{const d=document.getElementById('diploPane'),R=window.__bspRef,live=d.querySelector('#mktForm');let synced=null;
   if(live){const t=document.createElement('div');t.innerHTML=UI.boardFormHtml();synced=t.childNodes.length===live.childNodes.length&&[...t.childNodes].every((n,i)=>n.isEqualNode(live.childNodes[i]));}
   return {pane:d===R.pane,box:d.querySelector('.mktBoard')===R.box,form:!!live&&live===R.form,synced,replace:window.__bsp.n.diploReplace||0,cmds:window.__bsp.cmds.slice()};});
 const junk=p=>p.evaluate(()=>(document.getElementById('diploPane').textContent.match(/\d{7,}|NaN|Infinity|undefined/g)||[]));
 const rowHead=(p,id)=>p.evaluate(id=>document.querySelector(`#diploPane .mktRow[data-id="${id}"] .bt`)?.textContent.replace(/\s+/g,' ')||null,id);
 const hostBoard=()=>H().evaluate(()=>JSON.stringify({b:G.market.board,res:G.emps.map(e=>e.res)}));
 const capFix=async p=>{if(await p.locator('#diploPane .mktCapFix').count())await tap(p,'#diploPane .mktCapFix');};
 /* misafir yerel önizlemesi başka limanı göremeyebilir (bilinen; host karar verir) — miktarı host'un gördüğü kapasiteye indir */
 const fitV=async(p,e)=>{const cap=await H().evaluate(e=>Commerce.boardOnceCap(G.emps[e]),e);const v=await p.evaluate(()=>UI.boardUi().v);
   for(let k=0;k<Math.max(0,Math.ceil((v-Math.min(cap,20))/10));k++)await tap(p,'#diploPane [data-a="mktStep"][data-x="v:-10"]');return cap;};
 let fx=null;
 await test('BZ0 fikstür: Konsey + borsaKur, host / B / C limanları, temaslı AI ilanları (BS0 ile aynı)',async()=>{
   const {seedBoard}=require('./ticari-transit-ilan0.cjs');
   for(const p of [H(),B(),C()])await instr(p);
   await H().evaluate(([b,c])=>{MP1Host.host.local({kind:'speed',value:0});const E=[G.emps[0],G.emps[b],G.emps[c]];
     for(const x of E)for(const y of E)if(x!==y){x.contact[y.id]=true;x.war[y.id]=false;x.rel[y.id]=80;(x.intel||={})[y.id]=3;if(x.embargo)delete x.embargo[y.id];}
     for(const x of E){for(const k of ['min','ene','ala','yiy'])x.res[k]=3000;x.res.etk=400;}
     const hh=G.sys[G.p.home],hcol=hh.planets.find(p=>p.col&&p.owner===0);hcol.col.b.liman=1;hcol.col.pop=Math.max(hcol.col.pop,120);
     const free=hh.lanes.map(i=>G.sys[i]).filter(s=>s.owner<0&&s.planets.length&&!s.planets.some(p=>p.col));
     for(const [k,id] of [[0,b],[1,c]]){const n=free[k],pl=n.planets[0],X=G.emps[id];pl.owner=id;pl.col=JSON.parse(JSON.stringify(hcol.col));pl.col.e=id;pl.col.b={liman:1};pl.col.pop=120;pl.col.q=[];
       X.colonies.push({s:n.id,p:0});n.owner=id;for(const s of [hh,n])for(const e of [0,b,c])if(!s.seen.includes(e))s.seen.push(e);}
     updateVision();Commerce.state();},[EB,EC]);
   fx=await H().evaluate(seedBoard,[0,EB,EC]);
   await H().evaluate(()=>MP1Host.host.publish());await settle('bz0');
   for(const p of [B(),C()])await wait(p,()=>UI.boardRows().length===4);
   M.fx=fx;});
 await test('BZ1 B: hazır 90 gün + Süresiz aç / kapat / aç ve karışık dokunuşlar yerinde (panel değiştirme 0, host komutu 0, kart = taslak); host ve C değişmez',async()=>{
   await toForm(B());const h0=await hostBoard(),c0=await draft(C());await ref(B());
   const seq=[['mktSel','days:90'],['mktSel','forever:toggle'],['mktSel','mode:monthly'],['mktStep','months:-1'],['mktSel','forever:toggle'],['mktSel','days:360'],['mktStep','days:-30'],
     ['mktSel','forever:toggle'],['mktSel','pmode:fixed'],['mktSel','forever:toggle'],['mktSel','days:90'],['mktSel','forever:toggle'],['mktSel','mode:once'],['mktQuick','free'],['mktSel','forever:toggle'],['mktSel','forever:toggle']];
   const bad=[],tr=[];
   for(const [a,x] of seq){await tap(B(),`#diploPane [data-a="${a}"][data-x="${x}"]`);await sleep(120);const s=await same(B());const d=JSON.parse(await draft(B()));tr.push([x,d.forever,d.days]);
     if(!s.pane||!s.box||!s.form||s.synced!==true||s.replace||s.cmds.some(k=>k==='board'||k==='market'))bad.push({a,x,...s});}
   await shot(B(),'bz1-b-form-800x360');
   assert.deepEqual(bad,[],'yerinde güncelleme, komut yok');assert.equal(await hostBoard(),h0,'host ilan defteri / kaynaklar değişmedi');assert.equal(await draft(C()),c0,'C taslağı değişmedi');
   /* aç (90) → kapat (90 geri) → kapalıyken 360 − 30 = 330 → aç (330 korunur) */
   assert.deepEqual(tr.filter(t=>t[0]==='forever:toggle').map(t=>t[1]),[true,false,true,false,true,false,true]);
   assert.equal(tr[1][2],90);assert.equal(tr[4][2],90,'kapatınca 90');assert.equal(tr[6][2],330,'kapalıyken 360 − 30');assert.equal(tr[7][2],330);
   M.bz1={taps:seq.length,tr};});
 await test('BZ2 B süresiz ilanı dokunuşla verir → host until = boardOpenEnd, ücret eşleşmede, Etki aynı; B İlanlarım ve C Pazar "Süresiz"',async()=>{
   await toForm(B());await tap(B(),'#diploPane [data-a="mktQuick"][data-x="free"]');await capFix(B());await fitV(B(),EB);
   if(!JSON.parse(await draft(B())).forever)await tap(B(),'#diploPane [data-a="mktSel"][data-x="forever:toggle"]');
   const spec=await B().evaluate(()=>UI.boardSpec());assert.equal(spec.days,0,'misafir spec days 0');
   const c0=await draft(C()),h0=await H().evaluate(b=>({n:G.market.board.list.length,etk:G.emps[b].res.etk,yiy:G.emps[b].res.yiy}),EB);
   await B().evaluate(()=>{window.__bsp.cmds=[];});await tap(B(),'#diploPane [data-a="mktPost"]');
   await H().waitForFunction(([n,b])=>G.market.board.list.length===n+1&&G.market.board.list.at(-1).by===b,[h0.n,EB],{timeout:20000,polling:150});
   const h1=await H().evaluate(b=>{const L=G.market.board.list.at(-1);return {n:G.market.board.list.length,etk:G.emps[b].res.etk,yiy:G.emps[b].res.yiy,L,end:Commerce.boardOpenEnd,ser:JSON.stringify(L.until)};},EB);
   const cmds=await B().evaluate(()=>window.__bsp.cmds.slice());
   assert.equal(h1.L.until,h1.end,'until = boardOpenEnd');assert.equal(h1.ser,'9000000000000000');assert.equal(h1.L.due,true,'ücret eşleşmede');assert.equal(h1.etk,h0.etk);assert.equal(h1.yiy,h0.yiy,'stok ayrılmaz');
   assert.deepEqual(cmds.filter(k=>k==='board'),['board'],'tek board komutu (yeni ağ alanı yok)');
   await H().evaluate(()=>MP1Host.host.publish());
   await wait(B(),id=>UI.boardUi().tab==='mine'&&!!document.querySelector(`#diploPane .mktRow[data-id="${id}"]`),h1.L.id,20000);
   const bh=await rowHead(B(),h1.L.id);assert.ok(/Süresiz/.test(bh),'B İlanlarım: '+bh);assert.deepEqual(await junk(B()),[]);
   await shot(B(),'bz2-b-ilanlarim-800x360');
   await pane(C());await tap(C(),'#diploPane .mktEnter [data-a="mktTab"]');await C().evaluate(()=>{UI.boardUi().filter='all';UI.openMarket();});
   await wait(C(),id=>!!document.querySelector(`#diploPane .mktRow[data-id="${id}"]`),h1.L.id,20000);
   const ch=await rowHead(C(),h1.L.id);assert.ok(/Süresiz/.test(ch),'C Pazar: '+ch);assert.deepEqual(await junk(C()),[]);assert.equal(await draft(C()),c0,'C taslağı değişmedi');
   const homeC=await C().evaluate(()=>{UI.act('mktHome');return document.getElementById('diploPane').textContent;});assert.ok(!/\d{7,}|NaN/.test(homeC));
   await shot(C(),'bz2-c-pazar-915x412');
   M.bz2={id:h1.L.id,until:h1.ser,bh,ch};M.idB=h1.L.id;});
 await test('BZ3 C sonlu 90 gün → B "90 gün"; B hattı kopar / döner → "Süresiz" kalır; host 2000 gün ileri → B açık, C süresi doldu',async()=>{
   await toForm(C());if(JSON.parse(await draft(C())).forever)await tap(C(),'#diploPane [data-a="mktSel"][data-x="forever:toggle"]');
   await tap(C(),'#diploPane [data-a="mktQuick"][data-x="free"]');await capFix(C());await fitV(C(),EC);await tap(C(),'#diploPane [data-a="mktSel"][data-x="days:90"]');
   const n0=await H().evaluate(()=>G.market.board.list.length);await tap(C(),'#diploPane [data-a="mktPost"]');
   await H().waitForFunction(([n,c])=>G.market.board.list.length===n+1&&G.market.board.list.at(-1).by===c,[n0,EC],{timeout:20000,polling:150});
   const LC=await H().evaluate(()=>{const L=G.market.board.list.at(-1);return {id:L.id,span:Math.round(L.until-L.born)};});assert.equal(LC.span,90);
   await H().evaluate(()=>MP1Host.host.publish());
   await pane(B());await tap(B(),'#diploPane .mktEnter [data-a="mktTab"]');await B().evaluate(()=>{UI.boardUi().filter='all';UI.openMarket();});
   await wait(B(),id=>!!document.querySelector(`#diploPane .mktRow[data-id="${id}"]`),LC.id,20000);const b90=await rowHead(B(),LC.id);assert.ok(/(89|90) gün/.test(b90),'B: '+b90);
   await lanes.B.down();try{await wait(B(),()=>/MP senkronu bekleniyor/.test(document.getElementById('diploPane').textContent),undefined,30000);}finally{await lanes.B.up();}
   await wait(B(),()=>MP1Join.hostOnline&&!!document.querySelector('#diploPane .mktBoard'),undefined,60000);await settle('bz3');
   await B().evaluate(()=>{UI.boardUi().tab='mine';UI.openMarket();});await wait(B(),id=>!!document.querySelector(`#diploPane .mktRow[data-id="${id}"]`),M.idB,20000);
   const back=await rowHead(B(),M.idB);assert.ok(/Süresiz/.test(back),'yeniden bağlanınca: '+back);
   const t=await H().evaluate(([b,c])=>{G.day+=2000;Commerce.boardTick();MP1Host.host.publish();return {b:Commerce.boardGet(b).st,c:Commerce.boardGet(c).st,cPaid:Commerce.boardGet(c).paid||0};},[M.idB,LC.id]);
   assert.deepEqual(t,{b:'open',c:'expired',cPaid:0});await settle('bz3b');
   await wait(B(),id=>UI.boardRows().some(L=>L.id===id&&L.st==='open'),M.idB,20000);
   M.bz3={LC,b90,back,t};});
 await test('BZ4 host kaydeder → YENİ oda → DEVAM ET: ilan defteri birebir (until 9e15); B yeni kodla döner, "Süresiz" görür; İPTAL → cancelled, ücret yok',async()=>{
   await closeAll(H());const S0=await H().evaluate(()=>JSON.stringify(G.market.board));
   await H().evaluate(()=>MP1Host.mp4.saveNow('manual'));await wait(H(),()=>MP1Host.lastSave&&MP1Host.lastSave.ok);
   M.saveId=await H().evaluate(async()=>(await MP4Save.list())[0].saveId);
   for(const n of Object.keys(ctx))await ctx[n].close().catch(()=>{});await stopRelay();metrics.relayPidBZ=await startRelay();
   const h=await open('H');await h.addInitScript(TIMERS);await h.goto(origin.H+'/');await wait(h,()=>typeof setupGame==='function'&&document.getElementById('mp1Btn'));
   await tap(h,'#mp1Btn');await wait(h,()=>MP1Host.screen==='menu');await tap(h,'[data-m="saves"][data-mode="resume"]');await wait(h,()=>document.querySelector('#mp1 [data-save]'));
   await tap(h,'#mp1 [data-save] [data-m="resume"]');await wait(h,()=>document.getElementById('mp1Sheet'));await tap(h,'#mp1Sheet [data-m="sheetOk"]');
   await wait(h,()=>MP1Host.lobby&&MP1Host.lobby.phase==='resume');const code1=await h.evaluate(()=>MP1Host.code);assert.notEqual(code1,getCode(),'yeni oda kodu');setCode(code1);
   await h.evaluate(CANON);await h.evaluate(HOSTLIB);
   await tap(h,'[data-m="resumeGo"]');await wait(h,()=>document.getElementById('mp1Sheet'));await tap(h,'#mp1Sheet [data-m="sheetOk"]');await wait(h,()=>MP1Host.started&&MP1Host.host.lobby.phase==='ingame');
   await h.evaluate(()=>MP1Host.host.local({kind:'speed',value:0}));await closeAll(h);
   const S1=await H().evaluate(()=>JSON.stringify(G.market.board));assert.equal(S1,S0,'ilan defteri birebir');
   const u=await H().evaluate(id=>({until:Commerce.boardGet(id).until,st:Commerce.boardGet(id).st,f:Commerce.boardForever(Commerce.boardGet(id))}),M.idB);assert.deepEqual(u,{until:9e15,st:'open',f:true});
   const b=await open('B');await b.addInitScript(TIMERS);await b.goto(origin.B+'/');await wait(b,()=>document.getElementById('mp1Btn'));await tap(b,'#mp1Btn');await tap(b,'[data-m="join"]');
   await b.waitForURL(u=>/\/mp\/play/.test(String(u)),{timeout:20000});await wait(b,()=>document.getElementById('jCode'));await b.fill('#jCode',code1);await tap(b,'[data-j="go"]');
   await wait(b,e=>window.MP6Stars&&MP6Stars.S.started&&!document.getElementById('game').classList.contains('hidden')&&MP1Join.empireId===e,EB,60000);
   const c=await open('C');await c.addInitScript(TIMERS);await c.goto(origin.C+'/mp/play?code='+code1);await wait(c,()=>window.MP1Join&&document.getElementById('jName'));
   if(await c.evaluate(()=>!MP1Join.ws))await tap(c,'[data-j="go"]');
   await wait(c,e=>window.MP6Stars&&MP6Stars.S.started&&!document.getElementById('game').classList.contains('hidden')&&MP1Join.empireId===e,EC,60000);
   for(const p of [b,c])assert.equal(await p.evaluate(()=>MP1Join.saveId),M.saveId,'aynı kayıt kimliği');
   for(const p of [b,c])await p.evaluate(CANON+GUESTLIB);await settle('bz4');await instr(b);
   await closeAll(b);await b.evaluate(()=>{UI.act('marketPane');UI.boardUi().tab='mine';UI.openMarket();});
   await wait(b,id=>!!document.querySelector(`#diploPane .mktRow[data-id="${id}"]`),M.idB,20000);
   const bh=await rowHead(b,M.idB);assert.ok(/Süresiz/.test(bh),'yeni odada: '+bh);assert.deepEqual(await junk(b),[]);
   await shot(b,'bz4-b-yeni-oda-800x360');
   const etk0=await H().evaluate(e=>G.emps[e].res.etk,EB);
   await tap(b,`#diploPane .mktRow[data-id="${M.idB}"] [data-a="mktCancel"]`);
   await H().waitForFunction(id=>Commerce.boardGet(id).st==='cancelled',M.idB,{timeout:20000,polling:150});
   const cx=await H().evaluate(([id,e,etk0])=>({st:Commerce.boardGet(id).st,paid:Commerce.boardGet(id).paid||0,etk:G.emps[e].res.etk-etk0}),[M.idB,EB,etk0]);
   assert.deepEqual(cx,{st:'cancelled',paid:0,etk:0});
   M.bz4={code1,u,bh,c:cx};});
};
