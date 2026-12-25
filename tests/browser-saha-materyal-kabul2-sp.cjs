'use strict';
/* SAHA-MATERYAL-KABUL2 — tek oyunculu gerçek Chromium, dokunmatik, yatay 800×360 / 844×390.
   U1 EKONOMİ panelinde yedi materyalin her biri dokunuşla seçilir (depo, çıkarım, stok − gider), taşma yok; U2 borsa formunda materyal dokunuşla seçilir ve
   stok kutusu aynı sayıyı gösterir; U3 yörünge / bina karşılıklı dışlama gerekçesi gerçek motor kapısından; görüntü okuma Save8 / RNG değiştirmez. */
const path=require('path'),fs=require('fs'),http=require('http'),assert=require('assert/strict');
const {chromium}=require(require.resolve('playwright',{paths:[path.join(__dirname,'node_modules'),__dirname]}));
const root=path.resolve(process.env.STARS_ROOT||path.join(__dirname,'..')),out=path.resolve(process.env.STARS_OUTPUT||path.join(__dirname,'../reports/codex/evidence/saha-materyal-kabul2/browser-sp'));fs.mkdirSync(out,{recursive:true});
const K=['nul','aet','qcr','neu','nan','exp','bio'];let pass=0,fail=0;
async function test(name,fn){try{const r=await fn();pass++;console.log('✓ '+name+(r?' '+JSON.stringify(r):''));}catch(e){fail++;console.log('✗ '+name+' — '+String(e&&e.stack||e).slice(0,900));}}
(async()=>{
 const srv=http.createServer((q,r)=>{const u=decodeURIComponent(new URL(q.url,'http://x').pathname),f=path.join(root,u==='/'?'index.html':u.replace(/^\/+/,''));if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end();}
  r.writeHead(200,{'Content-Type':{'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({executablePath:process.env.STARS_CHROMIUM_PATH||undefined,args:['--no-sandbox','--disable-gpu']});
 try{for(const view of ['800x360','844x390']){
  const [width,height]=view.split('x').map(Number),ctx=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:2}),page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  const tap=async sel=>{const l=page.locator(sel).first();await l.scrollIntoViewIfNeeded();await page.waitForTimeout(150);const b=await l.boundingBox();if(!b)throw Error('görünmüyor '+sel);
   const hit=await page.evaluate(([x,y,s])=>{const e=document.elementFromPoint(x,y),t=document.querySelector(s);return !!e&&!!t&&(e===t||t.contains(e));},[b.x+b.width/2,b.y+b.height/2,sel]);if(!hit)throw Error('örtülü '+sel);
   await page.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);await page.waitForTimeout(150);};
  await page.goto('http://127.0.0.1:'+srv.address().port+'/');
  await page.evaluate(()=>{localStorage.clear();resetSetupNaming();leaveTitle('setup');Object.assign(CFG,{seed:22,size:'orta',aiCount:5,pirates:false,strategic:true});safeRenderSetup();startGame();});
  await page.waitForFunction(()=>typeof G!=='undefined'&&G.p&&!document.getElementById('game').classList.contains('hidden'),undefined,{timeout:60000});
  await page.waitForFunction(()=>!!document.querySelector('#modal [data-a="advClose"]'),undefined,{timeout:5000}).catch(()=>{});
  await page.evaluate(()=>{for(let i=0;i<6&&!document.getElementById('modal').classList.contains('hidden');i++){if(document.querySelector('#modal [data-a="advClose"]'))UI.act('advClose');else UI.closeModal();}UI.setSpeed(0);
   const e=G.p;G.economyHistory.started=G.day-60;EconomyLedger.sync();STRATEGIC_IDS.forEach((k,i)=>{e.res[k]=(e.res[k]||0)+10+i;EconomyLedger.sync('Stratejik hammadde çıkarma','production');e.res[k]-=2;EconomyLedger.sync('Bina inşaatı peşin ödemesi','building');});});
  await test(view+' U1 EKONOMİ: yedi materyal dokunuşla seçilir; depo ve 30 günlük çıkarım doğru, taşma yok, salt okunur',async()=>{
   await page.evaluate(()=>UI.openGlobal('ekonomi'));const before=await page.evaluate(()=>[serialize(),RND_STATE]);
   for(const [i,k] of K.entries()){await tap('#diploPane .ecoChip[data-x="'+k+'"]');const r=await page.evaluate(k=>({pick:EconomyUI.resource,row:document.querySelector('#diploPane tr:has([data-stock="'+k+'"])').innerText.replace(/\s+/g,' '),over:(p=>p.scrollWidth>p.clientWidth+2)(document.getElementById('diploPane')),s:EconomyLedger.resourceSummary(G.p,k)}),k);
    assert.equal(r.pick,k);assert.equal(r.s.stock,8+i);assert.equal(r.s.production,10+i);assert.equal(r.s.consumption,2);assert.ok(r.row.includes(String(8+i))&&r.row.includes('+'+(10+i)+' çıkarım'),r.row);assert.equal(r.over,false);}
   await page.screenshot({path:path.join(out,view+'-ekonomi.png')});const after=await page.evaluate(()=>[serialize(),RND_STATE]);assert.equal(after[1],before[1]);assert.equal(after[0],before[0]);});
  await test(view+' U2 BORSA formu: materyal dokunuşla seçilir, stok kutusu üretim / gider gösterir',async()=>{
   await page.evaluate(()=>{G.council={name:'Sınama',founder:0,members:G.emps.map(e=>e.id),laws:{borsaKur:true},targeted:{},treasury:0,president:0,termStart:G.day,terms:{0:1},voteIn:12,vote:null,dead:false};UI.act('closeDiplo');UI.act('marketPane');});await page.waitForTimeout(250);
   await tap('#diploPane .mktEnter [data-a="mktTab"]');await tap('#diploPane [data-a="mktTab"][data-x="new"]');await tap('#diploPane [data-a="mktSel"][data-x="mode:once"]');
   const opts=await page.evaluate(()=>[...document.querySelectorAll('#diploPane [data-x^="r:"]')].map(x=>[x.tagName,x.dataset.a,x.dataset.x]));const got=[];
   for(const k of K){const sel='#diploPane [data-x="r:'+k+'"]';if(!(await page.locator(sel).count()))throw Error('seçenek yok '+k+' '+JSON.stringify(opts));await tap(sel);assert.equal(await page.evaluate(()=>UI.boardUi().r),k);
    const t=await page.evaluate(k=>document.querySelector('#diploPane [data-board-stock="'+k+'"]')?.innerText.replace(/\s+/g,' ')||'',k);assert.match(t,/üretim 1\d, gider 2/,k+' '+t);got.push(k);}
   await page.screenshot({path:path.join(out,view+'-borsa.png')});return {got:got.length};});
  await test(view+' U3 tek yatak tek tesis: yörünge tesisi varken bina, bina varken yörünge tesisi reddedilir',async()=>{
   const r=await page.evaluate(()=>{const e=G.p,c=e.colonies[0],s=G.sys[c.s],p=s.planets[c.p],o={};for(const k of STRATEGIC_IDS){const m=STRATEGIC[k];for(const t of [m.extract,m.apply])e.techs[t]=true;p.strategic=k;delete p.col.b[m.mine];s.built=s.built||{};delete s.built[m.orbit];
     const free=structPlacementIssue(e,s,m.orbit);s.built[m.orbit]=e.id;const b=strategicBuildingIssue(e,p,m.mine);delete s.built[m.orbit];p.col.b[m.mine]=1;const t=structPlacementIssue(e,s,m.orbit);delete p.col.b[m.mine];o[k]=[free||null,b||null,t||null];}return o;});
   for(const k of K){assert.ok(r[k][1],k+' bina reddi '+JSON.stringify(r[k]));assert.ok(r[k][2],k+' yörünge reddi');assert.notEqual(r[k][0],r[k][2]);}return r.qcr;});
  await test(view+' sayfa hatası yok',async()=>assert.deepEqual(errors,[]));await ctx.close();}}
 finally{await browser.close();srv.close();}
 console.log('GEÇEN: '+pass+' KALAN: '+fail);process.exitCode=fail?1:0;
})();
