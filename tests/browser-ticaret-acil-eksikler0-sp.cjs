'use strict';
/* TİCARET-ACİL-EKSİKLER.0 — tek oyunculu gerçek Chromium, dokunmatik (isMobile + hasTouch, DPR 2), yatay 800×360 / 844×390 / 915×412.
   STARS_ROOT=<kök> başka kökü koşar. TAE_BASELINE=1: K0 (PR #104 f42cf8d3) negatif kontrol — tüm vakalar koşar, K0'da FAIL'ler belirtinin
   yeniden üretimidir (kanıt dizini browser-sp-k0).
   Fikstür (gerçek galaksi, tohum 22 / orta / 5 AI / korsan kapalı / çok uzun ortak adı): oyuncu başkent limanı + başkente komşu boş sistemde
   kendi Ticaret İstasyonu (built.tic_ist); ortağa başkentten 2 sıçrama uzakta liman; karşılıklı ticaret paktı; istihbarat 2 (pakt hakkı ayrı).
   T1 form: çıkış listesinde istasyon (🏪) seçeneği; stok / aylık tablo: kendi gerçek değer, ortak pakt hakkıyla gerçek değer; özel materyal
      bölümü + hat kapasitesi satırı.
   T2 pakt bozulunca açık formda ortak sayıları en geç 1 sn içinde '?' (0 değil); istihbarat ≥3 ile yeniden sayı.
   T3 alt çubuk: Teklif et düğmesi görünür, dokunma noktası kendisi, ≥44 px; sanal klavye (görüş alanı %55) + miktar odağı → düğme ve alan
      yine görünür, gerçek dokunuşla ulaşılır.
   T4 istasyondan düzenli sözleşme: gerçek dokunuşla TEKLİF ET → contract.legs + konvoy source = istasyon; teslim gelen yük devlet stoğunda.
   T5 tek seferlik özel materyal: gerçek dokunuşla MÜZAKERE MASASINDA TEKLİF HAZIRLA → masada cargo {r, v} + liman çifti; dealQuote ok;
      13 birim düğmeyi kapatır.
   T6 hediye: 1000 alaşım seçimi → PortPick önizleme items = 1000 alaşım (sabit 200 değil); elle hat seçilince kapasite satırı ve aşan
      düğmeler kapalı + sayılı gerekçe.
   T7 PortPick şeridi lojistik başlık satırını (kanvas y≈58) ve araç düğmelerini örtmez; oyun hızı 0 kalır. */
const path=require('path'),fs=require('fs'),assert=require('assert/strict');
const {chromium}=require(require.resolve('playwright',{paths:[path.join(__dirname,'node_modules'),__dirname]}));
const root=path.resolve(process.env.STARS_ROOT||path.join(__dirname,'..'));
const BASE=process.env.TAE_BASELINE==='1';
const out=path.resolve(process.env.STARS_OUTPUT||path.join(__dirname,'../reports/codex/evidence/ticaret-acil-eksikler0/browser-sp'+(BASE?'-k0':'')));fs.mkdirSync(out,{recursive:true});
const VIEWS=(process.env.SP_VIEWS||'800x360,844x390,915x412').split(',');
const results=[];let pass=0,fail=0,curPage=null;
async function test(name,fn){
  if(process.env.TAE_ONLY&&!new RegExp(process.env.TAE_ONLY).test(name)){console.log('NOT RUN '+name);results.push({name,status:'NOT RUN'});return;}
  try{const r=await fn();results.push({name,status:'PASS',...(r||{})});pass++;console.log('✓ '+name+(r?' '+JSON.stringify(r).slice(0,260):''));}
  catch(e){results.push({name,status:'FAIL',error:String(e&&e.stack||e).slice(0,1500)});fail++;console.log('✗ '+name+' — '+String(e&&e.message||e).split('\n')[0]);
    try{if(curPage)await curPage.screenshot({path:path.join(out,'FAIL-'+name.replace(/[^\w]+/g,'_').slice(0,60)+'.png')});}catch{}}}
