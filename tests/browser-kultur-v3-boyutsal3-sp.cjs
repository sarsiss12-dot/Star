'use strict';
/* KÜLTÜR-V3-BOYUTSAL.3 — portallı rota ve konvoy ekranı: tek oyunculu gerçek Chromium, dokunmatik yatay 800×360 / 844×390. Puan, tesis ve gemi stoku fikstürdür; emirler gerçek dokunuştur. */
const path=require('path'),fs=require('fs'),http=require('http'),assert=require('assert/strict');
const {chromium}=require(require.resolve('playwright',{paths:[path.join(__dirname,'node_modules'),__dirname]}));
const root=path.resolve(process.env.STARS_ROOT||path.join(__dirname,'..')),out=path.resolve(process.env.STARS_OUTPUT||path.join(__dirname,'../reports/codex/evidence/kultur-v3-boyutsal3/browser-sp'));fs.mkdirSync(out,{recursive:true});
let pass=0,fail=0;
async function test(name,fn){try{const r=await fn();pass++;console.log('✓ '+name+(r?' '+JSON.stringify(r):''));}catch(e){fail++;console.log('✗ '+name+' — '+String(e&&e.stack||e).slice(0,900));}}
(async()=>{
 const srv=http.createServer((q,r)=>{const u=decodeURIComponent(new URL(q.url,'http://x').pathname),f=path.join(root,u==='/'?'index.html':u.replace(/^\/+/,''));if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end();}
  r.writeHead(200,{'Content-Type':{'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({executablePath:process.env.STARS_CHROMIUM_PATH||undefined,args:['--no-sandbox','--disable-gpu']});
 try{for(const view of (process.env.KV3_VIEW||'800x360,844x390').split(',')){
  const [width,height]=view.split('x').map(Number),ctx=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:2}),page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  const shot=async n=>{await page.waitForTimeout(250);await page.screenshot({path:path.join(out,view+'-'+n+'.png')});};
  const tap=async sel=>{const l=page.locator(sel).first();await l.scrollIntoViewIfNeeded();await page.waitForTimeout(150);const b=await l.boundingBox();if(!b)throw Error('görünmüyor '+sel);
   const hit=await page.evaluate(([x,y,s])=>{const e=document.elementFromPoint(x,y),t=document.querySelector(s);return !!e&&!!t&&(e===t||t.contains(e));},[b.x+b.width/2,b.y+b.height/2,sel]);if(!hit)throw Error('örtülü '+sel);
   await page.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);await page.waitForTimeout(150);return b;};
  /* harita noktası: kanvasın kendisine gerçek dokunma */
  const mapTap=async fn=>{const p=await page.evaluate(fn);const el=await page.evaluate(([x,y])=>document.elementFromPoint(x,y)?.tagName,p);if(el!=='CANVAS')throw Error('harita noktası örtülü: '+el+' '+p);await page.touchscreen.tap(...p);await page.waitForTimeout(250);};
  await page.goto('http://127.0.0.1:'+srv.address().port+'/');
  await page.evaluate(()=>{localStorage.clear();resetSetupNaming();leaveTitle('setup');Object.assign(CFG,{seed:22,size:'orta',aiCount:5,pirates:false,strategic:false});SETUP_STEP='galaksi';safeRenderSetup();CFG.culture=true;safeRenderSetup();startGame();});
  await page.waitForFunction(()=>typeof G!=='undefined'&&G.p&&!document.getElementById('game').classList.contains('hidden'),undefined,{timeout:60000});
  await page.waitForFunction(()=>!!document.querySelector('#modal [data-a="advClose"]'),undefined,{timeout:5000}).catch(()=>{});
  await page.evaluate(()=>{for(let i=0;i<6&&!document.getElementById('modal').classList.contains('hidden');i++){if(document.querySelector('#modal [data-a="advClose"]'))UI.act('advClose');else UI.closeModal();}UI.setSpeed(0);G.autoSave=false;G.cfg.randomEvents=false;G.inbox=[];for(const f of G.fleets){f.auto=false;f.explore=null;}
   const P=G.p,h=G.sys[P.home],s=cultureState(P),go=id=>{const n=CULTURE_BY_ID.get(id);for(const r of n.req)go(r);if(!s.done.includes(id)){s.done.push(id);s.in+=n.k;s.out+=n.k;}};go('BB4');cultureOpAdd(P,{t:'warp_tek',k:'warp'});(h.built||(h.built={})).nav_merkez=0;G._structAt=-1;h.cr=0;
   const c=h.planets.find(p=>p.owner===0&&p.col).col;c.b.tersane=1;Object.assign(P.res,{min:9000,ene:9000,ala:9000,yiy:5000,tuk:5000,etk:500});h.queue=[];
   /* X uzak uç (haritada başkentle birlikte görünür), Z ikinci uç; ikisi de sahipsiz ve bilinen */
   const far=G.sys.filter(x=>x.owner<0&&claimOf(x)<0&&!x.nest&&!x.ruin).sort((a,b)=>dist(h,b)-dist(h,a));window.X=far[0].id;window.Z=far[Math.floor(far.length/2)].id;for(const i of [X,Z])if(!G.sys[i].seen.includes(0))G.sys[i].seen.push(0);
   window.two=(a=P.home,b=X)=>{const p=G.sys[a],q=G.sys[b],d=Math.hypot(p.x-q.x,p.y-q.y);View.cam.z=Math.min(1,Math.min(View.vw*.42,View.vh*.3)/Math.max(1,Math.max(Math.abs(p.x-q.x),Math.abs(p.y-q.y))));View.cam.x=(p.x+q.x)/2;View.cam.y=(p.y+q.y)/2;return d;};
   window.scr=(x,y)=>{const r=View.g.canvas.getBoundingClientRect();return [r.left+x,r.top+y];};window.star=i=>{const p=View.w2s(G.sys[i].x,G.sys[i].y);return scr(p.x,p.y);};
   window.cal=n=>{UI.setSpeed(0);for(let i=0;i<n*2;i++){G.day+=.5;cultureTick(.5);stepFleets(.5);}UI.refresh(true);};window.sec=f=>{View.sel=f;View.selSys=null;UI.tab('filo');UI.refresh(true);};
   const w=cultureEnvelopeIssue(JSON.parse(serialize()));if(w)throw Error(w);});
  await test(view+' Q1 portal yokken tercih düğmesi yok; portal açılınca filo panelinde kapalı gelir, gerçek dokunuşla açılır',async()=>{
   await page.evaluate(()=>{window.K=newFleet(G.p,G.p.home,[{c:'kor',h:1}],'Kâşif');two();sec(K);});assert.equal(await page.locator('[data-a="portalPref"]').count(),0);
   await page.evaluate(()=>{const f=newFleet(G.p,G.p.home,[{c:'por',h:1}],'Portal Gemisi'),r=cultureCommand(G.p,'portal_ac',[f.id,X]);if(!r.ok)throw Error(r.why);cal(46);two();sec(K);});assert.equal(await page.evaluate(()=>G.portals.length),1);
   assert.equal(await page.locator('[data-a="portalPref"]').getAttribute('aria-pressed'),'false');await page.locator('[data-a="portalPref"]').scrollIntoViewIfNeeded();await shot('tercih-kapali');const b=await tap('[data-a="portalPref"]');assert.ok(b.height>=38);await page.waitForFunction(()=>document.querySelector('[data-a="portalPref"]').getAttribute('aria-pressed')==='true',undefined,{timeout:1500});
   assert.deepEqual(await page.evaluate(()=>[K.usePortals,document.querySelector('[data-a="portalPref"]').getAttribute('aria-pressed')]),[true,'true']);});
  await test(view+' Q2 haritadan verilen gerçek emir portallı rota kurar; panel bacakları, günleri ve varışı yazar; portal bacağı haritada kesik çizgi, taşma yok',async()=>{
   await page.evaluate(()=>{const s=G.sys[X].lanes.map(i=>G.sys[i]).find(x=>x);window.Y=s.id;for(const i of [Y])if(!G.sys[i].seen.includes(0))G.sys[i].seen.push(0);for(const e of G.emps)if(e!==G.p)(e.passage||={})[0]=true;G.fleets=G.fleets.filter(f=>!G.emps[f.e]?.wild);G.sys[Y].nest=G.sys[X].nest=null;updateVision();two(G.p.home,Y);sec(K);});
   await tap('[data-a="route"]');await mapTap(()=>star(Y));const r=await page.evaluate(()=>[K.path.slice(),K.path.at(-1)===Y,document.querySelector('.fleetRoute').dataset.legs,document.querySelector('.fleetRoute').innerText]);assert.deepEqual(r.slice(0,3),[[r[0][0],r[0][1]],true,'portal,hat'],JSON.stringify(r));assert.match(r[3],/Tahmini varış/);assert.match(r[3],/Portal ·[^\n]* · 1 gün[\s\S]*Hiperyol/);
   assert.equal(await page.evaluate(()=>{const e=document.querySelector('.fleetRoute');return [e,...e.querySelectorAll('*')].filter(x=>x.scrollWidth>x.clientWidth+1).length;}),0);assert.deepEqual(await page.evaluate(()=>[...culturePortalSteps(K)]),[0]);await page.locator('.fleetRoute').scrollIntoViewIfNeeded();await shot('rota');
   const d=await page.evaluate(()=>{const t=fleetRouteLegs(K).reduce((n,l)=>n+l.days,0);let g=0;while((K.mv||K.path.length)&&g<60){cal(1);g++;}return [K.sys===Y,g,t];});assert.equal(d[0],true);assert.ok(Math.abs(d[1]-d[2])<=2,String(d));return {gun:d};});
  await test(view+' Q3 portal ucuna dokununca öteki uç haritada halkayla belirir; yolda tercih kapatılınca filo bacağı bitirir ve durduğu yeri söyler',async()=>{
   await page.evaluate(()=>{UI.noteStashAll();if(View.route)UI.act('route');two();View.cam.y-=60/View.cam.z;View.sel=null;View.selSys=null;UI.refresh(true);});await page.waitForTimeout(500);const say=()=>page.evaluate(()=>{let n=0;const h=PortalUI,at=View.w2s(G.sys[X].x,G.sys[X].y),g=new Proxy({},{get:(_,k)=>(...a)=>{if(k==='arc'&&a[0]===at.x&&a[1]===at.y)n++;},set:()=>true});h.draw(g,0);return n;});assert.equal(await say(),0);
   await mapTap(()=>{const h=PortalUI.hits.find(h=>h.s===G.p.home);return scr(h.x,h.y);});assert.equal(await page.evaluate(()=>View.selSys?.id===G.p.home),true);assert.equal(await say(),1);await shot('oteki-uc');
   await page.evaluate(()=>{K.sys=G.p.home;K.mv=null;K.path=[];orderMove(K,Y);G.day+=.5;stepFleets(.5);two();sec(K);});assert.equal(await page.evaluate(()=>!!K.mv?.portal),true);await shot('yolda');await tap('[data-a="portalPref"]');
   const r=await page.evaluate(()=>[K.usePortals,K.path.slice(),(cal(40),K.sys===Y),G.fleets.filter(f=>f===K).length]);assert.equal(r[0],undefined);assert.deepEqual(r.slice(2),[true,1]);});
  await test(view+' sayfa hatası yok',async()=>assert.deepEqual(errors,[]));await ctx.close();}}
 finally{await browser.close();srv.close();}
 console.log('GEÇEN: '+pass+' KALAN: '+fail);process.exitCode=fail?1:0;
})();
