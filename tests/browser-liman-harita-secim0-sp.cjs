'use strict';
/* LİMAN-HARİTA-SEÇİM.0 — tek oyunculu gerçek Chromium, dokunmatik (isMobile + hasTouch, DPR 2), yatay 800×360 / 844×390 / 915×412.
   STARS_ROOT=<kök> başka kökü koşar. LHS_BASELINE=1: K0 (PR #102 a27ddfa5) negatif kontrol — L1 aynı denetimi yapar, düğme yokluğu FAIL
   olarak kaydedilir (belirtinin yeniden üretimi); diğer vakalar K0'da anlamsız olduğundan NOT RUN.
   Fikstür (gerçek galaksi, tohum 22 / orta / 5 AI / korsan kapalı): oyuncuya başkente komşu 2. liman (doColonize + liman), ortağa başkentten
   2 ve 3 sıçrama uzaktaki iki sistemde liman; temas, ticaret anlaşması, ilişki, istihbarat. Böylece 2 çıkış × 2 varış; otomatik seçim
   (listedeki ilk) ile elle seçilen çift farklı.
   L1 form: mevcut #cargoSource / #cargoTarget select'leri + HARİTADAN ÇIKIŞ / VARIŞ LİMANI SEÇ düğmeleri.
   L2 formdan haritaya (gerçek dokunuş) → ⚓ işaret / şerit / Diplomasi kipi → kanvasa dokunuşla çıkış + varış → ONAYLA → form geri:
      select değerleri, Elle seçildi, girilen miktar korunur, kamera + harita kipi geri, dünya (serialize) aynı, teklif / konvoy yok,
      filo emri / ralli / fetih / konvoy paneli 0.
   L3 temiz iptal: VAZGEÇ, Escape, başka panel, harita kipi değişimi, kayıt yükleme → şerit 0, kip 0, yetim dinleyici 0.
   L4 düzenli sözleşme: TEKLİF ET (gerçek dokunuş) → contract.legs + iki konvoy source/target + teslim makbuzu = elle seçilen çift.
   L5 müzakere masası tek seferlik kargo (iki yön ayrı çift) → TEKLİFİ SUN → sözleşme / konvoy / teslim aynı çift.
   L6 hediye: Otomatik liman / Haritadan seç → giftDo → tek yönlü konvoy seçilen çift; ilişki yalnız varışta bir kez.
   L7 geçersizleşen elle seçim: sessiz değişim yok (geçersiz seçenek seçili, gerekçe, teklif gitmez), "Otomatik uygun liman bul" bilinçli dönüş.
   L8 çizim bütçesi: yakın zoom'da kadraj dışı aday çizilmez; kip kapalıyken çizim 0; kare başına rota sorgusu 0.
   L9 oyun hızı: seçim kipi oyunun hızını kendiliğinden değiştirmez (duraklatılmış oyun duraklı kalır). */
const path=require('path'),fs=require('fs'),assert=require('assert/strict');
const {chromium}=require(require.resolve('playwright',{paths:[path.join(__dirname,'node_modules'),__dirname]}));
const root=path.resolve(process.env.STARS_ROOT||path.join(__dirname,'..'));
const BASE=process.env.LHS_BASELINE==='1';
const out=path.resolve(process.env.STARS_OUTPUT||path.join(__dirname,'../reports/codex/evidence/liman-harita-secim0/browser-sp'+(BASE?'-k0':'')));fs.mkdirSync(out,{recursive:true});
const VIEWS=(process.env.SP_VIEWS||'800x360,844x390,915x412').split(',');
const results=[];let pass=0,fail=0,notRun=0,curPage=null;
async function test(name,fn,k0=false){
  if(process.env.LHS_ONLY&&!new RegExp(process.env.LHS_ONLY).test(name)||BASE&&!k0){console.log('NOT RUN '+name);results.push({name,status:'NOT RUN'});notRun++;return;}
  try{const r=await fn();results.push({name,status:'PASS',...(r||{})});pass++;console.log('✓ '+name+(r?' '+JSON.stringify(r).slice(0,300):''));}
  catch(e){results.push({name,status:'FAIL',error:String(e&&e.stack||e).slice(0,1500)});fail++;console.log('✗ '+name+' — '+String(e&&e.message||e).split('\n')[0]);
    try{if(curPage)await curPage.screenshot({path:path.join(out,'FAIL-'+name.replace(/[^\w]+/g,'_').slice(0,60)+'.png')});}catch{}}}
