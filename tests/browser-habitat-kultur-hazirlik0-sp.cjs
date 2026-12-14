'use strict';
/* HABITAT-KÜLTÜR-HAZIRLIK.0 — gerçek Chromium kabulü (tek oyunculu), 800×360 / 844×390 / 915×412 dokunma + 1280×720 fare.
   A1 söküm: kendi yörünge çıkarıcısında 🛰 SÖK düğmesine GERÇEK dokunuş → onay penceresi (iade yok) → SÖK → tesis kalkar, bedel iade
      edilmez, tek bildirim; çatışmalı sistemde düğme pasif + gerekçe, dokunuş pencere açmaz, tesis kalır.
   B4 sensör: kendi sistemindeki Sensör Dizisi yalnız o kaynaktan +3 hiperhat görüş verir (TEKNİK-KABUL.0 B12; G.vis büyür, dördüncü halka görünür, beşinci görünmez).
   C5 röle / kapı: iki ucu röleli doğrudan hatta gerçek filo yolculuğu daha kısa, tek röle kısaltmaz, kapı bacağı röle bonusu almaz;
      UZAY YAPILARI kartında yeni açıklama.
   D7–D9 habitat: t_habitat olsa da yeni habitat düğmesi yok, kilit satırı "Yeni habitat: İnşaat kültürü ile açılacak"; bayat eylem de
      gerekçeyle reddedilir, bedel alınmaz. Eski kayıt (K0'da gerçek buildHabitat; tests/fixtures/hk0-habitat-k0.sav.gz) yüklenir,
      habitat kolonileri panelde, aylar geçince yaşar, Aether üretir; t_terra1 önkoşulu t_habitat.
   B terraform sayacı: koloni kartında 🌍 TERRAFORM gerçek dokunuş → %0 · 14 ay kaldı, iki ay sonra %14 · 12 ay.
   STARS_ROOT=<kök> (K0 negatif), STARS_OUTPUT, STARS_CHROMIUM_PATH. Sıralı çalıştırın. */
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const fss=require('node:fs');
const zlib=require('node:zlib');
const path=require('node:path');
const {createServer}=require('node:http');
const {chromium}=require('playwright');

