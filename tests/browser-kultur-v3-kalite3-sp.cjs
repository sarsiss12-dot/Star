'use strict';
/* KÜLTÜR-V3-KALİTE.3 — şirket izni ve kuruluşu: tek oyunculu gerçek Chromium, dokunmatik yatay 800×360 / 844×390 / 740×320.
   Temas, Etki, ödenmiş ET2 ve komşu sistemdeki gaz devi fikstürdür; başvuru, ev sahibi yanıtı (ayrı kayıt bakışı), yapım emri ve gezinme gerçek dokunuştur.
   Tek oyuncu kendi ev sahibi olamadığı için ev sahibinin yanıtı aynı ekranın öteki yönüyle (yabancı yatırımcının başvurusu) sınanır; yatırımcı yönünde ev sahibi AI'dır. */
const path=require('path'),fs=require('fs'),http=require('http'),assert=require('assert/strict');
const {chromium}=require(require.resolve('playwright',{paths:[path.join(__dirname,'node_modules'),__dirname]}));
const root=path.resolve(process.env.STARS_ROOT||path.join(__dirname,'..')),out=path.resolve(process.env.STARS_OUTPUT||path.join(__dirname,'../reports/codex/evidence/kultur-v3-kalite3/browser-sp'));fs.mkdirSync(out,{recursive:true});
let pass=0,fail=0;
async function test(name,fn){try{const r=await fn();pass++;console.log('✓ '+name+(r?' '+JSON.stringify(r):''));}catch(e){fail++;console.log('✗ '+name+' — '+String(e&&e.stack||e).slice(0,900));}}
(async()=>{
 const srv=http.createServer((q,r)=>{const u=decodeURIComponent(new URL(q.url,'http://x').pathname),f=path.join(root,u==='/'?'index.html':u.replace(/^\/+/,''));if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end();}
  r.writeHead(200,{'Content-Type':{'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({executablePath:process.env.STARS_CHROMIUM_PATH||undefined,args:['--no-sandbox','--disable-gpu']});
 try{for(const view of (process.env.KV3_VIEW||'800x360,844x390,740x320').split(',')){
  const [width,height]=view.split('x').map(Number),ctx=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:2}),page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  const shot=async n=>{await page.waitForTimeout(250);await page.screenshot({path:path.join(out,view+'-'+n+'.png')});};
  const tap=async sel=>{const l=page.locator(sel).first();await l.scrollIntoViewIfNeeded();await page.waitForTimeout(150);const b=await l.boundingBox();if(!b)throw Error('görünmüyor '+sel);
   const hit=await page.evaluate(([x,y,s])=>{const e=document.elementFromPoint(x,y),t=document.querySelector(s);return !!e&&!!t&&(e===t||t.contains(e));},[b.x+b.width/2,b.y+b.height/2,sel]);if(!hit)throw Error('örtülü '+sel);
   await page.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);await page.waitForTimeout(250);return b;};
  const fit=sel=>page.evaluate(sel=>[...document.querySelectorAll(sel)].flatMap(b=>{const r=b.getBoundingClientRect(),x=[];if(!r.width)return x;if(r.height<43.5||r.width<43.5)x.push('kucuk');if(r.left<-1||r.right>innerWidth+1)x.push('disari');if(b.scrollWidth>b.clientWidth+1)x.push('tasma');return x.map(y=>b.innerText+':'+y);}),sel);
  const txt=sel=>page.evaluate(s=>document.querySelector(s)?.innerText||'',sel);
  await page.goto('http://127.0.0.1:'+srv.address().port+'/');
  await page.evaluate(()=>{localStorage.clear();resetSetupNaming();leaveTitle('setup');Object.assign(CFG,{seed:22,size:'orta',aiCount:5,pirates:false,strategic:false,culture:true});delete CFG.cultureMul;SETUP_STEP='galaksi';safeRenderSetup();});
  await page.evaluate(()=>startGame());
  await page.waitForFunction(()=>typeof G!=='undefined'&&G.p&&!document.getElementById('game').classList.contains('hidden'),undefined,{timeout:60000});
  await page.waitForFunction(()=>!!document.querySelector('#modal [data-a="advClose"]'),undefined,{timeout:5000}).catch(()=>{});
  await page.evaluate(()=>{for(let i=0;i<6&&!document.getElementById('modal').classList.contains('hidden');i++){if(document.querySelector('#modal [data-a="advClose"]'))UI.act('advClose');else UI.closeModal();}UI.setSpeed(0);UI.setSpeed=()=>{G.speed=0;};G.autoSave=false;G.cfg.randomEvents=false;G.inbox=[];});
  await page.evaluate(()=>{const P=G.p,H=G.sys[P.home];P.res.etk=500;P.res.min=5000;P.res.ala=5000;
   window.go=(e,id)=>{const n=CULTURE_BY_ID.get(id);for(const r of n.req)go(e,r);const s=cultureState(e);if(!s.done.includes(id)){s.in+=n.k;s.out+=n.k;s.done.push(id);}};
   window.N=G.emps.find(o=>o!==P&&!o.dead&&!o.wild&&!o.crisisSide);N.contact[P.id]=P.contact[N.id]=true;for(const [a,b] of [[P,N],[N,P]]){a.war[b.id]=false;a.rel[b.id]=60;}N.res.etk=500;
   const free=G.sys.filter(s=>s.owner<0&&!s.nest&&!s.ruin&&s!==H).sort((a,b)=>Math.hypot(a.x-H.x,a.y-H.y)-Math.hypot(b.x-H.x,b.y-H.y));window.Y=free[0];
   const gaz=Object.keys(PLANETS).find(t=>PLANETS[t].k==='gaz'),ekle=(s,n)=>{const b=JSON.parse(JSON.stringify(s.planets[0]));for(const k of ['col','owner','ruin'])delete b[k];s.planets.push({...b,t:gaz,name:n,i:s.planets.length});return s.planets.length-1;};
   Y.owner=N.id;window.B=ekle(Y,'Devran');window.HB=ekle(H,'Yurt Devi');for(const s of [Y,H])for(const e of [P,N]){for(const k of ['seen','surv'])if(!s[k].includes(e.id))s[k].push(e.id);}if(!H.lanes.includes(Y.id)){H.lanes.push(Y.id);Y.lanes.push(H.id);}G.vis.add(Y.id);
   G.fleets=G.fleets.filter(f=>f.e!==0||!f.ships.some(x=>x.c==='ins'));
   window.gun=n=>{for(let i=0;i<n;i++){G.day+=1;RemoteConstruction.tick();stepFleets(1);cultureTick(1);structTick(1);}UI.topbar();UI.refresh(true);};window.sis=s=>{UI.act('closeDiplo');View.selSys=s;View.panTo(s.x,s.y);UI.tab('sistem');UI.refresh(true);};});
  await test(view+' Ş1 menü: soldaki Şirketler düğmesi kaydırmalı listede, dokunulur ve ekranı açar; ET2 yokken neden yazılır, sistem panelinde de aynı kilit; olağan katalog yabancı sistemde kapalı',async()=>{
   await page.evaluate(()=>sis(Y));assert.match(await txt('.firmSys'),/Gereken kültür: Galaktik Tedarik Ağı/);assert.equal(await page.locator('[data-catalog]').count(),0);
   await tap('#grpEmp .grpHead');await tap('#firmBtn');assert.match(await txt('.firmBox'),/tesisin kendi deposunda birikir/);assert.match(await txt('[data-firm-lock]'),/Galaktik Tedarik Ağı/);await shot('kilit');await tap('.firmBox .riX');
   await page.evaluate(()=>{EconomyUI.open();});await tap('.gpTab[data-a="firmOpen"]');assert.equal(await page.locator('.firmBox').count(),1);await page.evaluate(()=>UI.act('closeDiplo'));});
  await test(view+' Ş2 başvuru: sistem panelinden saha, şart seçimi, ayrılan ücret; AI düşük ücreti reddeder (tam iade), şart değişince yeterli ücreti imzalar; defterde numaralı satır',async()=>{
   await page.evaluate(()=>{go(G.p,'ET2');sis(Y);});assert.match(await txt('.firmSys'),/Boş saha/);await page.evaluate(()=>document.querySelector('.firmSys').scrollIntoView({block:'center'}));await shot('panel-saha');await tap('.firmSys [data-a="firmSite"]');
   await tap('[data-a="firmTerm"][data-x="m:20"]');await tap('[data-a="firmTerm"][data-x="y:10"]');const t=await txt('.firmForm');for(const r of [/Devran/,/Mineral/,/iade edilmez/,/ayni Mineral payı/i,/geçiş ya da filo hakkı vermez/])assert.match(t,r);assert.match(await txt('[data-firm-reach]'),/İnşaat gemin yok/);assert.deepEqual(await fit('.firmBody button:not(.jobSite)'),[]);await shot('form');
   await tap('[data-a="firmSend"]');assert.deepEqual(await page.evaluate(()=>[G.p.res.etk,N.res.etk,cultureOps(G.p,'sirket_izin').length]),[480,500,1]);assert.match(await txt('[data-apply]'),/Yanıt bekliyor/);
   await page.evaluate(()=>gun(11));assert.deepEqual(await page.evaluate(()=>[G.p.res.etk,cultureOps(G.p,'sirket_izin').length,G.p.culture.rc.at(-1).s]),[500,0,'ret']);
   await page.evaluate(()=>{UI.openFirms();});await tap('#firmSites [data-a="firmSite"][data-x="'+await page.evaluate(()=>Y.id+':'+B)+'"]');await tap('[data-a="firmSend"]');await tap('[data-apply] [data-a="cultureEdit"]');await shot('sart');const rev=await page.evaluate(()=>[...document.querySelectorAll('[data-apply] [data-x^="revize:"]')].map(b=>b.dataset.x).find(x=>/:60:20:5$/.test(x)));assert.ok(rev);await tap('[data-x="'+rev+'"]');assert.equal(await page.evaluate(()=>G.p.res.etk),440);
   await page.evaluate(()=>gun(11));assert.deepEqual(await page.evaluate(()=>[G.p.res.etk,N.res.etk,cultureFirms(G.p).length,G.p.culture.rc.at(-1).s]),[440,560,1,'imza']);await page.evaluate(()=>UI.openFirms());assert.match(await txt('.firmBox [data-firm]'),/İnşaat bekliyor/);assert.match(await txt('.firmBox [data-firm]'),/Ayni üretim payı/);await shot('izinli');});
  await test(view+' Ş3 yapım: gemi yokken iş sıraya girer, iptal edilir; gemi kendiliğinden gider, bedel başlarken bir kez düşer; tesis tamamlanır, üretim yalnız ay kapanışında yazılır, haritada simge çizilir',async()=>{
   const m0=await page.evaluate(()=>G.p.res.min);await tap('.firmBox [data-firm] [data-a="firmBuild"]');assert.match(await txt('.firmBox [data-firm]'),/Gemi bekliyor/);await shot('sirada');await tap('.firmBox [data-firm] [data-a="remoteCancel"]');assert.equal(await page.evaluate(()=>RemoteConstruction.jobs(G.p).length),0);
   await page.evaluate(()=>{newFleet(G.p,G.p.home,[{c:'ins',h:1}],'Usta');sis(Y);});await page.evaluate(()=>document.querySelector('.firmSys').scrollIntoView({block:'center'}));await tap('.firmSys [data-a="firmBuild"]');assert.match(await txt('.firmSys'),/Usta/);assert.equal(await page.evaluate(()=>G.p.res.min),m0);await shot('gemi');
   await page.evaluate(()=>{for(let i=0;i<200&&cultureFirms(G.p)[0].st<1;i++)gun(1);});const c=await page.evaluate(()=>cultureFirms(G.p)[0].c.min);assert.equal(await page.evaluate(()=>G.p.res.min),m0-c);await page.evaluate(()=>{sis(Y);document.querySelector('.firmSys').scrollIntoView({block:'center'});});assert.match(await txt('.firmSys'),/İnşaatta/);await shot('insaat');
   await page.evaluate(()=>{gun(260);sis(Y);document.querySelector('.firmSys').scrollIntoView({block:'center'});});assert.match(await txt('.firmSys'),/Kuruldu/);assert.match(await txt('.firmSys [data-firm-ship]'),/Varış limanı seçilmedi|Yükleme izni yok/);assert.deepEqual(await page.evaluate(()=>[G.p.res.min,Y.built?.maden_ist??null,Y.owner===N.id]),[m0-c,null,true]);assert.match(await txt('.firmSys [data-firm-production]'),/Çalışıyor/);await shot('kuruldu');
   const flow=await page.evaluate(()=>{
    const e=G.p,w=cultureFirms(e)[0];e.res.ene=100;
    const next=Math.ceil(G.day/30)*30+30;
    while(G.day<next-30){G.day+=.5;cultureTick(.5);}
    const mark=EconomyLedger.state().next;
    while(G.day<next){G.day+=.125;cultureTick(.125);}
    monthTick();sis(Y);
    const entries=o=>EconomyLedger.view(o).events.filter(t=>t.id>=mark&&t.kind==='company');
    const investor=entries(e).find(t=>t.changes.ene),host=entries(N).find(t=>t.changes.min);
    document.querySelector('.firmSys [data-firm-production]').scrollIntoView({block:'center'});
    return {stock:w.prod.stock,investor:investor?.changes,host:host?.changes};
   });
   assert.equal(flow.stock,33600);assert.equal(Object.hasOwn(flow.investor,'min'),false);
   assert.ok(Math.abs(flow.investor.ene+2)<1e-8);assert.ok(Math.abs(flow.host.min-1.4)<1e-8);
   assert.match(await txt('.firmSys [data-firm-production]'),/5,6 \/ 21 Mineral/);assert.match(await txt('.firmSys [data-firm-production]'),/tam çalışırsa ~3 ayda dolar/);assert.match(await txt('.firmSys [data-firm-production]'),/Son üretim · 22\d\d\.\d\d/);assert.doesNotMatch(await txt('.firmSys'),/\d+:\d+:\d+:\d/);await shot('uretim');
   await page.evaluate(()=>{UI.act('closeDiplo');FirmMap.at=0;View.cam.z=Math.max(View.cam.z,.6);View.panTo(Y.x,Y.y);});await page.waitForTimeout(900);assert.ok(await page.evaluate(()=>FirmMap.drawn)>=1);await shot('harita');});
  await test(view+' Ş4 ev sahibi: yabancı yatırımcının başvurusu Gelen Kutusu ve Şirketler ekranında; ret bir kez iade eder, kabul ücreti bir kez getirir; topraktaki tesis yabancı mülkiyetle görünür, yönetim düğmesi yok',async()=>{
   const once=await page.evaluate(()=>{N.ai=false;go(N,'ET2');window.iste=(m)=>{const r=cultureCommand(N,'sirket_izin',[G.p.home,HB,m,20,5]);if(!r.ok)throw Error(r.why);DiplomaticInbox.sync();UI.openFirms();return cultureOps(N,'sirket_izin')[0].u;};const e=[G.p.res.etk,N.res.etk];iste(40);return e;});
   assert.match(await txt('[data-ask]'),/izin ücreti 40 Etki/);await shot('gelen');await tap('[data-ask] [data-x$=":0"]');assert.deepEqual(await page.evaluate(()=>[G.p.res.etk,N.res.etk]),once);const u=await page.evaluate(()=>iste(60));
   await page.evaluate(u=>{UI.act('closeDiplo');UI.act('diplomaticInbox');UI.act('diplomaticRecord',String(DiplomaticInbox.contractGet(N.id,u).id));},u);await shot('kutu');await tap('#inboxYes');assert.deepEqual(await page.evaluate(()=>[G.p.res.etk,N.res.etk,cultureFirms(N).length]),[once[0]+60,once[1]-60,1]);
   await page.evaluate(()=>{for(let i=0;i<5&&!document.getElementById('modal').classList.contains('hidden');i++)UI.closeModal();for(const [r,v] of Object.entries(cultureFirmCost(N)))N.res[r]=Math.max(N.res[r]||0,v);newFleet(N,G.p.home,[{c:'ins',h:1}],'Yabancı');cultureCommand(N,'sirket_kur',[cultureFirms(N)[0].u]);gun(260);UI.openFirms();});const c=await txt('.firmBox [data-foreign]');assert.match(c,/Kuruldu/);assert.match(c,/alınan ücret/);assert.equal(await page.locator('.firmBox [data-foreign] .abtn').count(),0);await page.evaluate(()=>document.querySelector('.firmBox [data-foreign]').scrollIntoView({block:'center'}));await shot('ev-sahibi');});
  await test(view+' Ş5 savaş askısı ve kapatma: neden yazılır; kapatma iki dokunuş ister, geri gelmeyen tutar gösterilir, arşive düşer; son seçenek ekranda; dokunma hatası, taşma ve sayfa hatası yok',async()=>{
   await page.evaluate(()=>{G.p.war[N.id]=N.war[G.p.id]=true;gun(1);UI.openFirms();});assert.match(await txt('.firmBox [data-firm]'),/Askıda/);await shot('aski');await page.evaluate(()=>{G.p.war[N.id]=N.war[G.p.id]=false;gun(1);UI.openFirms();});
   const depot=await page.evaluate(()=>{
    const e=G.p,w=cultureFirms(e)[0],last=Math.ceil(G.day/30)*30+5*30;e.res.ene=100;
    while(G.day<last){
     const month=Math.floor(G.day/30);G.day+=.5;cultureTick(.5);
     if(Math.floor(G.day/30)>month)cultureMonth();
    }
    w.left=359;UI.openFirms();document.querySelector('.firmBox [data-firm-production]').scrollIntoView({block:'center'});
    return {stock:w.prod.stock,status:cultureFirmStatus(e,w)};
   });assert.deepEqual(depot,{stock:126000,status:'Yerel depo dolu'});
   assert.match(await txt('.firmBox [data-firm-production]'),/Yerel depo dolu/);await shot('dolu');
   await tap('.firmBox [data-firm] [data-a="firmSite"]');await tap('[data-a="firmTerm"][data-x="m:40"]');
   await tap('[data-a="firmTerm"][data-x="r:30"]');await tap('[data-a="firmSend"]');
   assert.match(await txt('[data-apply]'),/%30/);
   await page.evaluate(()=>{const q=cultureOps(G.p,'sirket_izin').at(-1);
    if(!cultureCommand(N,'yanit',[G.p.id,q.u,1]).ok)throw Error('yenileme');
    UI.openFirms();
   });assert.match(await txt('.firmBox [data-firm]'),/Ayni üretim payı\s*%30/);
   await tap('.firmBox [data-firm] [data-a="firmAsk"]');assert.match(await txt('.firmBox [data-firm] .cuAsk'),/geri gelmez/);assert.equal(await page.evaluate(()=>cultureFirms(G.p).length),1);await tap('.firmBox [data-firm] [data-a="firmClose"]');assert.equal(await page.evaluate(()=>cultureFirms(G.p).length),0);assert.match(await txt('.firmBox'),/ARŞİV/);assert.match(await txt('.firmBox [data-st="3"]'),/100 Etki/);assert.match(await txt('.firmBox [data-st="3"]'),/Donmuş yerel depo: 21 Mineral/);await page.evaluate(()=>document.getElementById('firmScroll').scrollTo(0,1e6));await shot('arsiv');
   assert.deepEqual(await fit('.firmBody button:not(.jobSite)'),[]);assert.deepEqual(await page.evaluate(()=>{const a=serialize(),r=RND_STATE;UI.act('closeDiplo');sis(Y);UI.openFirms();UI.act('closeDiplo');const n=document.querySelector('#firmScroll'),x=serialize()===a&&RND_STATE===r,y=deserialize(a);return [x,y,document.documentElement.scrollWidth<=innerWidth];}),[true,true,true]);assert.deepEqual(errors,[]);});
  await ctx.close();
 }}finally{await browser.close();srv.close();}
 console.log('GEÇEN: '+pass+' KALAN: '+fail);process.exitCode=fail?1:0;
})().catch(e=>{console.error(e);process.exit(1);});
