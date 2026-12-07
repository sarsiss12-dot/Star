'use strict';
/* BORSA-İLAN-SÜRESİ-SÜRESİZ.0 — tek oyunculu gerçek Chromium, dokunmatik (isMobile + hasTouch), yatay 800×360 / 844×390 / 915×412.
   STARS_ROOT=<kök> başka kökü koşar. BIS_BASELINE=1: K0 (PR #99) negatif kontrol — hazır gün düğmeleri / Süresiz anahtarı YOK, days:0 reddedilir.
   Z1 hazır 30/90/180/360 + ±30; özet ve başlıkta seçili gerçek vade.
   Z2 Süresiz aç → kapat → aç: sonlu süre geri gelir; açıkken gün düğmeleri pasif (dokunuş taslağı değiştirmez).
   Z3 30 karışık dokunuş (anahtar + hazır gün + şablon dahil): #diploPane / .mktBoard / #mktForm aynı düğüm, tam yeniden kurma / openMarket /
      boardHtml / boardView 0, kaydırma ve odak korunur, kart = taslak, dünya / RNG değişmez, gizli ilan yok.
   Z4 Süresiz taslak şablon, mod değişimi ve gezinmede korunur; sefer sıklığı / sözleşme süresi bağımsız.
   Z5 Süresiz ilan dokunuşla: until = Commerce.boardOpenEnd, İlanlarım'da "Süresiz", büyük sayı / NaN yok; 2000 gün sonra açık; İPTAL → cancelled, ücret yok.
   Z6 sonlu 90 gün: İlanlarım'da "90 gün", until günü kapanır (expired, ücret yok).
   Z7 yabancı süresiz ilan Pazar listesinde "Süresiz". */