const root=path.resolve(process.env.STARS_ROOT||path.join(__dirname,'..'));
const out=path.resolve(process.env.STARS_OUTPUT||'/tmp/stars-hk0-sp');
const OLD=zlib.gunzipSync(fss.readFileSync(path.join(__dirname,'fixtures/hk0-habitat-k0.sav.gz'))).toString('utf8');
const server=createServer(async(req,res)=>{
 const url=new URL(req.url,'http://localhost');
 const file=path.resolve(root,'.'+(url.pathname==='/'?'/index.html':url.pathname));
 if(!file.startsWith(root+path.sep))return res.writeHead(403).end();
 const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json'};
 try{const data=await fs.readFile(file);res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'}).end(data);}
 catch{res.writeHead(404).end();}
});
let passed=0,failed=0;const rows=[];
async function test(name,fn){try{const r=await fn();passed++;console.log('PASS '+name+(r?' · '+JSON.stringify(r):''));rows.push({name,ok:true,r});}
 catch(e){failed++;console.log('FAIL '+name+' · '+String(e&&e.message||e).split('\n').slice(0,4).join(' | '));rows.push({name,ok:false,why:String(e&&e.message||e).slice(0,600)});}}

/* Fikstür: doğal 100/9 galaksisi (seed 11); oyuncu başkenti ve komşu sahipsiz sistemler. Kaynak / teknoloji fikstür için verilir. */
function fixture(){
 setupGame({...CFG,size:'ulu',aiCount:9,seed:11});
 G.autoSave=false;ADVISOR_OFF=true;
 $('title').classList.add('hidden');enterGame(true);UI.setSpeed(0);UI.closeModal();
 G.cfg.strategic=true;Object.assign(G.p.res,{min:20000,ene:20000,ala:20000,yiy:5000});
 const H=G.sys[G.p.home],near=[],seen=new Set([H.id]);let fr=[H.id];
 for(let d=1;d<=4&&near.length<4;d++){const nx=[];for(const id of fr)for(const l of G.sys[id].lanes){if(seen.has(l))continue;seen.add(l);nx.push(l);
   const s=G.sys[l];if(near.length<4&&s.owner<0&&s.planets.length&&!s.planets.some(p=>p.col)&&claimOf(s)<0&&!s.nest&&!s.ruin)near.push(s.id);}fr=nx;}
 if(near.length<4)throw Error('başkent yakınında dört sahipsiz sistem yok');
 return {home:H.id,near,speed:G.speed};
}
function monthOnce(){const m=Math.floor(G.day/30);while(Math.floor(G.day/30)===m){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);}monthTick();}
function showSys(id){View.selSys=G.sys[id];View.sel=null;UI.tab('sistem');UI.refresh&&UI.refresh(true);}
function depositSite(id,cr){const s=G.sys[id];for(const q of s.planets)delete q.strategic;const p=s.planets[0];p.strategic='nul';p.owner=-1;p.col=null;delete p.shattered;
 s.built={nul_platformu:0};s.work=[];s.cr=cr;if(!s.seen.includes(0))s.seen.push(0);s.surv=[...new Set([...(s.surv||[]),0])];
 STRATEGIC_V2_WORLDS.delete(G.sys);STRATEGIC_SITE_SYSTEMS.delete(G.sys);if(typeof AI_DEPOSIT_INDEX!=='undefined')AI_DEPOSIT_INDEX.delete(G.sys);
 if(!strategicWorldV2()){const far=G.sys.find(x=>x.owner<0&&x.id!==id&&x.planets.length&&!x.planets.some(q=>q.strategic));far.planets[0].strategic='nan';
  STRATEGIC_V2_WORLDS.delete(G.sys);STRATEGIC_SITE_SYSTEMS.delete(G.sys);}
 G.p.techs.m_nullit=true;G._structAt=-1;return {sid:id,pi:p.i};}
function travel(from,to){const f=newFleet(G.p,from,[{c:'kor'}],'Röle sınaması');orderMove(f,to);let d=0;
 while(f.sys!==to&&d<600){G.day+=.5;dailyTick(.5);d+=.5;}G.fleets=G.fleets.filter(x=>x!==f);return d;}