function setupWorld(){
  const me=G.p,o=G.emps.find(x=>x.id!==0&&!x.dead&&!x.wild&&!x.crisisSide);o.name='Rynaix Yüce Ticaret ve Lojistik Federasyonu Birleşik Konfederasyonu';
  for(const [a,b] of [[me,o],[o,me]]){for(const k of ['contact','rel','intel','war','pact'])a[k]=a[k]||{};a.contact[b.id]=true;a.rel[b.id]=100;a.intel[b.id]=2;delete a.war[b.id];if(a.embargo)delete a.embargo[b.id];a.pact[b.id]=true;}
  const home=me.home,depth={[home]:0},q=[home];for(const id of q)for(const n of G.sys[id].lanes)if(depth[n]===undefined){depth[n]=depth[id]+1;q.push(n);}
  const free=id=>{const s=G.sys[id];return s.planets.length&&s.planets.every(p=>!p.col&&p.owner<0)&&s.owner<0&&!s.nest&&!(s.cr>0)&&!(s.built&&Object.keys(s.built).length);};
  const st=q.find(id=>depth[id]===1&&free(id)),t1=q.find(id=>depth[id]===2&&free(id)&&id!==st);if(st===undefined||t1===undefined)throw Error('uygun boş sistem yok');
  G.sys[st].built=G.sys[st].built||{};G.sys[st].built.tic_ist=0;
  const sy=G.sys[t1],pl=sy.planets[0];doColonize(o,sy,pl);pl.col.b.liman=1;pl.col.pop=200;delete pl.col.shock;
  const hc=G.sys[home].planets.find(p=>p.col&&p.owner===0).col;hc.b.liman=Math.max(1,hc.b.liman||0);hc.pop=Math.max(hc.pop,200);
  for(const id of q.filter(id=>depth[id]<=4))for(const x of [0,o.id])if(!G.sys[id].seen.includes(x))G.sys[id].seen.push(x);
  for(const e of [me,o]){for(const r of ['min','ene','ala','yiy','tuk'])e.res[r]=Math.max(e.res[r]||0,5000);e.res.etk=Math.max(e.res.etk||0,500);e.techs.t_lojistik=1;recalcMods(e);}
  const rare=STRATEGIC_IDS[0];me.res[rare]=6;
  if(typeof updateVision==='function')updateVision();View.invalidateRenderCaches('tae');
  return {o:o.id,home,st,t1,rare,strategic:!!G.cfg.strategic,depth:[depth[st],depth[t1]]};
}
(async()=>{
 const http=require('http'),srv=http.createServer((q,r)=>{const u=decodeURIComponent(new URL(q.url,'http://x').pathname),f=path.join(root,u==='/'?'index.html':u.replace(/^\/+/,''));if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return;}
   const t={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.css':'text/css'}[path.extname(f)]||'application/octet-stream';r.writeHead(200,{'Content-Type':t});fs.createReadStream(f).pipe(r);});
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+srv.address().port+'/';
 const browser=await chromium.launch({executablePath:process.env.STARS_CHROMIUM_PATH||undefined,args:['--no-sandbox','--disable-gpu']});
 const metrics={root,base:BASE,views:{}};
 try{for(const view of VIEWS){const [w,hh]=view.split('x').map(Number);const M=metrics.views[view]={};
  const ctx=await browser.newContext({viewport:{width:w,height:hh},isMobile:true,hasTouch:true,deviceScaleFactor:2});const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));curPage=page;
  const hitOk=async sel=>{const l=page.locator(sel).first();await l.scrollIntoViewIfNeeded();let b=null;
    for(let k=0;k<30;k++){const b1=await l.boundingBox();await page.waitForTimeout(50);const b2=await l.boundingBox();if(b1&&b2&&b1.x===b2.x&&b1.y===b2.y){b=b2;break;}}
    if(!b)throw Error('görünmüyor: '+sel);const x=b.x+b.width/2,y=b.y+b.height/2;
    const hit=await page.evaluate(([x,y,sel])=>{const el=document.elementFromPoint(x,y),t=document.querySelector(sel);return !!(el&&t&&(el===t||t.contains(el)))||(el?el.tagName+'#'+el.id+'.'+el.className:'yok');},[x,y,sel]);
    if(hit!==true)throw Error('dokunma noktası başka öğede: '+sel+' ← '+hit);return {x,y,b};};
  const tap=async sel=>{const {x,y}=await hitOk(sel);await page.touchscreen.tap(x,y);await page.waitForTimeout(250);};
  const closeAll=()=>page.evaluate(()=>{for(let i=0;i<6&&!document.getElementById('modal').classList.contains('hidden');i++){if(document.querySelector('#modal [data-a="advClose"]'))UI.act('advClose');else UI.closeModal();}UI.act('closeDiplo');PortPick.s&&PortPick.cancel(null,false);});
  const openForm=async F=>{await closeAll();await page.evaluate(o=>{CommerceUI.ports={partner:o,source:null,target:null,how:'list'};UI.act('commerceNew',o);},F.o);await page.waitForSelector('#cargoSource',{timeout:5000});await page.waitForTimeout(300);};
  await page.goto(url);await page.evaluate(()=>{try{localStorage.clear();}catch{}resetSetupNaming();leaveTitle('setup');Object.assign(CFG,{seed:22,size:'orta',aiCount:5,pirates:false});safeRenderSetup();startGame();});
  await page.waitForFunction(()=>typeof G!=='undefined'&&G.p&&!document.getElementById('game').classList.contains('hidden'),undefined,{timeout:60000});
  await page.waitForFunction(()=>!!document.querySelector('#modal [data-a="advClose"]'),undefined,{timeout:5000}).catch(()=>{});await closeAll();
  const F=M.fixture=await page.evaluate(setupWorld);await page.evaluate(()=>UI.setSpeed(0));
  console.log(view+' fikstür '+JSON.stringify(F));
  M.stratN=await page.evaluate(()=>STRATEGIC_IDS.length);const STRAT_N=()=>M.stratN;

  await test(view+' T1 form: istasyon seçeneği + stok / aylık tablo (kendi + pakt) + özel materyal + hat kapasitesi',async()=>{
    await openForm(F);
    const r=await page.evaluate(F=>{const opt=[...document.querySelectorAll('#cargoSource option')].map(o=>({v:+o.value,t:o.textContent}));
      const cell=(k,c)=>document.querySelector(`#cargoEcon tr[data-r="${k}"] td[data-k="${c}"]`)?.textContent??null;
      const own=document.querySelector('#cargoEcon tr[data-r="min"] td:nth-child(2)')?.textContent??null;
      return {opt,own,ownReal:Math.round(G.p.res.min),ps:cell('min','ps'),psReal:Math.round(G.emps[F.o].res.min),pn:cell('ene','pn'),level:document.querySelector('.cargoEconWho')?.dataset.level||null,
        rare:!!document.getElementById('cargoRare'),rareRows:document.querySelectorAll('.cargoEconRare [data-rare]').length,cap:document.querySelector('.cargoEconCap')?.dataset.cap??null};},F);
    await page.screenshot({path:path.join(out,view+'-T1-form.png')});
    const so=r.opt.find(o=>o.v===F.st);assert.ok(so&&/istasyon/.test(so.t),'istasyon seçeneği: '+JSON.stringify(r.opt));
    assert.equal(r.level,'pact');assert.equal(r.own.replace(/\D/g,''),String(r.ownReal),'kendi stok');assert.equal(r.ps.replace(/\D/g,''),String(r.psReal),'ortak stok (pakt)');
    assert.notEqual(r.pn,'?');assert.equal(r.rare,F.strategic,'özel materyal bölümü');assert.ok(!F.strategic||r.rareRows===STRAT_N(),'stratejik satırlar');assert.ok(r.cap!==null&&+r.cap>0,'hat kapasitesi');
    return {level:r.level,station:so.t,cap:r.cap};});

  await test(view+' T2 pakt bozulunca ortak sayıları ? (0 değil); istihbarat ≥3 ile yeniden sayı',async()=>{
    await openForm(F);
    const t0=Date.now();await page.evaluate(o=>{breakPact(G.p,G.emps[o]);UI.setSpeed(0);},F.o);
    await page.waitForFunction(()=>[...document.querySelectorAll('#cargoEcon td[data-k]')].every(td=>td.textContent==='?'),undefined,{timeout:1000});
    const dt=Date.now()-t0;const r=await page.evaluate(()=>({cells:[...document.querySelectorAll('#cargoEcon td[data-k]')].map(td=>td.textContent),who:document.querySelector('.cargoEconWho')?.textContent,
      rare:[...document.querySelectorAll('.cargoEconRare [data-rare]')].map(d=>d.textContent.split('|')[1]||'')}));
    await page.screenshot({path:path.join(out,view+'-T2-pakt-bitti.png')});
    assert.ok(r.cells.length>=10&&r.cells.every(c=>c==='?'),JSON.stringify(r.cells));assert.match(r.who,/bilinmiyor/);assert.ok(r.rare.every(x=>/\?/.test(x)&&!/\d/.test(x)),'stratejik: '+JSON.stringify(r.rare));
    await page.evaluate(o=>{G.p.intel[o]=3;},F.o);await page.waitForFunction(()=>document.querySelector('.cargoEconWho')?.dataset.level==='intel',undefined,{timeout:1000});
    const r2=await page.evaluate(()=>document.querySelector('#cargoEcon tr[data-r="min"] td[data-k="ps"]')?.textContent);assert.notEqual(r2,'?');
    await page.evaluate(o=>{G.p.intel[o]=2;makePact(G.p,G.emps[o]);},F.o);
    return {ms:dt,intel:r2};});

  await test(view+' T3 alt çubuk: Teklif et görünür, ≥44 px; sanal klavye + odak → ulaşılabilir',async()=>{
    await openForm(F);const a=await hitOk('#modal [data-a="commercePropose"]');assert.ok(a.b.height>=44,'yükseklik '+a.b.height);
    await page.screenshot({path:path.join(out,view+'-T3-footer.png')});
    await page.setViewportSize({width:w,height:Math.round(hh*.55)});await page.waitForTimeout(300);
    await page.evaluate(()=>document.getElementById('cargoGiveN').focus());await page.waitForTimeout(450);
    const inp=await page.evaluate(()=>{const r=document.getElementById('cargoGiveN').getBoundingClientRect();return {top:r.top,bottom:r.bottom,vh:innerHeight};});
    assert.ok(inp.top>=0&&inp.bottom<=inp.vh,'odaklı alan görünür: '+JSON.stringify(inp));
    const b=await hitOk('#modal [data-a="commercePropose"]');await page.screenshot({path:path.join(out,view+'-T3-klavye.png')});
    const ctr=await page.evaluate(()=>{const c=getComputedStyle(document.getElementById('cargoGiveN'));return [c.backgroundColor,c.color];});
    await page.setViewportSize({width:w,height:hh});await page.waitForTimeout(250);
    assert.notEqual(ctr[0],'rgb(255, 255, 255)','beyaz giriş arka planı');return {h:a.b.height,kbd:{y:Math.round(b.y),vh:inp.vh},input:ctr};});

  await test(view+' T4 istasyondan düzenli sözleşme: TEKLİF ET → legs + konvoy source = istasyon, teslim stokta',async()=>{
    await openForm(F);
    await page.evaluate(F=>{const s=document.getElementById('cargoSource');s.value=String(F.st);s.dispatchEvent(new Event('change'));const t=document.getElementById('cargoTarget');t.value=String(F.t1);t.dispatchEvent(new Event('change'));
      document.getElementById('cargoGiveN').value='10';document.getElementById('cargoWantN').value='1';document.getElementById('cargoEvery').value='30';document.getElementById('cargoMonths').value='3';
      document.getElementById('cargoGiveN').dispatchEvent(new Event('change'));},F);
    const c0=await page.evaluate(()=>(G.commerce?.contracts||[]).length);await tap('#modal [data-a="commercePropose"]');
    const r=await page.evaluate(([F,c0])=>{const c=(G.commerce?.contracts||[]).slice(c0).find(c=>!c.once);if(!c)return {none:true,reason:document.getElementById('cargoReason')?.textContent};
      const want0=G.p.res[c.legs.find(l=>l.e===F.o).r];for(let i=0;i<200&&!c.legs.every(l=>(c.delivered[l.r]||0)>0);i++){G.day+=1;Commerce.tick(1);}
      return {legs:c.legs.map(l=>[l.e,l.source,l.target,l.r]),conv:G.commerce.convoys.filter(v=>v.contract===c.id).map(v=>[v.e,v.source,v.target,v.status]),delivered:c.delivered,wantGain:G.p.res[c.legs.find(l=>l.e===F.o).r]-want0};},[F,c0]);
    assert.ok(!r.none,'imzalanmadı: '+r.reason);const mine=r.legs.find(l=>l[0]===0);assert.deepEqual([mine[1],mine[2]],[F.st,F.t1]);
    assert.ok(r.conv.some(v=>v[0]===0&&v[1]===F.st),'konvoy istasyondan');assert.ok(r.conv.some(v=>v[0]===F.o&&v[2]===F.st&&v[3]==='delivered'),'istasyona teslim');
    return r;});

  await test(view+' T5 özel materyal: MASADA TEKLİF HAZIRLA → cargo + liman çifti, dealQuote ok; 13 birim kapalı',async()=>{
    if(!F.strategic)throw Error('stratejik ayar kapalı');await openForm(F);
    await page.evaluate(F=>{const s=document.getElementById('cargoSource');s.value=String(F.home);s.dispatchEvent(new Event('change'));const t=document.getElementById('cargoTarget');t.value=String(F.t1);t.dispatchEvent(new Event('change'));
      const n=document.getElementById('rareN');n.value='13';n.dispatchEvent(new Event('change'));},F);
    const dis=await page.evaluate(()=>({d:document.getElementById('rareOpen').disabled,why:document.getElementById('rareWhy').textContent}));assert.equal(dis.d,true,'13 birim');
    await page.evaluate(F=>{const r=document.getElementById('rareRes');r.value=F.rare;r.dispatchEvent(new Event('change'));const n=document.getElementById('rareN');n.value='4';n.dispatchEvent(new Event('change'));},F);
    await tap('#rareOpen');
    const r=await page.evaluate(F=>{const d=UI.deal;if(!d)return {none:true};const deal={from:0,to:d.to,give:d.give.map(x=>({...x,...(d.ports?.give||{})})),want:d.want};const q=dealQuote(deal);
      return {to:d.to,give:d.give,ports:d.ports,ok:q.ok,why:q.reasons,send:!!document.querySelector('[data-a="dealSend"]')};},F);
    await page.screenshot({path:path.join(out,view+'-T5-masa.png')});
    assert.ok(!r.none);assert.equal(r.to,F.o);assert.equal(r.give.length,1);const g=r.give[0];assert.deepEqual([g.t,g.r,g.v],['cargo',F.rare,4]);
    assert.deepEqual([g.source??r.ports?.give?.source,g.target??r.ports?.give?.target],[F.home,F.t1],'liman çifti formdan');assert.ok(r.send,'TEKLİFİ SUN');
    assert.equal(r.ok,true,JSON.stringify(r.why));await closeAll();return {why13:dis.why.slice(0,90),quote:r.ok};});

  await test(view+' T6 hediye: 1000 alaşım önizlemesi + elle hatta kapasite satırı / kapalı düğmeler',async()=>{
    await closeAll();await page.evaluate(o=>{UI._giftPorts=null;UI.giftMenu(o);},F.o);await page.waitForSelector('#giftPreviewSel',{timeout:3000});
    await page.evaluate(()=>{const s=document.getElementById('giftPreviewSel');s.value='ala:1000';s.dispatchEvent(new Event('change'));});
    await page.evaluate(o=>UI.giftPickPorts(o+':source'),F.o);await page.waitForTimeout(250);
    const items=await page.evaluate(()=>PortPick.s&&PortPick.s.ctx.items());await page.evaluate(()=>PortPick.cancel(null,false));
    assert.deepEqual(items,[{t:'cargo',r:'ala',v:1000}],'önizleme seçilen mal + miktar');
    await closeAll();await page.evaluate(F=>{UI._giftPorts={to:F.o,source:F.st,target:F.t1};UI.giftMenu(F.o);},F);await page.waitForTimeout(200);
    const r=await page.evaluate(()=>({cap:document.querySelector('.giftCap')?.dataset.cap??null,over:[...document.querySelectorAll('#modal .giftOver')].map(b=>({d:b.disabled,t:b.textContent.replace(/\s+/g,' ').trim()}))}));
    await page.screenshot({path:path.join(out,view+'-T6-hediye.png')});
    assert.ok(r.cap!==null,'kapasite satırı');assert.ok(r.over.length>0&&r.over.every(b=>b.d&&new RegExp('> '+r.cap+' birim').test(b.t)),JSON.stringify(r.over).slice(0,300));
    await page.evaluate(()=>{UI._giftPorts=null;});await closeAll();return {cap:+r.cap,over:r.over.length};});

  await test(view+' T7 PortPick şeridi lojistik başlığını ve araç düğmelerini örtmez; hız 0 kalır',async()=>{
    await openForm(F);await tap('#cargoPickSource');await page.waitForTimeout(250);
    const r=await page.evaluate(()=>{const b=document.getElementById('portPickBar')?.getBoundingClientRect();if(!b)return null;const cv=document.getElementById('map').getBoundingClientRect();
      const tools=[...document.querySelectorAll('#tools button,#tools .tb,#tools > *')].map(x=>x.getBoundingClientRect()).filter(r=>r.width&&r.height);
      const inter=(a,c)=>a.left<c.right&&c.left<a.right&&a.top<c.bottom&&c.top<a.bottom;
      return {bar:{l:b.left,t:b.top,r:b.right,bt:b.bottom},titleY:cv.top+58,tools:tools.filter(t=>inter(b,t)).length,speed:G.speed,drawn:PortPick.drawn,mode:MAP_MODE};});
    await page.screenshot({path:path.join(out,view+'-T7-portpick.png')});
    assert.ok(r,'şerit yok');assert.ok(r.bar.t>r.titleY+6,'şerit başlık satırının altında: '+JSON.stringify(r));assert.equal(r.tools,0,'araç düğmeleriyle kesişim');assert.equal(r.speed,0);
    await page.evaluate(()=>PortPick.cancel(null,false));await closeAll();return r;});

  if(!BASE)await test(view+' T8 özel hediye ve stok gerekçesi · gerçek dokunma, tek teslim',async()=>{
    await closeAll();await page.evaluate(F=>{G.p.res.qcr=0;G.p.res.nul=4;UI._giftPorts={to:F.o,source:F.home,target:F.t1};UI.giftMenu(F.o);},F);
    await tap('#giftRare summary');
    await page.locator('#giftRareRes').selectOption('qcr');
    assert.ok(await page.locator('#giftRareSend').isDisabled());
    assert.match(await page.locator('#giftRareWhy').innerText(),/Yetersiz stok/);
    await page.locator('#giftRareRes').selectOption('nul');await page.locator('#giftRareN').selectOption('3');
    const before=await page.evaluate(F=>G.emps[F.o].res.nul||0,F);
    await tap('#giftRareSend');
    const r=await page.evaluate(([F,before])=>{
      const c=G.commerce.contracts.findLast(c=>c.giftDo&&c.legs[0].r==='nul');
      const initial=(G.emps[F.o].res.nul||0)-before;
      for(let i=0;i<120&&!c?.delivered.nul;i++){G.day+=1;Commerce.tick(1);}
      const ship=G.commerce.convoys.find(v=>v.contract===c?.id);
      return {initial,spent:4-G.p.res.nul,gained:(G.emps[F.o].res.nul||0)-before,receipt:ship?.receipt,duplicate:ship&&Commerce.finish(ship,'delivered','replay')};
    },[F,before]);
    assert.deepEqual([r.initial,r.spent,r.gained,r.duplicate],[0,3,3,false]);assert.ok(r.receipt>0);return r;
  });

  if(!BASE)await test(view+' T9 taranmış yatak, gezegen ayrıntısı ve inşaat gemisi kilidi',async()=>{
    await closeAll();
    const fixture=await page.evaluate(F=>{
      const sy=G.sys[F.st],pl=sy.planets[0];pl.strategic='qcr';pl.owner=-1;
      sy.surv=sy.surv.filter(id=>id!==0);delete G.p.techs.m_robot;
      View.selSys=sy;UI.tab('sistem');UI.refresh(true);
      return {hidden:!document.querySelector('.materialDeposit'),id:newFleet(G.p,sy.id,[{c:'ins'}]).id};
    },F);
    assert(fixture.hidden,'sırf bilinen sistem yatağı göstermemeli');
    await page.evaluate(F=>{const sy=G.sys[F.st];sy.surv.push(0);View.selSys=sy;UI.refresh(true);},F);
    assert.match(await page.locator('.materialDeposit').first().innerText(),/Kuantum Kristali/);
    await page.evaluate(id=>ArchiveUI.build(id),fixture.id);
    await page.locator('#remoteStructure').selectOption('kuantum_madeni');
    assert.match(await page.locator('#remoteQuote').innerText(),/Gereken araştırma/);
    assert(await page.locator('#remoteConfirm').isDisabled());
    await page.evaluate(()=>{G.p.techs.m_robot=true;document.getElementById('remoteStructure').dispatchEvent(new Event('change'));});
    const before=await page.evaluate(()=>G.p.res.min);
    await tap('#remoteConfirm');
    const r=await page.evaluate(({F,fixture,before})=>{
      const f=G.fleets.find(f=>f.id===fixture.id),task=RemoteConstruction.tasks(f)[0];
      return {key:task?.key,site:task?.system,spent:before-G.p.res.min,expected:F.st};
    },{F,fixture,before});
    assert.deepEqual(r,{key:'kuantum_madeni',site:F.st,spent:0,expected:F.st});return r;
  });

  M.errors=errors;await ctx.close();}}
 finally{await browser.close();srv.close();}
 fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({results,metrics},null,1));
 console.log(`GEÇEN: ${pass} KALAN: ${fail}`);process.exitCode=fail?1:0;
})().catch(e=>{console.error(e);console.log('GEÇEN: 0 KALAN: 1');process.exitCode=1;});
