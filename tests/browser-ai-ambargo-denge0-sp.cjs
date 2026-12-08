'use strict';
/* AI-AMBARGO-DENGE.0 — tek oyunculu gerçek Chromium, dokunmatik (isMobile + hasTouch, DPR 2), yatay 800×360 / 844×390 / 915×412.
   STARS_ROOT=<kök> başka kökü koşar (K0 = PR #103 a654a610: E1 / E2 beklenen FAIL — etiket yok; E3 / E4 iki kökte geçer).
   Fikstür: tohum 22 / orta / 5 AI / korsan kapalı; ilk AI ile temas + istihbarat. AI oyuncuya setEmbargo (motorun kendi işlevi) uygular.
   E1 İmparatorluk grubu + Diplomasi düğmesine gerçek dokunuş → İLİŞKİ sayfası: "🧾 Ticaret kapalı · neden: onun ambargosu · ambargo kalksa bile genel ticaret
      anlaşması ayrıca gerekir" etiketi; etiketler panel ve ekran içinde (yatay taşma yok); metinde güven / stok sayısı yok.
   E2 kaçakçılık hattı + iki yönlü ambargo + pakt: "yalnız kaçakçılık hattıyla açık (liman geçiş izni yine kapalı)", "senin ambargon, onun ambargosu",
      "pakt yürürlükte".
   E3 ambargo iki yönde kalkınca etiket yok; ambargo bildirimi gizli güven sayısı içermez (oyuncu günlüğü + haber).
   E4 panel açıkken dünya (Save8) değişmez: etiket salt okunur. */
const path=require('path'),fs=require('fs'),assert=require('assert/strict');
const {chromium}=require(require.resolve('playwright',{paths:[path.join(__dirname,'node_modules'),__dirname]}));
const root=path.resolve(process.env.STARS_ROOT||path.join(__dirname,'..'));
const K0=!!process.env.STARS_ROOT;
const out=path.resolve(process.env.STARS_OUTPUT||path.join(__dirname,'../reports/codex/evidence/ai-ambargo-denge0/browser-sp'+(K0?'-k0':'')));fs.mkdirSync(out,{recursive:true});
const VIEWS=(process.env.SP_VIEWS||'800x360,844x390,915x412').split(',');
const results=[];let pass=0,fail=0,curPage=null;
async function test(name,fn){
  try{const r=await fn();results.push({name,status:'PASS',...(r||{})});pass++;console.log('✓ '+name+(r?' '+JSON.stringify(r).slice(0,400):''));}
  catch(e){results.push({name,status:'FAIL',error:String(e&&e.stack||e).slice(0,1500)});fail++;console.log('✗ '+name+' — '+String(e&&e.message||e).split('\n')[0]);
    try{if(curPage)await curPage.screenshot({path:path.join(out,'FAIL-'+name.replace(/[^\w]+/g,'_').slice(0,60)+'.png')});}catch{}}}