async function run(browser){
 for(const [width,height] of [[800,360],[844,390],[915,412],[1280,720]]){
  const touch=width<1000,tag=width+'x'+height;
  const ctx=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,serviceWorkers:'block'});
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  const press=async sel=>{const b=page.locator(sel).first();await b.scrollIntoViewIfNeeded();if(touch)await b.tap();else await b.click();};
  try{
   await page.goto('http://127.0.0.1:'+server.address().port);
   for(const f of [monthOnce,showSys,depositSite,travel])await page.evaluate('window.'+f.name+'='+f.toString());
   const fx=await page.evaluate(fixture);
   await test('A1 '+tag+' söküm: gerçek dokunuş → onay penceresi (iade yok) → SÖK; tesis kalkar, bedel iade edilmez, tek bildirim',async()=>{
    const d=await page.evaluate(id=>{const d=depositSite(id,0);showSys(id);return d;},fx.near[0]);
    const btn=`[data-a="orbDismantle"][data-x="${d.sid}:nul_platformu"]`;assert.equal(await page.locator(btn).count(),1,'SÖK düğmesi yok');
    assert.equal(await page.locator(btn).evaluate(b=>b.classList.contains('dis')),false);
    const r0=await page.evaluate(()=>({res:JSON.stringify(G.p.res),log:G.log.length}));
    await press(btn);await page.waitForSelector('[data-a="orbDismantleConfirm"]');
    const modal=await page.evaluate(()=>({refund:document.querySelector('.orbDismantleRefund')?.innerText,text:document.getElementById('modal').innerText.replace(/\s+/g,' ')}));
    assert.equal(modal.refund,'Yok (0)');assert.match(modal.text,/geri alınamaz/);
    await page.screenshot({path:path.join(out,'soku-onay-'+tag+'.png')});
    await press('[data-a="orbDismantleConfirm"]');await page.waitForFunction(s=>G.sys[s].built.nul_platformu===undefined,d.sid);
    await page.waitForFunction(()=>!document.querySelector('[data-a="orbDismantle"]'),null,{timeout:3000}).catch(()=>{});
    const a=await page.evaluate(([s,r0])=>({res:JSON.stringify(G.p.res)===r0.res,n:G.log.slice(r0.log).filter(x=>/söküldü/.test(x.m)).length,
     modal:!!document.querySelector('[data-a="orbDismantleConfirm"]'),btn:document.querySelectorAll('[data-a="orbDismantle"]').length}),[d.sid,r0]);
    assert.equal(a.res,true,'iade yok');assert.equal(a.n,1,'tek bildirim');assert.equal(a.modal,false);assert.equal(a.btn,0);
    return {refund:modal.refund};
   });
   await test('A1 '+tag+' söküm reddi: çatışmalı sistemde düğme pasif + gerekçe; dokunuş pencere açmaz, tesis kalır',async()=>{
    const d=await page.evaluate(id=>{const d=depositSite(id,3);showSys(id);return d;},fx.near[1]);
    const btn=`[data-a="orbDismantle"][data-x="${d.sid}:nul_platformu"]`;assert.equal(await page.locator(btn).count(),1);
    const why=await page.evaluate(()=>({dis:document.querySelector('[data-a="orbDismantle"]').classList.contains('dis'),w:document.querySelector('.orbDismantleWhy')?.innerText}));
    assert.equal(why.dis,true);assert.equal(why.w,'✕ Çatışma / abluka sürüyor');
    await press(btn);await page.waitForTimeout(250);
    const a=await page.evaluate(s=>({kept:G.sys[s].built.nul_platformu,modal:!!document.querySelector('[data-a="orbDismantleConfirm"]')}),d.sid);
    assert.equal(a.kept,0);assert.equal(a.modal,false);
    await page.screenshot({path:path.join(out,'soku-ret-'+tag+'.png')});
   });
   await test('B4 '+tag+' sensör: kendi sistemindeki Sensör Dizisi +3 hiperhat görüş; ikinci ve dördüncü halka görünür, beşinci görünmez (bulutsu dışı sistem)',async()=>{
    /* seed 11 başkenti bulutsuda (yalnız kendini görür — değişmeyen kural); dizi bulutsu dışı komşu kendi sisteme kurulur */
    const v=await page.evaluate(h0=>{const h=G.sys[h0].lanes.find(l=>!G.sys[l].nebulaS);territoryOwnerSet(G.sys[h],0);const s=G.sys[h];s.built=s.built||{};delete s.built.sensor;G._structAt=-1;updateVision();const before=new Set(G.vis);
     s.built.sensor=0;G._structAt=-1;updateVision();const after=new Set(G.vis);const gained=[...after].filter(x=>!before.has(x));
     const ring2=G.sys[h].lanes.flatMap(l=>G.sys[l].lanes).filter(x=>x!==h&&!G.sys[h].lanes.includes(x));
     /* TEKNİK-KABUL.0 B12: yerel +3 → kaynaktan R=4+mods.sensor sıçrama; R. halkada kazanım, R+1 ve ötesinde yok. */
     const dist=new Map([[h,0]]),q=[h];while(q.length){const x=q.shift();for(const l of G.sys[x].lanes)if(!dist.has(l)){dist.set(l,dist.get(x)+1);q.push(l);}}
     const R=1+(typeof SENSOR_ARRAY_BONUS==='number'?SENSOR_ARRAY_BONUS:1)+(G.p.mods.sensor|0);
     return {b:before.size,a:after.size,gained:gained.length,inRing2:gained.filter(x=>ring2.includes(x)).length,R,atR:gained.filter(x=>dist.get(x)===R).length,beyond:gained.filter(x=>dist.get(x)>R).length,lost:[...before].filter(x=>!after.has(x)).length};},fx.home);
    assert.ok(v.a>v.b,'görüş büyümedi');assert.ok(v.inRing2>0,'ikinci halka');assert.equal(v.lost,0);
    assert.ok(v.R>=4,'menzil 4+ (K0: 2)');assert.ok(v.atR>0,'R. (dördüncü+) halka görünür');assert.equal(v.beyond,0,'R+1 ötesi görünmez');
    await page.evaluate(h=>{showSys(h);},fx.home);await page.screenshot({path:path.join(out,'sensor-'+tag+'.png')});
    return v;
   });
   await test('C5 '+tag+' röle / kapı: iki uçlu doğrudan hatta gerçek yolculuk kısalır; tek röle kısaltmaz; kapı bacağı röle bonusu almaz; kart açıklaması',async()=>{
    const r=await page.evaluate(h=>{const n=G.sys[h].lanes[0];G.sys[h].built=G.sys[h].built||{};G.sys[n].built=G.sys[n].built||{};G.sys[n].surv=[...new Set([...(G.sys[n].surv||[]),0])];if(!G.sys[n].seen.includes(0))G.sys[n].seen.push(0);territoryOwnerSet(G.sys[n],0);G._structAt=-1;
     delete G.sys[h].built.role;delete G.sys[n].built.role;const none=travel(h,n);
     G.sys[h].built.role=0;G._structAt=-1;const one=travel(h,n);G.sys[n].built.role=0;G._structAt=-1;const two=travel(h,n);
     const gate=relayLegBonus(G.p,h,n,true),leg=relayLegBonus(G.p,h,n,false);showSys(n);
     return {none,one,two,gate,leg,n};},fx.home);
    assert.equal(r.one,r.none,'tek röle');assert.ok(r.two<r.none,'iki uç: '+r.two+' < '+r.none);assert.equal(r.gate,0);assert.equal(r.leg,.4);
    const card=await page.evaluate(()=>document.getElementById('panel').innerText.replace(/\s+/g,' '));
    assert.match(card,/Hiper Röle/);assert.match(card,/iki ucunda da kullanılabilir röle/);
    await page.screenshot({path:path.join(out,'role-'+tag+'.png')});
    return {none:r.none,one:r.one,two:r.two};
   });
   await test('D7 '+tag+' habitat kilidi: teknoloji olsa da HABİTAT KUR yok, kilit satırı; bayat eylem gerekçeyle reddedilir, bedel yok',async()=>{
    const s=await page.evaluate(()=>{G.p.techs.t_habitat=true;G.p.techs.t_koloni=true;
     for(const s of G.sys){if(s.owner>=0||claimOf(s)>=0||s.nest||s.ruin)continue;const p=s.planets.find(p=>!p.col&&p.owner<0&&habitatSiteOk(G.p,s,p));
      if(p){if(!s.seen.includes(0))s.seen.push(0);s.surv=[...new Set([...(s.surv||[]),0])];showSys(s.id);return {sid:s.id,pi:p.i};}}return null;});
    assert.ok(s,'habitat yeri yok');
    assert.equal(await page.locator('[data-a="habitat"]').count(),0,'HABİTAT KUR düğmesi kalmamalı');
    const lock=await page.evaluate(()=>[...document.querySelectorAll('.habLock[data-hab="locked"]')].map(x=>x.innerText));
    assert.ok(lock.length>=1);assert.match(lock[0],/Yeni habitat: İnşaat kültürü ile açılacak/);
    const b=await page.evaluate(s=>{const r=JSON.stringify(G.p.res),n=G.log.length;UI.act('habitat',s.sid+':'+s.pi);
     return {res:JSON.stringify(G.p.res)===r,col:!!G.sys[s.sid].planets[s.pi].col,msg:G.log.slice(n).map(x=>x.m).join(' | ')};},s);
    assert.equal(b.res,true);assert.equal(b.col,false);assert.match(b.msg,/Yeni habitat: İnşaat kültürü ile açılacak/);
    await page.screenshot({path:path.join(out,'habitat-kilit-'+tag+'.png')});
    return {lock:lock[0].slice(0,60)};
   });
   await test('B '+tag+' terraform sayacı: koloni kartında gerçek dokunuş → %0 · 14 ay; iki ay sonra %14 · 12 ay; t_terra1 önkoşulu t_habitat',async()=>{
    const t=await page.evaluate(()=>{const c=G.p.colonies[0],s=G.sys[c.s],p=s.planets[c.p];p.t='col';delete p.terra;p.terraJob=null;G.p.techs.t_terra1=true;showSys(s.id);
     return {sid:s.id,pi:p.i,req:TECHS.t_terra1.r};});
    assert.ok(t.req.includes('t_habitat'),'araştırma zinciri');
    await press(`[data-a="terra"][data-x="${t.sid}:${t.pi}"]`);await page.waitForFunction(()=>!document.querySelector('[data-a="terra"]'));
    const tx=()=>page.evaluate(()=>{const j=document.querySelector('.colTerra[data-terra="job"]');return j?j.innerText.replace(/\s+/g,' '):null;});
    assert.match(await tx(),/%0 · 14 ay kaldı/);
    await page.evaluate(s=>{monthOnce();monthOnce();showSys(s);},t.sid);assert.match(await tx(),/%14 · 12 ay kaldı/);
    await page.screenshot({path:path.join(out,'terraform-'+tag+'.png')});
   });
   await test('D9 '+tag+' eski kayıt: K0 habitatları yüklenir, panelde görünür, 3 ay yaşar ve Aether üretir; kayıt / yükleme aynı',async()=>{
    const o=await page.evaluate(txt=>{if(!deserialize(txt))return {ok:false};G.autoSave=false;UI.setSpeed(0);UI.closeModal();
     const habs=()=>G.sys.flatMap(s=>s.planets.filter(p=>p.hab&&p.col).map(p=>({s:s.id,i:p.i,o:p.owner,name:p.name})));
     const h0=habs(),mine=h0.filter(x=>x.o===0);if(!mine.length)return {ok:true,h0};showSys(mine[0].s);
     const shown=document.getElementById('panel').innerText.includes(mine[0].name);const aet0=G.p.res.aet||0;
     for(let i=0;i<3;i++)monthOnce();const h1=habs();const a=serialize();deserialize(a);const b=serialize();
     return {ok:true,h0:h0.length,mine:mine.length,shown,same:JSON.stringify(h1.map(x=>[x.s,x.i,x.o]))===JSON.stringify(h0.map(x=>[x.s,x.i,x.o])),aet:(G.p.res.aet||0)-aet0,rt:a===b};},OLD);
    assert.equal(o.ok,true,'kayıt yüklenmedi');assert.equal(o.h0,2);assert.ok(o.mine>=1);assert.equal(o.shown,true,'habitat panelde');
    assert.equal(o.same,true,'habitatlar yerinde');assert.ok(o.aet>0,'Aether üretimi');assert.equal(o.rt,true);
    await page.screenshot({path:path.join(out,'eski-habitat-'+tag+'.png')});
    return {mine:o.mine,aet:+o.aet.toFixed(2)};
   });
   await test('Z '+tag+' sayfa hatası yok',async()=>{assert.deepEqual(errors,[]);});
  }finally{await ctx.close();}
 }
}

(async()=>{
 await fs.mkdir(out,{recursive:true});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({executablePath:process.env.STARS_CHROMIUM_PATH||undefined});
 try{await run(browser);}finally{await browser.close();server.close();}
 await fs.writeFile(path.join(out,'sonuc.json'),JSON.stringify({root,passed,failed,rows},null,1));
 console.log('GEÇEN: '+passed+' KALAN: '+failed);process.exit(failed?1:0);
})();
