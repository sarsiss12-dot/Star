'use strict';
/* P59-BORSA-İLAN.0 — tek oyunculu gerçek Chromium, dokunmatik (isMobile + hasTouch), yatay 800×360 / 844×390 / 915×412.
   STARS_ROOT=<kök> ile eski sürüm aynı vakalarla koşar (p58'de ilan panosu yok → U1–U3 FAIL beklenir).
   U0 borsa kurulmadan panel kilitli: "BORSA KAPALI", ilan sekmesi / İLAN VER yok.
   U5 hızlı ilanlar: "300 Yiyecek · ?" ve "20 Enerji/ay al · 15 Mineral/ay ver" dokunuşla (görev §7 akışları).
   P60-BORSA-DOĞAL-KABUL.0 (bilinçli güncelleme): ilan ücreti ilan anında değil eşleşmede (son onay) bir kez alınır (U1/U5 ücret 0, U2 ücret 8);
   hat hacmini aşan "300 Yiyecek" ilanı gizlice yayınlanmaz — İLAN VER pasif, neden görünür, MİKTARI N BİRİME DÜŞÜR dokunuşla düzeltilir.
   U1 İlan Oluştur: yalnız gerçek dokunuşla sekme → TEK SEFER → Mineral → +10 / −1 → İLAN VER (hat üst sınırı görünür); klavye yok, yatay taşma yok;
      ilan defterde, ücret bir kez, stok ayrılmaz.
   U2 AI teklifi → Bana Gelen Teklifler → KABUL (son onay) dokunuşla → tek borsa sözleşmesi; imzada mineral alıcıya yazılmaz.
   U3 AI ilanına TEKLİF HAZIRLA → ◈ Etki → +10 → TEKLİF ET dokunuşla → bekleyen teklif; hiçbir şey tüketilmez. */
