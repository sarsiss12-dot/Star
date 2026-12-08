'use strict';
/* BİLİM-PANEL-YENİLEME.0 — K0 / aday sondası (salt ölçüm). Kullanım:
     STARS_CHROMIUM_PATH=/opt/pw-browsers/chromium node research/bilim-panel-yenileme0/sonda.cjs <kök> <çıkış.json>
   Tek oyunculu gerçek Chromium (844×390 yatay, isMobile + hasTouch). Bilim düğmesine gerçek dokunuş; MÜHENDİSLİK sekmesi, zoom 1,3,
   görünümü kaydır, bir teknolojiye odak + ayrıntı açık, kuyruk açık. Sonra oyun GERÇEK hızla (hız 4) N ay ilerler — test dünyaya yazmaz.
   Her 100 ms örnek: .scienceBox / .scienceRoot / .scViewport / odaklı düğüm kimliği değişti mi, openScience / surfaceReplace / p_bilim
   çağrıları, scrollLeft/Top, zoom, sekme, odak, ayrıntı açık mı, e.rp / e.inc.ara / gün. Ayrıca gerçek dokunmayla kaydırma yarıda iken
   ay dönerse kaydırma sürer mi (touchstart → ay değişimi → touchmove). */
const path=require('path'),fs=require('fs');
const {chromium}=require(require.resolve('playwright',{paths:[path.join(__dirname,'../../tests/node_modules')]}));
const root=path.resolve(process.argv[2]||path.join(__dirname,'../..')),outFile=path.resolve(process.argv[3]||'sonda.json');
const MONTHS=+(process.env.SONDA_MONTHS||4);
(async()=>{
 const http=require('http'),srv=http.createServer((q,r)=>{const u=decodeURIComponent(new URL(q.url,'http://x').pathname),f=path.join(root,u==='/'?'index.html':u.replace(/^\/+/,''));if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return;}
   const t={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.css':'text/css'}[path.extname(f)]||'application/octet-stream';r.writeHead(200,{'Content-Type':t});fs.createReadStream(f).pipe(r);});
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+srv.address().port+'/';
 const browser=await chromium.launch({executablePath:process.env.STARS_CHROMIUM_PATH||undefined,args:['--no-sandbox','--disable-gpu']});
 const out={root,months:MONTHS};
 try{
  const ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1});const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url);await page.evaluate(()=>{try{localStorage.clear();}catch{}resetSetupNaming();leaveTitle('setup');Object.assign(CFG,{seed:22,size:'orta',aiCount:5,pirates:false});safeRenderSetup();startGame();});
  await page.waitForFunction(()=>typeof G!=='undefined'&&G.p&&!document.getElementById('game').classList.contains('hidden'),undefined,{timeout:60000});
  await page.waitForFunction(()=>!!document.querySelector('#modal [data-a="advClose"]'),undefined,{timeout:5000}).catch(()=>{});
  await page.evaluate(()=>{for(let i=0;i<6&&!document.getElementById('modal').classList.contains('hidden');i++){if(document.querySelector('#modal [data-a="advClose"]'))UI.act('advClose');else UI.closeModal();}UI.setSpeed(0);});
  await page.evaluate(()=>{const c=window.__sc={n:{}};const wrap=(k)=>{const f=UI[k];UI[k]=function(...a){c.n[k]=(c.n[k]||0)+1;return f.apply(this,a);};};
    for(const k of ['openScience','p_bilim','surfaceReplace','scienceLayout','refreshScience','scienceAction'])wrap(k);
    const ael=EventTarget.prototype.addEventListener;EventTarget.prototype.addEventListener=function(t,f,o){if(this&&this.classList&&this.classList.contains('scViewport'))c.n.vpListeners=(c.n.vpListeners||0)+1;return ael.call(this,t,f,o);};});
  const tap=async sel=>{const l=page.locator(sel).first();await l.scrollIntoViewIfNeeded();const b=await l.boundingBox();await page.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);await page.waitForTimeout(200);};
  await tap('#grpEmp [data-a="grpTog"]');await tap('#bilimBtn');
  await tap('#diploPane [data-a="scienceTab"][data-x="muh"]');
  await tap('#diploPane [data-a="scienceZoom"][data-x="0.15"]');await tap('#diploPane [data-a="scienceZoom"][data-x="0.15"]');
  /* odak: seçilebilir (hazır) ilk düğüm değil — yalnız bilgi için tamamlanmış ya da kilitli bir düğüme odak, hedef üretmesin diye scienceFocus kullanılır */
  const focusId=await page.evaluate(()=>Object.keys(TECHS).find(id=>TECHS[id].b==='muh'&&TECHS[id].t>=2));
  await page.evaluate(id=>UI.act('scienceFocus',id),focusId);await page.waitForTimeout(200);
  await page.evaluate(()=>{const v=document.querySelector('#diploPane .scViewport');v.scrollLeft=137;v.scrollTop=61;const d=document.querySelector('#diploPane .scSummary');if(d)d.open=true;});
  await page.waitForTimeout(300);
  const mark=()=>page.evaluate(()=>{const p=document.getElementById('diploPane');window.__ref={box:p.querySelector('.scienceBox'),root:p.querySelector('.scienceRoot'),vp:p.querySelector('.scViewport'),node:p.querySelector('.scNode.focused'),detail:p.querySelector('.scDetail'),sum:p.querySelector('.scSummary')};window.__sc.n0={...window.__sc.n};});
  await mark();
  const sample=()=>page.evaluate(()=>{const p=document.getElementById('diploPane'),r=window.__ref,v=p.querySelector('.scViewport'),s=UI.scienceState(),E=G.p;
    return {day:+G.day.toFixed(2),rp:{...E.rp},ara:E.inc.ara,sameBox:p.querySelector('.scienceBox')===r.box,sameRoot:p.querySelector('.scienceRoot')===r.root,sameVp:v===r.vp,sameNode:p.querySelector('.scNode.focused')===r.node,
      sl:v?v.scrollLeft:null,st:v?v.scrollTop:null,zoom:s.zoom,tab:s.tab,focus:s.focus,detailOpen:!!p.querySelector('.scDetail')?.open,sumOpen:!!p.querySelector('.scSummary')?.open,
      nodeText:p.querySelector('.scDetail summary')?.textContent,headRp:[...p.querySelectorAll('.scSummary div')].map(d=>d.textContent).join(' | '),monthly:p.querySelector('.scMonthly')?.dataset.monthlyResearch,
      n:Object.fromEntries(Object.entries(window.__sc.n).map(([k,x])=>[k,x-(window.__sc.n0[k]||0)]))};});
  out.start=await sample();
  /* A: otomatik ilerleme — hız 4 (≈10 gün / sn) gerçek oyun döngüsü */
  const day0=await page.evaluate(()=>G.day);await page.evaluate(()=>UI.setSpeed(4));
  const samples=[];const t0=Date.now();
  while(Date.now()-t0<MONTHS*3500){samples.push(await sample());await page.waitForTimeout(100);if(samples.at(-1).day>day0+MONTHS*30)break;}
  await page.evaluate(()=>UI.setSpeed(0));
  out.auto={days:[day0,samples.at(-1).day],samples:samples.length,end:samples.at(-1),
    boxChanged:samples.filter(x=>!x.sameBox).length,rootChanged:samples.filter(x=>!x.sameRoot).length,vpChanged:samples.filter(x=>!x.sameVp).length,nodeChanged:samples.filter(x=>!x.sameNode).length,
    scrollJumps:samples.filter(x=>x.sl!==out.start.sl||x.st!==out.start.st).length,zoomLost:samples.filter(x=>x.zoom!==out.start.zoom).length,tabLost:samples.filter(x=>x.tab!==out.start.tab).length,
    detailClosed:samples.filter(x=>!x.detailOpen).length,sumClosed:samples.filter(x=>!x.sumOpen).length,rpValues:[...new Set(samples.map(x=>JSON.stringify(x.rp)))].length,
    headTexts:[...new Set(samples.map(x=>x.headRp))].length};
  /* B: dokunma yarıda iken ay döner — gerçek CDP dokunuşu (touchStart → ay değişimi bekle → touchMove → touchEnd) */
  await mark();
  const cdp=await ctx.newCDPSession(page);
  /* dokunma noktası görünümün İÇİNDE olmalı (ortası çoğu zaman açık .scDetail katmanının altında kalır) */
  const [x,y]=await page.evaluate(()=>{const v=document.querySelector('#diploPane .scViewport'),r=v.getBoundingClientRect();
    for(const fy of [.2,.35,.5,.65,.8])for(const fx of [.75,.5,.25,.9,.1]){const px=r.left+r.width*fx,py=r.top+r.height*fy,h=document.elementFromPoint(px,py);if(h&&v.contains(h))return [px,py];}return [r.left+r.width/2,r.top+r.height/2];});
  const before=await page.evaluate(([x,y])=>{const v=document.querySelector('#diploPane .scViewport'),h=document.elementFromPoint(x,y);return {sl:v.scrollLeft,st:v.scrollTop,rp:JSON.stringify(G.p.rp),sw:v.scrollWidth,cw:v.clientWidth,sh:v.scrollHeight,ch:v.clientHeight,hit:h&&(h.className||h.nodeName)+'',inVp:!!(h&&v.contains(h))};},[x,y]);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
  if(!process.env.SONDA_TOUCH_CONTROL){await page.evaluate(()=>UI.setSpeed(4));
  await page.waitForFunction(rp=>JSON.stringify(G.p.rp)!==rp,before.rp,{timeout:15000}).catch(()=>{});
  await page.waitForTimeout(700);await page.evaluate(()=>UI.setSpeed(0));}   /* SONDA_TOUCH_CONTROL=1: ay dönmeden aynı sürükleme (denetim) */
  for(let i=1;i<=8;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x-i*15,y}]});await page.waitForTimeout(30);}
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(400);
  const after=await page.evaluate(()=>{const v=document.querySelector('#diploPane .scViewport');return {sl:v.scrollLeft,st:v.scrollTop,rp:JSON.stringify(G.p.rp),targets:(G.p.research?.targets||[]).slice()};});
  const s2=await sample();
  out.touch={before,after,scrolled:after.sl-before.sl,sameVp:s2.sameVp,n:s2.n};
  /* B2: kaydırma BAŞLADIKTAN sonra ay döner — touchStart → 4 hareket (kaydırma başlar) → ay değişimi (parmak ekranda, hareketsiz) → 4 hareket → touchEnd.
     İlk yarıda kaydırılan miktar ile ikinci yarıda kaydırılan miktar ayrı ölçülür (ikinci yarı 0 ise kaydırma ay dönüşünde koptu). */
  await mark();
  {const g=()=>page.evaluate(()=>{const v=document.querySelector('#diploPane .scViewport');return {sl:v.scrollLeft,st:v.scrollTop,rp:JSON.stringify(G.p.rp)};});
   await page.evaluate(()=>{const v=document.querySelector('#diploPane .scViewport');v.scrollLeft=137;v.scrollTop=61;});await page.waitForTimeout(300);
   const [x2,y2]=await page.evaluate(()=>{const v=document.querySelector('#diploPane .scViewport'),r=v.getBoundingClientRect();
     for(const fy of [.2,.35,.5,.65,.8])for(const fx of [.75,.5,.25,.9,.1]){const px=r.left+r.width*fx,py=r.top+r.height*fy,h=document.elementFromPoint(px,py);if(h&&v.contains(h))return [px,py];}return [r.left+r.width/2,r.top+r.height/2];});
   const b0=await g();await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x2,y:y2}]});
   for(let i=1;i<=4;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x2-i*15,y:y2}]});await page.waitForTimeout(30);}
   await page.waitForTimeout(100);const b1=await g();
   if(!process.env.SONDA_TOUCH_CONTROL){await page.evaluate(()=>UI.setSpeed(4));await page.waitForFunction(rp=>JSON.stringify(G.p.rp)!==rp,b1.rp,{timeout:15000}).catch(()=>{});await page.waitForTimeout(700);await page.evaluate(()=>UI.setSpeed(0));}
   else await page.waitForTimeout(1500);
   const b2=await g();
   for(let i=5;i<=8;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x2-i*15,y:y2}]});await page.waitForTimeout(30);}
   await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(400);const b3=await g();const s3=await sample();
   out.touch2={b0,b1,b2,b3,first:b1.sl-b0.sl,during:b2.sl-b1.sl,second:b3.sl-b2.sl,rpChanged:b2.rp!==b1.rp,sameVp:s3.sameVp,n:s3.n};}
  /* C: kullanıcı eylemleri — her biri öncesi/sonrası kök kimlikleri ve çağrı sayıları */
  out.actions=[];
  for(const [a,xx] of [['scienceQueue',''],['scienceQueue',''],['scienceRoute',''],['scienceMode','semi'],['scienceMode','manual'],['scienceFocus',focusId],['scienceTab','top'],['scienceTab','muh'],['scienceTab','history'],['scienceFilter','muh'],['scienceTab','muh']]){
    await mark();const pre=await page.evaluate(()=>{const v=document.querySelector('#diploPane .scViewport');return v?{sl:v.scrollLeft,st:v.scrollTop}:null;});
    const sel=a==='scienceQueue'?'#diploPane [data-a="scienceQueue"]':a==='scienceRoute'?'#diploPane [data-a="scienceRoute"]':`#diploPane [data-a="${a}"][data-x="${xx}"]`;
    if(await page.locator(sel).count())await tap(sel);else await page.evaluate(([a,xx])=>UI.act(a,xx),[a,xx]);
    const s=await sample();out.actions.push({a,x:xx,pre,sl:s.sl,st:s.st,sameBox:s.sameBox,sameRoot:s.sameRoot,sameVp:s.sameVp,tab:s.tab,zoom:s.zoom,n:s.n});
  }
  out.errors=errors;
 }finally{await browser.close();srv.close();}
 fs.mkdirSync(path.dirname(outFile),{recursive:true});fs.writeFileSync(outFile,JSON.stringify(out,null,1));
 console.log(JSON.stringify({auto:out.auto&&{...out.auto,end:undefined},touch:out.touch,touch2:out.touch2&&{first:out.touch2.first,during:out.touch2.during,second:out.touch2.second,rpChanged:out.touch2.rpChanged,sameVp:out.touch2.sameVp},actions:out.actions&&out.actions.map(x=>[x.a,x.x,x.sameBox,x.sameRoot,x.sameVp,x.n.openScience||0]),errors:out.errors},null,0));
})().catch(e=>{console.error(e);process.exit(1);});
