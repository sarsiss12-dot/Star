'use strict';
/* BİLİM-PANEL-YENİLEME.0 — tek oyunculu gerçek Chromium, dokunmatik (isMobile + hasTouch, DPR 2), yatay 800×360 / 844×390 / 915×412.
   STARS_ROOT=<kök> başka kökü koşar. BPY_BASELINE=1: K0 (PR #101 3312cec) negatif kontrol kipi — aynı denetimler koşar, çıktı "-k0"
   dizinine yazılır; K0'da kimlik / yeniden kurma / dokunma denetimlerinin FAIL vermesi belirtinin yeniden üretilmesidir.
   B1 açılış (gerçek dokunuş: DEVLET grubu → BİLİM), DPR kaydı.
   B2 üç dal + Geçmiş + filtre: .scienceBox / .scienceRoot aynı düğüm; dal başına kaydırma belleği (dal değişince yalnız görünüm yenilenir).
   B3 zoom %70 / %100 / %160 (düğme) + iki parmak pinch (CDP); görünüm aynı düğüm.
   B4 görünüm eylemleri (sekme, zoom, kuyruk aç/kapa, rota, odak, filtre) dünyaya / RNG'ye yazmaz: serialize() birebir; openScience 0.
   B5 tek parmak kaydırma: düğüm üzerinden başlayan 6 sürüklemede yanlış dokunuş 0 (hedef / eylem yok), kaydırma > 0.
   B6 hedef: seçilebilir düğüm dokunuşu = tek mutasyon (yalnız oyuncu research / rq / rp); kilitli uzak hedef ön koşullarla; Öne al / Kaldır;
      kuyruk; rota; modlar (Manuel / Yarı otomatik / Otomatik).
   B7 gerçek ilerleme (hız 4, gerçek oyun döngüsü): rp 0 → pozitif, bir teknoloji tamamlanır (SENTETİK: fiz dalına techCost−2 puan
      yazılır, tamamlanmayı gerçek researchTick yapar), inc.ara değişimi kaydedilir. Ardışık ≥30 güncellemede .scienceBox / .scienceRoot /
      .scViewport aynı, openScience / surfaceReplace(science) 0, kaydırma sıçraması 0, metin gerçeği izler (aylık, özet, sayaç, düğüm durumu,
      ayrıntı ilerlemesi), açık özet / ayrıntı açık kalır, yeni görünüm dinleyicisi 0.
   B8 tamamlanmış düğüm dokunuşu hedef üretmez.
   B9 kaydırma BAŞLADIKTAN sonra ay döner (parmak ekranda): ikinci yarıda kaydırma sürer, görünüm aynı.
   B10 panel kapalıyken bilim çizimi yok (p_bilim / scienceLayout 0). */
