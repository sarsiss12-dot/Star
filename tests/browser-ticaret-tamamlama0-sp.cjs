'use strict';
/* TİCARET-TAMAMLAMA.0 Faz D — tek oyunculu gerçek Chromium, dokunmatik (isMobile + hasTouch), yatay 800×360 / 844×390 / 901×411.
   STARS_ROOT=<kök> ile eski sürüm aynı vakalarla koşar (p50'de −100 / +100 / MAKS / 25 yok → U1 FAIL beklenir).
   U1 Müzakere masası miktar penceresi: yalnız gerçek dokunuşla (klavye açılmadan) +100, +10, −10, MAKS, 25 hazır değeri → TASLAĞA EKLE; taşma yok.
   U2 Kaynak sözleşmesi formu: gönderilen miktar +100, sefer sıklığı +30, süre +12 adım düğmeleri (klavyesiz); rota önizlemesi; TEKLİF ET / VAZGEÇ görünür; taşma yok.
   U1/U5 TİCARET-SAHA-MP-TAMAMLAMA.0'da P59 R1 (normal mal fiziksel kargo) ve c10bff2c (transit süresi 5 yıl / Süresiz) kanonik kurallarına göre güncellendi.
   U3 Teklif gerçek dokunuşla gönderilir → sözleşme (ya da açık ret nedeni); sözleşme varsa konvoy listesinden KONVOYU BUL ile haritada seçilir. */
