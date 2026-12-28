'use strict';
/* KÜLTÜR-V3-BOYUTSAL.3 A — uzun davet listesi: tek oyunculu gerçek Chromium, dokunmatik yatay 800×360 / 901×411. Fiziksel cihaz DEĞİL.
   Fikstür: 16 AI, temas ve keşif açık, hedef 1; P=6 hedefle paktlı. U1 ilan öncesi, U2 süren cephe. */
const path=require('path'),fs=require('fs'),http=require('http'),assert=require('assert/strict');
const {chromium}=require(require.resolve('playwright',{paths:[path.join(__dirname,'node_modules'),__dirname]}));
const root=path.resolve(process.env.STARS_ROOT||path.join(__dirname,'..')),out=path.resolve(process.env.STARS_OUTPUT||path.join(__dirname,'../reports/codex/evidence/kultur-v3-boyutsal3/browser-davet-sp'));fs.mkdirSync(out,{recursive:true});
const results=[];let pass=0,fail=0;
async function test(name,fn){try{const r=await fn();results.push({name,status:'PASS',...(r||{})});pass++;console.log('PASS '+name);}catch(e){results.push({name,status:'FAIL',error:String(e&&e.stack||e).slice(0,1500)});fail++;console.log('FAIL '+name+'\n'+String(e&&e.stack||e).slice(0,700));}}
const FIX=()=>{G.autoSave=false;UI.setSpeed(0);const A=G.p,T=G.emps[1],P=G.emps[6];
 for(const e of G.emps){e.res.etk=5000;e.civics=[];for(const o of G.emps)if(e!==o&&!o.wild){e.contact[o.id]=true;e.ally[o.id]=false;e.war[o.id]=false;e.rel[o.id]=40;(e.intel||={})[o.id]=3;if(e.nap)delete e.nap[o.id];}}
 for(const s of G.sys)for(const e of G.emps)if(!e.wild&&!s.seen.includes(e.id))s.seen.push(e.id);
 for(const e of G.emps.filter(e=>!e.wild)){const nb=G.sys[e.home].lanes.filter(l=>G.sys[l].owner<0).slice(0,3);for(const l of nb)territoryOwnerSet(G.sys[l],e.id);}
 for(const id of [2,3]){A.ally[id]=G.emps[id].ally[0]=true;A.rel[id]=G.emps[id].rel[0]=90;}
 for(const e of [A,T,P,G.emps[2],G.emps[3]])for(const r of ['min','ene','ala','yiy','tuk'])e.res[r]=4000;
 const adj=G.sys[T.home].lanes[0];for(const id of [2,6])for(let i=0;i<4;i++)newFleet(G.emps[id],adj,[{c:'kor'},{c:'kor'},{c:'muh'}],'güç');
 P._pers='militarist';P._persAt=G.memAge;P.ethics={...(P.ethics||{}),ahl:-2};P.rel[1]=-20;P.rel[0]=70;(P.nap||={})[1]=G.day+3000;(T.nap||={})[6]=G.day+3000;remember(T,0,'savasIlan');
 window.SNAP=id=>JSON.stringify({n:[G.emps[id].nap?.[1]||0,G.emps[1].nap?.[id]||0],o:(G.emps[id].oathLog||[]).length,w:!!G.emps[id].war[1],r:G.emps.map(e=>e.rel[id]||0)});UI.refresh();return 1;};
