'use strict';
/* KÜLTÜR-V3-KALİTE.1A — Konsey kuruluşu ve Gelişmiş Diplomasi: tek oyunculu gerçek Chromium, dokunmatik yatay 800×360 / 844×390. Temas, Etki ve puan fikstürdür; emirler gerçek dokunuştur. */
const path=require('path'),fs=require('fs'),http=require('http'),assert=require('assert/strict');
const {chromium}=require(require.resolve('playwright',{paths:[path.join(__dirname,'node_modules'),__dirname]}));
const root=path.resolve(process.env.STARS_ROOT||path.join(__dirname,'..')),out=path.resolve(process.env.STARS_OUTPUT||path.join(__dirname,'../reports/codex/evidence/kultur-v3-kalite1a/browser-sp'));fs.mkdirSync(out,{recursive:true});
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
   await page.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);await page.waitForTimeout(200);return b;};
  /* açık yüzeyde yatay taşma ve 44 px altı düğme */
  const fit=()=>page.evaluate(()=>{const p=document.querySelector('#diploPane .dpBox'),r=p.getBoundingClientRect();return {disari:r.left<-1||r.right>innerWidth+1||r.top<-1||r.bottom>innerHeight+1,tasma:[p,...p.querySelectorAll('*')].filter(x=>x.scrollWidth>x.clientWidth+1&&getComputedStyle(x).overflowX!=='visible').length,
   kucuk:p.classList.contains('dipHub')?[...p.querySelectorAll('button')].filter(b=>{const q=b.getBoundingClientRect();return q.height<43.5||q.width<43.5;}).map(b=>b.innerText):[]};});
  const okFit=async()=>{await page.waitForTimeout(350);assert.deepEqual(await fit(),{disari:false,tasma:0,kucuk:[]});};
  await page.goto('http://127.0.0.1:'+srv.address().port+'/');
  await page.evaluate(()=>{localStorage.clear();resetSetupNaming();leaveTitle('setup');Object.assign(CFG,{seed:22,size:'orta',aiCount:5,pirates:false,strategic:false,council:'normal'});SETUP_STEP='galaksi';safeRenderSetup();CFG.culture=true;safeRenderSetup();startGame();});
  await page.waitForFunction(()=>typeof G!=='undefined'&&G.p&&!document.getElementById('game').classList.contains('hidden'),undefined,{timeout:60000});
  await page.waitForFunction(()=>!!document.querySelector('#modal [data-a="advClose"]'),undefined,{timeout:5000}).catch(()=>{});
  await page.evaluate(()=>{for(let i=0;i<6&&!document.getElementById('modal').classList.contains('hidden');i++){if(document.querySelector('#modal [data-a="advClose"]'))UI.act('advClose');else UI.closeModal();}UI.setSpeed(0);G.autoSave=false;G.cfg.randomEvents=false;G.inbox=[];const P=G.p;P.ethics.mil=0;P.civics=[];P.res.etk=1000;
   window.N=G.emps.filter(o=>o!==P&&!o.dead&&!o.wild&&!o.crisisSide);for(const o of N){o.ethics.mil=0;o.civics=[];o.rel[0]=0;if(RACES[o.race].dip<=.02)o.race='meclis';delete o._prof;P.contact[o.id]=o.contact[0]=true;}N[0].rel[0]=-60;const s=cultureState(P);s.k+=40;s.in+=40;UI.cultureTopbar();UI.refresh(true);});
  await test(view+' S1 sol panel → Gelişmiş Diplomasi iki dokunuşta açılır; menü ekrana sığar; üç sekme okunur, taşma yok, düğmeler ≥44 px',async()=>{
   await tap('#grpEmp .grpHead');const m=await page.evaluate(()=>{const b=document.getElementById('dipHubBtn').getBoundingClientRect(),o=document.getElementById('outEmp'),r=o.getBoundingClientRect();return {sig:r.left>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1,h:b.height,kaydir:o.scrollHeight-o.clientHeight,yazi:[...o.querySelectorAll('.tool span')].filter(x=>x.scrollWidth>x.clientWidth+1).length};});assert.equal(m.sig&&m.h>=44&&!m.yazi,true,JSON.stringify(m));await shot('menu');
   await tap('#dipHubBtn');assert.equal(await page.evaluate(()=>UI.dipHubOpen()),true);await okFit();await shot('isler');await tap('[data-a="dipHubTab"][data-x="teklif"]');await okFit();await tap('[data-a="dipHubTab"][data-x="yetki"]');await okFit();
   const t=await page.evaluate(()=>[document.querySelector('.dipHub [data-cond="hak"]').dataset.ok,document.querySelector('.dipHub').innerText]);assert.equal(t[0],'0');assert.match(t[1],/Diplomatik Kurumlar kültürünü öde ya da Pasifist 2/);await shot('yetki');return m;});
  await test(view+' S2 D0: kısayol kültür ekranını açar, gerçek dokunuşla ödenir; benimseme sürerken Konsey hakkı açılır',async()=>{
   await tap('.dipHub [data-a="cultureOpen"][data-x="D0"]');assert.match(await page.evaluate(()=>document.getElementById('cuDetail').innerText),/Konsey kurma hakkı: bedel ödendiği anda/);await tap('[data-a="cultureAsk"][data-x="D0"]');await tap('[data-a="cultureBuy"]');
   assert.deepEqual(await page.evaluate(()=>[cultureHas(G.p,'D0'),cultureView(G.p).jobs.map(j=>j.id),councilRight(G.p)]),[false,['D0'],'kultur']);await page.evaluate(()=>{UI.act('closeDiplo');UI.act('dipHub');});assert.match(await page.evaluate(()=>document.querySelector('.dipHub').innerText),/Benimseniyor: Diplomatik Kurumlar · 6 ay/);await okFit();await shot('d0');});
  await test(view+' S3 Konsey penceresi: şartlar ve tanıdıkların kararı görünür; düşman AI gönüllü değil; kuruluş bir kez 350 Etki öder, yalnız gönüllüler üyedir',async()=>{
   await tap('[data-a="dipHubTab"][data-x="yetki"]');await tap('.dipHub [data-a="cncPane"]');const c=await page.evaluate(()=>({kos:[...document.querySelectorAll('.cncCond')].map(x=>x.dataset.cond+x.dataset.ok),aday:[...document.querySelectorAll('.cncCand')].map(x=>x.dataset.st)}));assert.deepEqual(c.kos,['hak1','temas1','etki1','gonullu1']);assert.equal(c.aday.filter(x=>x==='hayir').length,1);await okFit();await shot('konsey');
   await tap('[data-a="cncFound"]');const r=await page.evaluate(()=>[G.p.res.etk,G.council.members.includes(N[0].id),G.council.members.length]);assert.deepEqual(r,[650,false,c.aday.length]);await shot('kuruldu');});
  await test(view+' S4 insan rızası: kongre daveti kart ve pencerede çıkar, oyun durmaz; reddet → üye değil; kurulunca KATIL çalışır',async()=>{
   await page.evaluate(()=>{UI.act('closeDiplo');G.council=null;for(const a of N)for(const b of N)if(a!==b)a.contact[b.id]=true;G.memAge=95;councilConventionCall();UI.drawInbox();});const k=page.locator('.nCard',{hasText:'KONSEY DAVETİ'});assert.equal(await k.count(),1);await shot('davet-kart');
   await page.evaluate(()=>UI.act('dipHub'));await tap('[data-a="dipHubTab"][data-x="teklif"]');await okFit();await shot('davet');await tap('.cncAsk [data-x^="-1:"][data-x$=":n"]');assert.equal(await page.evaluate(()=>G.cncCalls[0].ans[0]),2);await page.waitForTimeout(500);assert.equal(await k.count(),0);
   await page.evaluate(()=>{UI.act('closeDiplo');foundCouncilByConvention();UI.openNote(G.inbox.find(n=>n.kind==='cncnew').uid);});assert.equal(await page.evaluate(()=>inCouncil(G.p)),false);await shot('kongre');await tap('#modal [data-a="cncJoinNote"]');assert.equal(await page.evaluate(()=>inCouncil(G.p)),true);
   await page.evaluate(()=>{UI.setSpeed(0);UI.act('closeDiplo');});});
  await test(view+' S5 sürerken yenileme sekmeyi ve kaydırmayı korur; Save8 ve RNG değişmez; sayfa hatası yok',async()=>{
   const r=await page.evaluate(()=>{const a=serialize(),q=RND_STATE;UI.act('dipHub');for(const t of ['teklif','yetki','isler','yetki'])UI.act('dipHubTab',t);const b=document.querySelector('.dipHub .dpBody');b.scrollTop=40;const y=b.scrollTop;UI.refreshCouncilPanel();const o=[serialize()===a&&RND_STATE===q];G.day+=1;UI.refreshCouncilPanel();o.push(document.querySelector('.dipHub .dpBody').dataset.tab,Math.abs(document.querySelector('.dipHub .dpBody').scrollTop-y)<2);G.day-=1;UI.act('closeDiplo');return o;});
   assert.deepEqual(r,[true,'yetki',true]);assert.deepEqual(errors,[]);});
  await ctx.close();
 }}finally{await browser.close();srv.close();}
 console.log('GEÇEN: '+pass+' KALAN: '+fail);process.exitCode=fail?1:0;
})().catch(e=>{console.error(e);process.exit(1);});
