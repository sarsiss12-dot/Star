'use strict';
/* KÜLTÜR-V3-BOYUTSAL.1 — Boyutsal Sevkiyat ekranı: tek oyunculu gerçek Chromium, dokunmatik yatay 800×360 / 844×390. Puan, tesis, araştırma ve liman konumu fikstürdür. */
const path=require('path'),fs=require('fs'),http=require('http'),assert=require('assert/strict');
const {chromium}=require(require.resolve('playwright',{paths:[path.join(__dirname,'node_modules'),__dirname]}));
const root=path.resolve(process.env.STARS_ROOT||path.join(__dirname,'..')),out=path.resolve(process.env.STARS_OUTPUT||path.join(__dirname,'../reports/codex/evidence/kultur-v3-boyutsal1/browser-sp'));fs.mkdirSync(out,{recursive:true});
let pass=0,fail=0;
async function test(name,fn){try{const r=await fn();pass++;console.log('✓ '+name+(r?' '+JSON.stringify(r):''));}catch(e){fail++;console.log('✗ '+name+' — '+String(e&&e.stack||e).slice(0,900));}}
(async()=>{
 const srv=http.createServer((q,r)=>{const u=decodeURIComponent(new URL(q.url,'http://x').pathname),f=path.join(root,u==='/'?'index.html':u.replace(/^\/+/,''));if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end();}
  r.writeHead(200,{'Content-Type':{'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({executablePath:process.env.STARS_CHROMIUM_PATH||undefined,args:['--no-sandbox','--disable-gpu']});
 try{for(const view of (process.env.KV3_VIEW||'800x360,844x390').split(',')){
  const [width,height]=view.split('x').map(Number),ctx=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:2}),page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  const shot=n=>page.screenshot({path:path.join(out,view+'-'+n+'.png')});
  const tap=async sel=>{const l=page.locator(sel).first();await l.scrollIntoViewIfNeeded();await page.waitForTimeout(150);const b=await l.boundingBox();if(!b)throw Error('görünmüyor '+sel);
   const hit=await page.evaluate(([x,y,s])=>{const e=document.elementFromPoint(x,y),t=document.querySelector(s);return !!e&&!!t&&(e===t||t.contains(e));},[b.x+b.width/2,b.y+b.height/2,sel]);if(!hit)throw Error('örtülü '+sel);
   await page.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);await page.waitForTimeout(150);return b;};
  await page.goto('http://127.0.0.1:'+srv.address().port+'/');
  await page.evaluate(()=>{localStorage.clear();resetSetupNaming();leaveTitle('setup');Object.assign(CFG,{seed:22,size:'orta',aiCount:5,pirates:false});SETUP_STEP='galaksi';safeRenderSetup();CFG.culture=true;safeRenderSetup();startGame();});
  await page.waitForFunction(()=>typeof G!=='undefined'&&G.p&&!document.getElementById('game').classList.contains('hidden'),undefined,{timeout:60000});
  await page.waitForFunction(()=>!!document.querySelector('#modal [data-a="advClose"]'),undefined,{timeout:5000}).catch(()=>{});
  /* E ile A başkentleri 1,8 D uzakta, aralarında hiperyol yok; ticaret anlaşması yok */
  await page.evaluate(()=>{for(let i=0;i<6&&!document.getElementById('modal').classList.contains('hidden');i++){if(document.querySelector('#modal [data-a="advClose"]'))UI.act('advClose');else UI.closeModal();}UI.setSpeed(0);G.autoSave=false;G.cfg.randomEvents=false;G.inbox=[];
   const P=G.p,A=G.emps[1],a=G.sys[P.home],b=G.sys[A.home],s=cultureState(P),go=id=>{const n=CULTURE_BY_ID.get(id);for(const r of n.req)go(r);if(!s.done.includes(id)){s.done.push(id);s.in+=n.k;s.out+=n.k;}};go('BB2');cultureOpAdd(P,{t:'warp_tek',k:'warp'});(a.built||(a.built={})).nav_merkez=0;G._structAt=-1;
   for(const [x,t] of [[P,a],[A,b]]){t.planets.find(p=>p.owner===x.id&&p.col).col.b.liman=6;t.cr=0;Object.assign(x.res,{min:5000,ene:5000,ala:5000,yiy:5000,tuk:5000,etk:500});for(const id of [0,1])if(!t.seen.includes(id))t.seen.push(id);}
   P.contact[1]=A.contact[0]=true;(P.intel||(P.intel={}))[1]=3;(A.intel||(A.intel={}))[0]=3;P.rel[1]=A.rel[0]=80;P.war={};A.war={};
   for(const t of G.sys)t.lanes=t===b?[]:t.lanes.filter(i=>i!==b.id);_cultureD.delete(G.sys);b.x=a.x+1.8*cultureWarpUnit(P);b.y=a.y;Commerce.memoReset();updateVision();
   const w=cultureEnvelopeIssue(JSON.parse(serialize()));if(w)throw Error(w);
   window.cal=n=>{for(let i=0;i<n;i++){G.day++;Commerce.tick(1);cultureTick(1);}UI.refresh(true);};
   window.masa=v=>{UI.closeModal();UI.openDeal(1);UI.deal.give=[{t:'cargo',r:'min',v}];UI.deal.want=[];UI.deal.ports={};UI.deal.cargoMode=true;UI.drawDeal();};});
  const box=()=>page.evaluate(()=>{const e=document.querySelector('.hdBox');return e&&{state:e.dataset.state,t:e.innerText,over:[e,...e.querySelectorAll('*')].filter(x=>x.scrollWidth>x.clientWidth+1).length};});
  await test(view+' Y1 teklif masası: çift seçimi, mesafe / süre / kapasite / bedel / normal hat kıyası; iki dokunuşla seçilir, teklif gerçek konvoy açar ve bir kez teslim eder',async()=>{
   await page.evaluate(()=>masa(50));let b=await box();assert.equal(b.state,'idle');await tap('.hdBox [data-a="hdOn"]');b=await box();assert.equal(b.state,'ok',b.t);
   assert.match(b.t,/1,8 \/ 2 D/);assert.match(b.t,/yaklaşık 26 gün \(4 hazırlık, 22 seyir\)/);assert.match(b.t,/41 · yüklemede bir kez/);assert.match(b.t,/açık bağlantı yok/);assert.equal(b.over,0,b.t);await page.locator('.hdBox').scrollIntoViewIfNeeded();await shot('masa');
   const k=await tap('.hdBox [data-a="hdOn"]');assert.ok(k.height>=40);b=await box();assert.equal(b.state,'on');assert.equal(await page.evaluate(()=>UI.deal.give[0].dim),true);await shot('secili');
   const z=await page.evaluate(()=>[G.p.res.min,G.p.res.ene,G.emps[1].res.min]);await tap('[data-a="dealSend"]');assert.equal(await page.evaluate(()=>G.commerce?.contracts.at(-1)?.legs[0].dim),true);
   await page.evaluate(()=>{for(let i=0;i<4&&!document.getElementById('modal').classList.contains('hidden');i++)UI.closeModal();UI.act('closeDiplo');cal(13);const v=G.commerce.convoys.at(-1);View.cam.x=v.x;View.cam.y=v.y;View.cam.z=1;UI.refresh(true);});await page.waitForTimeout(500);await shot('harita');
   const v=await page.evaluate(()=>{const v=G.commerce.convoys.at(-1);return [v.dim,v.t>0,CommerceUI.eta?.(v)];});assert.ok(v[0]>20&&v[1]);await page.evaluate(()=>cal(20));
   assert.deepEqual(await page.evaluate(z=>[G.p.res.min-z[0],G.p.res.ene-z[1],G.emps[1].res.min-z[2]],z),[-50,-41,50]);return {eta:v[2]};});
  await test(view+' Y2 engeller: enerji yetmezse neden yazar ve düğme kapalı; normal hatta dönülür; BB2 yoksa kilit; BB0 yoksa kutu yok',async()=>{
   await page.evaluate(()=>{masa(40);G.p.res.ene=10;});await tap('.hdBox [data-a="hdOn"]');let b=await box();assert.equal(b.state,'blocked');assert.match(b.t,/Enerji yetersiz: 39 gerekli, 10 var/);assert.equal(await page.locator('.hdBox [data-a="hdOn"]').isDisabled(),true);await page.locator('.hdBox').scrollIntoViewIfNeeded();await shot('engel');
   await page.evaluate(()=>{G.p.res.ene=5000;UI.drawDeal();});await tap('.hdBox [data-a="hdOn"]');await tap('.hdBox [data-a="hdOff"]');assert.equal(await page.evaluate(()=>'dim' in UI.deal.give[0]),false);
   const t=await page.evaluate(()=>{const s=cultureState(G.p),d=s.done;s.done=d.filter(x=>x!=='BB2');UI.drawDeal();const a=document.querySelector('.hdBox').innerText;s.done=[];UI.drawDeal();const n=document.querySelectorAll('.hdBox').length;s.done=d;UI.drawDeal();return [a,n];});assert.match(t[0],/önce Boyutsal Lojistik/);assert.equal(t[1],0);});
  await test(view+' Y3 hediye: aynı kutu, gerçek dokunuşla gönderilir; Kültür ekranında düğüm açık ve komutu anlatır',async()=>{
   await page.evaluate(()=>{UI.closeModal();UI.act('closeDiplo');UI._giftSel={to:1,r:'min',v:200};G.p.res.min=5000;for(const [i,x] of [[0,G.p.home],[1,G.emps[1].home]])G.sys[x].planets.find(p=>p.owner===i&&p.col).col.b.liman=25;Commerce.memoReset();UI._giftPorts=null;UI.giftMenu(1);});
   const M='#modal .hdBox ',mb=()=>page.evaluate(()=>{const e=document.querySelector('#modal .hdBox');return {state:e.dataset.state,t:e.innerText};});await tap(M+'[data-a="hdOn"]');let b=await mb();assert.equal(b.state,'ok',b.t);assert.match(b.t,/74 · yüklemede/);await tap(M+'[data-a="hdOn"]');assert.equal((await mb()).state,'on');await page.locator('#modal .hdBox').scrollIntoViewIfNeeded();await shot('hediye');
   await tap('#modal [data-a="giftDo"][data-x="1:min:200"]');const durum=await page.evaluate(()=>{const c=G.commerce.contracts.at(-1);return [c.gift,c.legs[0].dim,c.legs[0].fuel];});assert.deepEqual(durum,[true,true,74]);
   await page.evaluate(()=>{UI.closeModal();UI.openCulture('BB2');});const d=await page.evaluate(()=>document.getElementById('cuDetail').innerText);assert.doesNotMatch(d,/Hazır değil|Kalıcı kapalı/);assert.match(d,/Benimsendi/);assert.match(d,/2 D/);await shot('dugum');return {durum};});
  await test(view+' Y4 haritadan liman seçimi boyutsal yükü korur; taslak yoldayken kayıt aynı yükü sürdürür',async()=>{
   await page.evaluate(()=>{UI.act('closeDiplo');masa(30);UI.hdSet('deal:1',true);});assert.match((await box()).t,/kapasite/,'imzalı hediye hattın payını doldurur');await page.evaluate(()=>{cal(70);masa(30);});await tap('.hdBox [data-a="hdOn"]');await tap('.hdBox [data-a="hdOn"]');await tap('[data-a="portPickDeal"][data-x="give:target"]');await page.waitForTimeout(400);await shot('harita-secim');
   const s=await page.evaluate(()=>[PortPick.s?.res?.state,document.getElementById('ppBar')?.innerText||document.querySelector('.ppBar')?.innerText||'']);assert.equal(s[0],'ok',s.join());await tap('#ppDone');assert.equal((await box()).state,'on');await tap('[data-a="dealSend"]');
   const r=await page.evaluate(()=>{for(let i=0;i<4&&!document.getElementById('modal').classList.contains('hidden');i++)UI.closeModal();cal(12);const v=G.commerce.convoys.filter(v=>v.dim).at(-1),t=v.t,x=serialize();if(!deserialize(x))throw Error(JSON.stringify(saveLoadReject()));const w=G.commerce.convoys.find(y=>y.id===v.id);return [w.dim===v.dim,w.t===t,serialize()===x];});assert.deepEqual(r,[true,true,true]);});
  await test(view+' sayfa hatası yok',async()=>assert.deepEqual(errors,[]));await ctx.close();}}
 finally{await browser.close();srv.close();}
 console.log('GEÇEN: '+pass+' KALAN: '+fail);process.exitCode=fail?1:0;
})();