const path=require('path'),fs=require('fs'),assert=require('assert/strict');
const {chromium}=require(require.resolve('playwright',{paths:[path.join(__dirname,'node_modules'),__dirname]}));
const root=path.resolve(process.env.STARS_ROOT||path.join(__dirname,'..'));
const BASE=process.env.BPY_BASELINE==='1';
const out=path.resolve(process.env.STARS_OUTPUT||path.join(__dirname,'../reports/codex/evidence/bilim-panel-yenileme0/browser-sp'+(BASE?'-k0':'')));fs.mkdirSync(out,{recursive:true});
const VIEWS=(process.env.SP_VIEWS||'800x360,844x390,915x412').split(',');
const UPDATES=+(process.env.BPY_UPDATES||30);
const results=[];let pass=0,fail=0,curPage=null,curOut=null;
async function test(name,fn){if(process.env.BPY_ONLY&&!new RegExp(process.env.BPY_ONLY).test(name)){console.log('NOT RUN '+name);return;}try{const r=await fn();results.push({name,status:'PASS',...(r||{})});pass++;console.log('PASS '+name);}catch(e){results.push({name,status:'FAIL',error:String(e&&e.stack||e).slice(0,1500)});fail++;if(curPage)await curPage.screenshot({path:path.join(out,'FAIL-'+name.replace(/[^A-Za-z0-9×]+/g,'_').slice(0,60)+'.png')}).catch(()=>{});console.log('FAIL '+name+'\n'+String(e&&e.message||e).slice(0,600));}}
/* Sayaç kancaları (davranış aynı; yalnız sayar / doğrular) */
function instrument(){
  if(window.__bpy)return;const c=window.__bpy={n:{},updates:[]};
  const wrap=(o,k,tag)=>{const f=o[k];if(typeof f!=='function')return;o[k]=function(...a){c.n[tag]=(c.n[tag]||0)+1;return f.apply(this,a);};};
  for(const k of ['openScience','p_bilim','scienceLayout','scienceAction','scienceRender'])wrap(UI,k,k);
  const sr=UI.surfaceReplace;UI.surfaceReplace=function(el,html,key){if(el&&el.id==='diploPane'){c.n.diploReplace=(c.n.diploReplace||0)+1;if(key==='science')c.n.scienceReplace=(c.n.scienceReplace||0)+1;}return sr.apply(this,arguments);};
  const rt=window.researchTarget;window.researchTarget=function(){c.n.researchTarget=(c.n.researchTarget||0)+1;return rt.apply(this,arguments);};
  const ael=EventTarget.prototype.addEventListener;EventTarget.prototype.addEventListener=function(t,f,o){if(this&&this.classList&&this.classList.contains('scViewport'))c.n.vpListeners=(c.n.vpListeners||0)+1;return ael.call(this,t,f,o);};
  /* gerçek: ekrandaki metin motorun o anki değerleriyle aynı mı */
  window.__bpyTruth=()=>{const e=G.p,p=document.getElementById('diploPane'),bad=[];
    const m=p.querySelector('.scMonthly');if(!m||String(m.dataset.monthlyResearch)!==String(e.inc.ara))bad.push('monthly');
    const exp=Object.entries(BRANCH).map(([b,B])=>{const id=e.rq[b];return B.n+': '+(id?TECHS[id].n+' · '+fmt(e.rp[b])+'/'+fmt(techCost(e,id))+' ✦':'Tamamlandı / bekliyor');});
    if([...p.querySelectorAll('.scSummary>div')].map(d=>d.textContent).join('|')!==exp.join('|'))bad.push('summary');
    const n=Object.keys(TECHS).filter(id=>e.techs[id]).length,sm=p.querySelector('.scSummary>summary');if(!sm||!sm.textContent.includes(n+'/'+Object.keys(TECHS).length))bad.push('count');
    const plan=researchPlan(e);for(const b of p.querySelectorAll('.scNode'))if(!b.classList.contains(UI.scienceStatus(b.dataset.tech,plan)[0]))bad.push('node:'+b.dataset.tech);
    const s=UI.scienceState(),d=p.querySelector('.scDetail>summary');
    if(s.focus&&d){const t=TECHS[s.focus],pr=e.rq[t.b]===s.focus?e.rp[t.b]:(e.research&&e.research.bank[s.focus]||0);if(!d.textContent.includes(fmt(pr)+'/'+fmt(techCost(e,s.focus))))bad.push('detail');}
    return bad;};
  /* oyun tiki güncellemesi: refreshScience bilim imzasını yenilediyse aynı anda kimlik / kaydırma / metin doğrulanır */
  const rf=UI.refreshScience;UI.refreshScience=function(){
    const pane=document.getElementById('diploPane'),v=pane.querySelector('.scViewport'),pre={sig:this._scienceSig,sl:v&&v.scrollLeft,st:v&&v.scrollTop,box:pane.querySelector('.scienceBox'),root:pane.querySelector('.scienceRoot'),vp:v};
    const r=rf.apply(this,arguments);
    if(this._scienceSig!==pre.sig&&pane.classList.contains('show')&&c.watch){const v2=pane.querySelector('.scViewport');
      c.updates.push({day:+G.day.toFixed(2),sameBox:pane.querySelector('.scienceBox')===pre.box,sameRoot:pane.querySelector('.scienceRoot')===pre.root,sameVp:v2===pre.vp,
        jump:!v2||Math.abs(v2.scrollLeft-pre.sl)>1||Math.abs(v2.scrollTop-pre.st)>1,bad:window.__bpyTruth(),sumOpen:!!pane.querySelector('.scSummary')?.open,detailOpen:!!pane.querySelector('.scDetail')?.open,
        techs:Object.keys(G.p.techs).length,ara:G.p.inc.ara,rp:{...G.p.rp}});}
    return r;};
}
(async()=>{
 const http=require('http'),srv=http.createServer((q,r)=>{const u=decodeURIComponent(new URL(q.url,'http://x').pathname),f=path.join(root,u==='/'?'index.html':u.replace(/^\/+/,''));if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return;}
   const t={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.css':'text/css'}[path.extname(f)]||'application/octet-stream';r.writeHead(200,{'Content-Type':t});fs.createReadStream(f).pipe(r);});
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+srv.address().port+'/';
 const browser=await chromium.launch({executablePath:process.env.STARS_CHROMIUM_PATH||undefined,args:['--no-sandbox','--disable-gpu']});
 const metrics={root,base:BASE,views:{}};
 try{for(const view of VIEWS){const [w,hh]=view.split('x').map(Number);const M=metrics.views[view]={};
  const ctx=await browser.newContext({viewport:{width:w,height:hh},isMobile:true,hasTouch:true,deviceScaleFactor:2});const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  const cdp=await ctx.newCDPSession(page);curPage=page;
  const tap=async sel=>{const l=page.locator(sel).first();await l.scrollIntoViewIfNeeded();
    let b=null;for(let k=0;k<30;k++){const b1=await l.boundingBox();await page.waitForTimeout(60);const b2=await l.boundingBox();
      if(b1&&b2&&b1.x===b2.x&&b1.y===b2.y&&await page.evaluate(([x,y])=>!!document.elementFromPoint(x,y),[b2.x+b2.width/2,b2.y+b2.height/2])){b=b2;break;}}
    if(!b)b=await l.boundingBox();if(!b)throw Error('görünmüyor: '+sel);
    const hit=await page.evaluate(([x,y,sel])=>{const el=document.elementFromPoint(x,y),t=document.querySelector(sel);if(el&&t&&(el===t||t.contains(el)))return true;
      const d=[];for(let e=el;e&&d.length<4;e=e.parentElement)d.push(e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(e.className&&typeof e.className==='string'?'.'+e.className.trim().split(/\s+/).slice(0,2).join('.'):''));return d.join(' < ');},[b.x+b.width/2,b.y+b.height/2,sel]);
    if(hit!==true)throw Error('dokunma noktası başka öğede: '+sel+' ← '+hit+' @'+JSON.stringify(b)+' '+JSON.stringify(await page.evaluate(sel=>{const t=document.querySelector(sel),d=t&&t.closest('details');return {vw:innerWidth,vh:innerHeight,det:d&&[d.className,d.getBoundingClientRect().top,d.getBoundingClientRect().bottom,d.scrollTop,d.scrollHeight,d.clientHeight]};},sel)));await page.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);await page.waitForTimeout(160);};
  const closeAll=()=>page.evaluate(()=>{for(let i=0;i<6&&!document.getElementById('modal').classList.contains('hidden');i++){if(document.querySelector('#modal [data-a="advClose"]'))UI.act('advClose');else UI.closeModal();}UI.setSpeed(0);});
  /* görünümün içinde, açık ayrıntı katmanının altında kalmayan dokunma noktası (tercihen bir düğüm üstünde) */
  const vpPoint=(onNode=false)=>page.evaluate(onNode=>{const v=document.querySelector('#diploPane .scViewport'),r=v.getBoundingClientRect();
    for(const fy of [.25,.4,.55,.7,.15,.85])for(const fx of [.7,.5,.3,.85,.15]){const px=r.left+r.width*fx,py=r.top+r.height*fy,h=document.elementFromPoint(px,py);if(h&&v.contains(h)&&(!onNode||h.closest('.scNode')))return [px,py,h.closest('.scNode')?.dataset.tech||''];}
    return null;},onNode);
  const drag=async(x,y,dx,dy,steps=8)=>{await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
    for(let i=1;i<=steps;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx*i/steps,y:y+dy*i/steps}]});await page.waitForTimeout(30);}
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(350);};
  const st=()=>page.evaluate(()=>{const p=document.getElementById('diploPane'),v=p.querySelector('.scViewport'),s=UI.scienceState();return {tab:s.tab,zoom:s.zoom,focus:s.focus,sl:v?v.scrollLeft:null,st:v?v.scrollTop:null,sc:v?v.dataset.sc||null:null,n:{...window.__bpy.n},targets:(G.p.research?.targets||[]).slice(),mode:researchMode(G.p)};});
  const mark=()=>page.evaluate(()=>{const p=document.getElementById('diploPane');window.__ref={box:p.querySelector('.scienceBox'),root:p.querySelector('.scienceRoot'),vp:p.querySelector('.scViewport')};window.__n0={...window.__bpy.n};});
  const same=()=>page.evaluate(()=>{const p=document.getElementById('diploPane'),r=window.__ref,n={};for(const [k,x] of Object.entries(window.__bpy.n))n[k]=x-(window.__n0[k]||0);
    return {box:p.querySelector('.scienceBox')===r.box,root:p.querySelector('.scienceRoot')===r.root,vp:p.querySelector('.scViewport')===r.vp,n};});
  await page.goto(url);await page.evaluate(()=>{try{localStorage.clear();}catch{}resetSetupNaming();leaveTitle('setup');Object.assign(CFG,{seed:22,size:'orta',aiCount:5,pirates:false});safeRenderSetup();startGame();});
  await page.waitForFunction(()=>typeof G!=='undefined'&&G.p&&!document.getElementById('game').classList.contains('hidden'),undefined,{timeout:60000});
  await page.waitForFunction(()=>!!document.querySelector('#modal [data-a="advClose"]'),undefined,{timeout:5000}).catch(()=>{});await closeAll();
  await page.evaluate(instrument);

  await test(view+' B1 açılış (gerçek dokunuş) + DPR',async()=>{
    await tap('#grpEmp [data-a="grpTog"]');await tap('#bilimBtn');
    const r=await page.evaluate(()=>({show:document.getElementById('diploPane').classList.contains('show'),box:!!document.querySelector('#diploPane .scienceBox'),dpr:devicePixelRatio,tab:UI.scienceState().tab,rp:{...G.p.rp},day:G.day}));
    assert.ok(r.show&&r.box,'bilim paneli açılmadı');M.dpr=r.dpr;M.rp0=r.rp;assert.equal(r.tab,'fiz');return r;});

  await test(view+' B2 üç dal + Geçmiş: kök aynı, dal başına kaydırma belleği',async()=>{
    await mark();const pos={},log=[];
    for(const [b,dx,dy] of [['fiz',-160,-60],['top',-90,-120],['muh',-220,-40]]){
      await tap(`#diploPane [data-a="scienceTab"][data-x="${b}"]`);const p=await vpPoint();assert.ok(p,'görünümde dokunma noktası yok: '+b);
      await drag(p[0],p[1],dx,dy);const s=await st();assert.equal(s.tab,b);assert.equal(s.sc===null?b:s.sc,b);pos[b]=[s.sl,s.st];log.push([b,s.sl,s.st]);
      assert.ok(s.sl>0||s.st>0,'sürükleme kaydırmadı: '+b);}
    await tap('#diploPane [data-a="scienceTab"][data-x="history"]');assert.ok(await page.locator('#diploPane .scHistory').count(),'Geçmiş açılmadı');
    await tap('#diploPane [data-a="scienceFilter"][data-x="muh"]');assert.equal(await page.evaluate(()=>UI.scienceState().filter),'muh');
    for(const b of ['fiz','top','muh']){await tap(`#diploPane [data-a="scienceTab"][data-x="${b}"]`);const s=await st();log.push(['geri:'+b,s.sl,s.st]);
      assert.ok(Math.abs(s.sl-pos[b][0])<=1&&Math.abs(s.st-pos[b][1])<=1,`dal ${b} kaydırması geri gelmedi: ${s.sl},${s.st} ≠ ${pos[b]}`);}
    const k=await same();M.b2=k;assert.ok(k.box&&k.root,'sekme değişiminde .scienceBox / .scienceRoot yeniden kuruldu');assert.equal(k.n.openScience||0,0,'openScience çağrıldı');return {log,n:k.n};});

  await test(view+' B3 zoom %70 / %100 / %160 + pinch, görünüm aynı',async()=>{
    await mark();const z=[];
    for(let i=0;i<4;i++)await tap('#diploPane [data-a="scienceZoom"][data-x="-0.15"]');
    let s=await st();z.push(s.zoom);assert.ok(Math.abs(s.zoom-.7)<1e-9,'en küçük zoom '+s.zoom);
    const ext=()=>page.evaluate(()=>{const s=UI.scienceState(),l=UI.scienceLayout(s.tab),e=document.querySelector('#diploPane .scExtent');return [parseFloat(e.style.width),l.width*s.zoom];});
    let [a,b]=await ext();assert.ok(Math.abs(a-b)<.5,'kapsam genişliği zoomla uyuşmuyor');
    await tap('#diploPane [data-a="scienceZoom"][data-x="reset"]');s=await st();z.push(s.zoom);assert.equal(s.zoom,1);
    for(let i=0;i<5;i++)await tap('#diploPane [data-a="scienceZoom"][data-x="0.15"]');s=await st();z.push(s.zoom);assert.ok(Math.abs(s.zoom-1.6)<1e-9,'en büyük zoom '+s.zoom);
    [a,b]=await ext();assert.ok(Math.abs(a-b)<.5);
    await tap('#diploPane [data-a="scienceZoom"][data-x="reset"]');
    const p=await vpPoint();const cx=p[0],cy=p[1];
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:cx-30,y:cy,id:1},{x:cx+30,y:cy,id:2}]});
    for(let i=1;i<=6;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:cx-30-i*8,y:cy,id:1},{x:cx+30+i*8,y:cy,id:2}]});await page.waitForTimeout(30);}
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(300);
    s=await st();z.push(s.zoom);assert.ok(s.zoom>1.2,'pinch zoom etkisiz: '+s.zoom);
    const k=await same();assert.ok(k.vp&&k.root,'zoom görünümü yeniden kurdu');
    await tap('#diploPane [data-a="scienceZoom"][data-x="reset"]');return {z,n:k.n};});

  await test(view+' B4 görünüm eylemleri dünyaya / RNG\'ye yazmaz, kök aynı',async()=>{
    const S0=await page.evaluate(()=>serialize());await mark();
    const focusId=await page.evaluate(()=>Object.keys(TECHS).find(id=>TECHS[id].b==='top'&&TECHS[id].t>=2));
    await tap('#diploPane [data-a="scienceTab"][data-x="top"]');
    await page.evaluate(id=>UI.act('scienceFocus',id),focusId);await page.waitForTimeout(150);   /* odak (düğme yerine eylem: dokunuş hedef üretir) */
    await tap('#diploPane [data-a="scienceRoute"]');assert.ok(await page.locator('#diploPane .scRoute').count(),'rota görünmüyor');
    await tap('#diploPane [data-a="scienceRoute"]');
    await tap('#diploPane [data-a="scienceQueue"]');assert.equal(await page.evaluate(()=>UI.scienceState().queueOpen),false);
    await tap('#diploPane [data-a="scienceQueue"]');assert.equal(await page.evaluate(()=>UI.scienceState().queueOpen),true);
    await tap('#diploPane [data-a="scienceZoom"][data-x="0.15"]');await tap('#diploPane [data-a="scienceZoom"][data-x="reset"]');
    await tap('#diploPane [data-a="scienceTab"][data-x="history"]');await tap('#diploPane [data-a="scienceFilter"][data-x="all"]');
    await tap('#diploPane [data-a="scienceTab"][data-x="muh"]');
    const S1=await page.evaluate(()=>serialize());assert.ok(S0===S1,'görünüm eylemi dünyayı / RNG\'yi değiştirdi');
    const k=await same();M.b4=k;assert.ok(k.box&&k.root,'görünüm eylemi kökü yeniden kurdu');assert.equal(k.n.openScience||0,0,'openScience: '+(k.n.openScience||0));
    assert.equal(k.n.researchTarget||0,0);return {n:k.n};});

  await test(view+' B5 tek parmak kaydırma: yanlış dokunuş 0',async()=>{
    await mark();const t0=(await st()).targets,log=[];
    for(let i=0;i<6;i++){await page.evaluate(()=>{const v=document.querySelector('#diploPane .scViewport');v.scrollLeft=0;v.scrollTop=0;});await page.waitForTimeout(80);
      const p=await vpPoint(true);assert.ok(p,'düğüm üstünde dokunma noktası yok');const s0=await st();
      await drag(p[0],p[1],i%2?-140:-30,i%2?-20:-110);const s1=await st();log.push([p[2],s1.sl-s0.sl,s1.st-s0.st]);
      assert.ok(s1.sl!==s0.sl||s1.st!==s0.st,'sürükleme kaydırmadı');}
    const s=await st(),k=await same();assert.deepEqual(s.targets,t0,'sürükleme hedef değiştirdi (yanlış dokunuş)');
    assert.equal(k.n.scienceAction||0,0,'sürükleme eylem tetikledi');assert.equal(k.n.researchTarget||0,0);return {log};});

  await test(view+' B6 hedef (tek mutasyon), ön koşul, sıra, kaldır, kuyruk, rota, modlar',async()=>{
    await mark();
    await tap('#diploPane [data-a="scienceMode"][data-x="manual"]');assert.equal((await st()).mode,'manual');
    await tap('#diploPane [data-a="scienceTab"][data-x="fiz"]');
    const before=await page.evaluate(()=>JSON.parse(serialize()));
    const ready=await page.evaluate(()=>document.querySelector('#diploPane .scNode.ready')?.dataset.tech);assert.ok(ready,'seçilebilir düğüm yok');
    const n0=(await st()).n.researchTarget||0;
    await tap(`#diploPane .scNode[data-tech="${ready}"]`);
    const r1=await page.evaluate(([b0,id])=>{const a=JSON.parse(serialize()),out=[];
      const diff=(x,y,p)=>{if(out.length>60||x===y)return;if(typeof x!=='object'||typeof y!=='object'||!x||!y){out.push(p);return;}for(const k of new Set([...Object.keys(x),...Object.keys(y)]))diff(x[k],y[k],p+'.'+k);};
      diff(b0,a,'');return {paths:out,targets:G.p.research.targets.slice(),pressed:document.querySelector(`#diploPane .scNode[data-tech="${id}"]`).getAttribute('aria-pressed')};},[before,ready]);
    assert.deepEqual(r1.targets,[ready]);assert.equal(r1.pressed,'true');
    assert.equal(((await st()).n.researchTarget||0)-n0,1,'tek dokunuş = tek researchTarget');
    const foreign=r1.paths.filter(p=>!/^\.emps\.0\.(research|rq|rp)(\.|$)/.test(p));assert.deepEqual(foreign,[],'hedef dokunuşu oyuncu araştırması dışını değiştirdi');
    /* kilitli uzak hedef (ön koşulları tamamlanmamış) */
    const far=await page.evaluate(()=>{const e=G.p;return Object.keys(TECHS).find(id=>TECHS[id].b==='fiz'&&!e.techs[id]&&researchRoute(e,id).ok&&researchRoute(e,id).order.length>=3);});
    assert.ok(far,'ön koşullu uzak hedef yok');await tap(`#diploPane .scNode[data-tech="${far}"]`);
    const g=await page.evaluate(id=>{const plan=researchPlan(G.p);return plan.goals.find(x=>x.id===id);},far);assert.ok(g&&g.extra>=1,'ön koşul sayısı yok');
    assert.ok((await page.locator(`#diploPane .scNode[data-tech="${far}"] b`).textContent()).includes('+'+g.extra),'düğümde ön koşul sayısı yok');
    /* sıra: kuyruktaki 2. hedefe odak → Öne al */
    await tap(`#diploPane .scGoalFocus[data-x="${far}"]`);
    {const f=await page.evaluate(()=>({focus:UI.scienceState().focus,open:!!document.querySelector('#diploPane .scDetail')?.open}));assert.deepEqual(f,{focus:far,open:true},'kuyruk hedefi dokunuşu odaklamadı / ayrıntı açılmadı');}
    await tap(`#diploPane [data-a="scienceMove"][data-x="${far}:-1"]`);
    assert.deepEqual((await st()).targets,[far,ready],'öne alma çalışmadı');
    await tap('#diploPane [data-a="scienceRoute"]');const route=await page.locator('#diploPane .scRoute li').count();assert.ok(route>=3,'rota ön koşulları göstermiyor');
    await tap(`#diploPane [data-a="scienceRemove"][data-x="${far}"]`);assert.deepEqual((await st()).targets,[ready],'kaldırma çalışmadı');
    await tap('#diploPane [data-a="scienceQueue"]');assert.equal(await page.locator('#diploPane .scQueueTrack').count(),0);
    await tap('#diploPane [data-a="scienceQueue"]');assert.equal(await page.locator('#diploPane .scGoal').count(),1);
    for(const m of ['auto','semi'])await tap(`#diploPane [data-a="scienceMode"][data-x="${m}"]`);assert.equal((await st()).mode,'semi');
    const k=await same();M.b6=k;assert.ok(k.box&&k.root,'hedef / mod eylemi kökü yeniden kurdu');assert.equal(k.n.openScience||0,0,'openScience: '+(k.n.openScience||0));
    return {ready,far,paths:r1.paths,n:k.n};});

  await test(view+` B7 gerçek ilerleme: ${UPDATES} ardışık güncelleme, kök / görünüm aynı, metin gerçeği izler`,async()=>{
    /* SENTETİK (etiketli): fiz dalındaki etkin araştırmaya techCost−2 puan yazılır; tamamlanmayı gerçek researchTick yapar */
    const syn=await page.evaluate(()=>{const e=G.p,id=e.rq.fiz;if(!id)return null;const before=e.rp.fiz;e.rp.fiz=techCost(e,id)-2;return {id,before,set:e.rp.fiz,rp0:{...e.rp}};});
    assert.ok(syn,'fiz dalında etkin araştırma yok');
    await tap('#diploPane [data-a="scienceTab"][data-x="muh"]');
    await tap('#diploPane [data-a="scienceZoom"][data-x="0.15"]');await tap('#diploPane [data-a="scienceZoom"][data-x="0.15"]');
    const focusId=await page.evaluate(()=>Object.keys(TECHS).find(id=>TECHS[id].b==='muh'&&TECHS[id].t>=2));
    await page.evaluate(id=>UI.act('scienceFocus',id),focusId);await page.waitForTimeout(200);
    await page.evaluate(()=>{const p=document.getElementById('diploPane'),v=p.querySelector('.scViewport');v.scrollLeft=137;v.scrollTop=41;p.querySelector('.scSummary').open=true;});await page.waitForTimeout(400);
    await mark();const t0=await page.evaluate(()=>({techs:Object.keys(G.p.techs).length,ara:G.p.inc.ara,rp:{...G.p.rp},day:G.day}));
    await page.evaluate(()=>{window.__bpy.updates=[];window.__bpy.watch=true;UI.setSpeed(4);});
    const start=Date.now();let u=[];
    while(Date.now()-start<240000){await page.waitForTimeout(500);
      u=await page.evaluate(()=>{if(G.speed===0&&document.getElementById('modal').classList.contains('hidden'))UI.setSpeed(4);   /* oyuncu gibi: duraklatan bildirimden sonra yeniden oynat */
        return window.__bpy.updates.length;});
      if(u>=UPDATES)break;
      if(!(await page.evaluate(()=>document.getElementById('modal').classList.contains('hidden'))))await closeAll(),await page.evaluate(()=>UI.setSpeed(4));}
    await page.evaluate(()=>{UI.setSpeed(0);window.__bpy.watch=false;});
    const U=await page.evaluate(()=>window.__bpy.updates.slice()),k=await same(),t1=await page.evaluate(()=>({techs:Object.keys(G.p.techs).length,ara:G.p.inc.ara,rp:{...G.p.rp},day:G.day,done:Object.keys(G.p.techs)}));
    M.b7={updates:U.length,days:[t0.day,t1.day],techs:[t0.techs,t1.techs],ara:[...new Set(U.map(x=>x.ara))],syn,n:k.n,
      notSameBox:U.filter(x=>!x.sameBox).length,notSameRoot:U.filter(x=>!x.sameRoot).length,notSameVp:U.filter(x=>!x.sameVp).length,jumps:U.filter(x=>x.jump).length,
      bad:U.filter(x=>x.bad.length).map(x=>[x.day,x.bad.slice(0,4)]).slice(0,6),sumClosed:U.filter(x=>!x.sumOpen).length,detailClosed:U.filter(x=>!x.detailOpen).length};
    fs.writeFileSync(path.join(out,view+'-b7-guncellemeler.json'),JSON.stringify({syn,t0,t1,updates:U},null,1));
    assert.ok(U.length>=UPDATES,`yalnız ${U.length} güncelleme`);
    assert.ok(Object.values(t0.rp).some((v,i)=>v===0&&Object.values(t1.rp)[i]>0)||Object.values(M.rp0||{}).every(v=>v===0),'rp 0 → pozitif görülmedi');
    assert.ok(t1.techs>t0.techs,'teknoloji tamamlanmadı');
    assert.equal(M.b7.notSameBox,0,'.scienceBox yeniden kuruldu: '+M.b7.notSameBox);assert.equal(M.b7.notSameRoot,0,'.scienceRoot yeniden kuruldu: '+M.b7.notSameRoot);
    assert.equal(M.b7.notSameVp,0,'.scViewport yeniden kuruldu: '+M.b7.notSameVp);
    assert.equal(k.n.openScience||0,0,'openScience: '+(k.n.openScience||0));assert.equal(k.n.scienceReplace||0,0,'surfaceReplace(science): '+(k.n.scienceReplace||0));
    assert.equal(M.b7.jumps,0,'kaydırma sıçraması');assert.deepEqual(M.b7.bad,[],'metin gerçeği izlemiyor');
    assert.equal(M.b7.sumClosed,0,'açık özet kapandı');assert.equal(M.b7.detailClosed,0,'açık ayrıntı kapandı');assert.equal(k.n.vpListeners||0,0,'yeni görünüm dinleyicisi');
    return {b7:M.b7};});

  await test(view+' B8 tamamlanmış düğüm dokunuşu hedef üretmez',async()=>{
    const done=await page.evaluate(()=>Object.keys(G.p.techs).find(id=>TECHS[id]));assert.ok(done,'tamamlanmış teknoloji yok');
    await tap(`#diploPane [data-a="scienceTab"][data-x="${await page.evaluate(id=>TECHS[id].b,done)}"]`);
    if(await page.evaluate(()=>!!document.querySelector('#diploPane .scDetail')?.open))await tap('#diploPane .scDetail>summary');
    if(await page.evaluate(()=>!!document.querySelector('#diploPane .scSummary')?.open))await tap('#diploPane .scSummary>summary');   /* B7'de açılan özet görünümü örter: oyuncu gibi kapat */
    const t0=(await st()).targets;assert.ok(await page.locator(`#diploPane .scNode.done[data-tech="${done}"]`).count(),'düğüm "done" değil');
    const S0=await page.evaluate(()=>serialize());await tap(`#diploPane .scNode[data-tech="${done}"]`);
    assert.deepEqual((await st()).targets,t0);assert.ok(S0===await page.evaluate(()=>serialize()),'tamamlanmış düğüm dünyayı değiştirdi');return {done};});

  await test(view+' B9 kaydırma sürerken ay döner: kaydırma sürer, görünüm aynı',async()=>{
    await page.evaluate(()=>{const v=document.querySelector('#diploPane .scViewport');v.scrollLeft=137;v.scrollTop=41;});await page.waitForTimeout(300);await mark();
    const g=()=>page.evaluate(()=>{const v=document.querySelector('#diploPane .scViewport');return {sl:v.scrollLeft,rp:JSON.stringify(G.p.rp)};});
    const p=await vpPoint();const b0=await g();
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:p[0],y:p[1]}]});
    for(let i=1;i<=4;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:p[0]-i*15,y:p[1]}]});await page.waitForTimeout(30);}
    await page.waitForTimeout(100);const b1=await g();
    await page.evaluate(()=>UI.setSpeed(4));await page.waitForFunction(rp=>JSON.stringify(G.p.rp)!==rp,b1.rp,{timeout:20000}).catch(()=>{});await page.waitForTimeout(700);await page.evaluate(()=>UI.setSpeed(0));
    const b2=await g();
    for(let i=5;i<=8;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:p[0]-i*15,y:p[1]}]});await page.waitForTimeout(30);}
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(400);
    await page.waitForTimeout(800);   /* ertelenen güncelleme (parmak kalktıktan sonra) */
    const b3=await g(),k=await same(),r={first:b1.sl-b0.sl,second:b3.sl-b2.sl,rpChanged:b2.rp!==b1.rp,sameVp:k.vp,n:k.n};M.b9=r;
    assert.ok(r.rpChanged,'ay dönmedi');assert.ok(r.first>0,'ilk yarı kaydırmadı');assert.ok(r.second>0,'ay dönüşünden sonra kaydırma koptu');assert.ok(r.sameVp,'görünüm yeniden kuruldu');
    const truth=await page.evaluate(()=>window.__bpyTruth());assert.deepEqual(truth,[],'parmak kalktıktan sonra metin güncel değil');return r;});

  await test(view+' B10 panel kapalıyken bilim çizimi yok',async()=>{
    await tap('#diploPane .scienceBox [data-a="closeDiplo"]');await page.evaluate(()=>{window.__n0={...window.__bpy.n};});
    const d0=await page.evaluate(()=>G.day);await page.evaluate(()=>UI.setSpeed(4));await page.waitForFunction(d=>G.day>d+45,d0,{timeout:30000}).catch(()=>{});await page.evaluate(()=>UI.setSpeed(0));
    const r=await page.evaluate(d0=>{const n={};for(const [k,x] of Object.entries(window.__bpy.n))n[k]=x-(window.__n0[k]||0);return {days:G.day-d0,n};},d0);
    assert.ok(r.days>30,'oyun ilerlemedi');assert.equal(r.n.p_bilim||0,0);assert.equal(r.n.scienceLayout||0,0);assert.equal(r.n.scienceRender||0,0);return r;});

  await page.evaluate(()=>{const b=document.getElementById('bilimBtn');if(b)UI.openGlobal('bilim');});await page.waitForTimeout(300);
  await page.screenshot({path:path.join(out,view+(BASE?'-k0':'')+'.png')});
  M.errors=errors;assert.deepEqual(errors,[],'sayfa hatası');
  await ctx.close();
 }}finally{await browser.close();srv.close();}
 fs.writeFileSync(path.join(out,'sonuc.json'),JSON.stringify({pass,fail,results,metrics},null,1));
 console.log(`GEÇEN: ${pass} KALAN: ${fail}`);process.exit(fail?1:0);
})().catch(e=>{console.error(e);console.log(`GEÇEN: ${pass} KALAN: ${fail+1}`);process.exit(1);});
