'use strict';
/* KÜLTÜR-V3-KALİTE.2A — kurulumda puan çarpanı ve öneri yönetimi: tek oyunculu gerçek Chromium, dokunmatik yatay 800×360 / 844×390.
   Temas, Etki ve ödenmiş düğümler fikstürdür; ayar ve emirler gerçek dokunuştur. */
const path=require('path'),fs=require('fs'),http=require('http'),assert=require('assert/strict');
const {chromium}=require(require.resolve('playwright',{paths:[path.join(__dirname,'node_modules'),__dirname]}));
const root=path.resolve(process.env.STARS_ROOT||path.join(__dirname,'..')),out=path.resolve(process.env.STARS_OUTPUT||path.join(__dirname,'../reports/codex/evidence/kultur-v3-kalite2a/browser-sp'));fs.mkdirSync(out,{recursive:true});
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
  /* sel içindeki düğmeler: 44 px, ekran dışı, taşan yazı */
  const fit=sel=>page.evaluate(sel=>[...document.querySelectorAll(sel)].flatMap(b=>{const r=b.getBoundingClientRect(),x=[];if(r.height<43.5||r.width<43.5)x.push('kucuk');if(r.left<-1||r.right>innerWidth+1)x.push('disari');if(b.scrollWidth>b.clientWidth+1)x.push('tasma');return x.map(y=>b.innerText+':'+y);}),sel);
  await page.goto('http://127.0.0.1:'+srv.address().port+'/');
  await page.evaluate(()=>{localStorage.clear();resetSetupNaming();leaveTitle('setup');Object.assign(CFG,{seed:22,size:'orta',aiCount:5,pirates:false,strategic:false});delete CFG.culture;delete CFG.cultureMul;SETUP_STEP='galaksi';safeRenderSetup();});
  await test(view+' C1 çarpan seçici yalnız kültür açıkken; varsayılan 1×; yedi seçenek ≥44 px ve taşmasız; kültür kapanınca ayar silinir',async()=>{
   assert.equal(await page.locator('#cultureMulRow').count(),0);await tap('[data-a="togCulture"]');
   const s=()=>page.evaluate(()=>[Object.hasOwn(CFG,'cultureMul')?CFG.cultureMul:null,[...document.querySelectorAll('#cultureMulRow button')].filter(b=>b.classList.contains('on')).map(b=>b.dataset.x).join(),document.querySelectorAll('#cultureMulRow button').length]);
   assert.deepEqual(await s(),[null,'1',7]);assert.deepEqual(await fit('#cultureMulRow button'),[]);for(const m of ['0.25','5','1','2']){await tap('#cultureMulRow [data-x="'+m+'"]');assert.deepEqual(await s(),[m==='1'?null:+m,m,7]);}
   await tap('[data-a="togCulture"]');assert.deepEqual(await page.evaluate(()=>['culture','cultureMul'].map(k=>Object.hasOwn(CFG,k))),[false,false]);await tap('[data-a="togCulture"]');assert.deepEqual(await s(),[null,'1',7]);await tap('#cultureMulRow [data-x="0.25"]');await page.evaluate(()=>document.getElementById('cultureMulRow').scrollIntoView({block:'center'}));await shot('kurulum');});
  await page.evaluate(()=>startGame());
  await page.waitForFunction(()=>typeof G!=='undefined'&&G.p&&!document.getElementById('game').classList.contains('hidden'),undefined,{timeout:60000});
  await page.waitForFunction(()=>!!document.querySelector('#modal [data-a="advClose"]'),undefined,{timeout:5000}).catch(()=>{});
  await page.evaluate(()=>{for(let i=0;i<6&&!document.getElementById('modal').classList.contains('hidden');i++){if(document.querySelector('#modal [data-a="advClose"]'))UI.act('advClose');else UI.closeModal();}UI.setSpeed(0);G.autoSave=false;G.cfg.randomEvents=false;G.inbox=[];});
  await test(view+' C2 oyunda çeyrek puan kaybolmaz ve virgülle okunur; ekran çarpanı söyler; üst çubuk sığar',async()=>{
   const r=await page.evaluate(()=>{const a=cultureIncome(G.p).total;cultureMonth();cultureMonth();cultureMonth();UI.cultureTopbar();UI.refresh(true);return [G.cfg.cultureMul,a,cultureView(G.p).k];});assert.equal(r[0],.25);assert.equal(r[1]*4%1,0);assert.equal(r[2]*4%1,0);
   await tap('#resourceStrip [data-a="cultureOpen"]');const t=await page.evaluate(()=>[document.querySelector('.cuPts').innerText,document.getElementById('cuDetail').innerText,serialize().includes('"cultureMul":0.25')]);assert.match(t[0],new RegExp(String(r[2]).replace('.',',')+' puan'));assert.match(t[1],/0,25× çarpan/);assert.equal(t[2],true);await shot('puan');return r;});
  await page.evaluate(()=>{const P=G.p;P.res.etk=500;const go=(e,id)=>{const n=CULTURE_BY_ID.get(id);for(const r of n.req)go(e,r);const s=cultureState(e);if(!s.done.includes(id)){s.in+=n.k;s.out+=n.k;s.done.push(id);}};go(P,'D1');
   window.N=G.emps.filter(o=>o!==P&&!o.dead&&!o.wild&&!o.crisisSide).slice(0,2);for(const o of N){o.ai=false;for(const x of [P,...N])if(x!==o){o.contact[x.id]=x.contact[o.id]=true;o.war[x.id]=x.war[o.id]=false;o.rel[x.id]=x.rel[o.id]=60;}}});
  await test(view+' C3 öneri ekranı: gönder, şartı değiştir, geri çek gerçek dokunuşla; onay düşer, düğmeler ≥44 px ve taşmasız; sonuç makbuzda',async()=>{
   await page.evaluate(()=>{const r=cultureCommand(G.p,'gundem',['nap',N[0].id,N[1].id]);if(!r.ok)throw Error(r.why);cultureCommand(N[0],'yanit',[0,G.p.culture.ops[0].u,1]);UI.openCulture('D1');});
   assert.deepEqual(await page.evaluate(()=>G.p.culture.ops[0].q),[1,0]);assert.deepEqual(await fit('.cuActs button'),[]);await tap('[data-a="cultureEdit"]');await page.evaluate(()=>document.querySelector('.cuActs').scrollIntoView({block:'start'}));await shot('sart');
   assert.deepEqual(await fit('.cuJob button'),[]);const once=await page.evaluate(()=>G.p.res.etk);await tap('.cuJob [data-x^="revize:"]:not([disabled])');assert.deepEqual(await page.evaluate(()=>[G.p.culture.ops[0].k,G.p.culture.ops[0].rev,G.p.culture.ops[0].q,G.p.res.etk]),['pact',1,[0,0],once]);assert.match(await page.evaluate(()=>document.querySelector('.cuJob').innerText),/ticaret/i);
   await shot('degisti');await tap('.cuJob [data-x^="geri_cek:"]');assert.deepEqual(await page.evaluate(()=>[G.p.culture.ops===undefined,G.p.culture.rc[0].s,document.querySelectorAll('.cuJob').length]),[true,'iptal',0]);});
  await test(view+' C4 gelen öneri: değişen şart uyarısı; değişmeden önce çizilmiş düğme yeni şartı onaylamaz; güncel düğme imzalar',async()=>{
   await page.evaluate(()=>{const P=G.p,o=N[0];const s=cultureState(o),go=id=>{const n=CULTURE_BY_ID.get(id);for(const r of n.req)go(r);if(!s.done.includes(id)){s.in+=n.k;s.out+=n.k;s.done.push(id);}};go('D1');o.res.etk=500;const r=cultureCommand(o,'gundem',['nap',0,N[1].id]);if(!r.ok)throw Error(r.why);UI.openCulture();UI._culture.node=null;UI.cultureRender();});
   const eski='[data-a="cultureOp"][data-x$=":1"][data-x^="yanit:"]';assert.equal(await page.locator(eski).count(),1);/* yarış: şart, düğme çizildikten sonra ve yenilenmeden önce değişir */
   await page.evaluate(q=>{const b=document.querySelector(q),r=cultureCommand(N[0],'revize',[N[0].culture.ops[0].u,0,'pact',0,N[1].id]);if(!r.ok)throw Error(r.why);b.click();},eski);await page.waitForTimeout(200);
   assert.deepEqual(await page.evaluate(()=>N[0].culture.ops[0].q),[0,0]);const t=await page.evaluate(()=>document.getElementById('cuDetail').innerText);assert.match(t,/Şartlar 1\. kez değişti/);assert.match(t,/yeni öneriyi inceleyip/);await page.evaluate(()=>document.querySelector('[data-x^="yanit:"]').scrollIntoView({block:'center'}));await shot('gelen');assert.deepEqual(await fit('#cuDetail [data-x^="yanit:"]'),[]);
   await tap('[data-a="cultureOp"][data-x^="yanit:"][data-x$=":1:1"]');assert.deepEqual(await page.evaluate(()=>N[0].culture.ops[0].q),[1,0]);});
  await test(view+' C5 kayıt gidiş-dönüşü aynı; ekran açıp kapatmak Save8 ve RNG değiştirmez; sayfa hatası yok',async()=>{
   assert.deepEqual(await page.evaluate(()=>{const a=serialize(),q=RND_STATE;UI.openCulture('D1');UI.openCulture();UI.act('closeDiplo');const x=serialize()===a&&RND_STATE===q,y=deserialize(a),b=serialize();return [x,y,JSON.stringify(JSON.parse(b).emps.map(e=>e.culture))===JSON.stringify(JSON.parse(a).emps.map(e=>e.culture)),cultureMulOf(G.cfg)];}),[true,true,true,.25]);assert.deepEqual(errors,[]);});
  await ctx.close();
 }}finally{await browser.close();srv.close();}
 console.log('GEÇEN: '+pass+' KALAN: '+fail);process.exitCode=fail?1:0;
})().catch(e=>{console.error(e);process.exit(1);});
