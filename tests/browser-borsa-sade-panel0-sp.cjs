'use strict';
/* BORSA-SADE-PANEL-İLANLAR.0 — tek oyunculu gerçek Chromium, dokunmatik (isMobile + hasTouch), yatay 800×360 / 844×390 / 915×412.
   STARS_ROOT=<kök> başka kökü koşar. BSP_BASELINE=1: K0 (PR #97) negatif kontrol kipi — yalnız T0 ölçümü (form dokunuşunda tam panel
   yeniden kurma, DOM kimliği, kaydırma, odak); K0'da sorunun YENİDEN ÜRETİLMESİ PASS sayılır, aday iddiaları koşmaz.
   BSP_PERF=1: 64 ilanlı ölçüm (form açılışı + 30 alan güncellemesi p50 / p95, surfaceReplace / boardHtml / boardView / boardRouteInfo sayısı; süreye zorunlu yerleşim — offsetHeight — dahil).
   S0 kapalı kapılar: Konsey yok / yasa yok / Arındırıcı → kilit metni; İLANLAR / İLAN VER / form yok.
   S1 sade ana ekran: tek mktTab (İLANLAR), anlık takas / form / hızlı ilan yok; İLANLAR → Liste (4 ilan), ‹ BORSA → ana ekran.
   S2 (T0 aday) İlan Oluştur'da 30 karışık dokunuş: #diploPane / .mktBoard / #mktForm aynı düğüm, tam yeniden kurma 0, kaydırma ve odak
      korunur, kart = taslak (boardFormHtml), dünyaya yazma / RNG yok.
   S3 hızlı şablonlar: 300 Yiyecek kapasite engeli + düzeltme, 20 Enerji/ay şablonu; son onay yoksa ilan / Etki / konvoy değişmez; onayla tek ilan.
   S4 Liste ↔ Oluştur ↔ İlanlarım ↔ ana ekran geçişi taslağı korur.
   S5 'borsa' bildirimi ilgili teklif satırını açar (Gelen Teklifler) ve işaretler; SON ONAY · KABUL insanın dokunuşuyla.
   S6 dört temaslı AI ilanı + eski filtre (PR #96 yardımcısı), beşinci temassız görünmez. */