(async()=>{
 const srv=http.createServer((q,r)=>{const u=decodeURIComponent(new URL(q.url,'http://x').pathname),f=path.join(root,u==='/'?'index.html':u.replace(/^\/+/,''));if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return;}
  r.writeHead(200,{'Content-Type':{'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.css':'text/css'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+srv.address().port+'/';
 const browser=await chromium.launch({executablePath:process.env.STARS_CHROMIUM_PATH||undefined,args:['--no-sandbox','--disable-gpu']});
 try{for(const V of (process.env.SP_VIEWS||'800x360,901x411').split(',')){const [w,hh]=V.split('x').map(Number);
  const ctx=await browser.newContext({viewport:{width:w,height:hh},isMobile:true,hasTouch:true,deviceScaleFactor:2}),page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  const tap=async(sel,n=1)=>{const l=page.locator(sel).first();await l.evaluate(e=>e.scrollIntoView({block:'center'}));await page.waitForTimeout(60);const b=await l.boundingBox();if(!b)throw Error('görünmüyor: '+sel);const x=b.x+b.width/2,y=b.y+b.height/2;
   if(!await page.evaluate(([x,y,s])=>{const el=document.elementFromPoint(x,y),t=document.querySelector(s);return !!(el&&t&&(el===t||t.contains(el)));},[x,y,sel]))throw Error('dokunma noktası başka öğede: '+sel);
   for(let i=0;i<n;i++)await page.touchscreen.tap(x,y);await page.waitForTimeout(330);};
  const closeAll=()=>page.evaluate(()=>{try{UI.act('closeDiplo');}catch{}for(let i=0;i<6&&!document.getElementById('modal').classList.contains('hidden');i++){if(document.querySelector('#modal [data-a="advClose"]'))UI.act('advClose');else UI.closeModal();}UI.setSpeed(0);});
  const fits=async()=>{const o=await page.evaluate(()=>{const m=document.querySelector('#modal .mbox'),b=m.querySelector('.mbd'),r=m.getBoundingClientRect();return {in:r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1,h:m.scrollWidth>m.clientWidth+2||b&&b.scrollWidth>b.clientWidth+2,off:[...m.querySelectorAll('button')].filter(e=>{const q=e.getBoundingClientRect();return q.width&&(q.right>innerWidth+1||q.left<-1);}).length,scroll:m.scrollHeight>m.clientHeight||!!b&&b.scrollHeight>b.clientHeight,foot:(()=>{const f=document.getElementById('bulkSend');if(!f)return true;const q=f.getBoundingClientRect();return q.bottom<=innerHeight+1&&q.height>=30;})()};});
   assert.equal(o.in,true,'pencere ekranda '+JSON.stringify(o));assert.equal(o.h,false,'yatay taşma');assert.equal(o.off,0);assert.equal(o.foot,true,'gönder düğmesi görünür');return o;};
  const fresh=async()=>{await page.goto(url);await page.evaluate(()=>{try{localStorage.clear();}catch{}resetSetupNaming();leaveTitle('setup');Object.assign(CFG,{seed:22,size:'buyuk',aiCount:16,pirates:false});safeRenderSetup();startGame();});
   await page.waitForFunction(()=>typeof G!=='undefined'&&G.p&&!document.getElementById('game').classList.contains('hidden'),undefined,{timeout:60000});await page.waitForFunction(()=>!!document.querySelector('#modal [data-a="advClose"]'),undefined,{timeout:5000}).catch(()=>{});await closeAll();await page.evaluate(FIX);};
  await fresh();
  const snap=id=>page.evaluate(id=>SNAP(id),id),preps=()=>page.evaluate(()=>(G.warLedger?.preparations||[]).length);
  await test(V+' U1 ilan öncesi 15 aday tek onay ekranında: kaydırılır, tek tek çıkarılır, sığar; gönderimde hiçbir aday sessizce düşmez',async()=>{
   await page.evaluate(()=>{WarCoal.open(1,{key:'fetih',targets:warFetihDefault(G.p,G.emps[1]).slice(0,1)});});await page.waitForSelector('#warCoalRoot .coalSummary');await page.evaluate(()=>document.querySelector('.coalAllies:not([open]) > summary')?.click());await page.waitForTimeout(300);
   assert.doesNotMatch(await page.locator('#warCoalRoot').innerText(),/En çok 8/);await tap('#coalBulkAll');await page.waitForSelector('#bulkSend');const f=await fits(),n=await page.locator('.bulkRow').count(),want=await page.evaluate(()=>WarCoal.view.candidates.filter(c=>c.invitable).length);
   assert.equal(n,want);assert.ok(n>8,'aday '+n);assert.equal(f.scroll,true);assert.match(await page.locator('#bulkSend').innerText(),new RegExp('^'+n+' '));
   const last=await page.evaluate(()=>[...document.querySelectorAll('.bulkRow')].pop().dataset.bulk);await tap('.bulkRow[data-bulk="'+last+'"] [data-a="coalBulkPick"]');assert.match(await page.locator('#bulkSend').innerText(),new RegExp('^'+(n-1)+' '));await page.screenshot({path:path.join(out,V+'-u1-onay.png')});
   await tap('#bulkSend',2);await page.waitForSelector('.bulkResult');const r=await page.evaluate(()=>[...document.querySelectorAll('.bulkResult [data-member]')].map(x=>+x.dataset.member));assert.equal(r.length,n-1);assert.equal(r.includes(+last),false);await page.screenshot({path:path.join(out,V+'-u1-sonuc.png')});
   const inv=await page.evaluate(()=>G.warLedger.preparations.filter(p=>p.owner===0).map(p=>p.invites.length));assert.deepEqual(inv,[n-1]);return {n,sonuc:r.length};});
  await test(V+' U2 süren cephe: uygun bütün adaylar tek ekranda, ortak vaat × aday toplamı; stok aşımı kapalı; gönderim aday başına tek teklif',async()=>{
   await fresh();const F=await page.evaluate(()=>{warAuthorize(G.p,G.emps[1],{n:'t'});declareWar(G.p,G.emps[1]);warAuthClear();window.OFF=[];const f0=aiRespond;aiRespond=function(b,o){OFF.push(b.id);return f0.apply(this,arguments);};return warLedgerFind(0,1).id;});await closeAll();
   await page.evaluate(f=>WarCenterUI.open(f),F);await page.waitForSelector(`[data-a="warCenterSupport"][data-x="${F}:0"]`);await tap(`[data-a="warCenterSupport"][data-x="${F}:0"]`);await page.waitForSelector('#warSupportAll');const say=+(await page.locator('#warSupportAll').innerText()).match(/\((\d+)\)/)[1];assert.ok(say>8,'aday '+say);
   await tap('#warSupportAll');await page.waitForSelector('#bulkSend');await fits();assert.equal(await page.locator('.bulkRow').count(),say);
   for(let i=0;i<8;i++)await tap('[data-a="warCenterBulkAmt"][data-x="ala:50"]');assert.equal(await page.locator('#bulkSend').isDisabled(),true);assert.match(await page.locator('.bulkTotal').innerText(),/aşıyor/);await page.screenshot({path:path.join(out,V+'-u2-asim.png')});
   for(let i=0;i<7;i++)await tap('[data-a="warCenterBulkAmt"][data-x="ala:-50"]');assert.equal(await page.locator('#bulkSend').isDisabled(),false);await tap('#bulkSend',2);await page.waitForSelector('.bulkResult');
   const o=await page.evaluate(()=>OFF),r=await page.locator('.bulkResult [data-member]').count();assert.equal(r,say);assert.equal(new Set(o).size,o.length,'aday başına tek teklif');assert.equal(o.length,say);await page.screenshot({path:path.join(out,V+'-u2-sonuc.png')});return {say};});
  await test(V+' U3 sayfa hatası yok',async()=>{assert.deepEqual(errors,[]);});
  await ctx.close();}
 }finally{await browser.close();srv.close();fs.writeFileSync(path.join(out,'sonuc.json'),JSON.stringify(results,null,1));}
 console.log(`GEÇEN: ${pass} KALAN: ${fail}`);if(fail)process.exitCode=1;
})();
