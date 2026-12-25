'use strict';
/* SAVUNMA-BORSA-V1 — tek oyunculu gerçek Chromium, dokunmatik, yatay 800×360 / 844×390.
   K1 sağ panelde Nötronyum grubu (adet / toplam güç / hasar) ve taşma; K2 kalkan dokunuşla açılır; K3 harita katmanı dokunuşla açılınca kalkanlı
   sistem mavi, enerji yokken turuncu; K4 borsada stok paneli; görüntü okuma Save8 / RNG değiştirmez. */
const path=require('path'),fs=require('fs'),http=require('http'),assert=require('assert/strict');
const {chromium}=require(require.resolve('playwright',{paths:[path.join(__dirname,'node_modules'),__dirname]}));
const root=path.resolve(process.env.STARS_ROOT||path.join(__dirname,'..')),out=path.resolve(process.env.STARS_OUTPUT||path.join(__dirname,'../reports/codex/evidence/savunma-borsa-v1/browser-sp'));fs.mkdirSync(out,{recursive:true});
let pass=0,fail=0;
async function test(name,fn){try{const r=await fn();pass++;console.log('✓ '+name+(r?' '+JSON.stringify(r):''));}catch(e){fail++;console.log('✗ '+name+' — '+String(e&&e.stack||e).slice(0,900));}}
(async()=>{
 const srv=http.createServer((q,r)=>{const u=decodeURIComponent(new URL(q.url,'http://x').pathname),f=path.join(root,u==='/'?'index.html':u.replace(/^\/+/,''));if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end();}
  r.writeHead(200,{'Content-Type':{'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.css':'text/css'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({executablePath:process.env.STARS_CHROMIUM_PATH||undefined,args:['--no-sandbox','--disable-gpu']});
 try{for(const view of ['800x360','844x390']){
  const [width,height]=view.split('x').map(Number),ctx=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:2}),page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  const tap=async sel=>{const l=page.locator(sel).first();await l.scrollIntoViewIfNeeded();await page.waitForTimeout(250);const b=await l.boundingBox();if(!b)throw Error('görünmüyor '+sel);
   const hit=await page.evaluate(([x,y,s])=>{const e=document.elementFromPoint(x,y),t=document.querySelector(s);return !!e&&!!t&&(e===t||t.contains(e));},[b.x+b.width/2,b.y+b.height/2,sel]);if(!hit)throw Error('örtülü '+sel);
   await page.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);await page.waitForTimeout(250);};
  const closeAll=()=>page.evaluate(()=>{for(let i=0;i<6&&!document.getElementById('modal').classList.contains('hidden');i++){if(document.querySelector('#modal [data-a="advClose"]'))UI.act('advClose');else UI.closeModal();}UI.setSpeed(0);});
  await page.goto('http://127.0.0.1:'+srv.address().port+'/');
  await page.evaluate(()=>{localStorage.clear();resetSetupNaming();leaveTitle('setup');Object.assign(CFG,{seed:22,size:'orta',aiCount:5,pirates:false,strategic:true});safeRenderSetup();startGame();});
  await page.waitForFunction(()=>typeof G!=='undefined'&&G.p&&!document.getElementById('game').classList.contains('hidden'),undefined,{timeout:60000});
  await page.waitForFunction(()=>!!document.querySelector('#modal [data-a="advClose"]'),undefined,{timeout:5000}).catch(()=>{});await closeAll();
  await page.evaluate(()=>{const e=G.p,s=G.sys[e.home];Object.assign(e.techs,{m_zirh2:true,f_kalkan1:true});Object.assign(e.res,{ene:5000,min:90000,ala:90000,neu:400});const b=newFleet(e,s.id,[{c:'ins'}]);
   for(let i=0;i<12;i++){if(!startStruct(e,s,'notron_kale',b))throw Error('platform');structTick(s.work.at(-1).left);}
   if(!startStruct(e,s,'yorunge_kalkani',b))throw Error('kalkan');structTick(s.work.at(-1).left);
   s.neutron.units[0].damage=500;s.neutron.units[3].damage=1200;View.selSys=s;View.sel=null;View.cam.x=s.x;View.cam.y=s.y;View.cam.z=1.1;UI.tab('sistem');UI.refresh();});
  await test(view+' K1 Nötronyum tek grup satırı, adet ve toplam güç',async()=>{
   const r=await page.evaluate(()=>{const rows=[...document.querySelectorAll('[data-orbital-defense="neutron"]')],p=rows[0]?.getBoundingClientRect();return {n:rows.length,text:rows[0]?.innerText.replace(/\s+/g,' ').slice(0,220),right:p&&p.right,over:document.documentElement.scrollWidth>innerWidth+2};});
   assert.equal(r.n,1);assert.match(r.text,/12/);assert.ok(r.text.includes("43.2K savunma"));assert.ok(r.text.includes("19.9K / 21.6K"));assert.equal(r.over,false);assert.ok(r.right<=width+1);return r;});
  await test(view+' K2 kalkan dokunuşla açılır',async()=>{await page.locator('[data-orbital-defense="neutron"]').first().scrollIntoViewIfNeeded();await page.screenshot({path:path.join(out,view+'-panel.png')});await tap('[data-a="orbitalShield"]');assert.equal(await page.evaluate(()=>G.sys[G.p.home].orbitalShieldOn),true);});
  const color=()=>page.evaluate(async()=>{await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const s=G.sys[G.p.home],p=View.w2s?View.w2s(s.x,s.y):null;return {p};});
  await test(view+' K3 harita katmanı: açık kalkan mavi, enerjisiz turuncu; salt okunur',async()=>{
   await page.evaluate(()=>{View.selSys=null;UI.refresh();if(View.defenseLayer)UI.act('defenseLayer');});
   /* Çizim rengi doğrudan canvas çağrısından okunur: aynı karede bu sisteme çizilen halka. */
   const rings=()=>page.evaluate(async()=>{const seen=[],P=CanvasRenderingContext2D.prototype,f=P.fill;P.fill=function(){if(typeof this.fillStyle==='string')seen.push(this.fillStyle);return f.apply(this,arguments);};await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r))));P.fill=f;return {blue:seen.some(c=>c.startsWith('rgba(84, 150, 255')),orange:seen.some(c=>c.startsWith('rgba(255, 173, 83'))};});
   /* Gerçek piksel: yıldız çevresindeki karenin mavi − kırmızı ortalaması (ekranda gerçekten görünen renk). */
   const tint=()=>page.evaluate(async()=>{await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const c=[...document.querySelectorAll('canvas')].find(c=>c.width>=innerWidth&&c.getBoundingClientRect().width>200),k=c.width/c.getBoundingClientRect().width,q=c.getContext('2d'),s=G.sys[G.p.home],p=View.w2s(s.x,s.y),R=Math.round(34*k),d=q.getImageData(Math.round(p.x*k)-R,Math.round(p.y*k)-R,2*R,2*R).data;let v=0;for(let i=0;i<d.length;i+=4)v+=d[i+2]-d[i];return +(v/(d.length/4)).toFixed(1);});
   const t0=await tint();
   const before=await page.evaluate(()=>[serialize(),RND_STATE]),off=await rings();
   await page.evaluate(()=>UI.act('defenseLayer'));const on=await rings(),t1=await tint();await page.screenshot({path:path.join(out,view+'-harita.png')});
   const after=await page.evaluate(()=>[serialize(),RND_STATE]);
   const dry=await page.evaluate(()=>{const v=G.p.res.ene;G.p.res.ene=0;return v;}).then(async v=>{const r=await rings();await page.evaluate(x=>{G.p.res.ene=x;},v);return r;});
   assert.ok(t1-t0>25,'mavi belirgin değil '+t0+' → '+t1);assert.deepEqual(off,{blue:false,orange:false});assert.deepEqual(on,{blue:true,orange:false});assert.deepEqual(dry,{blue:false,orange:true});assert.equal(after[1],before[1]);assert.equal(after[0],before[0]);return {off,on,dry,tint:[t0,t1]};});
  await test(view+' K4 borsa stok paneli: üretim, tüketim, net ve özel materyal; taşma yok',async()=>{
   await page.evaluate(()=>{G.council={name:'Sınama',founder:0,members:G.emps.map(e=>e.id),laws:{borsaKur:true},targeted:{},treasury:0,president:0,termStart:G.day,terms:{0:1},voteIn:12,vote:null,dead:false};UI.act('marketPane');});
   await page.waitForTimeout(300);const r=await page.evaluate(()=>{const m=document.querySelector('#diploPane');return {n:m?m.querySelectorAll('[data-board-stock]').length:0,text:m?.innerText.replace(/\s+/g,' ').slice(0,900)||'',over:!!m&&m.scrollWidth>m.clientWidth+2};});
   await page.screenshot({path:path.join(out,view+'-borsa.png')});assert.ok(r.n>=1,'stok satırı');assert.match(r.text,/Depo .*üretim .*gider .*kapanış farkı/);assert.equal(r.over,false);return {text:r.text.slice(0,400)};});
  await test(view+' sayfa hatası yok',async()=>assert.deepEqual(errors,[]));
  await ctx.close();}}
 finally{await browser.close();srv.close();}
 console.log('GEÇEN: '+pass+' KALAN: '+fail);process.exitCode=fail?1:0;
})();
