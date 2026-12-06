'use strict';
/* TİCARET-MENZİL-3TEN5E.0 — tek oyunculu gerçek Chromium, dokunmatik (isMobile + hasTouch), yatay 800×360 / 844×390 / 915×412.
   Fikstür: canlı oyunda yalıtılmış 10 sistemlik zincir (diğer hatlardan koparılmış). Oyuncu limanı zincirin başında (c0).
   Gerçek YENİ KAYNAK SÖZLEŞMESİ penceresi (UI.act('commerceNew')) açılır, çıkış / varış seçimi gerçek <select> değişimiyle yapılır;
   pencerenin yazdığı #cargoReason kodu, aynı sayfadaki Commerce.preview sonucuyla ve beklenen menzil kuralıyla karşılaştırılır.
   R3/R4/R5/R6  AI ortak Y'nin limanı c3/c4/c5/c6: L=Commerce.hopLimit (aday 5, PR #96 3). k ≤ L → "Hat açık"; k > L → supplyHops.
               Açık hatlarda TEKLİF dokunuşu → AI kabul → sözleşme → konvoy rotası k sıçrama, ikmalsiz, varışta tek teslim.
   T9         Y limanı c9, D'nin (ikinci insan sahip, __mpHumanVoter) limanı c5: aday "Gereken transit izni" (5+4) → GEREKEN LİMAN
               İZİNLERİNİ 5 yıl seçimi → Talepleri gönder (dokunuş) → D onayı → iki yön açık; PR #96'da supplyHops (5 > 3, 4 > 3).
   Taşma: pencerede yatay kaydırma / ekran dışı düğme yok. */