/* sayaçlar: davranış aynı; yalnız sayar */
function instrument(){
  if(window.__lhs)return;const c=window.__lhs={n:{},keydown:0};
  const wrap=(o,k,tag)=>{const f=o[k];if(typeof f!=='function')return;o[k]=function(...a){c.n[tag]=(c.n[tag]||0)+1;return f.apply(this,a);};};
  for(const k of ['orderMove','setRally','executeDeal','declareWar'])if(typeof window[k]==='function'){const f=window[k];window[k]=function(...a){c.n[k]=(c.n[k]||0)+1;return f.apply(this,a);};}
  wrap(UI,'claimPickToggle','claimPickToggle');wrap(UI,'selectDiploIdentity','selectDiploIdentity');
  for(const k of ['route','preview','freightPlan'])wrap(Commerce,k,'C.'+k);
  const op=CommerceUI.open;CommerceUI.open=function(m,...a){c.n['CUI.open.'+(m||'contracts')]=(c.n['CUI.open.'+(m||'contracts')]||0)+1;return op.call(this,m,...a);};
  const ael=EventTarget.prototype.addEventListener;EventTarget.prototype.addEventListener=function(t,f,o){if(this===document&&t==='keydown')c.keydown++;return ael.call(this,t,f,o);};
}
/* fikstür: gerçek galakside 2 × 2 liman */
function setupPorts(){
  const me=G.p,o=G.emps.find(x=>x.id!==0&&!x.dead&&!x.wild&&!x.crisisSide);
  for(const [a,b] of [[me,o],[o,me]]){for(const k of ['contact','rel','intel','war','pact'])a[k]=a[k]||{};a.contact[b.id]=true;a.rel[b.id]=100;a.intel[b.id]=3;delete a.war[b.id];if(a.embargo)delete a.embargo[b.id];a.pact[b.id]=true;}
  const home=me.home,depth={[home]:0},q=[home];for(const id of q)for(const n of G.sys[id].lanes)if(depth[n]===undefined){depth[n]=depth[id]+1;q.push(n);}
  const free=id=>{const s=G.sys[id];return s.planets.length&&s.planets.every(p=>!p.col&&p.owner<0)&&s.owner<0&&!s.nest&&!(s.cr>0);};
  const pick=(d,not)=>q.find(id=>depth[id]===d&&free(id)&&!not.includes(id));
  const s2=pick(1,[]),t1=pick(2,[s2]),t2=pick(3,[s2,t1])??pick(2,[s2,t1]);
  if([s2,t1,t2].some(x=>x===undefined))throw Error('uygun boş sistem yok');
  const mk=(e,sid)=>{const sy=G.sys[sid],pl=sy.planets[0];doColonize(e,sy,pl);pl.col.b.liman=1;pl.col.pop=200;delete pl.col.shock;for(const x of [0,o.id])if(!sy.seen.includes(x))sy.seen.push(x);};
  mk(me,s2);mk(o,t1);mk(o,t2);
  const hc=G.sys[home].planets.find(p=>p.col&&p.owner===0).col;hc.b.liman=Math.max(1,hc.b.liman||0);hc.pop=Math.max(hc.pop,200);
  for(const id of q.filter(id=>depth[id]<=4))for(const x of [0,o.id])if(!G.sys[id].seen.includes(x))G.sys[id].seen.push(x);
  for(const e of [me,o]){e.res.min=Math.max(e.res.min,5000);e.res.ene=Math.max(e.res.ene,5000);e.res.etk=Math.max(e.res.etk||0,500);recalcMods(e);}
  if(typeof updateVision==='function')updateVision();View.invalidateRenderCaches('lhs');
  return {o:o.id,home,s2,t1,t2,src:tradeHubs(me),dst:tradeHubs(o).filter(id=>Commerce.identifiedPort(me,G.sys[id],o)),depth:[depth[s2],depth[t1],depth[t2]]};
}
(async()=>{
 const http=require('http'),srv=http.createServer((q,r)=>{const u=decodeURIComponent(new URL(q.url,'http://x').pathname),f=path.join(root,u==='/'?'index.html':u.replace(/^\/+/,''));if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return;}
   const t={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.css':'text/css'}[path.extname(f)]||'application/octet-stream';r.writeHead(200,{'Content-Type':t});fs.createReadStream(f).pipe(r);});
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+srv.address().port+'/';
 const browser=await chromium.launch({executablePath:process.env.STARS_CHROMIUM_PATH||undefined,args:['--no-sandbox','--disable-gpu']});
 const metrics={root,base:BASE,views:{}};
 try{for(const view of VIEWS){const [w,hh]=view.split('x').map(Number);const M=metrics.views[view]={};
  const ctx=await browser.newContext({viewport:{width:w,height:hh},isMobile:true,hasTouch:true,deviceScaleFactor:2});const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));curPage=page;
  /* gerçek dokunuş (öğe sabitlenene ve dokunma noktası öğenin kendisi olana kadar) */
  const tap=async sel=>{const l=page.locator(sel).first();await l.scrollIntoViewIfNeeded();let b=null;
    for(let k=0;k<30;k++){const b1=await l.boundingBox();await page.waitForTimeout(50);const b2=await l.boundingBox();if(b1&&b2&&b1.x===b2.x&&b1.y===b2.y){b=b2;break;}}
    if(!b)throw Error('görünmüyor: '+sel);const x=b.x+b.width/2,y=b.y+b.height/2;
    const hit=await page.evaluate(([x,y,sel])=>{const el=document.elementFromPoint(x,y),t=document.querySelector(sel);return !!(el&&t&&(el===t||t.contains(el)))||(el?el.tagName+'#'+el.id+'.'+el.className:'yok');},[x,y,sel]);
    if(hit!==true)throw Error('dokunma noktası başka öğede: '+sel+' ← '+hit);await page.touchscreen.tap(x,y);await page.waitForTimeout(250);};
  /* haritada sistem: şeritle / panellerle örtülmeyen kanvas noktasına getir, gerçek dokunuş */
  const tapSys=async id=>{const pt=await page.evaluate(id=>{const s=G.sys[id],cv=document.getElementById('map'),r=cv.getBoundingClientRect();View._pan=null;
      const free=(x,y)=>document.elementFromPoint(r.left+x,r.top+y)===cv;let fx=null,fy=null;
      outer:for(const ky of [.4,.3,.5,.6,.25,.7])for(const kx of [.35,.45,.25,.55,.15,.65]){const x=View.vw*kx,y=View.vh*ky;if([[0,0],[14,0],[-14,0],[0,14],[0,-14]].every(([dx,dy])=>free(x+dx,y+dy))){fx=x;fy=y;break outer;}}
      if(fx===null)return null;View.cam.x=s.x-(fx-View.vw/2)/View.cam.z;View.cam.y=s.y-(fy-View.vh/2)/View.cam.z;const p=View.w2s(s.x,s.y);return {x:r.left+p.x,y:r.top+p.y};},id);
    if(!pt)throw Error('kanvasta boş dokunma noktası yok');await page.waitForTimeout(120);await page.touchscreen.tap(pt.x,pt.y);await page.waitForTimeout(250);return pt;};
  const closeAll=()=>page.evaluate(()=>{for(let i=0;i<6&&!document.getElementById('modal').classList.contains('hidden');i++){if(document.querySelector('#modal [data-a="advClose"]'))UI.act('advClose');else UI.closeModal();}UI.act('closeDiplo');});
  const n=()=>page.evaluate(()=>({...window.__lhs.n}));
  const diff=(a,b)=>{const d={};for(const k of new Set([...Object.keys(a),...Object.keys(b)]))if((b[k]||0)!==(a[k]||0))d[k]=(b[k]||0)-(a[k]||0);return d;};
  await page.goto(url);await page.evaluate(()=>{try{localStorage.clear();}catch{}resetSetupNaming();leaveTitle('setup');Object.assign(CFG,{seed:22,size:'orta',aiCount:5,pirates:false});safeRenderSetup();startGame();});
  await page.waitForFunction(()=>typeof G!=='undefined'&&G.p&&!document.getElementById('game').classList.contains('hidden'),undefined,{timeout:60000});
  await page.waitForFunction(()=>!!document.querySelector('#modal [data-a="advClose"]'),undefined,{timeout:5000}).catch(()=>{});await closeAll();
  await page.evaluate(instrument);
  const F=M.fixture=await page.evaluate(setupPorts);await page.evaluate(()=>UI.setSpeed(0));
  console.log(view+' fikstür '+JSON.stringify(F));

  await test(view+' L1 form: select yedeği + HARİTADAN ÇIKIŞ / VARIŞ LİMANI SEÇ',async()=>{
    await page.evaluate(o=>UI.act('commerceNew',o),F.o);await page.waitForSelector('#cargoSource',{timeout:5000});
    const r=await page.evaluate(()=>({src:[...document.querySelectorAll('#cargoSource option')].map(o=>+o.value),dst:[...document.querySelectorAll('#cargoTarget option')].map(o=>+o.value),
      pickS:!!document.getElementById('cargoPickSource'),pickT:!!document.getElementById('cargoPickTarget'),mode:document.getElementById('cargoPortMode')?.dataset.mode||null,
      val:[document.getElementById('cargoSource').value,document.getElementById('cargoTarget').value]}));
    await page.screenshot({path:path.join(out,view+'-L1-form.png')});
    assert.ok(r.src.length>=2&&r.dst.length>=2,'2×2 liman: '+JSON.stringify(r));
    assert.ok(r.pickS&&r.pickT,'haritadan seçim düğmeleri yok (K0 beklenen FAIL)');assert.equal(r.mode,'auto');return r;},true);

  await test(view+' L2 formdan haritaya, gerçek dokunuşla çıkış + varış, ONAYLA, form geri (dünya aynı)',async()=>{
    await page.evaluate(()=>{document.getElementById('cargoGiveN').value='17';document.getElementById('cargoWantN').value='5';});
    const cam0=await page.evaluate(()=>({x:View.cam.x,y:View.cam.y,z:View.cam.z,mode:MAP_MODE,ser:serialize(),contracts:(G.commerce?.contracts||[]).length}));
    const n0=await n();await tap('#cargoPickSource');
    const st1=await page.evaluate(()=>({bar:!!document.getElementById('portPickBar'),modal:!document.getElementById('modal').classList.contains('hidden'),mode:MAP_MODE,step:PortPick.s?.step,drawn:PortPick.drawn,src:PortPick.s?.sources,dst:PortPick.s?.targets}));
    assert.ok(st1.bar&&!st1.modal&&st1.mode==='diplomasi'&&st1.step==='source','kip: '+JSON.stringify(st1));
    await page.waitForTimeout(150);assert.ok(await page.evaluate(()=>PortPick.drawn>0),'⚓ işareti çizildi');
    await tapSys(F.s2);assert.equal(await page.evaluate(()=>PortPick.s.source),F.s2,'çıkış seçildi');assert.equal(await page.evaluate(()=>PortPick.s.step),'target','otomatik VARIŞ adımı');
    await page.screenshot({path:path.join(out,view+'-L2-cikis.png')});
    await tapSys(F.t2);await page.waitForFunction(()=>PortPick.s&&PortPick.s.res&&PortPick.s.res.state!=='pending',undefined,{timeout:5000});
    const st2=await page.evaluate(()=>({s:PortPick.s.source,t:PortPick.s.target,res:PortPick.s.res,why:document.getElementById('ppWhy')?.textContent,srcTxt:document.getElementById('ppSource')?.textContent,dstTxt:document.getElementById('ppTarget')?.textContent,done:document.getElementById('ppDone')?.disabled}));
    await page.screenshot({path:path.join(out,view+'-L2-varis.png')});
    assert.equal(st2.t,F.t2);assert.ok(['ok','permit'].includes(st2.res.state),'önizleme: '+JSON.stringify(st2));assert.equal(st2.done,false);
    const n1=await n();await tap('#ppDone');
    const st3=await page.evaluate(()=>({src:document.getElementById('cargoSource')?.value,dst:document.getElementById('cargoTarget')?.value,mode:document.getElementById('cargoPortMode')?.dataset.mode,
      txt:document.getElementById('cargoPortMode')?.textContent,giveN:document.getElementById('cargoGiveN')?.value,wantN:document.getElementById('cargoWantN')?.value,reason:document.getElementById('cargoReason')?.textContent,
      bar:!!document.getElementById('portPickBar'),pick:!!PortPick.s,cam:{x:View.cam.x,y:View.cam.y,z:View.cam.z},mapMode:MAP_MODE,ser:serialize(),contracts:(G.commerce?.contracts||[]).length}));
    await page.waitForTimeout(400);await page.screenshot({path:path.join(out,view+'-L2-form-geri.png')});
    const d=diff(n0,await n());
    assert.equal(+st3.src,F.s2);assert.equal(+st3.dst,F.t2);assert.equal(st3.mode,'map');assert.ok(/Elle seçildi/.test(st3.txt));
    assert.equal(st3.giveN,'17');assert.equal(st3.wantN,'5');assert.ok(!st3.bar&&!st3.pick,'şerit / kip kapandı');
    assert.deepEqual(st3.cam,{x:cam0.x,y:cam0.y,z:cam0.z},'kamera geri');assert.equal(st3.mapMode,cam0.mode,'harita kipi geri');
    assert.equal(st3.ser===cam0.ser,true,'dünya (Save8) değişmedi');assert.equal(st3.contracts,cam0.contracts,'teklif / sözleşme yok');
    for(const k of ['orderMove','setRally','executeDeal','claimPickToggle','selectDiploIdentity','CUI.open.convoys','declareWar'])assert.ok(!d[k],'yanlış eylem '+k+': '+JSON.stringify(d));
    return {sel:[st2.s,st2.t],state:st2.res.state,why:st2.why,reason:st3.reason,calls:d};});

  await test(view+' L3 temiz iptal: VAZGEÇ / Escape / başka panel / harita kipi / kayıt yükleme',async()=>{
    const kd0=await page.evaluate(()=>window.__lhs.keydown),rows=[];
    const before=()=>page.evaluate(()=>({src:document.getElementById('cargoSource')?.value,dst:document.getElementById('cargoTarget')?.value}));
    const gone=()=>page.evaluate(()=>({bar:document.querySelectorAll('#portPickBar').length,pick:!!PortPick.s,mode:MAP_MODE}));
    /* VAZGEÇ: seçim değişse de form önceki değerleriyle döner */
    let b=await before();await tap('#cargoPickTarget');await tapSys(F.t1);await tap('#ppCancel');
    let a=await before(),g=await gone();rows.push({k:'vazgec',a,g});assert.deepEqual(a,b,'VAZGEÇ önceki seçimi korur');assert.equal(g.bar+Number(g.pick),0);
    /* Escape */
    await tap('#cargoPickSource');await tapSys(F.home);await page.keyboard.press('Escape');await page.waitForTimeout(250);
    a=await before();g=await gone();rows.push({k:'escape',a,g});assert.deepEqual(a,b,'Escape önceki seçimi korur');assert.equal(g.bar+Number(g.pick),0);
    /* başka panel: kip iptal, form açılmaz */
    await tap('#cargoPickSource');await page.evaluate(()=>UI.act('tab','filo'));await page.waitForTimeout(200);g=await gone();rows.push({k:'panel',g});assert.equal(g.bar+Number(g.pick),0);
    /* harita kipi değişimi */
    await page.evaluate(o=>UI.act('commerceNew',o),F.o);await tap('#cargoPickSource');await page.evaluate(()=>UI.act('mapMode','siyasi'));await page.waitForTimeout(200);g=await gone();rows.push({k:'mapMode',g});assert.equal(g.bar+Number(g.pick),0);
    await page.evaluate(()=>UI.act('mapMode','siyasi'));
    /* kayıt yükleme (dünya değişir) */
    await page.evaluate(o=>UI.act('commerceNew',o),F.o);await tap('#cargoPickSource');
    await page.evaluate(()=>{deserialize(serialize());});await page.waitForTimeout(300);g=await gone();rows.push({k:'load',g});assert.equal(g.bar+Number(g.pick),0);
    const kd=await page.evaluate(()=>window.__lhs.keydown)-kd0;assert.ok(kd<=0,'yeni keydown dinleyicisi: '+kd);
    return {rows,keydown:kd};});

  await test(view+' L4 düzenli sözleşme: TEKLİF ET → legs + konvoy + makbuz = elle seçilen çift',async()=>{
    await page.evaluate(o=>{CommerceUI.ports={partner:o,source:null,target:null,how:'list'};UI.act('commerceNew',o);},F.o);
    await tap('#cargoPickSource');await tapSys(F.s2);await tapSys(F.t2);await page.waitForFunction(()=>PortPick.s?.res&&PortPick.s.res.state!=='pending',undefined,{timeout:5000});await tap('#ppDone');
    await page.evaluate(()=>{document.getElementById('cargoGiveN').value='12';document.getElementById('cargoWantN').value='1';document.getElementById('cargoEvery').value='30';document.getElementById('cargoMonths').value='3';
      document.getElementById('cargoSource').dispatchEvent(new Event('change'));});
    const c0=await page.evaluate(()=>(G.commerce?.contracts||[]).length);await tap('[data-a="commercePropose"]');
    const r=await page.evaluate(([o,c0])=>{const c=(G.commerce?.contracts||[]).slice(c0).find(c=>!c.once&&(c.a===0&&c.b===o||c.a===o&&c.b===0));if(!c)return {none:true,reason:document.getElementById('cargoReason')?.textContent};
      for(let i=0;i<200&&!c.legs.every(l=>(c.delivered[l.r]||0)>0);i++){G.day+=1;Commerce.tick(1);}
      const vs=G.commerce.convoys.filter(v=>v.contract===c.id);return {id:c.id,legs:c.legs.map(l=>[l.e,l.source,l.target,l.r]),convoys:vs.map(v=>[v.e,v.source,v.target,v.status]),delivered:c.delivered,history:(c.history||[]).map(h=>h.event).slice(-4)};},[F.o,c0]);
    assert.ok(!r.none,'sözleşme imzalanmadı: '+r.reason);
    const mine=r.legs.find(l=>l[0]===0),theirs=r.legs.find(l=>l[0]===F.o);
    assert.deepEqual([mine[1],mine[2]],[F.s2,F.t2],'giden bacak elle seçilen çift');assert.deepEqual([theirs[1],theirs[2]],[F.t2,F.s2],'karşı bacak ters çift');
    assert.ok(r.convoys.length>=2&&r.convoys.every(v=>v[0]===0?v[1]===F.s2&&v[2]===F.t2:v[1]===F.t2&&v[2]===F.s2),'konvoy source/target: '+JSON.stringify(r.convoys));
    assert.ok(Object.values(r.delivered).some(x=>x>0),'teslim makbuzu');return r;});

  await test(view+' L5 müzakere masası: tek seferlik kargo iki yön ayrı çift → TEKLİFİ SUN → sözleşme / konvoy / teslim',async()=>{
    await closeAll();
    await page.evaluate(o=>{UI.openDeal(o);UI.deal.give=[{t:'cargo',r:'min',v:30}];UI.deal.want=[{t:'cargo',r:'ene',v:3}];UI.deal.cargoMode=true;UI.drawDeal();},F.o);
    await tap('#diploPane .ppDeal[data-side="give"] [data-x="give:source"]');await tapSys(F.home);await tapSys(F.t1);
    await page.waitForFunction(()=>PortPick.s?.res&&PortPick.s.res.state!=='pending',undefined,{timeout:5000});await tap('#ppDone');
    await page.waitForSelector('#diploPane.show .ppDeal[data-side="give"][data-mode="map"]',{timeout:5000});
    await tap('#diploPane .ppDeal[data-side="want"] [data-x="want:source"]');await tapSys(F.t2);await tapSys(F.s2);
    await page.waitForFunction(()=>PortPick.s?.res&&PortPick.s.res.state!=='pending',undefined,{timeout:5000});
    const w=await page.evaluate(()=>PortPick.s.res);await tap('#ppDone');
    await page.waitForSelector('#diploPane.show .ppDeal[data-side="want"][data-mode="map"]',{timeout:5000});await page.screenshot({path:path.join(out,view+'-L5-masa.png')});
    const d=await page.evaluate(()=>({give:UI.deal.give,want:UI.deal.want,q:dealQuote({from:0,to:UI.deal.to,give:UI.deal.give,want:UI.deal.want})}));
    assert.deepEqual([d.give[0].source,d.give[0].target],[F.home,F.t1]);assert.deepEqual([d.want[0].source,d.want[0].target],[F.t2,F.s2]);
    assert.ok(d.q.ok,'quote: '+JSON.stringify(d.q.reasons)+' want önizleme '+JSON.stringify(w));
    const c0=await page.evaluate(()=>(G.commerce?.contracts||[]).length);await tap('#diploPane [data-a="dealSend"]');
    const r=await page.evaluate(([o,c0])=>{const c=(G.commerce?.contracts||[]).slice(c0).find(c=>c.once);if(!c)return {none:true,msg:UI.dealMsg};
      for(let i=0;i<200&&!c.legs.every(l=>(c.delivered[l.r]||0)>0);i++){G.day+=1;Commerce.tick(1);}
      return {legs:c.legs.map(l=>[l.e,l.source,l.target,l.r]),convoys:G.commerce.convoys.filter(v=>v.contract===c.id).map(v=>[v.e,v.source,v.target,v.status,v.delivered]),delivered:c.delivered,sig:c.signature};},[F.o,c0]);
    assert.ok(!r.none,'kargo sözleşmesi yok: '+r.msg);
    assert.deepEqual(r.legs.find(l=>l[0]===0).slice(1,3),[F.home,F.t1]);assert.deepEqual(r.legs.find(l=>l[0]===F.o).slice(1,3),[F.t2,F.s2]);
    assert.ok(r.convoys.every(v=>v[0]===0?v[1]===F.home&&v[2]===F.t1:v[1]===F.t2&&v[2]===F.s2)&&r.convoys.length===2,'konvoy: '+JSON.stringify(r.convoys));
    assert.ok(r.convoys.every(v=>v[3]==='delivered'),'iki yön teslim');return r;});

  await test(view+' L6 hediye: Otomatik / Haritadan seç → tek yönlü konvoy, ilişki yalnız varışta bir kez',async()=>{
    await closeAll();await page.evaluate(o=>{G.p.res.min=Math.max(G.p.res.min,800);G.emps[o].rel[0]=10;UI.act('gift',o);},F.o);
    await page.waitForSelector('#modal .ppGift[data-mode="auto"]',{timeout:5000});
    await tap('#modal .ppGift [data-x$=":source"]');await tapSys(F.s2);await tapSys(F.t1);
    await page.waitForFunction(()=>PortPick.s?.res&&PortPick.s.res.state!=='pending',undefined,{timeout:5000});await tap('#ppDone');
    await page.waitForSelector('#modal .ppGift[data-mode="map"]',{timeout:5000});await page.screenshot({path:path.join(out,view+'-L6-hediye.png')});
    const c0=await page.evaluate(()=>(G.commerce?.contracts||[]).length),rel0=await page.evaluate(o=>G.emps[o].rel[0],F.o);
    await tap('#modal [data-a="giftDo"][data-x$=":min:200"]');
    const r=await page.evaluate(([o,c0])=>{const c=(G.commerce?.contracts||[]).slice(c0).find(c=>c.gift);if(!c)return {none:true};const rels=[],relSign=G.emps[o].rel[0];
      for(let i=0;i<200&&c.legs.some(l=>!(c.delivered[l.r]>0));i++){G.day+=1;Commerce.tick(1);rels.push(G.emps[o].rel[0]);}
      const relArr=G.emps[o].rel[0];for(let i=0;i<60;i++){G.day+=1;Commerce.tick(1);}
      return {legs:c.legs.map(l=>[l.e,l.source,l.target,l.r,l.v]),convoys:G.commerce.convoys.filter(v=>v.contract===c.id).map(v=>[v.source,v.target,v.status]),giftDo:c.giftDo,relArr,relAfter:G.emps[o].rel[0],relSteps:new Set([relSign,...rels]).size,relSign};},[F.o,c0]);
    assert.ok(!r.none,'hediye sözleşmesi yok');assert.equal(r.legs.length,1,'tek yön');assert.deepEqual(r.legs[0].slice(0,3),[0,F.s2,F.t1]);
    assert.deepEqual(r.convoys,[[F.s2,F.t1,'delivered']]);assert.ok(r.relArr>rel0,'ilişki varışta arttı');assert.equal(r.relSign,rel0,'imzada ilişki değişmez');assert.equal(r.relAfter,r.relArr,'varıştan sonra ikinci artış yok');assert.equal(r.relSteps,2,'tek artış');
    return {...r,rel0};});

  await test(view+' L7 geçersizleşen elle seçim: sessiz değişim yok, Otomatik uygun liman bul bilinçli dönüş',async()=>{
    await closeAll();
    const r=await page.evaluate(([o,t2,s2])=>{CommerceUI.ports={partner:o,source:s2,target:t2,how:'map'};G.sys[t2].planets[0].col.b.liman=0;UI.act('commerceNew',o);
      const st={dst:document.getElementById('cargoTarget').value,mode:document.getElementById('cargoPortMode').dataset.mode,txt:document.getElementById('cargoPortMode').textContent,auto:!document.getElementById('cargoPickAuto').hidden};
      const c0=(G.commerce?.contracts||[]).length;UI.act('commercePropose');st.sent=(G.commerce?.contracts||[]).length-c0;st.reason=document.getElementById('cargoReason').textContent;return st;},[F.o,F.t2,F.s2]);
    await page.screenshot({path:path.join(out,view+'-L7-gecersiz.png')});
    assert.equal(r.dst,'','geçersiz seçim başka limana çevrilmedi');assert.equal(r.mode,'invalid');assert.equal(r.sent,0,'teklif gitmedi');assert.ok(r.auto);
    await tap('#cargoPickAuto');const a=await page.evaluate(()=>({mode:document.getElementById('cargoPortMode').dataset.mode,dst:document.getElementById('cargoTarget').value}));
    await page.evaluate(t2=>{G.sys[t2].planets[0].col.b.liman=1;},F.t2);
    assert.equal(a.mode,'auto');assert.notEqual(a.dst,'');return {invalid:r,auto:a};});

  await test(view+' L8 çizim bütçesi: kadraj dışı aday çizilmez, kip kapalı 0, kare başına rota sorgusu 0',async()=>{
    await closeAll();await page.evaluate(o=>UI.act('commerceNew',o),F.o);await tap('#cargoPickSource');
    const r=await page.evaluate(async([s2])=>{const c=window.__lhs.n;const all=PortPick.role().length;const frames=[];const s=G.sys[s2];
      View.cam.z=1.9;View.cam.x=s.x;View.cam.y=s.y;const r0={...c};await new Promise(res=>{let k=0;const f=()=>{frames.push(PortPick.drawn);if(++k<30)requestAnimationFrame(f);else res();};requestAnimationFrame(f);});
      const q={route:(c['C.route']||0)-(r0['C.route']||0),preview:(c['C.preview']||0)-(r0['C.preview']||0),plan:(c['C.freightPlan']||0)-(r0['C.freightPlan']||0)};
      PortPick.cancel(null,false);const off=[];await new Promise(res=>{let k=0;const f=()=>{off.push(PortPick.drawn);if(++k<10)requestAnimationFrame(f);else res();};requestAnimationFrame(f);});
      return {all,zoomedMax:Math.max(...frames),zoomedMin:Math.min(...frames),q,off:Math.max(...off)};},[F.s2]);
    assert.ok(r.zoomedMax<r.all,'yakın zoom kadraj dışını atladı: '+JSON.stringify(r));assert.equal(r.off,0);assert.deepEqual(r.q,{route:0,preview:0,plan:0},'kare başına rota / önizleme yok');return r;});

  await test(view+' L9 oyun hızı: duraklatılmış oyunda masadan seçim başlat / VAZGEÇ hız 0 kalır; açık formdan seçim oyuncunun önceki hızına döner (otomatik hız oynaması yok)',async()=>{
    await closeAll();await page.evaluate(()=>UI.setSpeed(0));
    await page.evaluate(o=>{UI.openDeal(o);UI.deal.give=[{t:'cargo',r:'min',v:30}];UI.deal.want=[];UI.deal.cargoMode=true;UI.drawDeal();},F.o);
    await tap('#diploPane .ppDeal[data-side="give"] [data-x="give:source"]');const a=await page.evaluate(()=>({pick:!!PortPick.s,speed:G.speed}));
    await tap('#ppCancel');const b=await page.evaluate(()=>({pick:!!PortPick.s,speed:G.speed}));
    await closeAll();await page.evaluate(()=>UI.setSpeed(0));await page.evaluate(()=>{PortPick.start('perf',{partner:G.emps.find(x=>x.id!==0&&!x.dead&&!x.wild&&G.p.contact[x.id]).id,back(){}});});
    const c=await page.evaluate(()=>{const r={pick:!!PortPick.s,speed:G.speed};PortPick.cancel(null,false);r.after=G.speed;return r;});
    await closeAll();await page.evaluate(()=>UI.setSpeed(2));await page.evaluate(o=>UI.act('commerceNew',o),F.o);const formSpeed=await page.evaluate(()=>G.speed);
    await tap('#cargoPickSource');const d=await page.evaluate(()=>({pick:!!PortPick.s,speed:G.speed}));await tap('#ppCancel');
    await page.evaluate(()=>{UI.closeModal();UI.setSpeed(0);});
    assert.ok(a.pick&&b.speed===0&&a.speed===0,'masa: '+JSON.stringify({a,b}));assert.ok(c.pick&&c.speed===0&&c.after===0,'pencere yokken: '+JSON.stringify(c));
    assert.ok(d.pick&&d.speed===2,'formdan: '+JSON.stringify({formSpeed,d}));return {a,b,c,formSpeed,d};});

  M.errors=errors.slice(0,20);if(errors.length)console.log(view+' sayfa hataları: '+errors.slice(0,5).join(' | '));
  await ctx.close();}
 }finally{await browser.close();srv.close();}
 fs.writeFileSync(path.join(out,'sonuc.json'),JSON.stringify({pass,fail,notRun,results,metrics},null,1));
 console.log('GEÇEN: '+pass+' KALAN: '+fail+' NOT RUN: '+notRun);process.exit(fail?1:0);
})();
