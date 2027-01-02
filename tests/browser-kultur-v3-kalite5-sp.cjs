'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const {chromium}=require('playwright');
const root=path.join(__dirname,'..');
const out=process.env.STARS_OUTPUT||path.join(root,'../bank-browser');
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const server=http.createServer((request,response)=>{
  const file=path.resolve(root,'.'+new URL(request.url,'http://localhost').pathname.replace(/^\/$/,'/index.html'));
  if(!file.startsWith(root+'/')||!fs.existsSync(file)||!fs.statSync(file).isFile()){response.writeHead(404).end();return;}
  const type={'.html':'text/html','.js':'text/javascript','.json':'application/json'}[path.extname(file)]||'application/octet-stream';
  response.setHeader('content-type',type);fs.createReadStream(file).pipe(response);
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 let passes=0,fails=0;
 const browser=await chromium.launch({executablePath:process.env.STARS_CHROMIUM_PATH,args:['--no-sandbox','--disable-gpu']});
 try{for(const label of (process.env.KV3_VIEW||'800x360,844x390,740x320').split(',')){
  const [width,height]=label.split('x').map(Number);
  const context=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true,deviceScaleFactor:2});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  const tap=async(sel)=>{
   const node=page.locator(sel).first();await node.scrollIntoViewIfNeeded();
   const box=await node.boundingBox(),x=box.x+box.width/2,y=box.y+box.height/2;
   assert.ok(await node.evaluate((button,[x,y])=>button.contains(document.elementFromPoint(x,y)),[x,y]),'Örtülü: '+sel);
   await page.touchscreen.tap(x,y);
  };
  const shot=n=>page.screenshot({path:path.join(out,label+'-'+n+'.png')});
  const tab=n=>tap('.bankBox [data-a="bankTab"][data-x="'+n+'"]');
  const check=async(name,fn)=>{try{await fn();passes++;console.log('✓ '+label+' '+name);}catch(e){fails++;console.error('✗ '+label+' '+name+' '+e.stack);throw e;}};
  try{
   await page.goto('http://127.0.0.1:'+server.address().port+'/');
   await page.evaluate(()=>{localStorage.clear();resetSetupNaming();leaveTitle('setup');
    Object.assign(CFG,{seed:22,size:'orta',aiCount:5,pirates:false,strategic:false,culture:true});SETUP_STEP='galaksi';safeRenderSetup();});
   await page.evaluate(()=>startGame());
   await page.waitForFunction(()=>typeof G!=='undefined'&&G.p&&!document.getElementById('game').classList.contains('hidden'),undefined,{timeout:60000});
   await page.waitForFunction(()=>!!document.querySelector('#modal [data-a="advClose"]'),undefined,{timeout:5000}).catch(()=>{});
   await page.evaluate(()=>{
    for(let i=0;i<6&&!document.getElementById('modal').classList.contains('hidden');i++){
     if(document.querySelector('#modal [data-a="advClose"]'))UI.act('advClose');else UI.closeModal();
    }
    UI.setSpeed(0);UI.setSpeed=()=>{G.speed=0;};G.autoSave=false;
    window.P=G.p;window.N=G.emps.find(o=>o!==P&&!o.dead&&!o.wild&&!o.crisisSide);N.ai=false;
    window.H0=G.sys[P.home];window.H1=G.sys[N.home];H1.x=H0.x+40;H1.y=H0.y;
    if(!H1.lanes.includes(H0.id))H1.lanes.push(H0.id);if(!H0.lanes.includes(H1.id))H0.lanes.push(H1.id);
    for(const [e,s] of [[P,H0],[N,H1]]){s.planets.find(p=>p.col&&p.owner===e.id).col.b.liman=3;
     Object.assign(e.res,{min:5000,ene:5000,ala:5000});s.cr=0;
     for(const o of [P,N]){if(!s.seen.includes(o.id))s.seen.push(o.id);if(!s.surv.includes(o.id))s.surv.push(o.id);e.contact[o.id]=true;ensureIntel(e)[o.id]=3;}
    }
    window.adopt=id=>{const n=CULTURE_BY_ID.get(id);for(const r of n.req)adopt(r);const c=cultureState(P);
     if(!c.done.includes(id)){c.done.push(id);c.in+=n.k;c.out+=n.k;}};
    window.tickBank=n=>{for(let i=0;i<n;i++){G.day++;RemoteConstruction.tick();stepFleets(1);structTick(1);Commerce.tick(1);cultureTick(1);}UI.refresh(true);};
   });
   await check('ET3 kilidi, ortak katalog ve gerçek gemi',async()=>{
    await page.evaluate(()=>EconomyUI.open());
    await tap('.gpTab[data-a="bankOpen"]');await tab('own');
    assert.match(await page.locator('.bankBox').innerText(),/Ticaret Tahkimi/);
    await page.evaluate(()=>{adopt('ET3');newFleet(P,H0.id,[{c:'ins',h:1}],'Banka Ustası');UI.act('bankOpen','own');});
    await tap('.bankBox [data-a="bankSite"]');
    await tap('#panel [data-x$=":gal_banka"][data-a="autoBuild"]');
    await page.evaluate(()=>tickBank(300));
    assert.equal(await page.evaluate(()=>bankState(P)?.s),await page.evaluate(()=>H0.id));
   });
   await check('Hazine tahsisi, ürün ve başvuru onayı',async()=>{
    await page.evaluate(()=>UI.act('bankOpen','own'));
    await tap('.bankBox [data-x="fund"]');assert.equal(await page.evaluate(()=>bankState(P).cash.min),100);
    await tap('.bankBox [data-x="product"]');await tap('.bankBox [data-x="banka_acik:1"]');await shot('hazine');
    await page.evaluate(()=>{const x=cultureCommand(N,'banka_kredi',[0,0,'min',20,'ene',10,6,H1.id]);if(!x.ok)throw Error(x.why);});
    await tab('offers');await tap('.bankBox [data-x^="yanit:"][data-x$=":1:0"]');
    assert.equal(await page.evaluate(()=>GalacticBank.loan(0,1).status),'reserve');
   });
   await check('Konvoy, gerçek varış, kısmi ödeme ve alacak affı',async()=>{
    await page.evaluate(()=>tickBank(1));await tab('loans');await shot('yolda');
    assert.match(await page.locator('.bankBox').innerText(),/Anapara yolda/);
    await page.evaluate(()=>{tickBank(8);const r=cultureCommand(N,'banka_ode',[0,1,0,5]);if(!r.ok)throw Error(r.why);tickBank(8);});
    assert.deepEqual(await page.evaluate(()=>[GalacticBank.loan(0,1).p,bankState(P).cash.ene]),[23,5]);
    await tab('loans');assert.match(await page.locator('.bankBox').innerText(),/Kalan 23 Enerji/);
    await tap('.bankBox [data-x="forgive"]');await tab('archive');await shot('arsiv');
    assert.match(await page.locator('.bankBox').innerText(),/Affedildi/);
    const neutral=await page.evaluate(()=>{const a=serialize(),r=RND_STATE;BankUI.render();return a===serialize()&&r===RND_STATE&&document.documentElement.scrollWidth<=innerWidth;});
    assert.equal(neutral,true);assert.deepEqual(errors,[]);
   });
  }catch(error){await shot('hata').catch(()=>{});}finally{await context.close();}
 }}finally{await browser.close();server.close();}
 console.log('GEÇEN: '+passes+' KALAN: '+fails);process.exitCode=fails?1:0;
})().catch(e=>{console.error(e);process.exitCode=1;});