const path=require('path'),fs=require('fs'),assert=require('assert/strict');
const {chromium}=require(require.resolve('playwright',{paths:[path.join(__dirname,'node_modules'),__dirname]}));
const root=path.resolve(process.env.STARS_ROOT||path.join(__dirname,'..')),out=path.resolve(process.env.STARS_OUTPUT||path.join(__dirname,'../reports/codex/evidence/ticaret-menzil-3ten5e0/browser-sp'));fs.mkdirSync(out,{recursive:true});
const VIEWS=(process.env.SP_VIEWS||'800x360,844x390,915x412').split(',');
const results=[];let pass=0,fail=0;
async function test(name,fn){try{const r=await fn();results.push({name,status:'PASS',...(r||{})});pass++;console.log('PASS '+name);}catch(e){results.push({name,status:'FAIL',error:String(e&&e.stack||e).slice(0,1500)});fail++;console.log('FAIL '+name+'\n'+String(e&&e.message||e).slice(0,400));}}
(async()=>{
 const http=require('http'),srv=http.createServer((q,r)=>{const u=decodeURIComponent(new URL(q.url,'http://x').pathname),f=path.join(root,u==='/'?'index.html':u.replace(/^\/+/,''));if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return;}
   const t={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.css':'text/css'}[path.extname(f)]||'application/octet-stream';r.writeHead(200,{'Content-Type':t});fs.createReadStream(f).pipe(r);});
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+srv.address().port+'/';
 const browser=await chromium.launch({executablePath:process.env.STARS_CHROMIUM_PATH||undefined,args:['--no-sandbox','--disable-gpu']});
 try{for(const view of VIEWS){const [w,hh]=view.split('x').map(Number);
  const ctx=await browser.newContext({viewport:{width:w,height:hh},isMobile:true,hasTouch:true,deviceScaleFactor:1});const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  const tap=async sel=>{const l=page.locator(sel).first();await l.scrollIntoViewIfNeeded();const b=await l.boundingBox();if(!b)throw Error('görünmüyor: '+sel);
    const hit=await page.evaluate(([x,y,sel])=>{const el=document.elementFromPoint(x,y),t=document.querySelector(sel);return !!(el&&t&&(el===t||t.contains(el)));},[b.x+b.width/2,b.y+b.height/2,sel]);
    if(!hit)throw Error('dokunma noktası başka öğede: '+sel);await page.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);await page.waitForTimeout(220);};
  const closeAll=()=>page.evaluate(()=>{try{UI.act('closeDiplo');}catch{}for(let i=0;i<6&&!document.getElementById('modal').classList.contains('hidden');i++){if(document.querySelector('#modal [data-a="advClose"]'))UI.act('advClose');else UI.closeModal();}UI.setSpeed(0);});
  const overflow=()=>page.evaluate(()=>{const m=document.querySelector('#modal .mbox'),r=m.getBoundingClientRect();
    const off=[...m.querySelectorAll('button,input,select')].filter(e=>{const b=e.getBoundingClientRect();return b.width>0&&(b.right>window.innerWidth+1||b.left<-1);}).map(e=>e.dataset.a||e.id);
    return {boxW:Math.round(r.width),vw:window.innerWidth,hScroll:m.scrollWidth>m.clientWidth+2||document.documentElement.scrollWidth>window.innerWidth+2,offscreen:off};});
  await page.goto(url);await page.evaluate(()=>{try{localStorage.clear();}catch{}resetSetupNaming();leaveTitle('setup');Object.assign(CFG,{seed:22,size:'orta',aiCount:5,pirates:false});safeRenderSetup();startGame();});
  await page.waitForFunction(()=>typeof G!=='undefined'&&G.p&&!document.getElementById('game').classList.contains('hidden'),undefined,{timeout:60000});
  await page.waitForFunction(()=>!!document.querySelector('#modal [data-a="advClose"]'),undefined,{timeout:5000}).catch(()=>{});await closeAll();
  const L=await page.evaluate(()=>{const ais=G.emps.filter(o=>o.ai&&!o.dead&&!o.wild),Y=ais[0],D=ais[1],P=G.p;window.FX={Y:Y.id,D:D.id};window.__mpHumanVoter=id=>id===D.id;
    for(const a of G.emps)for(const b of G.emps)if(a!==b){a.contact[b.id]=true;a.war[b.id]=false;a.rel[b.id]=80;(a.intel||={})[b.id]=3;(a.mem||={})[b.id]=[{v:80,d:G.day,k:'t'}];}
    for(const e of G.emps)for(const k of ['min','ene','ala','etk'])e.res[k]=Math.max(e.res[k],600);
    const tpl=JSON.parse(JSON.stringify(G.sys.flatMap(s=>s.planets).find(p=>p.col).col));
    const free=G.sys.filter(s=>s.planets.length&&!s.planets.some(p=>p.col)&&s.owner<0).slice(0,10);const ids=new Set(free.map(s=>s.id));for(const s of G.sys)s.lanes=s.lanes.filter(x=>!ids.has(x));
    const h=G.sys[P.home];free.forEach((s,i)=>{s.lanes=[];s.x=h.x+40+i*30;s.y=h.y+60;s.cr=0;s.seen=G.emps.map(e=>e.id);s.surv=s.seen.slice();});for(let i=0;i<9;i++){free[i].lanes.push(free[i+1].id);free[i+1].lanes.push(free[i].id);}
    window.FX.chain=free.map(s=>s.id);window.FX.tpl=tpl;
    window.FX.port=(e,s)=>{const p=s.planets[0];p.owner=e.id;p.col=JSON.parse(JSON.stringify(tpl));p.col.e=e.id;p.col.b={liman:1};p.col.pop=120;p.col.q=[];e.colonies.push({s:s.id,p:0});s.owner=e.id;};
    window.FX.unport=s=>{const p=s.planets[0];if(!p.col)return;const e=G.emps[p.owner];e.colonies=e.colonies.filter(c=>c.s!==s.id);p.col=null;p.owner=-1;s.owner=-1;};
    window.FX.reset=()=>{for(const id of FX.chain.slice(1))FX.unport(G.sys[id]);for(const c of G.commerce.contracts)if(!Commerce.closed(c)&&[c.a,c.b].includes(0))c.status='cancelled';
      G.commerce.convoys=G.commerce.convoys.filter(v=>v.e!==0&&v.to!==0);for(const e of G.emps){e.aiTalk={};if(e.portTransit){delete e.portTransit[0];delete e.portTransit[FX.Y];}}};
    FX.port(P,free[0]);const Yv=G.emps[FX.Y];Yv.res.min=600;Yv.inc={min:12,ene:-6,yiy:1,ala:1,tuk:1};Yv.res.ene=10;(P.pact||={})[Yv.id]=(Yv.pact||={})[0]=true;
    updateVision();Commerce.state();G.inbox=[];UI.drawInbox();return Commerce.hopLimit||3;});
  /* Gerçek form: ortak Y, çıkış c0, varış c[k]; gerçek <select> change olayları. */
  const form=async (k,mid)=>{await closeAll();await page.evaluate(([k,mid])=>{FX.reset();FX.port(G.emps[FX.Y],G.sys[FX.chain[k]]);if(mid!==undefined)FX.port(G.emps[FX.D],G.sys[FX.chain[mid]]);updateVision();UI.act('commerceNew',String(FX.Y));},[k,mid]);await page.waitForTimeout(250);
    await page.evaluate(k=>{const s=document.getElementById('cargoSource'),t=document.getElementById('cargoTarget');
      if(![...s.options].some(o=>+o.value===FX.chain[0]))throw Error('çıkış seçeneği yok');if(![...t.options].some(o=>+o.value===FX.chain[k]))throw Error('varış seçeneği yok');
      s.value=String(FX.chain[0]);s.dispatchEvent(new Event('change'));t.value=String(FX.chain[k]);t.dispatchEvent(new Event('change'));},k);
    await page.waitForFunction(()=>{const b=document.getElementById('cargoReason');return b&&b.textContent!=='Rota denetleniyor…';},undefined,{timeout:8000});
    return page.evaluate(k=>{const box=document.getElementById('cargoReason'),volA=+document.getElementById('cargoGiveN').value,volB=+document.getElementById('cargoWantN').value,every=+document.getElementById('cargoEvery').value;
      const p=Commerce.preview(G.p,G.emps[FX.Y],FX.chain[0],FX.chain[k],volA,volB,every);
      return {code:box.dataset.code,text:box.textContent,preview:{code:p.code,why:p.why,stops:p.stops.map(s=>s.id),days:p.days},askShown:!document.getElementById('cargoPermit').hidden};},k);};
  for(const k of [3,4,5,6]){
   await test(view+' R'+k+' gerçek sözleşme penceresi: c0 → c'+k+' ('+k+' sıçrama); kod = Commerce.preview = menzil kuralı (L='+L+')',async()=>{
    const r=await form(k);const want=k<=L?'open':'supplyHops';
    assert.equal(r.code,r.preview.code,'pencere ↔ önizleme');assert.equal(r.code,want,JSON.stringify(r));
    if(want==='supplyHops')assert.match(r.text,new RegExp((L===5?'beş':'üç')+' sıçrama'));
    const ov=await overflow();assert.equal(ov.hScroll,false);assert.deepEqual(ov.offscreen,[]);
    await page.screenshot({path:path.join(out,view+'-r'+k+'-form.png')});
    if(want!=='open')return {r,ov};
    await page.evaluate(()=>{const g=document.getElementById('cargoGive'),wn=document.getElementById('cargoWant');g.value='ene';wn.value='min';document.getElementById('cargoGiveN').value='8';document.getElementById('cargoWantN').value='2';});
    await tap('#modal [data-a="commercePropose"]');await page.waitForTimeout(300);
    const deal=await page.evaluate(k=>{const c=G.commerce.contracts.find(c=>!Commerce.closed(c)&&[c.a,c.b].includes(0)&&[c.a,c.b].includes(FX.Y));return c?{id:c.id}:{msg:document.getElementById('cargoReason')?.textContent};},k);
    assert.ok(deal.id!==undefined,'AI teklifi kabul etmedi: '+deal.msg);
    await closeAll();
    const conv=await page.evaluate(k=>{const before=G.emps[FX.Y].res.ene;let v=null,got=null;
      for(let i=0;i<400&&!got;i++){G.day+=.5;Commerce.tick(.5);v=v||G.commerce.convoys.find(c=>c.e===0&&c.to===FX.Y);if(v&&v.status==='delivered')got={day:G.day};}
      v=v&&G.commerce.convoys.find(c=>c.id===v.id);
      return v?{route:v.route,hops:v.route.length-1,status:v.status,amount:v.amount,stops:Commerce.stops(G.emps[0],v.route).length,got,deliveries:G.commerce.convoys.filter(c=>c.e===0&&c.to===FX.Y&&c.status==='delivered').length}:null;},k);
    assert.ok(conv,'konvoy çıkmadı');assert.equal(conv.hops,k,'konvoy rotası '+k+' sıçrama');assert.deepEqual(conv.route,await page.evaluate(k=>FX.chain.slice(0,k+1),k));
    assert.equal(conv.status,'delivered',JSON.stringify(conv));assert.equal(conv.deliveries,1,'tek teslim');
    return {r,ov,conv};});
  }
  await test(view+' T9 c0 → c9, D limanı c5 (5+4): '+(L>=5?'"Gereken transit izni" → 5 yıl seçimi → Talepleri gönder (dokunuş) → D onayı → iki yön açık':'PR #96: supplyHops'),async()=>{
    const r=await form(9,5);
    assert.equal(r.code,r.preview.code,'pencere ↔ önizleme');
    if(L<5){assert.equal(r.code,'supplyHops',JSON.stringify(r));await page.evaluate(()=>FX.unport(G.sys[FX.chain[5]]));return {r};}
    assert.equal(r.code,'permitNeeded',JSON.stringify(r));assert.match(r.text,/İki yön için ticari liman izni gerekli/);assert.equal(r.askShown,true);
    assert.deepEqual(r.preview.stops,await page.evaluate(()=>[FX.chain[0],FX.chain[5],FX.chain[9]]));
    const ov=await overflow();assert.equal(ov.hScroll,false);assert.deepEqual(ov.offscreen,[]);await page.screenshot({path:path.join(out,view+'-t9-izin.png')});
    const etk0=await page.evaluate(()=>G.p.res.etk);await page.evaluate(()=>{const t=document.getElementById('cargoPermitTerm');t.value='five';t.dispatchEvent(new Event('change',{bubbles:true}));});
    assert.equal(await page.evaluate(()=>document.getElementById('cargoTransitAsk').disabled),false,'süre seçilince düğme etkin');await tap('#cargoTransitAsk');
    const tx=await page.evaluate(()=>{const t=(G.commerce.transit||[]).at(-1);if(!t)throw Error('talep açılmadı: '+document.getElementById('cargoReason')?.textContent+' disabled='+document.getElementById('cargoTransitAsk')?.disabled);return {id:t.id,by:t.by,st:t.st,legs:t.legs.map(l=>l.o+':'+l.c),term:t.term};});
    assert.equal(tx.by,0);assert.equal(tx.term,'five');assert.equal(tx.st,'pending');assert.equal(await page.evaluate(()=>G.p.res.etk),etk0,'onaydan önce ödeme yok');
    const v=await page.evaluate(id=>Commerce.transitVote(G.emps[FX.D],id,true),tx.id);assert.equal(v.st,'committed',JSON.stringify(v));
    const open=await page.evaluate(()=>({f:Commerce.route(G.p,G.emps[FX.Y],FX.chain[0],FX.chain[9]),b:Commerce.route(G.emps[FX.Y],G.p,FX.chain[9],FX.chain[0])}));
    assert.ok(open.f&&open.b,'iki yön açık');assert.equal(open.f.length-1,9);
    await page.evaluate(()=>{const D=G.emps[FX.D];for(const id of [0,FX.Y])delete D.portTransit?.[id];FX.unport(G.sys[FX.chain[5]]);});await closeAll();
    return {r,ov,tx,legs:tx.legs};});
  if(errors.length)results.push({name:view+' sayfa hataları',status:'INFO',errors:errors.slice(0,5)});await ctx.close();}
 }finally{await browser.close();srv.close();fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({root,results},null,1));console.log(`GEÇEN: ${pass} KALAN: ${fail}`);process.exitCode=fail?1:0;}
})();
