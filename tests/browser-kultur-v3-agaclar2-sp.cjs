'use strict';
/* KÜLTÜR-V3-AĞAÇLAR-2 — seçim kilidi ekranı: tek oyunculu gerçek Chromium, dokunmatik yatay 800×360 / 844×390. Puan fikstürdür. */
const path=require('path'),fs=require('fs'),http=require('http'),assert=require('assert/strict');
const {chromium}=require(require.resolve('playwright',{paths:[path.join(__dirname,'node_modules'),__dirname]}));
const root=path.resolve(process.env.STARS_ROOT||path.join(__dirname,'..')),out=path.resolve(process.env.STARS_OUTPUT||path.join(__dirname,'../reports/codex/evidence/kultur-v3-agaclar2/browser-sp'));fs.mkdirSync(out,{recursive:true});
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
  await page.evaluate(()=>{G.inbox=[];give(2000);});
  const buy=async(tree,id)=>{await tap('.cuTab[data-x="'+tree+'"]');await tap('.cuNode[data-x="'+id+'"]');await tap('[data-a="cultureAsk"]');const ask=await page.evaluate(()=>document.querySelector('#cuDetail .cuAsk').innerText);await shot(id+'-onay');await tap('[data-a="cultureBuy"]');assert.ok(await page.evaluate(id=>G.p.culture.jobs.some(j=>j.id===id),id),id);return ask;};
  const detail=()=>page.evaluate(()=>document.getElementById('cuDetail').innerText);
  await test(view+' S1 iki giriş gerçek dokunuşla; onay sonucu söyler; ikinci ödemeyle öteki dört yol hemen kilitli görünür',async()=>{
   await page.evaluate(()=>UI.openCulture());assert.match(await detail(),/Ana yollar 0\/2/);assert.match(await buy('bilim','B0'),/Bu ana yolu seçersin/);assert.equal(await page.locator('.cuTab[data-shut]').count(),0);
   assert.match(await buy('askeri','A0'),/İkinci ana yolun bu olur; diğer dört yol kapanır/);assert.deepEqual((await page.locator('.cuTab[data-shut]').evaluateAll(l=>l.map(x=>x.dataset.x))).sort(),['diplomasi','ekonomi','insaat','istihbarat']);
   const r=[];for(const [t,id] of [['ekonomi','E0'],['insaat','I0'],['diplomasi','D0'],['istihbarat','S0']]){await tap('.cuTab[data-x="'+t+'"]');await tap('.cuNode[data-x="'+id+'"]');assert.match(await detail(),/Kalıcı kapalı: iki ana yolun Bilim ve Askerî/);assert.equal(await page.locator('[data-a="cultureAsk"],[data-a="cultureBuy"]').count(),0);
    const n=await page.locator('.cuTree .cuNode').count();assert.equal(await page.locator('.cuTree .cuNode.closed').count(),n);r.push(n);}await shot('yol-kapali');return r;});
  await test(view+' S2 uzmanlaşma: onay kapanacak dalları yazar; ödenince, benimseme sürerken kardeş dallar kilitli görünür; yazı taşmaz',async()=>{
   await page.evaluate(()=>{adv(181);UI.openCulture('B1');});await buy('bilim','B1');await page.evaluate(()=>{adv(91);UI.openCulture('BS0');});assert.match(await buy('bilim','BS0'),/Boyutsal Fizik ve Egzotik Fizik kapanır/);
   assert.equal(await page.locator('.cuTree .cuNode.closed').count(),10);await tap('.cuNode[data-x="BE0"]');assert.match(await detail(),/Kalıcı kapalı: bu yolda Sentetik Zekâ uzmanlaşması seçildi/);assert.equal(await page.locator('[data-a="cultureAsk"]').count(),0);await shot('dal-kapali');
   await tap('.cuNode[data-x="BB2"]');let t=await detail();assert.match(t,/Kalıcı kapalı/);assert.doesNotMatch(t,/Hazır değil/);   /* BB2 BOYUTSAL.1'de açıldı */
   await tap('.cuNode[data-x="BB4"]');t=await detail();assert.match(t,/Kalıcı kapalı/);assert.doesNotMatch(t,/Hazır değil/);   /* BB4 BOYUTSAL.2'de açıldı */
   await tap('.cuNode[data-x="BE4"]');t=await detail();assert.match(t,/Kalıcı kapalı/);assert.match(t,/Hazır değil/);
   const bad=await page.evaluate(()=>[...document.querySelectorAll('.cuTree .cuNode small,.cuTree .cuNode b,.cuTab')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.innerText));assert.deepEqual(bad,[]);});
  await test(view+' S3 kapalı düğüme doğrudan satın alma eylemi iz bırakmaz; kaydet / yükle sonrası ekran ve kilit aynı',async()=>{
   const r=await page.evaluate(()=>{const a=serialize(),n=RND_STATE;for(const id of ['BE0','BB0','E0','X01'])UI.act('cultureBuy',id+':'+G.p.culture.rev);const same=serialize()===a&&RND_STATE===n;if(!deserialize(a))return 'red';UI.closeModal();UI.openCulture('BE0');return {same,t:document.getElementById('cuDetail').innerText,n:document.querySelectorAll('.cuTab[data-shut]').length};});assert.equal(r.same,true);assert.match(r.t,/Kalıcı kapalı/);assert.equal(r.n,4);
   await page.evaluate(()=>{UI.cultureState().node=null;UI.cultureRender();});assert.match(await detail(),/Ana yollar 2\/2/);await shot('ozet');await page.evaluate(()=>UI.act('closeDiplo'));});
  await test(view+' sayfa hatası yok',async()=>assert.deepEqual(errors,[]));await ctx.close();}}
 finally{await browser.close();srv.close();}
 console.log('GEÇEN: '+pass+' KALAN: '+fail);process.exitCode=fail?1:0;
})();
