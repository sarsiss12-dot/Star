'use strict';
/* KÜLTÜR-V3-AĞAÇLAR-3 — yeni düğümlerin ekranı: tek oyunculu gerçek Chromium, dokunmatik yatay 800×360 / 844×390. Puan, tesis ve filolar fikstürdür. */
const path=require('path'),fs=require('fs'),http=require('http'),assert=require('assert/strict');
const {chromium}=require(require.resolve('playwright',{paths:[path.join(__dirname,'node_modules'),__dirname]}));
const root=path.resolve(process.env.STARS_ROOT||path.join(__dirname,'..')),out=path.resolve(process.env.STARS_OUTPUT||path.join(__dirname,'../reports/codex/evidence/kultur-v3-agaclar3/browser-sp'));fs.mkdirSync(out,{recursive:true});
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
  const detail=()=>page.evaluate(()=>document.getElementById('cuDetail').innerText);
  await page.evaluate(()=>{const P=G.p;window.path=(...ids)=>{const s=cultureState(G.p);s.done=[];s.jobs=[];delete s.ops;s.in=s.k;s.out=0;const go=id=>{const n=CULTURE_BY_ID.get(id);for(const r of n.req)go(r);if(!s.done.includes(id)){s.done.push(id);s.in+=n.k;s.out+=n.k;}};for(const id of ids)go(id);const w=cultureEnvelopeIssue(JSON.parse(serialize()));if(w)throw Error(w);};
   window.H=G.sys[P.home];window.put=k=>{window.H=G.sys[G.p.home];(H.built||(H.built={}))[k]=0;G._structAt=-1;};window.rich=()=>Object.assign(G.p.res,{min:9000,ala:9000,ene:9000,etk:900,tuk:900});rich();P.techs.f_sensor=1;for(const o of G.emps)if(o!==P&&!o.wild){P.contact[o.id]=o.contact[0]=true;P.rel[o.id]=o.rel[0]=80;}});
  const fit=()=>page.evaluate(()=>[...document.querySelectorAll('#cuDetail button,#cuDetail .cuJob,#cuDetail .mini,#cuDetail .cuWhy,#cuDetail .row')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.innerText));
  await test(view+' T1 gelen öneri kutusu: devlet adı, şart ve iki ayrı düğme; gerçek dokunuşla KABUL antlaşmayı kurar, kutu kapanır',async()=>{
   await page.evaluate(()=>{path('D1','S0');const A=G.emps[1];A.ai=false;const s=cultureState(A);for(const id of ['D0','D1']){const n=CULTURE_BY_ID.get(id);s.done.push(id);s.in+=n.k;s.out+=n.k;}A.res.etk=500;for(const o of G.emps)if(o!==A&&!o.wild){A.contact[o.id]=o.contact[1]=true;A.rel[o.id]=o.rel[1]=80;}
    const third=G.emps.find(o=>o.id>1&&!o.wild&&!o.dead&&cultureOpQuote(A,'gundem',['nap',0,o.id]).ok),r=cultureCommand(A,'gundem',['nap',0,third.id]);if(!r.ok)throw Error(r.why);UI.openCulture();});
   const t=await detail();assert.match(t,/Saldırmazlık/i);assert.ok(t.includes(await page.evaluate(()=>G.emps[1].name)));await shot('oneri');const h=await page.evaluate(()=>[...document.querySelectorAll('#cuDetail [data-x^="yanit:"]')].map(b=>Math.round(b.getBoundingClientRect().height)));assert.equal(h.length,2);assert.ok(h.every(x=>x>=34),h.join());assert.deepEqual(await fit(),[]);
   await tap('#cuDetail [data-x^="yanit:"][data-x$=":1"]');await page.evaluate(()=>{for(let i=0;i<30&&!G.p.nap?.[1];i++){G.day+=.5;cultureTick(.5);}UI.cultureRender();});assert.equal(await page.locator('#cuDetail [data-x^="yanit:"]').count(),0);await page.evaluate(()=>{G.emps[1].ai=true;delete G.emps[1].culture;});return h;});
  await test(view+' T2 warp: süre ve enerji düğmede; dokunuş filoyu hat dışına çıkarır; durum WARP; kayıt aynı yolculuğu sürdürür',async()=>{
   await page.evaluate(()=>{path('BB3','A0');for(const id of ['nav_merkez','gozlem_ist'])put(id);cultureOpAdd(G.p,{t:'warp_tek',k:'warp'});cultureOpAdd(G.p,{t:'warp_tek',k:'kalib'});window.F=newFleet(G.p,H.id,[{c:'kor'},{c:'kor'}],'Sefer');window.FID=F.id;for(const s of G.sys)if(s!==H&&dist(s,H)<2*cultureWarpUnit(G.p)&&canEnter(G.p,s))newFleet(G.p,s.id,[{c:'bil'}],'Göz '+s.id);updateVision();UI.openCulture('BB0');});
   assert.match(await detail(),/Warp Drive/);assert.deepEqual(await fit(),[]);const chip=page.locator('.cuOp[data-op="warp"] .cuChip',{hasText:'Sefer'}).first(),cx=await chip.getAttribute('data-x');await tap('.cuOp[data-op="warp"] [data-x="'+cx+'"]');await shot('warp');const b=page.locator('#cuDetail [data-x^="warp:'+await page.evaluate(()=>FID)+':0:"]').first();const label=await b.innerText(),x=await b.getAttribute('data-x');assert.match(label,/gün · ⚡\d+/i);await tap('#cuDetail [data-x="'+x+'"]');
   const r=await page.evaluate(()=>{const f=G.fleets.find(f=>f.id===FID),a=[f.mv?.warp>0,fleetStatus(f).t];G.day+=.5;stepFleets(.5);UI.closeModal();UI.act('closeDiplo');View.sel=f;View.cam.x=f.x;View.cam.y=f.y;UI.refresh(true);View.draw?.();const s=serialize();if(!deserialize(s))throw Error(JSON.stringify(saveLoadReject()));const g=G.fleets.find(f=>f.id===FID);return [...a,g.mv.warp>0&&g.sys===-1];});await page.waitForTimeout(400);await shot('warp-harita');assert.equal(r[0],true);assert.match(r[1],/^WARP \d+g$/);assert.equal(r[2],true);return label;});
  await test(view+' T3 yeni açılan 26 düğümün ekranı: hazır yazısı, komutlar, taşma yok, kilitli üç düğüm nedenini söyler',async()=>{
   const sets=[['DA1','DA2','DA3'],['DH1','DH2','ET3'],['ET1','ET2','AT1','AT3'],['AK2','BE3'],['BB1','BB3','AK2'],['BS1','BS2','BS3','SM2'],['SH1','SH2','D1']],seen=[];
   for(const l of sets){await page.evaluate(l=>{UI.closeModal();G.cfg.strategic=l.includes('BE3');path(...l);for(const k of ['nav_merkez','gozlem_ist','yildiz_topu','ates_role','perde_tesisi','konf_salonu','izleme_dizi'])put(k);window.H=G.sys[G.p.home];rich();for(const c of ['szm','dro','sen','ksg','tem'])if(!G.fleets.some(f=>f.e===0&&f.ships.some(s=>s.c===c)))newFleet(G.p,G.p.home,[{c}],c.toUpperCase());updateVision();},l);
    for(const id of l){await page.evaluate(id=>UI.openCulture(id),id);const t=await detail();assert.match(t,/Benimsendi/,id);const w=await fit();assert.deepEqual(w,[],id);const n=await page.locator('#cuDetail .cuOp').count();assert.ok(n>0||['D1','AK2'].includes(id),id+' komut yok');if(['SH2','BS1','SH1','AK2','ET1','DA2'].includes(id))await shot('dugum-'+id);seen.push(id+':'+n);}}
   await page.evaluate(()=>{G.cfg.strategic=false;UI.openCulture();});for(const id of ['BE4','DH3','SH3']){await page.evaluate(id=>UI.openCulture(id),id);assert.match(await detail(),/Hazır değil|Kalıcı kapalı/,id);assert.equal(await page.locator('[data-a="cultureBuy"]').count(),0);}const clip=await page.evaluate(()=>['D0','S0','E0','A0','B0','I0'].flatMap(id=>{UI.openCulture(id);return [...document.querySelectorAll('.cuTree .cuNode')].filter(e=>e.scrollHeight>e.clientHeight+1||e.querySelector('b').scrollWidth>e.clientWidth).map(e=>e.innerText);}));assert.deepEqual(clip,[]);return seen.join(' ');});
  await test(view+' T4 yeni gemi sınıfları haritada çizilir, sessiz filo düğmesi açar / kapatır',async()=>{
   await page.evaluate(()=>{UI.closeModal();path('SH0','D1');UI.openCulture('SH0');});const id=await page.evaluate(()=>G.fleets.find(f=>f.e===0&&cultureSilentShip(f)).id);await tap('#cuDetail [data-x="sessiz:'+id+'"]');assert.equal(await page.evaluate(id=>cultureSilent(G.fleets.find(f=>f.id===id)),id),true);assert.match(await detail(),/Sessiz Seyir: SZM/);await shot('sessiz');await tap('#cuDetail [data-x="sessiz_kapat:'+id+'"]');assert.equal(await page.evaluate(id=>cultureSilent(G.fleets.find(f=>f.id===id)),id),false);
   await page.evaluate(()=>{UI.act('closeDiplo');const s=G.sys[G.p.home];View.cam.x=s.x;View.cam.y=s.y;View.cam.z=1.2;UI.refresh(true);});await page.waitForTimeout(500);await shot('gemiler');});
  if(process.env.KV3_SUPPLY==='1')await test(view+' T5 aylık tedarik: dokunulan düğme gerçek miktarlarla teklif açar',async()=>{
   const args=await page.evaluate(()=>{
    UI.closeModal();path('ET2');const e=G.p,o=G.emps[1],a=G.sys[e.home],b=G.sys[o.home];
    for(const [x,s,t] of [[e,a,b],[o,b,a]]){
     s.planets.find(p=>p.owner===x.id&&p.col).col.b.liman=6;s.cr=0;
     if(!s.lanes.includes(t.id))s.lanes.push(t.id);
     if(!t.seen.includes(x.id))t.seen.push(x.id);
    }
    b.x=a.x+90;b.y=a.y;
    for(const [x,y] of [[e,o],[o,e]]){
     (x.contact||(x.contact={}))[y.id]=true;delete x.pact?.[y.id];(x.war||(x.war={}))[y.id]=false;
     (x.intel||(x.intel={}))[y.id]=3;x.ai=false;
     Object.assign(x.res,{min:9000,yiy:9000,etk:900});
    }
    e.inc.min=120;e.inc.yiy=-40;o.inc.yiy=100;
    Commerce.memoReset();const f=newFleet(e,b.id,[{c:'tem',h:1}],'Temsilci');
    const q=cultureCommand(e,'temsil',[f.id,e.home,10]);if(!q.ok)throw Error(q.why);
    const ask=cultureAsks(o)[0];cultureCommand(o,'yanit',[ask.by,ask.u,1]);
    const k=cultureOps(e,'kira')[0],row=cultureSupplyRows(e,[k.u])[0];UI.openCulture('ET2');return [k.u,...row[1]];
   });
   assert.match(await detail(),/üç aylık ikili kargo/i);assert.deepEqual(await fit(),[]);
   await shot('tedarik');const b=await tap('#cuDetail [data-x="tedarik_agi:'+args.join(':')+'"]');
   assert.ok(b.height>=34);
   assert.equal(await page.evaluate(()=>cultureAsks(G.emps[1]).some(w=>w.n==='Aylık Tedarik Öner')),true);
   assert.match(await detail(),/Aylık Tedarik Öner gönderildi|bekleniyor/);
   return args;
  });
  if(process.env.KV3_SUPPLY==='1')await test(view+' T6 Ticaret Merkezi: imtiyaz satırı ücreti, aracılık satırı alış / satış / net farkı yazar; dokunuş iki ortağa ayrı öneri açar, süren iş okunur',async()=>{
   await page.evaluate(()=>{
    UI.closeModal();path('ET1','ET2');const e=G.p,o=G.emps[1],z=G.emps.find(x=>x.id>1&&!x.wild&&!x.dead&&x.home>=0),a=G.sys[e.home];
    for(const [i,x] of [e,o,z].entries()){const s=G.sys[x.home];s.planets.find(p=>p.owner===x.id&&p.col).col.b.liman=6;s.cr=0;Object.assign(x.res,{min:9000,ene:9000,yiy:9000,etk:900});x.war={};x.embargo={};x.pact={};
     if(i){x.ai=false;x.contact[0]=e.contact[x.id]=true;if(!s.seen.includes(0))s.seen.push(0);if(!a.seen.includes(x.id))a.seen.push(x.id);if(!a.lanes.includes(s.id))a.lanes=[...a.lanes,s.id];if(!s.lanes.includes(a.id))s.lanes=[...s.lanes,a.id];s.x=a.x+(i===1?90:-90);s.y=a.y;}}
    window.OZ=[o,z];Commerce.memoReset();updateVision();window.T=[o,z].map(x=>newFleet(e,x.home,[{c:'tem',h:1}],'Temsilci').id);UI.openCulture('ET0');});
   const im=await page.evaluate(()=>[...document.querySelectorAll('#cuDetail [data-a="cultureOp"][data-x^="temsil:"]')].map(b=>b.innerText));assert.ok(im.length>=1&&im.every(t=>/ücret|Enerji/i.test(t)),im.slice(0,3).join('|'));assert.deepEqual(await fit(),[]);await shot('imtiyaz');
   for(const f of await page.evaluate(()=>T)){const i=await page.evaluate(f=>CULTURE_OPS.temsil.groups(G.p).findIndex(x=>x[1][0]===f),f),chip='#cuDetail [data-a="cultureGroup"][data-x="temsil:'+i+'"]';if(await page.locator(chip).count())await tap(chip);await tap('#cuDetail [data-a="cultureOp"][data-x^="temsil:'+f+':"]');await page.evaluate(()=>{for(const x of OZ){const q=cultureAsks(x)[0];if(q)cultureCommand(x,'yanit',[q.by,q.u,1]);}UI.cultureRender();});}
   await page.evaluate(()=>{const k=cultureOps(G.p,'kira').find(w=>w.e===OZ[0].id);cultureCommand(G.p,'heyet',[k.u]);const q=cultureAsks(OZ[0])[0];cultureCommand(OZ[0],'yanit',[q.by,q.u,1]);UI.openCulture('ET1');});
   const sel=await page.evaluate(()=>{const g=CULTURE_OPS.araci_oner.groups(G.p).find(x=>x[1][2]==='yiy');return '#cuDetail [data-x="araci_oner:'+g[1].concat(CULTURE_OPS.araci_oner.opts(G.p,g[1])[0][1]).join(':')+'"]';});
   await tap('#cuDetail [data-a="cultureGroup"][data-x="araci_oner:'+await page.evaluate(()=>CULTURE_OPS.araci_oner.groups(G.p).findIndex(x=>x[1][2]==='yiy'))+'"]');
   const t=await page.locator(sel).innerText();assert.match(t,/Enerjiye al, \d+ Enerjiye sat/);assert.match(t,/\+\d/);assert.deepEqual(await fit(),[]);const box=await tap(sel);assert.ok(box.height>=34);await shot('araci');
   assert.deepEqual(await page.evaluate(()=>OZ.map(o=>cultureAsks(o).filter(w=>w.n==='Aracılık Öner').length)),[1,1]);
   await page.evaluate(()=>{for(const x of OZ){const q=cultureAsks(x)[0];cultureCommand(x,'yanit',[q.by,q.u,1]);}for(let i=0;i<20;i++){G.day++;Commerce.tick(1);cultureTick(1);}UI.cultureRender();});
   assert.match(await detail(),/Merkez [^\n]*depoda/);assert.deepEqual(await fit(),[]);await page.locator('#cuDetail .cuJob').first().scrollIntoViewIfNeeded();await shot('araci-suren');
   return {satir:t};
  });
  await test(view+' sayfa hatası yok',async()=>assert.deepEqual(errors,[]));await ctx.close();}}
 finally{await browser.close();srv.close();}
 console.log('GEÇEN: '+pass+' KALAN: '+fail);process.exitCode=fail?1:0;
})();