const path=require('path'),fs=require('fs'),assert=require('assert/strict');
const {chromium}=require(require.resolve('playwright',{paths:[path.join(__dirname,'node_modules'),__dirname]}));
const root=path.resolve(process.env.STARS_ROOT||path.join(__dirname,'..')),out=path.resolve(process.env.STARS_OUTPUT||path.join(__dirname,'../reports/codex/evidence/p59-borsa-ilan0/browser-sp'));fs.mkdirSync(out,{recursive:true});
const VIEWS=(process.env.SP_VIEWS||'800x360,844x390,915x412').split(',');
const results=[];let pass=0,fail=0;
async function test(name,fn){try{const r=await fn();results.push({name,status:'PASS',...(r||{})});pass++;console.log('PASS '+name);}catch(e){results.push({name,status:'FAIL',error:String(e&&e.stack||e).slice(0,1500)});fail++;console.log('FAIL '+name+'\n'+String(e&&e.message||e).slice(0,600));}}
(async()=>{
 const http=require('http'),srv=http.createServer((q,r)=>{const u=decodeURIComponent(new URL(q.url,'http://x').pathname),f=path.join(root,u==='/'?'index.html':u.replace(/^\/+/,''));if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return;}
   const t={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.css':'text/css'}[path.extname(f)]||'application/octet-stream';r.writeHead(200,{'Content-Type':t});fs.createReadStream(f).pipe(r);});
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+srv.address().port+'/';
 const browser=await chromium.launch({executablePath:process.env.STARS_CHROMIUM_PATH||undefined,args:['--no-sandbox','--disable-gpu']});
 try{for(const view of VIEWS){const [w,hh]=view.split('x').map(Number);
  const ctx=await browser.newContext({viewport:{width:w,height:hh},isMobile:true,hasTouch:true,deviceScaleFactor:1});const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  const tap=async sel=>{const l=page.locator(sel).first();await l.scrollIntoViewIfNeeded();
    /* panel açılış geçişi: kutu iki ölçümde aynı ve orta nokta görünür alanda olana dek (≤3 sn) bekle; sonra gerçek isabet denetimi */
    let b=null;for(let k=0;k<30;k++){const b1=await l.boundingBox();await page.waitForTimeout(100);const b2=await l.boundingBox();
      if(b1&&b2&&b1.x===b2.x&&b1.y===b2.y&&await page.evaluate(([x,y])=>!!document.elementFromPoint(x,y),[b2.x+b2.width/2,b2.y+b2.height/2])){b=b2;break;}}
    if(!b)b=await l.boundingBox();if(!b)throw Error('görünmüyor: '+sel);
    const hit=await page.evaluate(([x,y,sel])=>{const el=document.elementFromPoint(x,y),t=document.querySelector(sel);if(el&&t&&(el===t||t.contains(el)))return true;
      const d=[];for(let e=el;e&&d.length<4;e=e.parentElement)d.push(e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(e.className&&typeof e.className==='string'?'.'+e.className.trim().split(/\s+/).slice(0,2).join('.'):''));return d.join(' < ')+' :: '+String(el&&el.innerText||'').slice(0,80);},[b.x+b.width/2,b.y+b.height/2,sel]);
    if(hit!==true)throw Error('dokunma noktası başka öğede: '+sel+' ← '+hit);await page.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);await page.waitForTimeout(200);};
  const closeAll=()=>page.evaluate(()=>{for(let i=0;i<6&&!document.getElementById('modal').classList.contains('hidden');i++){if(document.querySelector('#modal [data-a="advClose"]'))UI.act('advClose');else UI.closeModal();}UI.setSpeed(0);});
  const overflow=()=>page.evaluate(()=>{const m=document.querySelector('#diploPane .mktBoard')||document.querySelector('#diploPane .dpBox'),r=m.getBoundingClientRect();
    const off=[...m.querySelectorAll('button')].filter(e=>{const b=e.getBoundingClientRect();return b.width>0&&(b.right>window.innerWidth+1||b.left<-1);}).map(e=>(e.dataset.a||'')+':'+(e.dataset.x||''));
    const small=[...m.querySelectorAll('button')].filter(e=>{const b=e.getBoundingClientRect();return b.width>0&&b.height<24;}).length;
    return {boxW:Math.round(r.width),vw:window.innerWidth,hScroll:m.scrollWidth>m.clientWidth+2||document.documentElement.scrollWidth>window.innerWidth+2,offscreen:off,small};});
  const kb=()=>page.evaluate(()=>{const a=document.activeElement;return !!(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName));});
  /* BORSA-SADE-PANEL-İLANLAR.0 (bilinçli güncelleme): Borsa araç düğmesi sade ana ekranı açar; ilan bölümüne tek İLANLAR girişine dokunularak geçilir
     (ana ekranı olmayan eski köklerde adım atlanır). */
  const enter=async()=>{if(await page.locator('#diploPane .mktHome').count())await tap('#diploPane .mktEnter [data-a="mktTab"]');};
  await page.goto(url);await page.evaluate(()=>{try{localStorage.clear();}catch{}resetSetupNaming();leaveTitle('setup');Object.assign(CFG,{seed:22,size:'orta',aiCount:5,pirates:false});safeRenderSetup();startGame();});
  await page.waitForFunction(()=>typeof G!=='undefined'&&G.p&&!document.getElementById('game').classList.contains('hidden'),undefined,{timeout:60000});
  await page.waitForFunction(()=>!!document.querySelector('#modal [data-a="advClose"]'),undefined,{timeout:5000}).catch(()=>{});await closeAll();
  if(process.env.TIG_BOARD){
    const {seedBoard,boardFilters,boardTransition}=require('./helpers/ticari-transit-ilan0.cjs');
    await test(view+' dört temaslı AI ilanı ve eski filtre',async()=>{
      const fixture=await page.evaluate(seedBoard,[0]);
      assert.equal(fixture.raw.length,5);
      assert.deepEqual(fixture.viewer,[fixture.raw.slice(0,4)]);
      const baseline=process.env.TIG_BASELINE==='1';
      const filters=await boardFilters(page,(_page,selector)=>tap(selector),baseline);
      if(baseline)return {fixture,...filters};
      await tap('#diploPane [data-a="mktSel"][data-x="filter:all"]');
      const restored=await page.evaluate(boardTransition,{action:'restore',index:0,viewer:0});
      assert.ok(restored.same);assert.deepEqual(restored.ids,fixture.raw.slice(0,4));
      const trace=[];
      for(const [index,action,count] of [[0,'contact',3],[1,'expire',2],[2,'dead',1],[3,'close',0]]){
        const ids=await page.evaluate(boardTransition,{action,index,viewer:0});
        assert.equal(ids.length,count);
        assert.equal(await page.locator('#diploPane .mktRow').count(),count);
        trace.push({action,ids});
        if(action==='dead'){
          await tap('#diploPane [data-a="mktSel"][data-x="filter:sell"]');
          assert.equal(await page.locator('#diploPane .mktRow').count(),0);
          assert.match(await page.locator('#diploPane .dpBody').innerText(),/seçtiğin filtrede/i);
          await tap('#diploPane [data-a="mktSel"][data-x="filter:all"]');
        }
      }
      return {fixture,...filters,restored,trace};
    });
    await ctx.close();
    continue;
  }
  const fx=await page.evaluate(()=>{const E=G.p,O=G.emps.find(o=>o.ai&&!o.dead&&!o.wild);const h=G.sys[E.home];
    for(const [x,y] of [[E,O],[O,E]]){x.contact[y.id]=true;x.war[y.id]=false;x.rel[y.id]=60;(x.intel||={})[y.id]=3;}
    const hc=h.planets.find(p=>p.col&&p.owner===E.id).col;hc.b.liman=1;hc.pop=Math.max(hc.pop,120);E.res.min=3000;E.res.ene=3000;E.res.etk=400;
    const n=h.lanes.map(i=>G.sys[i]).find(s=>s.owner<0&&s.planets.length&&!s.planets.some(p=>p.col));const pl=n.planets[0];pl.owner=O.id;pl.col=JSON.parse(JSON.stringify(hc));pl.col.e=O.id;pl.col.b={liman:1};pl.col.pop=120;pl.col.q=[];O.colonies.push({s:n.id,p:0});n.owner=O.id;
    for(const s of [h,n])for(const id of [E.id,O.id])if(!s.seen.includes(id))s.seen.push(id);O.res.min=10;O.inc={...(O.inc||{}),min:-6};O.res.ene=3000;O.res.etk=400;
    updateVision();Commerce.state();return {O:O.id,port:n.id,home:h.id};});
  await test(view+' U0 borsa kurulmadan panel kilitli',async()=>{
    await page.evaluate(()=>UI.act('marketPane'));await page.waitForTimeout(200);
    const s=await page.evaluate(()=>({txt:document.getElementById('diploPane').textContent,tabs:document.querySelectorAll('#diploPane [data-a="mktTab"]').length,post:document.querySelectorAll('#diploPane [data-a="mktPost"]').length}));
    await page.screenshot({path:path.join(out,view+'-u0-kilitli.png')});
    assert.ok(/BORSA KAPALI/.test(s.txt),'kilit metni');assert.equal(s.tabs,0);assert.equal(s.post,0);
    await page.evaluate(()=>UI.act('closeMarket'));return s;});
  await page.evaluate(()=>{G.council={name:councilName(),founder:G.p.id,members:G.emps.filter(e=>!e.dead&&!e.wild).map(e=>e.id),laws:{borsaKur:true},targeted:{},treasury:0,president:G.p.id,termStart:G.day,terms:{},voteIn:12,vote:null,dead:false};marketInit();});
  let lid=null;
  await test(view+' U1 İlan Oluştur yalnız dokunuşla: TEK SEFER → Mineral → +10 / −1 → İLAN VER (hat üst sınırı görünür); klavye ve taşma yok; ücret bir kez, stok ayrılmaz',async()=>{
    await page.evaluate(()=>UI.act('marketPane'));await page.waitForTimeout(200);await enter();
    await tap('#diploPane [data-a="mktTab"][data-x="new"]');await tap('#diploPane [data-a="mktSel"][data-x="side:sell"]');await tap('#diploPane [data-a="mktSel"][data-x="mode:once"]');
    await tap('#diploPane [data-a="mktSel"][data-x="r:min"]');
    const v0=await page.evaluate(()=>UI.boardUi().v);await tap('#diploPane [data-a="mktStep"][data-x="v:10"]');await tap('#diploPane [data-a="mktStep"][data-x="v:-1"]');
    const cap=await page.evaluate(()=>({txt:(document.querySelector('#diploPane .mktCap')||{}).textContent||'',n:Commerce.boardOnceCap(G.p)}));
    const v1=await page.evaluate(()=>UI.boardUi().v);const ov=await overflow(),keyboard=await kb();await page.screenshot({path:path.join(out,view+'-u1-ilan.png')});
    const s0=await page.evaluate(()=>({etk:G.p.res.etk,min:G.p.res.min,n:(G.market.board?.list||[]).length}));
    await tap('#diploPane [data-a="mktPost"]');
    const s1=await page.evaluate(()=>{const L=(G.market.board?.list||[]).filter(L=>L.by===G.p.id).at(-1);return {etk:G.p.res.etk,min:G.p.res.min,n:(G.market.board?.list||[]).length,L:L&&{id:L.id,side:L.side,r:L.r,v:L.v,mode:L.mode,price:L.price}};});
    assert.equal(v1,Math.max(1,v0+10-1),'adımlar');assert.ok(cap.n>0&&cap.txt.includes('≈ '+cap.n),'tek sefer üst sınırı görünür '+JSON.stringify(cap));assert.ok(v1<=cap.n,'ilan hatta sığar');assert.equal(keyboard,false,'klavye (odak) açılmadı');
    assert.equal(ov.hScroll,false,'yatay kaydırma yok '+JSON.stringify(ov));assert.deepEqual(ov.offscreen,[],'ekran dışı düğme yok');
    assert.equal(s1.n,s0.n+1,'ilan defterde');assert.equal(s0.etk-s1.etk,0,'ilan anında ücret yok (P60: eşleşmede)');assert.equal(s1.min,s0.min,'stok ayrılmaz');
    assert.deepEqual([s1.L.side,s1.L.r,s1.L.v,s1.L.mode,s1.L.price],['sell','min',v1,'once',null]);lid=s1.L.id;return {v0,v1,ov,s0,s1};});
  await test(view+' U2 AI teklifi → Bana Gelen Teklifler → KABUL dokunuşla; tek borsa sözleşmesi; imzada mal alıcıya yazılmaz',async()=>{
    assert.ok(lid,'U1 ilanı');
    const bid=await page.evaluate(([o,lid])=>{const O=G.emps[o];Commerce.boardAiTick(O,{routes:96});const L=Commerce.boardGet(lid);return {bids:L.bids.map(B=>({id:B.id,by:B.by,r:B.r,v:B.v,st:B.st})),st:L.st};},[fx.O,lid]);
    assert.ok(bid.bids.some(B=>B.by===fx.O&&B.st==='pending'),'AI teklif verdi '+JSON.stringify(bid));assert.equal(bid.st,'open','AI insanın ilanını kendisi kapatmaz');
    await page.evaluate(()=>UI.openMarket());await tap('#diploPane [data-a="mktTab"][data-x="offers"]');
    const B=bid.bids.find(B=>B.by===fx.O);const s0=await page.evaluate(o=>({minO:G.emps[o].res.min,minP:G.p.res.min}),fx.O);
    const ov=await overflow();await page.screenshot({path:path.join(out,view+'-u2-teklifler.png')});
    await tap(`#diploPane [data-a="mktAccept"][data-x^="${lid}:${B.id}:"]`);
    const s1=await page.evaluate(([o,lid])=>({L:Commerce.boardGet(lid).st,paid:Commerce.boardGet(lid).paid,due:!!Commerce.boardGet(lid).due,c:Commerce.state().contracts.filter(c=>c.borsa===lid).length,minO:G.emps[o].res.min,minP:G.p.res.min}),[fx.O,lid]);
    assert.equal(s1.L,'matched');assert.equal(s1.c,1,'tek borsa sözleşmesi');assert.equal(s1.minO,s0.minO,'imzada alıcıya yazılmaz');
    assert.equal(s1.paid,8,'P60: ilan ücreti eşleşmede bir kez');assert.equal(s1.due,false);
    assert.equal(ov.hScroll,false,'yatay kaydırma yok '+JSON.stringify(ov));return {bid,s0,s1,ov};});
  await test(view+' U3 AI ilanına TEKLİF HAZIRLA → ◈ Etki → +10 → TEKLİF ET dokunuşla; teklif bekler, hiçbir şey tüketilmez',async()=>{
    const L=await page.evaluate(o=>{const O=G.emps[o];const r=Commerce.boardPost(O,{side:'sell',r:'ene',v:40,mode:'once',price:null,days:120});return r.ok?r.id:JSON.stringify(r);},fx.O);
    assert.equal(typeof L,'number','AI ilanı: '+L);
    await page.evaluate(()=>UI.openMarket());await tap('#diploPane [data-a="mktTab"][data-x="list"]');await tap(`#diploPane [data-a="mktBidOpen"][data-x="${L}"]`);
    await tap('#diploPane [data-a="mktSel"][data-x="br:etk"]');/* U2 sözleşmesi aynı hattın E→O kapasitesini kullanıyor; Etki ödemesi anlık ve serbest */await tap('#diploPane [data-a="mktStep"][data-x="bv:10"]');
    const s0=await page.evaluate(()=>({min:G.p.res.min,etk:G.p.res.etk}));const ov=await overflow(),keyboard=await kb();await page.screenshot({path:path.join(out,view+'-u3-teklif.png')});
    await tap(`#diploPane [data-a="mktBid"][data-x^="${L}:"]`);
    const s1=await page.evaluate(lid=>{const L=Commerce.boardGet(lid),B=L.bids.find(B=>B.by===G.p.id),M=UI.boardUi();return {B:B&&{r:B.r,v:B.v,st:B.st},min:G.p.res.min,etk:G.p.res.etk,why:B?null:Commerce.boardBidIssue(G.p,L,{r:M.br,v:M.bv},L.rev)||(Commerce.boardPlan(L,G.p.id,{r:M.br,v:M.bv}).why)};},L);
    assert.ok(s1.B&&s1.B.st==='pending'&&s1.B.r==='etk','bekleyen teklif '+JSON.stringify(s1));assert.equal(s1.min,s0.min);assert.equal(s1.etk,s0.etk,'teklif bir şey tüketmez');
    assert.equal(keyboard,false);assert.equal(ov.hScroll,false,'yatay kaydırma yok '+JSON.stringify(ov));assert.deepEqual(ov.offscreen,[]);
    await page.evaluate(()=>UI.act('closeMarket'));return {s0,s1,ov};});
  await test(view+' U5 hızlı ilanlar dokunuşla: "300 Yiyecek · ?" (tek sefer, serbest karşılık) ve "20 Enerji/ay al · 15 Mineral/ay ver" (aylık, sabit karşılık); ücret ilan başına bir kez, stok ayrılmaz',async()=>{
    await page.evaluate(()=>{G.p.res.yiy=Math.max(G.p.res.yiy||0,600);G.p.res.etk=Math.max(G.p.res.etk||0,200);UI.act('marketPane');});await page.waitForTimeout(200);await enter();
    const got=[];
    for(const q of ['free','monthly']){
      await tap('#diploPane [data-a="mktTab"][data-x="new"]');await tap(`#diploPane [data-a="mktQuick"][data-x="${q}"]`);
      const ov=await overflow(),keyboard=await kb();await page.screenshot({path:path.join(out,view+'-u5-hizli-'+q+'.png')});
      let fix=null;
      if(q==='free'){/* P60: 300 > hat hacmi → İLAN VER pasif + neden; dokunuşla miktarı düşür */
        fix=await page.evaluate(()=>({cap:Commerce.boardOnceCap(G.p),dis:document.querySelector('#diploPane [data-a="mktPost"]').classList.contains('dis'),txt:document.querySelector('#diploPane .mktBoard').textContent,btn:!!document.querySelector('#diploPane .mktCapFix'),n:(G.market.board?.list||[]).length}));
        await tap('#diploPane [data-a="mktPost"]');fix.after=await page.evaluate(()=>(G.market.board?.list||[]).length);
        assert.ok(fix.cap>0&&fix.cap<300,'fikstür: hat hacmi 300 altında '+fix.cap);assert.equal(fix.dis,true,'İLAN VER pasif');assert.ok(fix.txt.includes('en fazla '+fix.cap),'neden görünür');assert.equal(fix.btn,true,'düzeltme düğmesi');
        assert.equal(fix.after,fix.n,'uygulanamaz ilan yayınlanmaz');await tap('#diploPane .mktCapFix');}
      const s0=await page.evaluate(()=>({etk:G.p.res.etk,yiy:G.p.res.yiy,min:G.p.res.min,ene:G.p.res.ene}));
      await tap('#diploPane [data-a="mktPost"]');
      const s1=await page.evaluate(()=>{const L=(G.market.board?.list||[]).filter(L=>L.by===G.p.id).at(-1);return {etk:G.p.res.etk,yiy:G.p.res.yiy,min:G.p.res.min,ene:G.p.res.ene,L:L&&{side:L.side,r:L.r,v:L.v,mode:L.mode,every:L.every,price:L.price}};});
      assert.equal(keyboard,false,'klavye açılmadı');assert.equal(ov.hScroll,false,'yatay kaydırma yok '+JSON.stringify(ov));assert.deepEqual(ov.offscreen,[],'ekran dışı düğme yok');
      assert.equal(s0.etk-s1.etk,0,q+': ilan anında ücret yok (P60: eşleşmede)');for(const k of ['yiy','min','ene'])assert.equal(s1[k],s0[k],q+': stok ayrılmaz ('+k+')');
      if(q==='free')assert.deepEqual([s1.L.side,s1.L.r,s1.L.v,s1.L.mode,s1.L.price],['sell','yiy',fix.cap,'once',null]);
      else assert.deepEqual([s1.L.side,s1.L.r,s1.L.v,s1.L.mode,s1.L.every,s1.L.price&&s1.L.price.r,s1.L.price&&s1.L.price.v],['buy','ene',20,'monthly',30,'min',15]);
      got.push(s1.L);}
    await page.evaluate(()=>UI.act('closeMarket'));return got;});
  await test(view+' U4 sayfa hatası yok',async()=>{assert.deepEqual(errors,[]);});
  await ctx.close();}
 }finally{await browser.close();srv.close();}
 fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({root,views:VIEWS,pass,fail,results},null,1));
 console.log(`GEÇEN: ${pass} KALAN: ${fail}`);process.exitCode=fail?1:0;
})().catch(e=>{console.error(e);process.exitCode=1;});