function setupPair(){
  const me=G.p,o=G.emps.find(x=>x.id!==0&&!x.dead&&!x.wild&&!x.crisisSide&&!isPurifier(x));
  for(const [a,b] of [[me,o],[o,me]]){for(const k of ['contact','rel','intel','war','pact','embargo','smuggle'])a[k]=a[k]||{};a.contact[b.id]=true;a.rel[b.id]=10;a.intel[b.id]=3;
    delete a.war[b.id];delete a.embargo[b.id];delete a.pact[b.id];delete a.smuggle[b.id];}
  if(typeof updateVision==='function')updateVision();
  return {o:o.id,name:o.name};
}
(async()=>{
 const http=require('http'),srv=http.createServer((q,r)=>{const u=decodeURIComponent(new URL(q.url,'http://x').pathname),f=path.join(root,u==='/'?'index.html':u.replace(/^\/+/,''));
   if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return;}
   const t={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.css':'text/css'}[path.extname(f)]||'application/octet-stream';r.writeHead(200,{'Content-Type':t});fs.createReadStream(f).pipe(r);});
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+srv.address().port+'/';
 const browser=await chromium.launch({executablePath:process.env.STARS_CHROMIUM_PATH||undefined,args:['--no-sandbox','--disable-gpu']});
 const metrics={root,k0:K0,views:{}};
 try{for(const view of VIEWS){const [w,hh]=view.split('x').map(Number);const M=metrics.views[view]={};
  const ctx=await browser.newContext({viewport:{width:w,height:hh},isMobile:true,hasTouch:true,deviceScaleFactor:2});const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));curPage=page;
  const tap=async sel=>{const l=page.locator(sel).first();await l.scrollIntoViewIfNeeded();let b=null;
    for(let k=0;k<30;k++){const b1=await l.boundingBox();await page.waitForTimeout(50);const b2=await l.boundingBox();if(b1&&b2&&b1.x===b2.x&&b1.y===b2.y){b=b2;break;}}
    if(!b)throw Error('görünmüyor: '+sel);const x=b.x+b.width/2,y=b.y+b.height/2;
    const hit=await page.evaluate(([x,y,sel])=>{const el=document.elementFromPoint(x,y),t=document.querySelector(sel);return !!(el&&t&&(el===t||t.contains(el)))||(el?el.tagName+'#'+el.id+'.'+el.className:'yok');},[x,y,sel]);
    if(hit!==true)throw Error('dokunma noktası başka öğede: '+sel+' ← '+hit);await page.touchscreen.tap(x,y);await page.waitForTimeout(250);};
  const closeAll=()=>page.evaluate(()=>{for(let i=0;i<6&&!document.getElementById('modal').classList.contains('hidden');i++){if(document.querySelector('#modal [data-a="advClose"]'))UI.act('advClose');else UI.closeModal();}UI.act('closeDiplo');});
  await page.goto(url);await page.evaluate(()=>{try{localStorage.clear();}catch{}resetSetupNaming();leaveTitle('setup');Object.assign(CFG,{seed:22,size:'orta',aiCount:5,pirates:false});safeRenderSetup();startGame();});
  await page.waitForFunction(()=>typeof G!=='undefined'&&G.p&&!document.getElementById('game').classList.contains('hidden'),undefined,{timeout:60000});
  await page.waitForFunction(()=>!!document.querySelector('#modal [data-a="advClose"]'),undefined,{timeout:5000}).catch(()=>{});await closeAll();
  const F=M.fixture=await page.evaluate(setupPair);await page.evaluate(()=>UI.setSpeed(0));
  const read=()=>page.evaluate(o=>{const pane=document.getElementById('diploPane'),pr=pane.getBoundingClientRect();
    const spans=[...pane.querySelectorAll('.dcTreaties span')];const tag=spans.find(s=>/^🧾/.test(s.textContent));
    const over=spans.filter(s=>{const r=s.getBoundingClientRect();return r.right>Math.min(innerWidth,pr.right)+1||r.left<pr.left-1;}).map(s=>s.textContent.slice(0,40));
    return {show:pane.classList.contains('show'),tag:tag?tag.textContent:null,over,tags:spans.map(s=>s.textContent.slice(0,60)),w:innerWidth,pane:[Math.round(pr.left),Math.round(pr.right)],sw:document.documentElement.scrollWidth};},F.o);
  const openRel=async()=>{await page.evaluate(()=>UI.act('closeDiplo'));
    await tap('#tools [data-a="grpTog"][data-x="emp"]');await tap('#tools [data-a="diploPane"]');
    await page.evaluate(o=>UI.act('diploRelation',o),F.o);await page.waitForTimeout(250);};

  await test(view+' E1 AI ambargosu: İLİŞKİ sayfasında neden + kalkınca gereken ayrı; taşma yok; gizli sayı yok',async()=>{
    await page.evaluate(o=>setEmbargo(G.emps[o],G.p,true,'güvensizlik'),F.o);
    await openRel();const r=await read();await page.screenshot({path:path.join(out,view+'-E1-iliski.png')});
    assert.ok(r.show,'diplomasi paneli açık');
    assert.ok(r.tag,'ambargo durum etiketi yok (K0 beklenen FAIL): '+JSON.stringify(r.tags));
    assert.ok(/Ticaret kapalı/.test(r.tag)&&/onun ambargosu/.test(r.tag)&&/genel ticaret anlaşması ayrıca gerekir/.test(r.tag),r.tag);
    assert.ok(!/\d/.test(r.tag),'etikette sayı (güven / stok) yok: '+r.tag);
    assert.deepEqual(r.over,[],'etiket panelden taşmıyor');assert.ok(r.sw<=r.w+1,'yatay kaydırma yok');return {tag:r.tag,pane:r.pane};});

  await test(view+' E2 kaçakçılık + iki yön + pakt: "yalnız kaçakçılık hattıyla açık", iki neden, pakt yürürlükte',async()=>{
    await page.evaluate(o=>{const x=G.emps[o];setEmbargo(G.p,x,true);G.p.smuggle[o]=G.day+300;G.p.pact[o]=x.pact[0]=true;},F.o);
    await openRel();const r=await read();await page.screenshot({path:path.join(out,view+'-E2-kacakcilik.png')});
    assert.ok(r.tag,'etiket yok (K0 beklenen FAIL)');
    assert.ok(/yalnız kaçakçılık hattıyla açık \(liman geçiş izni yine kapalı\)/.test(r.tag)&&/senin ambargon, onun ambargosu/.test(r.tag)&&/pakt yürürlükte/.test(r.tag),r.tag);
    assert.deepEqual(r.over,[]);return {tag:r.tag};});

  await test(view+' E3 iki yön kalkınca etiket yok; ambargo bildirimi gizli güven sayısı vermez',async()=>{
    await page.evaluate(o=>{const x=G.emps[o];delete G.p.smuggle[o];setEmbargo(G.p,x,false);setEmbargo(x,G.p,false);},F.o);
    await openRel();const r=await read();
    const log=await page.evaluate(()=>({log:G.log.filter(l=>/AMBARGO/i.test(l.m)).map(l=>l.m),news:JSON.stringify(G.news||{}).match(/Ticari ambargo[^}]{0,200}/g)||[]}));
    await page.screenshot({path:path.join(out,view+'-E3-kalkti.png')});
    assert.equal(r.tag,null,'kalkınca etiket yok');assert.ok(log.log.length>0,'bildirim var');
    for(const m of log.log.concat(log.news))assert.ok(!/güven -?\d/.test(m),'gizli güven sayısı: '+m);return {log:log.log.slice(-2)};});

  await test(view+' E4 etiket salt okunur: panel açılıp kapanınca Save8 aynı',async()=>{
    await page.evaluate(o=>setEmbargo(G.emps[o],G.p,true,'güvensizlik'),F.o);
    const s0=await page.evaluate(()=>serialize());await openRel();await page.evaluate(()=>UI.act('closeDiplo'));await openRel();
    const s1=await page.evaluate(()=>serialize());assert.equal(s1===s0,true,'dünya değişti');});

  M.errors=errors;if(errors.length){fail++;results.push({name:view+' sayfa hatası',status:'FAIL',error:errors.join('\n')});console.log('✗ '+view+' sayfa hatası '+errors[0]);}
  await ctx.close();}}
 finally{await browser.close();srv.close();}
 fs.writeFileSync(path.join(out,'sonuc.json'),JSON.stringify({metrics,results,pass,fail},null,1));
 console.log(`GEÇEN: ${pass} KALAN: ${fail}`);process.exitCode=fail?1:0;
})().catch(e=>{console.error(e);process.exitCode=1;});