const path=require('path'),fs=require('fs'),assert=require('assert/strict');
const {chromium}=require(require.resolve('playwright',{paths:[path.join(__dirname,'node_modules'),__dirname]}));
const root=path.resolve(process.env.STARS_ROOT||path.join(__dirname,'..'));
const BASE=process.env.BSP_BASELINE==='1',PERF=process.env.BSP_PERF==='1';
const out=path.resolve(process.env.STARS_OUTPUT||path.join(__dirname,'../reports/codex/evidence/borsa-sade-panel-ilanlar0/browser-sp'+(BASE?'-k0':'')+(PERF?'-perf':'')));fs.mkdirSync(out,{recursive:true});
const VIEWS=(process.env.SP_VIEWS||'800x360,844x390,915x412').split(',');
const {seedBoard,boardFilters}=require('./helpers/ticari-transit-ilan0.cjs');
const results=[];let pass=0,fail=0;
async function test(name,fn){try{const r=await fn();results.push({name,status:'PASS',...(r||{})});pass++;console.log('PASS '+name);}catch(e){results.push({name,status:'FAIL',error:String(e&&e.stack||e).slice(0,1500)});fail++;console.log('FAIL '+name+'\n'+String(e&&e.message||e).slice(0,600));}}
/* Sayaç kancaları: ölçüm için sarılan işlevler (davranış aynı) */
function instrument(){
  if(window.__bsp)return;const c=window.__bsp={n:{}};
  const wrap=(o,k,tag)=>{const f=o[k];if(typeof f!=='function')return;o[k]=function(...a){c.n[tag]=(c.n[tag]||0)+1;return f.apply(this,a);};};
  wrap(UI,'openMarket','openMarket');wrap(UI,'surfaceReplace','surfaceReplace');wrap(UI,'boardHtml','boardHtml');
  wrap(Commerce,'boardView','boardView');wrap(Commerce,'boardRouteInfo','boardRouteInfo');wrap(Commerce,'boardPost','boardPost');
  const sy=window.say;if(typeof sy==='function')window.say=function(t,k){(c.say||(c.say=[])).push(String(t));if(c.say.length>8)c.say.shift();return sy.apply(this,arguments);};
  const sr=UI.surfaceReplace;UI.surfaceReplace=function(el,html,key){if(el&&el.id==='diploPane')c.n.diploReplace=(c.n.diploReplace||0)+1;return sr.apply(this,arguments);};
}
function worldSig(){ /* oyun durumu: ilan defteri, kaynaklar, ticaret durumu, RNG — form taslağı bunlardan hiçbirini değiştirmemeli */
  return JSON.stringify({b:G.market&&G.market.board||null,res:G.p.res,c:G.commerce?{n:(G.commerce.contracts||[]).length,v:(G.commerce.convoys||[]).length}:null,rs:JSON.parse(serialize()).rs,day:G.day});
}
(async()=>{
 const http=require('http'),srv=http.createServer((q,r)=>{const u=decodeURIComponent(new URL(q.url,'http://x').pathname),f=path.join(root,u==='/'?'index.html':u.replace(/^\/+/,''));if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return;}
   const t={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.css':'text/css'}[path.extname(f)]||'application/octet-stream';r.writeHead(200,{'Content-Type':t});fs.createReadStream(f).pipe(r);});
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+srv.address().port+'/';
 const browser=await chromium.launch({executablePath:process.env.STARS_CHROMIUM_PATH||undefined,args:['--no-sandbox','--disable-gpu']});
 const metrics={root,base:BASE,perf:PERF,views:{}};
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
  /* panel açılış geçişi bitene dek (kutu iki ölçümde aynı) bekle */
  const settle=async()=>{let a=null;for(let k=0;k<30;k++){const b=await page.evaluate(()=>{const r=document.querySelector('#diploPane .dpBox')?.getBoundingClientRect();return r?[r.x,r.y,r.width,r.height].join():'';});if(b&&b===a)return;a=b;await page.waitForTimeout(80);}};
  const kb=()=>page.evaluate(()=>{const a=document.activeElement;return !!(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName));});
  await page.goto(url);await page.evaluate(()=>{try{localStorage.clear();}catch{}resetSetupNaming();leaveTitle('setup');Object.assign(CFG,{seed:22,size:'orta',aiCount:5,pirates:false});safeRenderSetup();startGame();});
  await page.waitForFunction(()=>typeof G!=='undefined'&&G.p&&!document.getElementById('game').classList.contains('hidden'),undefined,{timeout:60000});
  await page.waitForFunction(()=>!!document.querySelector('#modal [data-a="advClose"]'),undefined,{timeout:5000}).catch(()=>{});await closeAll();
  await page.evaluate(instrument);
  /* İlan Oluştur'a gerçek dokunuşla git (aday: ana ekran → İLANLAR → İLAN OLUŞTUR; K0: beş sekmeden İlan Oluştur) */
  const toForm=async()=>{await page.evaluate(()=>{UI.act('marketPane');UI.setSpeed(0);});await settle();
    if(!await page.locator('#diploPane [data-a="mktTab"][data-x="new"]').count())await tap('#diploPane [data-a="mktTab"][data-x="list"]');
    await tap('#diploPane [data-a="mktTab"][data-x="new"]');};
  if(!BASE&&!PERF)await test(view+' S0 kapalı kapılar: Konsey yok / borsa yasası yok / Arındırıcı → kilit; İLANLAR / form / İLAN VER yok',async()=>{
    const probe=()=>page.evaluate(()=>{UI.act('marketPane');const p=document.getElementById('diploPane');return {txt:p.textContent.replace(/\s+/g,' ').slice(0,200),tab:p.querySelectorAll('[data-a="mktTab"]').length,
      post:p.querySelectorAll('[data-a="mktPost"]').length,form:p.querySelectorAll('#mktForm').length,quick:p.querySelectorAll('[data-a="mktQuick"]').length,show:p.classList.contains('show')};});
    const a=await probe();assert.ok(a.show&&/BORSA KAPALI/.test(a.txt)&&/Galaktik Konsey/.test(a.txt),'konsey yok '+a.txt);
    await page.evaluate(()=>{G.council={name:councilName(),founder:G.p.id,members:G.emps.filter(e=>!e.dead&&!e.wild).map(e=>e.id),laws:{},targeted:{},treasury:0,president:G.p.id,termStart:G.day,terms:{},voteIn:12,vote:null,dead:false};});
    const b=await probe();assert.ok(/BORSA KAPALI/.test(b.txt)&&/Galaktik Borsayı Kur/.test(b.txt),'yasa yok '+b.txt);
    /* kısayollar da kapıyı aşamaz: eski anlık takas düğmesi ve doğrudan İlan Oluştur eylemi */
    const c=await page.evaluate(()=>{UI.act('mktTrade','min:ala:100');const p=document.getElementById('diploPane');const r1=p.querySelectorAll('#mktForm,[data-a="mktPost"]').length;
      UI.act('mktTab','new');const r2=p.querySelectorAll('#mktForm,[data-a="mktPost"]').length;UI.act('mktSel','v:50');return {r1,r2,txt:p.textContent.slice(0,80)};});
    assert.equal(c.r1+c.r2,0,'kapalıyken kısayolla form açılmaz '+JSON.stringify(c));
    await page.evaluate(()=>{G.council.laws.borsaKur=true;marketInit();});
    const pur=await page.evaluate(()=>{const k=G.p.mizac;G.p.mizac='izolasyonist';UI.act('marketPane');UI.act('mktTab','new');const p=document.getElementById('diploPane');
      const r={txt:p.textContent.slice(0,120),form:p.querySelectorAll('#mktForm,[data-a="mktPost"],[data-a="mktTab"]').length};G.p.mizac=k;return r;});
    assert.ok(/PAZAR KAPALI/.test(pur.txt)&&pur.form===0,'Arındırıcı '+JSON.stringify(pur));
    for(const [k,v] of [['ab',a],['bc',b]])await page.screenshot({path:path.join(out,view+'-s0-'+k+'.png')}).catch(()=>{});
    await page.evaluate(()=>UI.act('closeMarket'));return {a,b,c,pur};});
  /* açık borsa + PR #96 sentetik ilanları: 4 karşılıklı temaslı AI ilanı, beşinci temassız */
  const fx=await page.evaluate(seedBoard,[0]);
  /* P59 SP fikstürü: komşu sistemde temaslı AI'nın tanınan Ticaret Limanı (tek seferlik kargo hattı ve son onayda gerçek konvoy rotası) */
  fx.port=await page.evaluate(o=>{const E=G.p,O=G.emps[o],h=G.sys[E.home],hc=h.planets.find(p=>p.col&&p.owner===E.id).col;hc.b.liman=1;hc.pop=Math.max(hc.pop,120);Object.assign(E.res,{min:3000,ene:3000,yiy:3000,etk:400});
    const n=h.lanes.map(i=>G.sys[i]).find(s=>s.owner<0&&s.planets.length&&!s.planets.some(p=>p.col));const pl=n.planets[0];pl.owner=O.id;pl.col=JSON.parse(JSON.stringify(hc));pl.col.e=O.id;pl.col.b={liman:1};pl.col.pop=120;pl.col.q=[];
    O.colonies.push({s:n.id,p:0});n.owner=O.id;for(const s of [h,n])for(const id of [E.id,O.id])if(!s.seen.includes(id))s.seen.push(id);for(const [x,y] of [[E,O],[O,E]]){x.rel[y.id]=60;(x.intel||={})[y.id]=3;}
    updateVision();Commerce.state();return n.id;},(await page.evaluate(id=>Commerce.boardGet(id).by,fx.raw[0])));
  if(PERF){
    await test(view+' P 64 ilan: form açılışı + 30 alan güncellemesi (p50 / p95) ve çağrı sayıları',async()=>{
      const n=await page.evaluate(()=>{const st=G.market.board,src=st.list.filter(L=>L.by!==G.p.id&&Commerce.boardSees(G.p,L));let i=0;
        while(Commerce.boardView(G.p).length<64){const L=JSON.parse(JSON.stringify(src[i++%src.length]));L.id=st.next++;L.bids=[];L.rev=1;st.list.push(L);}return Commerce.boardView(G.p).length;});
      const seq=[['mktSel','side:buy'],['mktSel','side:sell'],['mktStep','v:10'],['mktStep','v:-1'],['mktSel','mode:monthly'],['mktStep','every:30'],['mktStep','months:1'],['mktStep','months:12'],['mktSel','mode:once'],['mktSel','r:min'],
        ['mktStep','v:100'],['mktSel','pmode:fixed'],['mktSel','pr:ene'],['mktStep','pv:10'],['mktStep','pv:1'],['mktStep','days:30'],['mktStep','days:-30'],['mktSel','pmode:free'],['mktSel','r:yiy'],['mktStep','v:-100'],
        ['mktSel','side:buy'],['mktSel','mode:monthly'],['mktSel','pmode:fixed'],['mktStep','pv:100'],['mktStep','days:30'],['mktSel','r:ene'],['mktSel','mode:once'],['mktStep','v:10'],['mktSel','side:sell'],['mktSel','r:min']];
      const res=await page.evaluate(seq=>{const c=window.__bsp;const R={init:[],edit:[]};
        const pane=document.getElementById('diploPane');c.n={};
        for(let k=0;k<12;k++){UI.act('closeMarket');UI.boardUi().tab='new';const t0=performance.now();UI.openMarket();void pane.offsetHeight;R.init.push(performance.now()-t0);}
        R.initCounts={...c.n};c.n={};
        for(let k=0;k<4;k++)for(const [a,x] of seq){const t0=performance.now();UI.act(a,x);void pane.offsetHeight;R.edit.push(performance.now()-t0);}
        R.counts={...c.n};const q=(a,p)=>{const s=a.slice().sort((x,y)=>x-y);return +s[Math.min(s.length-1,Math.floor(p*(s.length-1)+.5))].toFixed(3);};
        R.p={init50:q(R.init,.5),init95:q(R.init,.95),edit50:q(R.edit,.5),edit95:q(R.edit,.95),n:R.edit.length};return R;},seq);
      assert.equal(n,64,'64 görünür ilan');M.perf={n,...res.p,counts:res.counts,initCounts:res.initCounts};return M.perf;});
    await ctx.close();continue;
  }
  /* S2 / T0: İlan Oluştur'da 30 karışık dokunuş */
  await test(view+(BASE?' T0 K0 negatif kontrol: form dokunuşu paneli baştan kurar':' S2 30 karışık form dokunuşu: panel / form kökü aynı düğüm, tam yeniden kurma 0, kaydırma ve odak korunur, dünya değişmez'),async()=>{
    await toForm();
    if(!BASE)assert.equal(await page.locator('#diploPane #mktForm').count(),1,'form kökü');
    const seq=[['mktSel','side:buy'],['mktSel','mode:monthly'],['mktStep','every:30'],['mktStep','months:12'],['mktStep','months:-1'],['mktSel','r:min'],['mktStep','v:10'],['mktStep','v:-1'],
      ['mktSel','pmode:fixed'],['mktSel','pr:ene'],['mktStep','pv:10'],['mktStep','pv:-1'],['mktStep','days:30'],['mktStep','days:-30'],['mktSel','mode:once'],['mktSel','side:sell'],
      ['mktSel','r:yiy'],['mktStep','v:100'],['mktStep','v:-10'],['mktSel','pmode:free'],['mktStep','days:30'],['mktSel','r:ala'],['mktStep','v:1'],['mktSel','side:buy'],
      ['mktQuick','monthly'],['mktStep','pv:1'],['mktStep','months:1'],['mktQuick','free'],['mktSel','pmode:fixed'],['mktSel','pr:min']];
    assert.equal(seq.length,30);
    const before=await page.evaluate(worldSig);
    await page.evaluate(()=>{const p=document.getElementById('diploPane');window.__bspRef={pane:p,box:p.querySelector('.dpBox'),form:p.querySelector('#mktForm')};window.__bsp.n={};});
    const steps=[];
    for(const [a,x] of seq){const sel=`#diploPane [data-a="${a}"][data-x="${x}"]`;
      const l=page.locator(sel).first();await l.scrollIntoViewIfNeeded();
      const pre=await page.evaluate(sel=>{const b=document.querySelector(sel);let s=b.parentElement;while(s&&!(s.scrollHeight>s.clientHeight+1&&/auto|scroll/.test(getComputedStyle(s).overflowY)))s=s.parentElement;
        window.__bspTap={btn:b,sc:s,y:s?s.scrollTop:0};return {y:s?s.scrollTop:0,sc:s?(s.id||s.className):null};},sel);
      await tap(sel);
      const post=await page.evaluate(sel=>{const p=document.getElementById('diploPane'),R=window.__bspRef,T=window.__bspTap,M=UI.boardUi();
        const live=p.querySelector('#mktForm');let synced=null;
        if(live){const t=document.createElement('template');t.innerHTML=UI.boardFormHtml();const norm=h=>h.replace(/\s+/g,' ');synced=norm(live.innerHTML)===norm(t.innerHTML);}
        const why=Commerce.boardSpecIssue(G.p,Commerce.boardNorm(UI.boardSpec())),postBtn=p.querySelector('[data-a="mktPost"]');
        return {pane:p===R.pane,box:p.querySelector('.dpBox')===R.box,form:!!live&&live===R.form,btnKept:T.btn.isConnected,focus:document.activeElement===T.btn,
          y:T.sc&&T.sc.isConnected?T.sc.scrollTop:-1,scKept:!!T.sc&&T.sc.isConnected,synced,why,dis:!!postBtn&&postBtn.classList.contains('dis'),whyShown:!why||p.textContent.includes(why),
          draft:{side:M.side,mode:M.mode,r:M.r,v:M.v,pmode:M.pmode,pr:M.pr,pv:M.pv,every:M.every,months:M.months,days:M.days},n:{...window.__bsp.n}};},sel);
      steps.push({a,x,preY:pre.y,sc:pre.sc,...post});}
    const after=await page.evaluate(worldSig);const n=steps.at(-1).n;
    const ov=await overflow(),keyboard=await kb();await page.screenshot({path:path.join(out,view+(BASE?'-t0-k0':'-s2-form')+'.png')});
    const sum={full:(n.diploReplace||0),surfaceReplaceAll:n.surfaceReplace||0,openMarket:n.openMarket||0,boardHtml:n.boardHtml||0,boardView:n.boardView||0,routeInfo:n.boardRouteInfo||0,post:n.boardPost||0,
      boxChanged:steps.filter(s=>!s.box).length,formChanged:steps.filter(s=>!s.form).length,scrollReset:steps.filter(s=>!s.scKept||s.y!==s.preY).length,
      focusLost:steps.filter(s=>s.btnKept&&!s.focus).length,btnReplaced:steps.filter(s=>!s.btnKept).length,unsynced:steps.filter(s=>s.synced===false).length,worldSame:before===after,ov,keyboard};
    M[BASE?'t0k0':'s2']=sum;fs.writeFileSync(path.join(out,view+(BASE?'-t0-k0':'-s2')+'-steps.json'),JSON.stringify(steps,null,1));
    assert.equal(sum.worldSame,true,'form taslağı dünyayı değiştirmez (ilan defteri / kaynak / ticaret / RNG)');assert.equal(sum.post,0,'gizli ilan gönderimi yok');
    if(BASE){assert.ok(sum.full>=30&&sum.boxChanged===30,'K0 her dokunuşta paneli baştan kurar '+JSON.stringify(sum));return sum;}
    assert.equal(sum.full,0,'tam panel değiştirme 0 '+JSON.stringify(sum));assert.equal(sum.openMarket,0);assert.equal(sum.boardHtml,0);assert.equal(sum.boardView,0,'tek alan değişikliği ilanları yeniden sorgulamaz');assert.equal(sum.routeInfo,0);
    assert.equal(sum.boxChanged,0,'.mktBoard aynı düğüm');assert.equal(sum.formChanged,0,'#mktForm aynı düğüm');assert.ok(steps.every(s=>s.pane),'#diploPane aynı');
    assert.equal(sum.scrollReset,0,'kaydırma korunur '+JSON.stringify(steps.filter(s=>s.y!==s.preY).map(s=>[s.a,s.x,s.preY,s.y])));
    assert.equal(sum.focusLost,0,'dokunulan düğme odakta kalır');assert.equal(sum.unsynced,0,'kart = taslak');
    assert.ok(steps.every(s=>s.whyShown&&s.dis===!!s.why),'boardSpecIssue kartta görünür ve İLAN VER pasif / etkin doğru');
    assert.equal(ov.hScroll,false,'yatay kaydırma yok '+JSON.stringify(ov));assert.deepEqual(ov.offscreen,[]);assert.equal(keyboard,false);
    return sum;});
  if(BASE){await ctx.close();continue;}
  await test(view+' S1 sade ana ekran: tek İLANLAR girişi; anlık takas / form yok; İLANLAR → Liste (4 ilan); ‹ BORSA geri',async()=>{
    await page.evaluate(()=>UI.act('closeMarket'));await page.evaluate(()=>UI.act('marketPane'));await page.waitForTimeout(150);
    const h=await page.evaluate(()=>{const p=document.getElementById('diploPane');return {home:!!p.querySelector('.mktBoard.mktHome'),tabs:[...p.querySelectorAll('[data-a="mktTab"]')].map(b=>b.dataset.x),
      bad:p.querySelectorAll('[data-a="mktTrade"],[data-a="mktPost"],[data-a="mktQuick"],#mktForm,.mktRow').length,txt:p.textContent.replace(/\s+/g,' ')};});
    await settle();const ov0=await overflow();await page.screenshot({path:path.join(out,view+'-s1-ana.png')});
    assert.ok(h.home,'ana ekran');assert.deepEqual(h.tabs,['list'],'tek ana giriş İLANLAR');assert.equal(h.bad,0,'anlık takas / form / ilan satırı yok');
    assert.match(h.txt,/GALAKTİK BORSA/);assert.match(h.txt,/Görebildiğin açık ilan\s*4/);assert.match(h.txt,/GÜNCEL KURLAR/);
    assert.equal(ov0.hScroll,false);assert.deepEqual(ov0.offscreen,[]);
    const enter=await page.locator('#diploPane .mktEnter [data-a="mktTab"]').boundingBox();assert.ok(enter&&enter.y+enter.height<=hh,'İLANLAR düğmesi ilk ekranda');
    await tap('#diploPane [data-a="mktTab"][data-x="list"]');
    const l=await page.evaluate(()=>{const p=document.getElementById('diploPane');return {view:p.querySelector('.mktBoard').dataset.view,rows:[...p.querySelectorAll('.mktRow')].map(r=>+r.dataset.id),
      main:[...p.querySelectorAll('.mktMain [data-a="mktTab"]')].map(b=>b.dataset.x),sub:[...p.querySelectorAll('.mktSub [data-a="mktTab"]')].map(b=>b.dataset.x),eta:p.querySelectorAll('.mktEta').length};});
    await settle();const ov1=await overflow();await page.screenshot({path:path.join(out,view+'-s1-liste.png')});
    assert.equal(l.view,'list');assert.deepEqual(l.rows.sort((a,b)=>a-b),fx.raw.slice(0,4).sort((a,b)=>a-b),'4 temaslı ilan, beşinci yok');assert.ok(!l.rows.includes(fx.raw[4]));
    assert.deepEqual(l.main,['list','new']);assert.deepEqual(l.sub,['list','offers','mine','contracts']);assert.equal(l.eta,4,'her kartta rota / ETA ya da gerçek engel');
    assert.equal(ov1.hScroll,false);assert.deepEqual(ov1.offscreen,[]);
    await tap('#diploPane [data-a="mktHome"]');assert.equal(await page.evaluate(()=>document.querySelector('#diploPane .mktBoard').dataset.view),'home');
    await page.evaluate(()=>UI.act('closeMarket'));assert.equal(await page.evaluate(()=>document.getElementById('diploPane').classList.contains('show')),false,'closeMarket');
    return {h:{tabs:h.tabs},l,ov0,ov1};});
  await test(view+' S6 dört temaslı AI ilanı + eski filtre güvenli Tümü (PR #96), beşinci temassız görünmez',async()=>{
    const r=await boardFilters(page,(_p,sel)=>tap(sel),false);await page.screenshot({path:path.join(out,view+'-s6-filtre.png')});
    const raw=await page.evaluate(()=>Commerce.boardView(G.p).filter(L=>L.by!==G.p.id).map(L=>L.id));assert.ok(!raw.includes(fx.raw[4]),'temassız ilan görünümde yok');
    await page.evaluate(()=>UI.act('closeMarket'));return {stale:r.stale.cards.length,filters:Object.fromEntries(Object.entries(r.filters).map(([k,v])=>[k,v.cards.length]))};});
  await test(view+' S3 hızlı şablonlar: 300 Yiyecek kapasite engeli ve düzeltme; 20 Enerji/ay şablonu; son onaysız hiçbir şey değişmez, onayla tek ilan',async()=>{
    await toForm();const w0=await page.evaluate(worldSig);
    await tap('#diploPane [data-a="mktQuick"][data-x="free"]');
    const f=await page.evaluate(()=>{const p=document.getElementById('diploPane');return {cap:Commerce.boardOnceCap(G.p),dis:p.querySelector('[data-a="mktPost"]').classList.contains('dis'),txt:p.querySelector('#mktForm').textContent,fix:!!p.querySelector('.mktCapFix'),v:UI.boardUi().v};});
    await page.screenshot({path:path.join(out,view+'-s3-kapasite.png')});
    assert.ok(f.cap>0&&f.cap<300,'fikstür: hat hacmi 300 altında '+f.cap);assert.equal(f.v,300);assert.equal(f.dis,true,'İLAN VER pasif');assert.ok(f.txt.includes('en fazla '+f.cap),'neden görünür');assert.equal(f.fix,true);
    await tap('#diploPane [data-a="mktPost"]');{const w1=await page.evaluate(worldSig);if(w1!==w0){const a=JSON.parse(w0),b=JSON.parse(w1);assert.fail('uygulanamaz ilan yayınlanmaz: '+Object.keys(a).filter(k=>JSON.stringify(a[k])!==JSON.stringify(b[k])).map(k=>k+' '+JSON.stringify(a[k]).slice(0,200)+' → '+JSON.stringify(b[k]).slice(0,200)).join(' | '));}}
    await page.evaluate(()=>UI.act('mktTab','new'));
    await tap('#diploPane .mktCapFix');const v1=await page.evaluate(()=>UI.boardUi().v);assert.equal(v1,f.cap,'miktar düzeltildi');
    await tap('#diploPane [data-a="mktQuick"][data-x="monthly"]');
    const m=await page.evaluate(()=>{const p=document.getElementById('diploPane'),M=UI.boardUi();return {sum:p.querySelector('[data-mkf="sum"]').textContent.replace(/\s+/g,' '),dis:p.querySelector('[data-a="mktPost"]').classList.contains('dis'),
      why:Commerce.boardSpecIssue(G.p,Commerce.boardNorm(UI.boardSpec())),fee:Commerce.boardFee(),M:{side:M.side,r:M.r,v:M.v,mode:M.mode,pr:M.pr,pv:M.pv}};});
    assert.deepEqual(m.M,{side:'buy',r:'ene',v:20,mode:'monthly',pr:'min',pv:15});assert.match(m.sum,/Aranıyor: 20 Enerji \/ 30 gün · 12 ay ⇄ 15 Mineral/);assert.equal(m.dis,!!m.why);assert.match(m.sum,new RegExp('ücret eşleşmede: '+m.fee+' ◈'));
    await page.evaluate(()=>UI.act('closeMarket'));assert.equal(await page.evaluate(worldSig),w0,'son onay verilmeden kapatıldı: ilan / Etki / konvoy aynı');
    await toForm();assert.equal(await page.evaluate(()=>UI.boardUi().pv),15,'taslak kapat / aç sonrası korunur');
    let posted=null;if(!m.why){const n0=await page.evaluate(()=>G.market.board.list.length);await tap('#diploPane [data-a="mktPost"]');
      posted=await page.evaluate(n0=>({n:G.market.board.list.length-n0,tab:UI.boardUi().tab,etk:G.p.res.etk,L:G.market.board.list.at(-1)}),n0);
      assert.equal(posted.n,1,'tek ilan');assert.equal(posted.tab,'mine');assert.equal(posted.L.by,0);assert.equal(posted.L.due,true,'ücret eşleşmede');}
    return {f,m,posted:posted&&{n:posted.n,tab:posted.tab}};});
  await test(view+' S4 Liste ↔ Oluştur ↔ İlanlarım ↔ ana ekran geçişi taslağı korur',async()=>{
    await toForm();await tap('#diploPane [data-a="mktSel"][data-x="side:sell"]');await tap('#diploPane [data-a="mktSel"][data-x="mode:once"]');await tap('#diploPane [data-a="mktSel"][data-x="r:min"]');
    await tap('#diploPane [data-a="mktStep"][data-x="v:10"]');await tap('#diploPane [data-a="mktSel"][data-x="pmode:fixed"]');await tap('#diploPane [data-a="mktSel"][data-x="pr:ene"]');
    const d0=await page.evaluate(()=>JSON.stringify(UI.boardSpec()));
    for(const s of ['#diploPane .mktMain [data-a="mktTab"][data-x="list"]','#diploPane .mktSub [data-a="mktTab"][data-x="mine"]','#diploPane .mktSub [data-a="mktTab"][data-x="contracts"]','#diploPane [data-a="mktHome"]','#diploPane [data-a="mktTab"][data-x="list"]','#diploPane [data-a="mktTab"][data-x="new"]'])await tap(s);
    const d1=await page.evaluate(()=>JSON.stringify(UI.boardSpec()));assert.equal(d1,d0,'taslak korunur');
    await page.evaluate(()=>UI.act('closeMarket'));return {d0};});
  await test(view+' S5 borsa bildirimi ilgili teklifi açar; SON ONAY · KABUL yalnız insanın dokunuşuyla',async()=>{
    const r=await page.evaluate(fx_port=>{const E=G.p,O=G.emps[G.sys[fx_port].owner];
      for(const L of G.market.board.list.filter(L=>L.by===E.id&&L.st==='open'))Commerce.boardCancel(E,L.id);
      O.res.min=10;O.inc={...(O.inc||{}),min:-6};UI.setSpeed(0);   /* P59 SP fikstürü: alıcı AI mineral açığında (teklifini son onaya dek sürdürür) */
      const p=Commerce.boardPost(E,{side:'sell',r:'min',v:10,mode:'once',days:120,price:null});if(!p.ok)return p;const L=Commerce.boardGet(p.id);
      const b=Commerce.boardBid(O,L.id,{r:'etk',v:20},L.rev);return {id:p.id,bid:b,O:O.id,ok:p.ok,why:p.why};},fx.port);
    assert.ok(r.ok&&r.bid.ok,'fikstür '+JSON.stringify(r));
    const tab=await page.evaluate(id=>{UI.act('closeMarket');UI.boardUi().tab='home';return UI.boardFocus(id);},r.id);
    const s=await page.evaluate(id=>{const p=document.getElementById('diploPane'),row=p.querySelector(`.mktRow.mktFocus[data-id="${id}"]`),b=row&&row.getBoundingClientRect();
      return {view:p.querySelector('.mktBoard').dataset.view,row:!!row,inView:!!b&&b.top<window.innerHeight&&b.bottom>0,st:Commerce.boardGet(id).st};},r.id);
    await settle();await page.screenshot({path:path.join(out,view+'-s5-bildirim.png')});
    assert.equal(tab,'offers');assert.equal(s.view,'offers');assert.equal(s.row,true,'ilgili satır işaretli');assert.equal(s.inView,true);assert.equal(s.st,'open','bildirim kendisi kabul etmez');
    const bid=await page.evaluate(id=>Commerce.boardGet(id).bids[0].id,r.id);
    await tap(`#diploPane [data-a="mktAccept"][data-x^="${r.id}:${bid}:"]`);
    const a=await page.evaluate(id=>({st:Commerce.boardGet(id).st,c:Commerce.state().contracts.filter(c=>c.borsa===id).length,paid:Commerce.boardGet(id).paid}),r.id);
    assert.equal(a.st,'matched',JSON.stringify(await page.evaluate(()=>window.__bsp.say)));assert.equal(a.c,1,'tek sözleşme');assert.equal(a.paid,8,'ücret eşleşmede bir kez');
    await page.evaluate(()=>UI.act('closeMarket'));return {tab,s,a};});
  M.errors=errors;
  await ctx.close();}
 }finally{await browser.close();srv.close();}
 fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({pass,fail,results,metrics},null,1));
 console.log('GEÇEN: '+pass+' KALAN: '+fail);process.exit(fail?1:0);
})().catch(e=>{console.error(e);process.exit(2);});