const path=require('path'),fs=require('fs'),assert=require('assert/strict');
const {chromium}=require(require.resolve('playwright',{paths:[path.join(__dirname,'node_modules'),__dirname]}));
const root=path.resolve(process.env.STARS_ROOT||path.join(__dirname,'..')),out=path.resolve(process.env.STARS_OUTPUT||path.join(__dirname,'../reports/claude/evidence/ticaret-tamamlama0/browser-sp'));fs.mkdirSync(out,{recursive:true});
const Commerce_closed=st=>['cancelled','expired','blocked'].includes(st);
const VIEWS=(process.env.SP_VIEWS||'800x360,844x390,901x411').split(',');
const results=[];let pass=0,fail=0;
async function test(name,fn){try{const r=await fn();results.push({name,status:'PASS',...(r||{})});pass++;console.log('PASS '+name);}catch(e){results.push({name,status:'FAIL',error:String(e&&e.stack||e).slice(0,1500)});fail++;console.log('FAIL '+name+'\n'+String(e&&e.message||e).slice(0,400));}}
(async()=>{
 const http=require('http'),srv=http.createServer((q,r)=>{const u=decodeURIComponent(new URL(q.url,'http://x').pathname),f=path.join(root,u==='/'?'index.html':u.replace(/^\/+/,''));if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return;}
   const t={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.css':'text/css'}[path.extname(f)]||'application/octet-stream';r.writeHead(200,{'Content-Type':t});fs.createReadStream(f).pipe(r);});
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+srv.address().port+'/';
 const browser=await chromium.launch({executablePath:process.env.STARS_CHROMIUM_PATH||undefined,args:['--no-sandbox','--disable-gpu']});
 try{for(const view of VIEWS){const [w,hh]=view.split('x').map(Number);
  const ctx=await browser.newContext({viewport:{width:w,height:hh},isMobile:true,hasTouch:true,deviceScaleFactor:+(process.env.SP_DPR||1)});const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  /* TİCARET-SAHA-MP-TAMAMLAMA.0: hedefi taşıyan panel kayarak açılıyorsa (#diploPane slideR .2s) animasyon bitene dek bekle; sabit 250 ms beklemesi
     yük altında animasyonun ilk karesi gecikince düğmeyi ekran dışında (x<0) ölçüyordu — K0'da da (regresyon/tekrar). Dokunma noktası denetimi aynen. */
  const settledAnim=sel=>page.waitForFunction(sel=>{const t=document.querySelector(sel);return !!t&&!document.getAnimations().some(a=>a.playState==='running'&&a.effect&&a.effect.target&&a.effect.target.contains&&a.effect.target.contains(t));},sel,{timeout:3000,polling:'raf'}).catch(()=>{});
  const tap=async sel=>{await settledAnim(sel);const l=page.locator(sel).first();await l.scrollIntoViewIfNeeded();const b=await l.boundingBox();if(!b)throw Error('görünmüyor: '+sel);
    const hit=await page.evaluate(([x,y,sel])=>{const el=document.elementFromPoint(x,y),t=document.querySelector(sel);if(el&&t&&(el===t||t.contains(el)))return true;
      /* tanı: noktadaki öğe ve üst zinciri (beklenti değişmedi) */const d=[];for(let n=el;n&&d.length<5;n=n.parentElement)d.push(n.tagName.toLowerCase()+(n.id?'#'+n.id:'')+(n.className&&typeof n.className==='string'?'.'+n.className.trim().split(/\s+/).join('.'):''));
      const r=t&&t.getBoundingClientRect(),an=t?[...document.getAnimations()].map(a=>(a.effect&&a.effect.target&&(a.effect.target.id||a.effect.target.className))+':'+a.playState).slice(0,4):[];return (d.join(' < ')||'yok')+' · nokta '+Math.round(x)+','+Math.round(y)+' · görünüm '+innerWidth+'x'+innerHeight+' · şimdiki rect '+(r?[r.x,r.y,r.width,r.height].map(Math.round).join(','):'yok')+' · animasyon '+(an.join(';')||'yok');},[b.x+b.width/2,b.y+b.height/2,sel]);
    if(hit!==true)throw Error('dokunma noktası başka öğede: '+sel+' · noktadaki: '+hit);await page.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);await page.waitForTimeout(200);};
  const closeAll=()=>page.evaluate(()=>{for(let i=0;i<6&&!document.getElementById('modal').classList.contains('hidden');i++){if(document.querySelector('#modal [data-a="advClose"]'))UI.act('advClose');else UI.closeModal();}UI.setSpeed(0);});
  const overflow=()=>page.evaluate(()=>{const m=document.querySelector('#modal .mbox'),r=m.getBoundingClientRect();
    const out=[...m.querySelectorAll('button,input,select')].filter(e=>{const b=e.getBoundingClientRect();return b.width>0&&(b.right>window.innerWidth+1||b.left<-1);}).map(e=>e.dataset.a||e.id);
    return {boxW:Math.round(r.width),vw:window.innerWidth,hScroll:m.scrollWidth>m.clientWidth+2||document.documentElement.scrollWidth>window.innerWidth+2,offscreen:out};});
  const kb=()=>page.evaluate(()=>{const a=document.activeElement;return !!(a&&/INPUT|TEXTAREA/.test(a.tagName));});
  await page.goto(url);await page.evaluate(()=>{try{localStorage.clear();}catch{}resetSetupNaming();leaveTitle('setup');Object.assign(CFG,{seed:22,size:'orta',aiCount:5,pirates:false});safeRenderSetup();startGame();});
  await page.waitForFunction(()=>typeof G!=='undefined'&&G.p&&!document.getElementById('game').classList.contains('hidden'),undefined,{timeout:60000});
  await page.waitForFunction(()=>!!document.querySelector('#modal [data-a="advClose"]'),undefined,{timeout:5000}).catch(()=>{});await closeAll();
  const fx=await page.evaluate(()=>{const E=G.p,O=G.emps.find(o=>o.ai&&!o.dead&&!o.wild);const h=G.sys[E.home];
    for(const [x,y] of [[E,O],[O,E]]){x.contact[y.id]=true;x.war[y.id]=false;x.rel[y.id]=80;(x.intel||={})[y.id]=3;(x.pact||={})[y.id]=true;}
    const hc=h.planets.find(p=>p.col&&p.owner===E.id).col;hc.b.liman=1;hc.pop=Math.max(hc.pop,120);E.res.min=3000;E.res.ene=3000;E.res.etk=3000;
    const n=h.lanes.map(i=>G.sys[i]).find(s=>s.owner<0&&s.planets.length&&!s.planets.some(p=>p.col));const pl=n.planets[0];pl.owner=O.id;pl.col=JSON.parse(JSON.stringify(hc));pl.col.e=O.id;pl.col.b={liman:1};pl.col.pop=120;pl.col.q=[];O.colonies.push({s:n.id,p:0});n.owner=O.id;
    for(const s of [h,n])for(const id of [E.id,O.id])if(!s.seen.includes(id))s.seen.push(id);O.res.min=10;O.inc={...(O.inc||{}),min:-6};O.res.ene=3000;
    updateVision();Commerce.state();return {O:O.id,port:n.id,home:h.id};});
  await test(view+' U1 miktar penceresi: yalnız dokunuşla +100 / +10 / −10 / MAKS / 25 → TASLAĞA EKLE; klavye yok, taşma yok',async()=>{
    await page.evaluate(o=>{UI.forgetDeal?.(o);UI.openDeal(o);UI.dealAmount(UI.deal,'give','res','min');},fx.O);
    const seq=[];const val=()=>page.evaluate(()=>+document.getElementById('dealAmountInput').value);
    await tap('#modal [data-a="amountUp100"]');seq.push(await val());await tap('#modal [data-a="amountUp"]');seq.push(await val());await tap('#modal [data-a="amountDown"]');seq.push(await val());
    await tap('#modal [data-a="amountMax"]');seq.push(await val());await tap('#modal [data-a="amountPreset"][data-x="25"]');seq.push(await val());
    const ov=await overflow(),keyboard=await kb();await page.screenshot({path:path.join(out,view+'-u1-miktar.png')});
    await tap('#modal [data-a="amountApply"]');
    /* TİCARET-SAHA-MP-TAMAMLAMA.0 (bilinçli güncelleme): P59-BORSA-İLAN.0 R1 kanonik kuralı — siyasi yükümlülük (DEAL_POLITICAL_KINDS) yoksa normal mal
       devletler arası yalnız fiziksel kargoyla el değiştirir; drawDeal taslaktaki {t:'res'} maddesini {t:'cargo'} yapar. Eski beklenti (t:'res') p58 öncesi anlıktı.
       Pozitif: 25 mineral taslakta FİZİKSEL KARGO; negatif: aynı madde anlık 'res' olarak zorlanırsa kanonik teklif kapısı (dealQuote) R1 gerekçesiyle reddeder. */
    const item=await page.evaluate(()=>{const d=UI.deal,it=d.give.find(i=>i.r==='min');const mode=document.querySelector('#diploPane .dealCargoMode')?.dataset.mode||null;
      const q=dealQuote({from:0,to:d.to,give:[{t:'res',r:'min',v:25}],want:[]});return {it:it&&{t:it.t,r:it.r,v:it.v},mode,instantOk:!!q.ok,instantWhy:(q.reasons||[]).join(' | ')};});
    assert.deepEqual(seq,[110,120,110,3000,25],'adımlar '+JSON.stringify(seq));assert.equal(keyboard,false,'klavye (odak) açılmadı');
    assert.equal(ov.hScroll,false,'yatay kaydırma yok '+JSON.stringify(ov));assert.deepEqual(ov.offscreen,[],'ekran dışı düğme yok');
    assert.deepEqual(item.it,{t:'cargo',r:'min',v:25},'taslakta 25 mineral fiziksel kargo '+JSON.stringify(item));assert.equal(item.mode,'cargo','masada teslim yöntemi Fiziksel Kargo');
    assert.equal(item.instantOk,false,'anlık normal mal reddedilir');assert.match(item.instantWhy,/Normal kaynak anlık aktarılamaz/);
    await page.evaluate(()=>{UI.act('closeDiplo');});await closeAll();return {seq,ov,item};});
  let signed=false;
  await test(view+' U2 kaynak sözleşmesi formu: +100 miktar, +30 sıklık, +12 süre (klavyesiz); rota önizlemesi; TEKLİF ET / VAZGEÇ görünür, taşma yok',async()=>{
    await page.evaluate(o=>UI.act('commerceNew',o),fx.O);await page.waitForTimeout(300);
    const stepAfter=(id,label)=>`#modal #${id} ~ .qtySteps .qtyStep[aria-label="${label}"], #modal #${id} + .qtySteps .qtyStep[aria-label="${label}"]`;
    const g0=await page.evaluate(()=>[+cargoGiveN.value,+cargoEvery.value,+cargoMonths.value]);
    await tap(stepAfter('cargoGiveN','+100'));await tap(stepAfter('cargoEvery','+30'));await tap(stepAfter('cargoMonths','+12'));
    const g1=await page.evaluate(()=>[+cargoGiveN.value,+cargoEvery.value,+cargoMonths.value]);const reason=await page.evaluate(()=>document.getElementById('cargoReason').textContent);
    const ov=await overflow(),keyboard=await kb();
    const btns=await page.evaluate(()=>['commercePropose','commerce'].map(a=>{const b=document.querySelector('#modal [data-a="'+a+'"]');if(!b)return null;b.scrollIntoView({block:'nearest'});const r=b.getBoundingClientRect();return r.bottom<=window.innerHeight+1&&r.top>=-1&&r.width>0;}));
    await page.screenshot({path:path.join(out,view+'-u2-form.png')});
    assert.deepEqual(g1,[g0[0]+100,g0[1]+30,g0[2]+12],'adımlar '+JSON.stringify({g0,g1}));assert.equal(keyboard,false,'klavye yok');
    assert.ok(/Hat açık/.test(reason),'rota önizlemesi: '+reason);assert.deepEqual(btns,[true,true],'TEKLİF ET / VAZGEÇ erişilebilir');assert.equal(ov.hScroll,false,'yatay kaydırma yok '+JSON.stringify(ov));
    return {g0,g1,reason,ov};});
  await test(view+' U3 TEKLİF ET (dokunuş) → sözleşme ya da açık ret nedeni; sözleşmede konvoy listesinden KONVOYU BUL haritada seçer',async()=>{
    await tap('#modal [data-a="commercePropose"]');await page.waitForTimeout(300);
    const r=await page.evaluate(o=>({n:Commerce.state().contracts.filter(c=>[c.a,c.b].includes(o)&&!Commerce.closed(c)).length,reason:document.getElementById('cargoReason')?.textContent||''}),fx.O);
    signed=r.n>0;let located=null;
    if(signed){await page.evaluate(()=>{for(let i=0;i<20;i++){G.day+=1;dailyTick(1);}});await closeAll();await page.evaluate(()=>UI.act('commerceConvoys'));await page.waitForTimeout(300);
      await page.screenshot({path:path.join(out,view+'-u3-konvoylar.png')});
      if(await page.locator('#modal [data-a="commerceLocate"]').count()){await tap('#modal [data-a="commerceLocate"]');located=await page.evaluate(()=>({sel:CommerceUI.selected,modal:!document.getElementById('modal').classList.contains('hidden')}));}}
    assert.ok(signed||r.reason.length>3,'sözleşme ya da açık neden '+JSON.stringify(r));if(signed)assert.ok(located&&located.sel!==null&&!located.modal,'konvoy haritada seçildi '+JSON.stringify(located));
    await closeAll();return {...r,signed,located};});
  await test(view+' U4 sözleşme listesinden İPTAL (dokunuş) → yeni yükleme yok, yoldaki kargo çift teslim edilmez',async()=>{
    const st0=await page.evaluate(o=>{const c=Commerce.state().contracts.find(c=>!Commerce.closed(c)&&[c.a,c.b].includes(o));return c?{id:c.id,conv:Commerce.state().convoys.filter(v=>v.contract===c.id).length}:null;},fx.O);
    if(!st0)return {skip:'sözleşme yok (U3 imzalamadı)'};
    await closeAll();await page.evaluate(()=>UI.act('commerce'));await page.waitForTimeout(300);
    const sel='#modal [data-a="commerceCancel"][data-x="'+st0.id+'"]';await tap(sel);
    const r=await page.evaluate(id=>{const c=Commerce.state().contracts.find(c=>c.id===id);const conv0=Commerce.state().convoys.filter(v=>v.contract===id).length;
      const recv0=Commerce.state().convoys.filter(v=>v.contract===id&&v.status==='delivered').map(v=>v.id);for(let i=0;i<400;i++){G.day+=1;dailyTick(1);}
      const conv=Commerce.state().convoys.filter(v=>v.contract===id);return {contractStatus:c.status,conv0,conv1:conv.length,receipts:conv.filter(v=>v.status==='delivered').map(v=>[v.id,v.receipt])};},st0.id);
    await closeAll();
    assert.ok(Commerce_closed(r.contractStatus),'sözleşme kapandı '+r.contractStatus);assert.equal(r.conv1,r.conv0,'iptalden sonra yeni sefer yok '+JSON.stringify(r));
    assert.ok(r.receipts.every(([id,rc])=>id===rc),'her konvoy tek makbuz');return r;});
  /* TİCARET-SAHA-MP-TAMAMLAMA.0 (bilinçli güncelleme): c10bff2c "onaylı transit süreleri" kanonik kuralı — masada Transit İzni maddesi eklenince
     süre seçimi (5 oyun yılı = 1.800 gün / Süresiz) zorunlu; 360 günlük madde artık sunulmuyor. Eski test süre penceresi açıkken TEKLİFİ SUN'a dokunuyordu
     (dokunma noktası #modal). Pozitif: 5 yıl → bitiş G.day+1.800 yalnız o devlete; Süresiz → PORT_TRANSIT_PERMANENT. Negatif: Vazgeç → madde yok, TEKLİFİ SUN pasif. */
  await test(view+' U5 oyuncu AI\'ya müzakere masasından Transit İzni verir (dokunuş) → süre seçimi zorunlu; 5 yıl = +1.800 gün, yalnız o devlet; Vazgeç → madde yok',async()=>{
    await closeAll();await page.evaluate(o=>{delete G.p.portTransit?.[o];UI.forgetDeal?.(o);UI.openDeal(o);},fx.O);await page.waitForTimeout(250);
    await tap('[data-a="dealAdd"][data-x="give:portTransit"]');
    const pick=await page.evaluate(()=>({hd:document.querySelector('#modal .mhd')?.textContent,opts:[...document.querySelectorAll('#modal [data-a="pickOne"]')].map(b=>b.textContent.trim())}));
    await tap('#modal [data-a="closem"]');const neg=await page.evaluate(()=>({give:UI.deal.give.slice(),send:document.querySelector('[data-a="dealSend"]')?.disabled}));
    await tap('[data-a="dealAdd"][data-x="give:portTransit"]');await tap('#modal [data-a="pickOne"][data-x="0"]');
    const item=await page.evaluate(()=>UI.deal.give.find(i=>i.t==='portTransit'));const day=await page.evaluate(()=>G.day);
    await tap('[data-a="dealSend"]');await page.waitForTimeout(400);
    const r=await page.evaluate(o=>({until:G.p.portTransit?.[o],day:G.day,others:Object.keys(G.p.portTransit||{}).filter(k=>+k!==o).length,msg:UI.dealMsg||''}),fx.O);
    await page.screenshot({path:path.join(out,view+'-u5-transit.png')});await page.evaluate(()=>{try{UI.act('closeDiplo');}catch{}});await closeAll();
    assert.equal(pick.hd,'Ticari transit süresi');assert.deepEqual(pick.opts,['5 oyun yılı (1.800 gün)','Süresiz (iptal edilebilir)']);
    assert.deepEqual(neg.give,[],'Vazgeç → madde yok');assert.equal(neg.send,true,'boş masada TEKLİFİ SUN pasif');
    assert.deepEqual(item,{t:'portTransit',term:'five'});
    assert.equal(r.until,day+1800,'izin verildi, bitiş +1.800 '+JSON.stringify(r));assert.equal(r.others,0,'başka devlete izin yok');
    const perm=await page.evaluate(o=>{delete G.p.portTransit[o];UI.forgetDeal(o);UI.openDeal(o);return true;},fx.O);
    await tap('[data-a="dealAdd"][data-x="give:portTransit"]');await tap('#modal [data-a="pickOne"][data-x="1"]');await tap('[data-a="dealSend"]');await page.waitForTimeout(400);
    const p2=await page.evaluate(o=>({perm:G.p.portTransit?.[o]===PORT_TRANSIT_PERMANENT,label:portTransitEndLabel(G.p.portTransit?.[o])}),fx.O);
    await page.evaluate(()=>{try{UI.act('closeDiplo');}catch{}});await closeAll();
    assert.equal(p2.perm,true,'Süresiz izin '+JSON.stringify(p2));return {pick,neg,item,r,p2,perm};});
  if(process.env.SP_STRATEGIC==='1')await test(view+' U6 stratejik kargo: eksik stok, +1/+4 ve rotasız ret',async()=>{
    await closeAll();await page.evaluate(o=>{G.cfg.strategic=true;G.p.res.nul=0;UI.forgetDeal(o);UI.openDeal(o);},fx.O);
    const open=async()=>{await tap('[data-a="dealAdd"][data-x="give:cargo"]');await tap('#modal [data-a="pickOne"][data-x="0"]');};
    await open();assert(await page.locator('#modal [data-a="amountApply"]').isDisabled());
    await tap('#modal [data-a="closem"]');await page.evaluate(()=>{G.p.res.nul=9;});
    await open();await tap('#modal [data-a="amountUp"]');await tap('#modal [data-a="amountUp100"]');
    const selected=await page.locator('#dealAmountInput').inputValue(),layout=await overflow();
    assert.equal(Number(selected),6);assert(!await kb());assert.equal(layout.hScroll,false);assert.deepEqual(layout.offscreen,[]);
    await tap('#modal [data-a="amountApply"]');
    assert.deepEqual(await page.evaluate(()=>UI.deal.give),[{t:'cargo',r:'nul',v:6}]);
    await page.evaluate(port=>{G.sys[port].planets[0].col.b.liman=0;UI.drawDeal();},fx.port);
    assert(await page.locator('[data-a="dealSend"]').isDisabled());
    assert.match(await page.locator('#diploPane').innerText(),/açık ve izinli liman hattı yok/);
    return {selected,layout};
  });
  if(errors.length)results.push({name:view+' sayfa hataları',status:'INFO',errors:errors.slice(0,5)});await ctx.close();}
 }finally{await browser.close();srv.close();fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({root,results},null,1));console.log(`GEÇEN: ${pass} KALAN: ${fail}`);process.exitCode=fail?1:0;}
})();
