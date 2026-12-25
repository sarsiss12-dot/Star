'use strict';
/* KÜLTÜR-V3-AĞAÇLAR — tek oyunculu gerçek Chromium, dokunmatik yatay 800×360 / 844×390.
   A1 her açık düğüm: ayrıntı, bedel, süre, etki; benimsenince komutları taşmadan ve en az 44 px; A2 her kilitli düğüm neden yazar, düğmesiz;
   A3 rezerv, tahsis ve çoklu seçim gerçek dokunuşla; A4 yeni gemiler tersane listesinde; A5 işler kaydet / yükle sonrası sürer. */
const path=require('path'),fs=require('fs'),http=require('http'),assert=require('assert/strict');
const {chromium}=require(require.resolve('playwright',{paths:[path.join(__dirname,'node_modules'),__dirname]}));
const root=path.resolve(process.env.STARS_ROOT||path.join(__dirname,'..')),out=path.resolve(process.env.STARS_OUTPUT||path.join(__dirname,'../reports/codex/evidence/kultur-v3-agaclar/browser-sp'));fs.mkdirSync(out,{recursive:true});
let pass=0,fail=0;
async function test(name,fn){try{const r=await fn();pass++;console.log('✓ '+name+(r?' '+JSON.stringify(r):''));}catch(e){fail++;console.log('✗ '+name+' — '+String(e&&e.stack||e).slice(0,900));}}
(async()=>{
 const srv=http.createServer((q,r)=>{const u=decodeURIComponent(new URL(q.url,'http://x').pathname),f=path.join(root,u==='/'?'index.html':u.replace(/^\/+/,''));if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end();}
  r.writeHead(200,{'Content-Type':{'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({executablePath:process.env.STARS_CHROMIUM_PATH||undefined,args:['--no-sandbox','--disable-gpu']});
 try{for(const view of ['800x360','844x390']){
  const [width,height]=view.split('x').map(Number),ctx=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:2}),page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  const shot=n=>page.screenshot({path:path.join(out,view+'-'+n+'.png')});
  const tap=async sel=>{const l=page.locator(sel).first();await l.scrollIntoViewIfNeeded();await page.waitForTimeout(150);const b=await l.boundingBox();if(!b)throw Error('görünmüyor '+sel);
   const hit=await page.evaluate(([x,y,s])=>{const e=document.elementFromPoint(x,y),t=document.querySelector(s);return !!e&&!!t&&(e===t||t.contains(e));},[b.x+b.width/2,b.y+b.height/2,sel]);if(!hit)throw Error('örtülü '+sel);
   await page.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);await page.waitForTimeout(150);return b;};
  await page.goto('http://127.0.0.1:'+srv.address().port+'/');
  await page.evaluate(()=>{localStorage.clear();resetSetupNaming();leaveTitle('setup');Object.assign(CFG,{seed:22,size:'orta',aiCount:5,pirates:false});SETUP_STEP='galaksi';safeRenderSetup();});
  await page.evaluate(()=>{CFG.culture=true;safeRenderSetup();});
  await page.evaluate(()=>startGame());
  await page.waitForFunction(()=>typeof G!=='undefined'&&G.p&&!document.getElementById('game').classList.contains('hidden'),undefined,{timeout:60000});
  await page.waitForFunction(()=>!!document.querySelector('#modal [data-a="advClose"]'),undefined,{timeout:5000}).catch(()=>{});
  await page.evaluate(()=>{for(let i=0;i<6&&!document.getElementById('modal').classList.contains('hidden');i++){if(document.querySelector('#modal [data-a="advClose"]'))UI.act('advClose');else UI.closeModal();}UI.setSpeed(0);
   window.adv=n=>{for(let i=0;i<n*2;i++){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>Math.floor((G.day-.5)/30))monthTick();}UI.closeModal();G.inbox=(G.inbox||[]).filter(n=>n.kind==='kultur');UI.setSpeed(0);UI.refresh(true);};
   window.give=k=>{const s=cultureState(G.p);s.k+=k;s.in+=k;UI.refresh(true);};G.autoSave=false;G.cfg.randomEvents=false;adv(31);});
  await page.evaluate(()=>{G.inbox=[];const e=G.p;Object.assign(e.res,{min:9000,ala:9000,ene:9000,etk:900});e.techs.t_habitat=e.techs.t_istasyon=true;UI.refresh(true);});
  await test(view+' A1 açık düğümler: bedel, süre, etki; benimsenmiş hâlde komut paneli yatayda taşmaz, düğmeler ≥44 px',async()=>{
   const r=await page.evaluate(()=>{const bad=[],box=(id,w)=>{const d=document.getElementById('cuDetail');if(d.scrollWidth>d.clientWidth+1)bad.push(id+' '+w+' taşma');for(const b of d.querySelectorAll('button')){const q=b.getBoundingClientRect();if(q.height<43.5)bad.push(id+' '+w+' '+Math.round(q.height)+'px '+b.innerText.slice(0,20));}return d.innerText;};
    const st=cultureState(G.p),ids=Object.keys(CULTURE_LIVE);for(const id of ids){st.done=[];UI.openCulture(id);const t=box(id,'önce'),x=CULTURE_BY_ID.get(id);if(!t.includes(String(x.k))||!/ ay/.test(t))bad.push(id+' bedel/süre');if(t.includes('Hazır değil'))bad.push(id+' kilitli görünüyor');
     st.done=[id];UI.openCulture(id);box(id,'sonra');}
    st.done=[];UI.act('closeDiplo');return {n:ids.length,bad};});assert.deepEqual(r.bad,[]);return r.n;});
  await test(view+' A2 kilitli düğümler: neden yazılı, benimseme düğmesi yok',async()=>{
   const r=await page.evaluate(()=>{const bad=[];let n=0;for(const x of CULTURE_BY_ID.values()){if(CULTURE_LIVE[x.id]&&cultureAvailable(x.id))continue;n++;UI.openCulture(x.id);const d=document.getElementById('cuDetail'),t=d.innerText;if(!/Hazır değil: \S/.test(t)||d.querySelector('[data-a="cultureAsk"]'))bad.push(x.id+' '+t.slice(0,60));}UI.act('closeDiplo');return {n,bad};});assert.deepEqual(r.bad,[]);return r.n;});
  await test(view+' A3 rezerv, filo görevi ve kapalı seçenekler gerçek dokunuşla; tek ödeme',async()=>{
   const home=await page.evaluate(()=>{const s=cultureState(G.p),go=id=>{const n=CULTURE_BY_ID.get(id);for(const r of n.req)go(r);if(!s.done.includes(id)){s.in+=n.k;s.out+=n.k;s.done.push(id);}};for(const id of ['EF3','BS2'])go(id);const h=G.sys[G.p.home];h.built={...h.built,aku:0};
    newFleet(G.p,h.id,[{c:'nbt'}],'Nano');for(const n of ['Bir','İki','Üç'])newFleet(G.p,h.id,[{c:'kor',h:.4}],n);UI.openCulture('EF3');return h.id;});
   const e0=await page.evaluate(()=>G.p.res.ene);await tap('[data-a="cultureOp"][data-x="rezerv:'+home+':60"]');assert.equal(await page.evaluate(()=>G.p.res.ene),e0-60);await shot('rezerv');
   await page.evaluate(()=>UI.openCulture('BS2'));const chips=page.locator('[data-a="culturePick"]');const keys=await chips.evaluateAll(l=>l.map(x=>x.dataset.x));assert.ok(keys.length>=3);await tap('[data-a="culturePick"][data-x="'+keys[0]+'"]');await tap('[data-a="culturePick"][data-x="'+keys[1]+'"]');await shot('bakim-secim');
   await tap('[data-op="bakim"] [data-a="cultureOp"]');const w=await page.evaluate(()=>cultureOps(G.p,'bakim')[0]);assert.equal(w.l.length,2);await shot('bakim');return w;});
  await test(view+' A4 kültür gemileri tersanede yalnız benimsenince görünür',async()=>{
   const r=await page.evaluate(()=>{UI.act('closeDiplo');const list=()=>Object.keys(SHIPS).filter(k=>SHIPS[k].culture&&document.querySelector('[data-a="ship"][data-x$="'+k+'"],[data-x$=":'+k+'"]'));View.selSys=G.sys[G.p.home];View.sel=null;UI.tab('tersane');UI.refresh(true);const a=list();const s=G.p.culture,k=s.done;s.done=[];UI.refresh(true);const b=list();s.done=k;UI.refresh(true);return {a,b};});assert.deepEqual([r.a,r.b],[['nbt'],[]]);return r;});
  await test(view+' A5 kaydet / yükle: işler, rezerv ve panel aynı sürer',async()=>{
   const r=await page.evaluate(()=>{const s=serialize(),a=JSON.stringify(G.p.culture);if(!deserialize(s))return 'red';const b=JSON.stringify(G.p.culture);UI.openCulture('EF3');return [a===b,/Rezerv/.test(document.querySelector('#cuDetail .cuJob')?.innerText||'')];});assert.deepEqual(r,[true,true]);await page.evaluate(()=>UI.act('closeDiplo'));});
  await test(view+' sayfa hatası yok',async()=>assert.deepEqual(errors,[]));await ctx.close();}}
 finally{await browser.close();srv.close();}
 console.log('GEÇEN: '+pass+' KALAN: '+fail);process.exitCode=fail?1:0;
})();
