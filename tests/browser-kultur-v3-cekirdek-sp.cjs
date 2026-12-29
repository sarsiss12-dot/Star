'use strict';
/* KÜLTÜR-V3-ÇEKİRDEK — tek oyunculu gerçek Chromium, dokunmatik yatay 800×360 / 844×390.
   K1 kurulum anahtarı; K2 kültür ekranı: puan, gelir, 6 ağaç, sentezler, kaydırma, salt okuma; K3 uygulanmamış düğüm satın alınamaz;
   K4 I0 dokunuşla iki adımlı satın alma, çift dokunuşta tek ödeme; K5 Modül, etüt ve habitat gerçek düğmelerle; K6 kapalı dünyada iz yok. Zaman motor adımıyla ilerletilir. */
const path=require('path'),fs=require('fs'),http=require('http'),assert=require('assert/strict');
const {chromium}=require(require.resolve('playwright',{paths:[path.join(__dirname,'node_modules'),__dirname]}));
const root=path.resolve(process.env.STARS_ROOT||path.join(__dirname,'..')),out=path.resolve(process.env.STARS_OUTPUT||path.join(__dirname,'../reports/codex/evidence/kultur-v3-cekirdek/browser-sp'));fs.mkdirSync(out,{recursive:true});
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
  await test(view+' K1 kurulum anahtarı varsayılan KAPALI, dokunuşla açılır / kapanır / açılır',async()=>{
   const s=()=>page.evaluate(()=>[CFG.culture,document.querySelector('[data-a="togCulture"]').innerText.includes('AÇIK')]);
   assert.deepEqual(await s(),[undefined,false]);await tap('[data-a="togCulture"]');assert.deepEqual(await s(),[true,true]);await shot('kurulum');await tap('[data-a="togCulture"]');assert.equal(await page.evaluate(()=>Object.hasOwn(CFG,'culture')),false);await tap('[data-a="togCulture"]');assert.deepEqual(await s(),[true,true]);});
  await page.evaluate(()=>startGame());
  await page.waitForFunction(()=>typeof G!=='undefined'&&G.p&&!document.getElementById('game').classList.contains('hidden'),undefined,{timeout:60000});
  await page.waitForFunction(()=>!!document.querySelector('#modal [data-a="advClose"]'),undefined,{timeout:5000}).catch(()=>{});
  await page.evaluate(()=>{for(let i=0;i<6&&!document.getElementById('modal').classList.contains('hidden');i++){if(document.querySelector('#modal [data-a="advClose"]'))UI.act('advClose');else UI.closeModal();}UI.setSpeed(0);
   window.adv=n=>{for(let i=0;i<n*2;i++){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>Math.floor((G.day-.5)/30))monthTick();}UI.closeModal();G.inbox=(G.inbox||[]).filter(n=>n.kind==='kultur');UI.setSpeed(0);UI.refresh(true);};
   window.give=k=>{const s=cultureState(G.p);s.k+=k;s.in+=k;UI.refresh(true);};G.autoSave=false;G.cfg.randomEvents=false;adv(31);});
  await test(view+' K2 üst çubuktan açılır; 6 ağaç ve sentezler gezilir, ağaç kaydırılır, geri dönüş çalışır; görüntüleme Save8 / RNG değiştirmez',async()=>{
   const before=await page.evaluate(()=>[serialize(),RND_STATE]);
   await tap('#resourceStrip [data-a="cultureOpen"]');const head=await page.evaluate(()=>document.querySelector('.cuPts').innerText);assert.match(head,/^\d+ puan · \+\d+\/ay$/);const counts={};
   for(const t of ['ekonomi','askeri','bilim','insaat','diplomasi','istihbarat','sentez']){await tap('.cuTab[data-x="'+t+'"]');counts[t]=await page.locator('.cuTree .cuNode').count();if(t==='bilim')await shot('bilim');if(t==='sentez')await shot('sentez');}
   assert.deepEqual(counts,{ekonomi:12,askeri:12,bilim:17,insaat:12,diplomasi:12,istihbarat:12,sentez:15});
   await tap('.cuTab[data-x="bilim"]');const sc=await page.evaluate(()=>{const t=document.getElementById('cuTree');t.scrollTop=9999;t.scrollLeft=9999;return {y:t.scrollTop,over:t.scrollHeight-t.clientHeight,body:document.documentElement.scrollWidth<=innerWidth,small:[...document.querySelectorAll('.cuNode,.cuTab')].filter(b=>{const r=b.getBoundingClientRect();return r.height<44;}).length};});
   assert.ok(sc.over<=0||sc.y>0);assert.equal(sc.body,true);assert.equal(sc.small,0,'44 px altı hedef');
   await tap('[data-a="closeDiplo"]');assert.equal(await page.evaluate(()=>document.getElementById('diploPane').classList.contains('show')),false);
   const after=await page.evaluate(()=>[serialize(),RND_STATE]);assert.equal(after[1],before[1]);assert.equal(after[0],before[0]);return {head,sc};});
  await test(view+' K3 uygulanmamış düğüm açıkça işaretli, satın alma düğmesi yok; doğrudan çağrı da reddedilir',async()=>{
   await page.evaluate(()=>UI.act('grpTog','emp'));await tap('#cultureBtn');await tap('.cuTab[data-x="diplomasi"]');await tap('.cuNode[data-x="DH3"]');
   const r=await page.evaluate(()=>({t:document.getElementById('cuDetail').innerText,btn:document.querySelectorAll('#cuDetail [data-a="cultureAsk"],#cuDetail [data-a="cultureBuy"]').length,off:document.querySelector('.cuNode[data-x="DH3"]').innerText,call:(give(100),cultureAdopt(G.p,'DH3').code)}));
   assert.match(r.t,/Hazır değil: Rakip devletler/);assert.equal(r.btn,0);assert.match(r.off,/Hazır değil/);assert.equal(r.call,'unavailable');await shot('uygulanmamis');});
  await test(view+' K4 I0: onay adımı, tek ödeme, çift dokunuş korunur, geri sayım ve tamamlanma kartı',async()=>{
   await tap('.cuTab[data-x="insaat"]');await tap('.cuNode[data-x="I0"]');const k0=await page.evaluate(()=>G.p.culture.k);await tap('[data-a="cultureAsk"]');await shot('onay');assert.equal(await page.evaluate(()=>G.p.culture.k),k0);
   const b=await page.locator('[data-a="cultureBuy"]').boundingBox();await page.touchscreen.tap(b.x+20,b.y+b.height/2);await page.touchscreen.tap(b.x+20,b.y+b.height/2);await page.waitForTimeout(200);
   const s=await page.evaluate(()=>({k:G.p.culture.k,jobs:G.p.culture.jobs.map(j=>j.id),t:document.getElementById('cuDetail').innerText}));assert.equal(s.k,k0-40);assert.deepEqual(s.jobs,['I0']);assert.match(s.t,/Benimseniyor · 6 ay kaldı/);await shot('benimseniyor');
   await page.evaluate(()=>adv(181));await page.waitForFunction(()=>/Benimsendi/.test(document.querySelector('.cuNode[data-x="I0"]').innerText),undefined,{timeout:5000});const d=await page.evaluate(()=>({done:G.p.culture.done,card:G.inbox.map(n=>n.key),node:document.querySelector('.cuNode[data-x="I0"]').innerText}));assert.deepEqual(d.done,['I0']);assert.ok(d.card.includes('culture-finished:0:I0'));assert.match(d.node,/Benimsendi/);
   await tap('[data-a="closeDiplo"]');await tap('#inbox [data-a="openNote"]');assert.equal(await page.evaluate(()=>document.getElementById('diploPane')._surfaceKey),'culture');await page.evaluate(()=>UI.act('closeDiplo'));});
  await test(view+' K5 zincir: I1 → iskele → Modül; IY0 → etüt; IY1 → habitat; hepsi gerçek düğmelerle, tek ödeme',async()=>{
   const adopt=async id=>{await page.evaluate(id=>{give(CULTURE_BY_ID.get(id).k);UI.openCulture(id);},id);await tap('[data-a="cultureAsk"]');await tap('[data-a="cultureBuy"]');await page.evaluate(id=>{adv(30*CULTURE_BY_ID.get(id).ay+1);UI.act('closeDiplo');},id);assert.equal(await page.evaluate(id=>cultureHas(G.p,id),id),true,id);};
   await adopt('I1');
   const fx=await page.evaluate(()=>{const e=G.p;Object.assign(e.res,{min:5000,ala:5000,ene:5000});e.techs.t_habitat=true;const s=G.sys.filter(s=>s.owner===e.id).find(s=>s.planets.some(p=>habitatSiteOk(e,s,p)))||G.sys[e.home];let p=s.planets.find(p=>habitatSiteOk(e,s,p));
    if(!p){p=s.planets.find(p=>!p.col);p.t=Object.keys(PLANETS).find(t=>!['hab','ast'].includes(PLANETS[t].k));}if(!s.surv.includes(0))s.surv.push(0);const f=newFleet(e,s.id,[{c:'ins'}],'Usta');window.F=f;View.selSys=s;View.sel=null;UI.tab('sistem');UI.refresh(true);return {s:s.id,p:p.i,f:f.id};});
   await tap('[data-a="autoBuild"][data-x="'+fx.s+':montaj_iskelesi"]');await page.evaluate(()=>adv(245));assert.equal(await page.evaluate(s=>G.sys[s].built.montaj_iskelesi,fx.s),0);
   await page.evaluate(()=>{Object.assign(G.p.res,{min:5000,ala:5000,ene:5000});View.sel=F;UI.tab('filo');UI.refresh(true);});await tap('[data-a="cultureModule"]');assert.deepEqual(await page.evaluate(()=>[G.p.res.min,G.p.res.ala,F.ships[0].mod]),[4940,4980,1]);await shot('modul');
   await adopt('IY0');const planet=async()=>{await page.evaluate(([s,p])=>{Object.assign(G.p.res,{min:5000,ala:5000,ene:5000});View.selSys=G.sys[s];View.sel=null;UI.planetOpen=p;UI.tab('sistem');UI.refresh(true);},[fx.s,fx.p]);};
   await planet();const id=fx.s+':'+fx.p;await tap('[data-a="cultureSurvey"][data-x="'+id+'"]');assert.equal(await page.evaluate(()=>G.p.res.ene),4955);await shot('etut');await page.evaluate(()=>adv(31));assert.deepEqual(await page.evaluate(()=>G.p.culture.sites),[id]);
   await adopt('IY1');await planet();await tap('[data-a="habitat"][data-x="'+id+'"]');assert.deepEqual(await page.evaluate(()=>[G.p.res.min,G.p.res.ala,F.ships[0].mod??null,G.p.culture.work.length]),[4720,4930,null,1]);await shot('habitat');
   await page.evaluate(()=>adv(361));const e=await page.evaluate(([s,p])=>{const q=G.sys[s].planets[p];return [q.hab,q.owner,q.col?.cap];},[fx.s,fx.p]);assert.deepEqual(e,[true,0,5]);
   const rt=await page.evaluate(()=>{const s=serialize();return deserialize(s)&&JSON.stringify(JSON.parse(serialize()).emps[0].culture)===JSON.stringify(JSON.parse(s).emps[0].culture);});assert.equal(rt,true);return fx;});
  await test(view+' K6 kültür kapalı dünya: düğme, üst çubuk hücresi, iskele ve kültür alanı yok',async()=>{
   await page.evaluate(()=>{UI.act('closeDiplo');delete CFG.culture;setupGame({...CFG,seed:23,size:'orta',aiCount:5});G.speed=0;UI.closeModal();View.selSys=G.sys[G.p.home];UI._hideLockedConstruction=false;UI.tab('sistem');UI.refresh(true);});
   const r=await page.evaluate(()=>({btn:getComputedStyle(document.getElementById('cultureBtn')).display,cell:document.querySelectorAll('#resourceStrip [data-a="cultureOpen"]').length,isk:document.body.innerHTML.includes('montaj_iskelesi'),field:/"culture"/.test(serialize())}));assert.deepEqual(r,{btn:'none',cell:0,isk:false,field:false});});
  await test(view+' sayfa hatası yok',async()=>assert.deepEqual(errors,[]));await ctx.close();}}
 finally{await browser.close();srv.close();}
 console.log('GEÇEN: '+pass+' KALAN: '+fail);process.exitCode=fail?1:0;
})();