const path=require('path'),fs=require('fs'),assert=require('assert/strict');
const {chromium}=require(require.resolve('playwright',{paths:[path.join(__dirname,'node_modules'),__dirname]}));
const root=path.resolve(process.env.STARS_ROOT||path.join(__dirname,'..'));
const BASE=process.env.BIS_BASELINE==='1';
const out=path.resolve(process.env.STARS_OUTPUT||path.join(__dirname,'../reports/codex/evidence/borsa-ilan-suresi-suresiz0/browser-sp'+(BASE?'-k0':'')));fs.mkdirSync(out,{recursive:true});
const VIEWS=(process.env.SP_VIEWS||'800x360,844x390,915x412').split(',');
const {seedBoard}=require('./helpers/ticari-transit-ilan0.cjs');
const results=[];let pass=0,fail=0;
async function test(name,fn){try{const r=await fn();results.push({name,status:'PASS',...(r||{})});pass++;console.log('PASS '+name);}catch(e){results.push({name,status:'FAIL',error:String(e&&e.stack||e).slice(0,1500)});fail++;console.log('FAIL '+name+'\n'+String(e&&e.message||e).slice(0,600));}}
function instrument(){
  if(window.__bsp)return;const c=window.__bsp={n:{}};
  const wrap=(o,k,tag)=>{const f=o[k];if(typeof f!=='function')return;o[k]=function(...a){c.n[tag]=(c.n[tag]||0)+1;return f.apply(this,a);};};
  wrap(UI,'openMarket','openMarket');wrap(UI,'surfaceReplace','surfaceReplace');wrap(UI,'boardHtml','boardHtml');
  wrap(Commerce,'boardView','boardView');wrap(Commerce,'boardRouteInfo','boardRouteInfo');wrap(Commerce,'boardPost','boardPost');
  const sr=UI.surfaceReplace;UI.surfaceReplace=function(el,html,key){if(el&&el.id==='diploPane')c.n.diploReplace=(c.n.diploReplace||0)+1;return sr.apply(this,arguments);};
}
function worldSig(){return JSON.stringify({b:G.market&&G.market.board||null,res:G.p.res,c:G.commerce?{n:(G.commerce.contracts||[]).length,v:(G.commerce.convoys||[]).length}:null,rs:JSON.parse(serialize()).rs,day:G.day});}
(async()=>{
 const http=require('http'),srv=http.createServer((q,r)=>{const u=decodeURIComponent(new URL(q.url,'http://x').pathname),f=path.join(root,u==='/'?'index.html':u.replace(/^\/+/,''));if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return;}
   const t={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.css':'text/css'}[path.extname(f)]||'application/octet-stream';r.writeHead(200,{'Content-Type':t});fs.createReadStream(f).pipe(r);});
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+srv.address().port+'/';
 const browser=await chromium.launch({executablePath:process.env.STARS_CHROMIUM_PATH||undefined,args:['--no-sandbox','--disable-gpu']});
 const metrics={root,base:BASE,views:{}};
 try{for(const view of VIEWS){const [w,hh]=view.split('x').map(Number);const M=metrics.views[view]={};
  const ctx=await browser.newContext({viewport:{width:w,height:hh},isMobile:true,hasTouch:true,deviceScaleFactor:1});const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  const tap=async sel=>{const l=page.locator(sel).first();await l.scrollIntoViewIfNeeded();
    let b=null;for(let k=0;k<30;k++){const b1=await l.boundingBox();await page.waitForTimeout(60);const b2=await l.boundingBox();
      if(b1&&b2&&b1.x===b2.x&&b1.y===b2.y&&await page.evaluate(([x,y])=>!!document.elementFromPoint(x,y),[b2.x+b2.width/2,b2.y+b2.height/2])){b=b2;break;}}
    if(!b)b=await l.boundingBox();if(!b)throw Error('görünmüyor: '+sel);
    const hit=await page.evaluate(([x,y,sel])=>{const el=document.elementFromPoint(x,y),t=document.querySelector(sel);if(el&&t&&(el===t||t.contains(el)))return true;
      const d=[];for(let e=el;e&&d.length<4;e=e.parentElement)d.push(e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(e.className&&typeof e.className==='string'?'.'+e.className.trim().split(/\s+/).slice(0,2).join('.'):''));return d.join(' < ');},[b.x+b.width/2,b.y+b.height/2,sel]);
    if(hit!==true)throw Error('dokunma noktası başka öğede: '+sel+' ← '+hit);await page.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);await page.waitForTimeout(150);};
  const closeAll=()=>page.evaluate(()=>{for(let i=0;i<6&&!document.getElementById('modal').classList.contains('hidden');i++){if(document.querySelector('#modal [data-a="advClose"]'))UI.act('advClose');else UI.closeModal();}UI.setSpeed(0);});
  const overflow=()=>page.evaluate(()=>{const m=document.querySelector('#diploPane .dpBox'),r=m.getBoundingClientRect();
    const off=[...m.querySelectorAll('button')].filter(e=>{const b=e.getBoundingClientRect();return b.width>0&&(b.right>window.innerWidth+1||b.left<-1);}).map(e=>(e.dataset.a||'')+':'+(e.dataset.x||''));
    return {boxW:Math.round(r.width),vw:window.innerWidth,hScroll:m.scrollWidth>m.clientWidth+2||document.documentElement.scrollWidth>window.innerWidth+2,offscreen:off};});
  const settle=async()=>{let a=null;for(let k=0;k<30;k++){const b=await page.evaluate(()=>{const r=document.querySelector('#diploPane .dpBox')?.getBoundingClientRect();return r?[r.x,r.y,r.width,r.height].join():'';});if(b&&b===a)return;a=b;await page.waitForTimeout(80);}};
  const kb=()=>page.evaluate(()=>{const a=document.activeElement;return !!(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName));});
  /* panel metninde büyük sayı (≥7 hane) / NaN / Infinity / undefined yok */
  const junk=()=>page.evaluate(()=>{const t=document.getElementById('diploPane').textContent;return (t.match(/\d{7,}|NaN|Infinity|undefined/g)||[]);});
  await page.goto(url);await page.evaluate(()=>{try{localStorage.clear();}catch{}resetSetupNaming();leaveTitle('setup');Object.assign(CFG,{seed:22,size:'orta',aiCount:5,pirates:false});safeRenderSetup();startGame();});
  await page.waitForFunction(()=>typeof G!=='undefined'&&G.p&&!document.getElementById('game').classList.contains('hidden'),undefined,{timeout:60000});
  await page.waitForFunction(()=>!!document.querySelector('#modal [data-a="advClose"]'),undefined,{timeout:5000}).catch(()=>{});await closeAll();
  await page.evaluate(instrument);
  const fx=await page.evaluate(seedBoard,[0]);
  fx.port=await page.evaluate(o=>{const E=G.p,O=G.emps[o],h=G.sys[E.home],hc=h.planets.find(p=>p.col&&p.owner===E.id).col;hc.b.liman=1;hc.pop=Math.max(hc.pop,120);Object.assign(E.res,{min:3000,ene:3000,yiy:3000,etk:400});
    const n=h.lanes.map(i=>G.sys[i]).find(s=>s.owner<0&&s.planets.length&&!s.planets.some(p=>p.col));const pl=n.planets[0];pl.owner=O.id;pl.col=JSON.parse(JSON.stringify(hc));pl.col.e=O.id;pl.col.b={liman:1};pl.col.pop=120;pl.col.q=[];
    O.colonies.push({s:n.id,p:0});n.owner=O.id;for(const s of [h,n])for(const id of [E.id,O.id])if(!s.seen.includes(id))s.seen.push(id);for(const [x,y] of [[E,O],[O,E]]){x.rel[y.id]=60;(x.intel||={})[y.id]=3;}
    updateVision();Commerce.state();return n.id;},(await page.evaluate(id=>Commerce.boardGet(id).by,fx.raw[0])));
  const toForm=async()=>{await page.evaluate(()=>{UI.act('marketPane');UI.setSpeed(0);});await settle();
    if(!await page.locator('#diploPane [data-a="mktTab"][data-x="new"]').count())await tap('#diploPane [data-a="mktTab"][data-x="list"]');
    await tap('#diploPane [data-a="mktTab"][data-x="new"]');};
  const formState=()=>page.evaluate(()=>{const p=document.getElementById('diploPane'),M=UI.boardUi(),f=p.querySelector('#mktForm');
    const q=s=>f.querySelector(s),vis=el=>el?[...el.children].filter(x=>x.dataset.on!=='0').map(x=>x.textContent.replace(/\s+/g,' ')).join(' · '):null;return {days:M.days,forever:!!M.forever,spec:UI.boardSpec().days,now:q('.mktDaysNow')?.textContent||null,sum:vis(q('.mktSumDays')),note:vis(q('.mktForeverNote')),
      hidden:[...f.querySelectorAll('.mktSumDays [data-on="0"],.mktForeverNote [data-on="0"]')].every(x=>getComputedStyle(x).visibility==='hidden'),tog:q('.mktForever')?{txt:q('.mktForever').textContent,pressed:q('.mktForever').getAttribute('aria-pressed')}:null,
      presets:[...f.querySelectorAll('.mktDays [data-a="mktSel"]')].map(b=>({x:b.dataset.x,pri:b.classList.contains('pri'),dis:b.disabled})),
      steps:[...f.querySelectorAll('.mktDaysFine [data-a="mktStep"]')].map(b=>({x:b.dataset.x,dis:b.disabled}))};});

  if(BASE){
    await test(view+' K0 negatif kontrol: hazır gün düğmeleri / Süresiz anahtarı yok; days:0 motor tarafından reddedilir',async()=>{
      await toForm();const r=await page.evaluate(()=>{const f=document.querySelector('#diploPane #mktForm');
        return {presets:f.querySelectorAll('[data-a="mktSel"][data-x^="days:"]').length,toggle:f.querySelectorAll('[data-x^="forever"]').length,txt:f.textContent.replace(/\s+/g,' ').match(/İLAN[^0-9]{0,40}/)?.[0]||null,
          zero:Commerce.boardSpecIssue(G.p,Commerce.boardNorm({side:'sell',r:'yiy',v:10,mode:'once',days:0,price:null}))};});
      await page.screenshot({path:path.join(out,view+'-k0-form.png')});
      assert.equal(r.presets,0,'K0: hazır gün düğmesi yok');assert.equal(r.toggle,0,'K0: Süresiz anahtarı yok');assert.match(String(r.zero),/30–360/,'K0: süresiz temsil edilemez');
      M.k0=r;await page.evaluate(()=>UI.act('closeMarket'));return r;});
    M.errors=errors;await ctx.close();continue;
  }

  await test(view+' Z1 hazır 30/90/180/360 + ±30; başlık ve özette seçili gerçek vade',async()=>{
    await toForm();const w0=await page.evaluate(worldSig);const seen=[];
    for(const d of [30,90,360,180]){await tap(`#diploPane [data-a="mktSel"][data-x="days:${d}"]`);const s=await formState();seen.push(s);
      assert.equal(s.days,d);assert.equal(s.spec,d,'boardSpec gerçek vade');assert.equal(s.now,d+' gün');assert.match(s.sum,new RegExp('Panoda kalma: '+d+' gün'));
      assert.deepEqual(s.presets.filter(p=>p.pri).map(p=>p.x),['days:'+d],'yalnız seçili hazır düğme vurgulu');assert.ok(s.presets.every(p=>!p.dis));}
    await tap('#diploPane [data-a="mktStep"][data-x="days:30"]');let s=await formState();assert.equal(s.days,210);assert.equal(s.now,'210 gün');assert.deepEqual(s.presets.filter(p=>p.pri),[],'hazır olmayan değerde vurgu yok');
    await tap('#diploPane [data-a="mktStep"][data-x="days:-30"]');await tap('#diploPane [data-a="mktStep"][data-x="days:-30"]');s=await formState();assert.equal(s.days,150);
    for(let k=0;k<8;k++)await page.evaluate(()=>UI.act('mktStep','days:30'));s=await formState();assert.equal(s.days,360,'üst sınır 360');
    for(let k=0;k<14;k++)await page.evaluate(()=>UI.act('mktStep','days:-30'));s=await formState();assert.equal(s.days,30,'alt sınır 30');
    /* aylık modda sözleşme etiketi ayrı */
    await tap('#diploPane [data-a="mktSel"][data-x="mode:monthly"]');const lab=await page.evaluate(()=>document.querySelector('#diploPane [data-mkf="monthly"]').textContent.replace(/\s+/g,' '));
    assert.match(lab,/SÖZLEŞME: SEFER SIKLIĞI \(gün\) · SÖZLEŞME SÜRESİ \(ay\)/);s=await formState();assert.match(s.sum,/Eşleşirse sözleşme \d+ ay, sefer her \d+ gün/);assert.equal(s.hidden,true,'görünmeyen ikinci metin gizli');
    await tap('#diploPane [data-a="mktSel"][data-x="mode:once"]');await tap('#diploPane [data-a="mktSel"][data-x="days:180"]');
    await settle();const ov=await overflow();await page.screenshot({path:path.join(out,view+'-z1-hazir.png')});
    assert.equal(ov.hScroll,false,JSON.stringify(ov));assert.deepEqual(ov.offscreen,[]);assert.equal(await kb(),false,'klavye açılmaz');
    assert.equal(await page.evaluate(worldSig),w0,'seçim dünyayı değiştirmez');assert.deepEqual(await junk(),[]);
    M.z1={seen:seen.map(s=>s.now),ov};return M.z1;});

  await test(view+' Z2 Süresiz aç → kapat → aç: sonlu süre geri gelir; açıkken gün düğmeleri pasif',async()=>{
    await toForm();await tap('#diploPane [data-a="mktSel"][data-x="days:90"]');let s=await formState();assert.equal(s.forever,false,'varsayılan kapalı');assert.match(s.tog.txt,/SÜRESİZ: KAPALI/);assert.equal(s.tog.pressed,'false');
    await tap('#diploPane [data-a="mktSel"][data-x="forever:toggle"]');s=await formState();
    assert.equal(s.forever,true);assert.equal(s.spec,0,'boardSpec days 0 = süresiz');assert.equal(s.now,'Süresiz');assert.match(s.sum,/Panoda kalma: Süresiz \(eşleşene \/ iptale kadar\)/);
    assert.match(s.note,/eşleşene ya da sen iptal edene kadar/);assert.match(s.note,/Kapatınca 90 gün geri gelir/);assert.match(s.note,/Açık ilan sınırından \(\d+\)/);
    assert.equal(s.tog.pressed,'true');assert.match(s.tog.txt,/SÜRESİZ: AÇIK/);assert.ok(s.presets.every(p=>p.dis&&!p.pri),'hazır düğmeler pasif');assert.ok(s.steps.every(p=>p.dis),'±30 pasif');
    await page.screenshot({path:path.join(out,view+'-z2-suresiz.png')});
    /* pasif düğmeye dokunuş (ve doğrudan eylem) sonlu seçimi değiştirmez */
    const st=await page.evaluate(()=>{UI.act('mktSel','days:360');UI.act('mktStep','days:30');return UI.boardUi().days;});assert.equal(st,90,'süresiz açıkken sonlu seçim korunur');
    await tap('#diploPane [data-a="mktSel"][data-x="forever:toggle"]');s=await formState();
    assert.equal(s.forever,false);assert.equal(s.days,90,'kapatınca 90 gün geri');assert.equal(s.spec,90);assert.equal(s.now,'90 gün');assert.ok(s.presets.every(p=>!p.dis));
    assert.deepEqual(s.presets.filter(p=>p.pri).map(p=>p.x),['days:90']);
    await tap('#diploPane [data-a="mktSel"][data-x="forever:toggle"]');s=await formState();assert.equal(s.forever,true);assert.equal(s.spec,0);
    const why=await page.evaluate(()=>Commerce.boardSpecIssue(G.p,Commerce.boardNorm(UI.boardSpec())));
    assert.ok(!why||!/İlan süresi/.test(why),'süresiz taslak süre gerekçesiyle reddedilmez: '+why);
    await settle();const ov=await overflow();assert.equal(ov.hScroll,false);assert.deepEqual(ov.offscreen,[]);assert.deepEqual(await junk(),[]);
    await tap('#diploPane [data-a="mktSel"][data-x="forever:toggle"]');M.z2={ok:true};return M.z2;});

  await test(view+' Z3 30 karışık dokunuş (Süresiz anahtarı + hazır gün + şablon): aynı DOM kökleri, tam yeniden kurma 0, kaydırma / odak korunur, dünya değişmez',async()=>{
    await toForm();
    const seq=[['mktSel','days:30'],['mktSel','forever:toggle'],['mktSel','mode:monthly'],['mktStep','every:30'],['mktStep','months:12'],['mktSel','forever:toggle'],['mktSel','days:360'],['mktStep','days:-30'],
      ['mktSel','side:buy'],['mktSel','r:min'],['mktStep','v:10'],['mktSel','forever:toggle'],['mktSel','pmode:fixed'],['mktSel','pr:ene'],['mktStep','pv:10'],['mktSel','forever:toggle'],
      ['mktSel','days:90'],['mktStep','days:30'],['mktSel','mode:once'],['mktSel','side:sell'],['mktQuick','monthly'],['mktSel','forever:toggle'],['mktStep','months:-1'],['mktQuick','free'],
      ['mktSel','forever:toggle'],['mktSel','days:180'],['mktSel','pmode:fixed'],['mktSel','forever:toggle'],['mktStep','pv:1'],['mktSel','forever:toggle']];
    assert.equal(seq.length,30);
    const before=await page.evaluate(worldSig);
    await page.evaluate(()=>{const p=document.getElementById('diploPane');window.__bspRef={pane:p,box:p.querySelector('.dpBox'),form:p.querySelector('#mktForm')};window.__bsp.n={};});
    const steps=[];
    for(const [a,x] of seq){const sel=`#diploPane [data-a="${a}"][data-x="${x}"]`;
      const l=page.locator(sel).first();await l.scrollIntoViewIfNeeded();
      const pre=await page.evaluate(sel=>{const b=document.querySelector(sel);let s=b.parentElement;while(s&&!(s.scrollHeight>s.clientHeight+1&&/auto|scroll/.test(getComputedStyle(s).overflowY)))s=s.parentElement;
        window.__bspTap={btn:b,sc:s,y:s?s.scrollTop:0};return {y:s?s.scrollTop:0};},sel);
      await tap(sel);
      const post=await page.evaluate(sel=>{const p=document.getElementById('diploPane'),R=window.__bspRef,T=window.__bspTap,M=UI.boardUi();
        const live=p.querySelector('#mktForm');let synced=null;
        if(live){const t=document.createElement('div');t.innerHTML=UI.boardFormHtml();   /* yapısal eşitlik (öznitelik sırasından bağımsız: morph 'disabled'ı sona ekler) */
          synced=t.childNodes.length===live.childNodes.length&&[...t.childNodes].every((n,i)=>n.isEqualNode(live.childNodes[i]));}
        return {pane:p===R.pane,box:p.querySelector('.dpBox')===R.box,form:!!live&&live===R.form,btnKept:T.btn.isConnected,focus:document.activeElement===T.btn,
          y:T.sc&&T.sc.isConnected?T.sc.scrollTop:-1,scKept:!!T.sc&&T.sc.isConnected,synced,draft:{forever:!!M.forever,days:M.days,mode:M.mode,every:M.every,months:M.months},n:{...window.__bsp.n}};},sel);
      steps.push({a,x,preY:pre.y,...post});}
    const after=await page.evaluate(worldSig);const n=steps.at(-1).n;
    const ov=await overflow(),keyboard=await kb();await page.screenshot({path:path.join(out,view+'-z3-form.png')});
    const sum={full:n.diploReplace||0,openMarket:n.openMarket||0,boardHtml:n.boardHtml||0,boardView:n.boardView||0,routeInfo:n.boardRouteInfo||0,post:n.boardPost||0,
      boxChanged:steps.filter(s=>!s.box).length,formChanged:steps.filter(s=>!s.form).length,scrollReset:steps.filter(s=>!s.scKept||s.y!==s.preY).length,
      focusLost:steps.filter(s=>s.btnKept&&!s.focus).length,btnReplaced:steps.filter(s=>!s.btnKept).length,unsynced:steps.filter(s=>s.synced===false).length,worldSame:before===after,ov,keyboard,
      toggles:steps.filter(s=>s.x==='forever:toggle').map(s=>s.draft.forever)};
    M.z3=sum;fs.writeFileSync(path.join(out,view+'-z3-steps.json'),JSON.stringify(steps,null,1));
    assert.equal(sum.worldSame,true,'taslak dünyayı değiştirmez');assert.equal(sum.post,0,'gizli ilan yok');
    assert.equal(sum.full,0,'tam panel değiştirme 0 '+JSON.stringify(sum));assert.equal(sum.openMarket,0);assert.equal(sum.boardHtml,0);assert.equal(sum.boardView,0);assert.equal(sum.routeInfo,0);
    assert.equal(sum.boxChanged,0,'.mktBoard aynı');assert.equal(sum.formChanged,0,'#mktForm aynı');assert.ok(steps.every(s=>s.pane),'#diploPane aynı');
    assert.equal(sum.scrollReset,0,'kaydırma korunur '+JSON.stringify(steps.filter(s=>s.y!==s.preY).map(s=>[s.a,s.x,s.preY,s.y])));
    assert.equal(sum.btnReplaced,0,'dokunulan düğme düğüm olarak kalır');assert.equal(sum.focusLost,0,'odak korunur');assert.equal(sum.unsynced,0,'kart = taslak');
    assert.deepEqual(sum.toggles,[true,false,true,false,true,false,true,false],'anahtar her dokunuşta değişir');
    /* şablon (mktQuick) süresiz seçimini ve gün seçimini değiştirmez */
    const q=steps.filter(s=>s.a==='mktQuick');assert.ok(q.every(s=>s.draft.forever===steps[steps.indexOf(s)-1].draft.forever&&s.draft.days===steps[steps.indexOf(s)-1].draft.days),'şablon süre seçimini korur');
    assert.equal(ov.hScroll,false);assert.deepEqual(ov.offscreen,[]);assert.equal(keyboard,false);
    return sum;});

  await test(view+' Z4 Süresiz taslak şablon / mod / gezinmede korunur; sefer sıklığı ve sözleşme süresi bağımsız',async()=>{
    await toForm();await page.evaluate(()=>{const M=UI.boardUi();M.forever=false;});await tap('#diploPane [data-a="mktSel"][data-x="days:360"]');
    await tap('#diploPane [data-a="mktSel"][data-x="mode:monthly"]');const m0=await page.evaluate(()=>({every:UI.boardUi().every,months:UI.boardUi().months}));
    await tap('#diploPane [data-a="mktSel"][data-x="forever:toggle"]');
    const m1=await page.evaluate(()=>({every:UI.boardUi().every,months:UI.boardUi().months}));assert.deepEqual(m1,m0,'anahtar sözleşme alanlarına dokunmaz');
    await tap('#diploPane [data-a="mktStep"][data-x="months:-1"]');await tap('#diploPane [data-a="mktStep"][data-x="every:30"]');
    let s=await formState();assert.equal(s.forever,true,'sözleşme alanı süresiz seçimi değiştirmez');assert.equal(s.days,360);
    await tap('#diploPane [data-a="mktQuick"][data-x="free"]');s=await formState();assert.equal(s.forever,true,'şablon korur');
    for(const sel of ['#diploPane .mktMain [data-a="mktTab"][data-x="list"]','#diploPane .mktSub [data-a="mktTab"][data-x="mine"]','#diploPane [data-a="mktHome"]','#diploPane [data-a="mktTab"][data-x="list"]','#diploPane [data-a="mktTab"][data-x="new"]'])await tap(sel);
    s=await formState();assert.equal(s.forever,true,'gezinme korur');assert.equal(s.now,'Süresiz');
    await page.evaluate(()=>UI.act('closeMarket'));await toForm();s=await formState();assert.equal(s.forever,true,'kapat / aç korur');
    await tap('#diploPane [data-a="mktSel"][data-x="forever:toggle"]');s=await formState();assert.equal(s.days,360,'sonlu seçim korundu');
    await page.evaluate(()=>UI.act('closeMarket'));return {m0,m1};});

  await test(view+' Z7 yabancı süresiz ilan Pazar listesinde "Süresiz"; ham sayı yok',async()=>{
    const id=await page.evaluate(()=>{const st=G.market.board,src=st.list.find(L=>L.by!==G.p.id&&L.st==='open'&&Commerce.boardSees(G.p,L));const L=JSON.parse(JSON.stringify(src));
      L.id=st.next++;L.bids=[];L.rev=1;L.born=G.day;L.until=Commerce.boardOpenEnd;st.list.push(L);return L.id;});
    await page.evaluate(()=>{UI.boardUi().tab='list';UI.boardUi().filter='all';UI.openMarket();});await settle();
    const h=await page.evaluate(id=>document.querySelector(`#diploPane .mktRow[data-id="${id}"] .bt`)?.textContent.replace(/\s+/g,' '),id);
    await page.screenshot({path:path.join(out,view+'-z7-pazar.png')});
    assert.ok(h&&/Süresiz/.test(h),'Pazar satırı: '+h);assert.deepEqual(await junk(),[]);const ov=await overflow();assert.equal(ov.hScroll,false);
    await page.evaluate(()=>UI.act('closeMarket'));return {h};});
  await test(view+' Z5 Süresiz ilan dokunuşla: until = boardOpenEnd, İlanlarım "Süresiz", büyük sayı yok; 2000 gün sonra açık; İPTAL → cancelled, ücret yok',async()=>{
    await page.evaluate(()=>{for(const L of G.market.board.list.filter(L=>L.by===G.p.id&&L.st==='open'))Commerce.boardCancel(G.p,L.id);Object.assign(G.p.res,{yiy:3000,etk:400});});
    await toForm();await tap('#diploPane [data-a="mktQuick"][data-x="free"]');
    const cap=await page.evaluate(()=>Commerce.boardOnceCap(G.p));if(await page.locator('#diploPane .mktCapFix').count())await tap('#diploPane .mktCapFix');
    if(!(await formState()).forever)await tap('#diploPane [data-a="mktSel"][data-x="forever:toggle"]');
    const why=await page.evaluate(()=>Commerce.boardSpecIssue(G.p,Commerce.boardNorm(UI.boardSpec())));assert.equal(why,null,'gönderilebilir '+why+' cap '+cap);
    const n0=await page.evaluate(()=>({n:G.market.board.list.length,etk:G.p.res.etk}));
    await tap('#diploPane [data-a="mktPost"]');
    const p=await page.evaluate(n0=>{const L=G.market.board.list.at(-1);const p=document.getElementById('diploPane'),row=p.querySelector(`.mktRow[data-id="${L.id}"]`);
      return {n:G.market.board.list.length-n0.n,etk:G.p.res.etk-n0.etk,tab:UI.boardUi().tab,id:L.id,until:L.until,end:Commerce.boardOpenEnd,forever:Commerce.boardForever(L),born:L.born,due:L.due,
        rowHead:row?row.querySelector('.bt').textContent.replace(/\s+/g,' '):null,json:JSON.stringify(L.until)};},n0);
    await settle();await page.screenshot({path:path.join(out,view+'-z5-ilanlarim.png')});
    assert.equal(p.n,1,'tek ilan');assert.equal(p.etk,0,'ilan anında ücret yok');assert.equal(p.tab,'mine');assert.equal(p.until,p.end);assert.equal(p.forever,true);assert.equal(p.json,'9000000000000000','JSON sonlu tamsayı');
    assert.ok(p.rowHead&&/Süresiz/.test(p.rowHead),'İlanlarım başlığında Süresiz: '+p.rowHead);assert.deepEqual(await junk(),[],'büyük sayı / NaN yok');
    const home=await page.evaluate(()=>{UI.act('mktHome');return document.getElementById('diploPane').textContent.replace(/\s+/g,' ');});assert.ok(!/\d{7,}|NaN/.test(home),'ana ekran');
    /* 2000 gün sonra hâlâ açık (boardTick) */
    const later=await page.evaluate(id=>{const d0=G.day;G.day+=2000;Commerce.boardTick();const L=Commerce.boardGet(id);const r={st:L.st,left:G.day-d0};return r;},p.id);
    assert.equal(later.st,'open','2000 gün sonra açık');
    await page.evaluate(()=>{UI.boardUi().tab='mine';UI.openMarket();});await settle();assert.deepEqual(await junk(),[]);
    const etk0=await page.evaluate(()=>G.p.res.etk);
    await tap(`#diploPane .mktRow[data-id="${p.id}"] [data-a="mktCancel"]`);
    const c=await page.evaluate(([id,etk0])=>{const L=Commerce.boardGet(id);return {st:L.st,paid:L.paid||0,etk:G.p.res.etk-etk0};},[p.id,etk0]);
    assert.equal(c.st,'cancelled');assert.equal(c.paid,0,'ücret alınmadı');assert.equal(c.etk,0);
    await page.evaluate(()=>UI.act('closeMarket'));M.z5={p,later,c};return M.z5;});

  await test(view+' Z6 sonlu 90 gün: İlanlarım "90 gün", until-1 açık, until günü expired (ücret yok)',async()=>{
    await toForm();if((await formState()).forever)await tap('#diploPane [data-a="mktSel"][data-x="forever:toggle"]');
    await tap('#diploPane [data-a="mktQuick"][data-x="free"]');if(await page.locator('#diploPane .mktCapFix').count())await tap('#diploPane .mktCapFix');
    await tap('#diploPane [data-a="mktSel"][data-x="days:90"]');await tap('#diploPane [data-a="mktPost"]');
    const p=await page.evaluate(()=>{const L=G.market.board.list.at(-1),row=document.querySelector(`#diploPane .mktRow[data-id="${L.id}"] .bt`);return {id:L.id,span:L.until-L.born,head:row&&row.textContent.replace(/\s+/g,' ')};});
    assert.equal(Math.round(p.span),90);assert.ok(/90 gün/.test(p.head),p.head);
    const e=await page.evaluate(id=>{const L=Commerce.boardGet(id);G.day=L.until-1;Commerce.boardTick();const a=L.st;G.day=L.until;Commerce.boardTick();return {a,b:L.st,paid:L.paid||0};},p.id);
    assert.deepEqual(e,{a:'open',b:'expired',paid:0});await page.evaluate(()=>UI.act('closeMarket'));return {p,e};});

  M.errors=errors;
  await test(view+' sayfa hatası yok',async()=>{assert.deepEqual(errors,[]);});
  await ctx.close();}
 }finally{await browser.close();srv.close();}
 fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({pass,fail,results,metrics},null,1));
 console.log('GEÇEN: '+pass+' KALAN: '+fail);process.exit(fail?1:0);
})().catch(e=>{console.error(e);process.exit(2);});
