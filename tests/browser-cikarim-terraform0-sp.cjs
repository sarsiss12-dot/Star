'use strict';
/* ÇIKARIM-TERRAFORM.0 B9–B13 — gerçek Chromium kabulü (tek oyunculu).
   Koloni terraformu: başkent kartında 🌍 TERRAFORM düğmesine GERÇEK dokunuş / tıklama → iş açılır, tek ödeme, tek "Terraform başladı"
   bildirimi; ikinci dokunuş ikinci iş / ödeme açmaz ("zaten sürüyor"); çubuk %0, kalan 14 ay, hedef yaşanabilirlik; iki gerçek ay
   sonra %14 / 12 ay; duraklatılmışken (hız 0) gerçek zaman geçse de ilerlemez; kayıt → yükleme sonrası aynı; tamamlanma bir kez.
   Gaia: ölü dünya kartında 🌱 GAIA TERRAFORM düğmesi, tek ödeme, %0 / 5 yıl, ayrı çubuk; yetersiz kaynakta eksik miktar gerekçesi.
   800×360, 844×390, 915×412 dokunma; 1280×720 fare. STARS_ROOT=<kök> (K0 negatif), STARS_OUTPUT, STARS_CHROMIUM_PATH. Sıralı çalıştırın. */
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const {createServer}=require('node:http');
const {chromium}=require('playwright');

const root=path.resolve(process.env.STARS_ROOT||path.join(__dirname,'..'));
const out=path.resolve(process.env.STARS_OUTPUT||'/tmp/stars-ct0-sp');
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

/* Fikstür: doğal 100/11 galaksisi; oyuncu başkenti 'col' sınıfı yaşanabilir dünya, İklim Mühendisliği araştırılmış, kaynak yeterli. */
function fixture(){
 setupGame({...CFG,size:'ulu',aiCount:9,seed:11});
 G.autoSave=false;ADVISOR_OFF=true;
 $('title').classList.add('hidden');enterGame(true);UI.setSpeed(0);UI.closeModal();
 const c=G.p.colonies[0],s=G.sys[c.s],p=s.planets[c.p];p.t='col';delete p.terra;p.terraJob=null;
 G.p.techs.t_terra1=true;Object.assign(G.p.res,{min:5000,ene:5000,ala:5000});
 View.selSys=s;UI.tab('sistem');UI.refresh&&UI.refresh();UI.setSpeed(0);
 return {sid:s.id,pi:p.i,speed:G.speed};
}
function monthOnce(){const m=Math.floor(G.day/30);while(Math.floor(G.day/30)===m){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);}monthTick();}
function showSys(id){View.selSys=G.sys[id];UI.tab('sistem');UI.refresh&&UI.refresh();}
function terraText(){const j=document.querySelector('.colTerra[data-terra="job"]');const bar=j&&j.nextElementSibling&&j.nextElementSibling.querySelector('i');
 return j?{text:j.innerText.replace(/\s+/g,' '),bar:bar?bar.style.width:null}:null;}
function deadWorld(){const s=G.sys.find(s=>s.owner<0&&s.planets.length&&!s.planets.some(p=>p.col)&&claimOf(s)<0);const p=s.planets[0];p.shattered=true;p.devoured=0;p.owner=-1;p.col=null;
 if(!s.seen.includes(0))s.seen.push(0);if(!s.surv.includes(0))s.surv.push(0);G.p.techs.m_gaia=true;if(G.crisis){G.crisis.over=true;G.crisis.stage=0;}
 Object.assign(G.p.res,{ala:3000,min:5000,ene:3000});s._shat=undefined;return {sid:s.id,pi:p.i};}

async function run(browser){
 for(const [width,height] of [[800,360],[844,390],[915,412],[1280,720]]){
  const touch=width<1000,tag=width+'x'+height;
  const ctx=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,serviceWorkers:'block'});
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  const press=async sel=>{const b=page.locator(sel).first();await b.scrollIntoViewIfNeeded();if(touch)await b.tap();else await b.click();};
  try{
   await page.goto('http://127.0.0.1:'+server.address().port);
   for(const f of [monthOnce,showSys,terraText,deadWorld])await page.evaluate('window.'+f.name+'='+f.toString());
   const fx=await page.evaluate(fixture);
   await test('B '+tag+' koloni terraformu: gerçek dokunuş tek iş + tek ödeme + tek bildirim; ikinci dokunuş "zaten sürüyor"; %0 / 14 ay / hedef',async()=>{
    const r0=await page.evaluate(()=>({min:G.p.res.min,ene:G.p.res.ene,log:G.log.length,hab:habOf(G.p,G.sys[View.selSys.id].planets.find(p=>p.col&&p.owner===0))}));
    const btn=`[data-a="terra"][data-x="${fx.sid}:${fx.pi}"]`;assert.equal(await page.locator(btn).count(),1,'düğme yok');
    assert.match(await page.locator(btn).innerText(),new RegExp('yaşanabilirlik %'+r0.hab+' → %'+(r0.hab+12)));
    assert.equal(fx.speed,0,'fikstür duraklatılmış olmalı');
    await press(btn);await page.waitForFunction(()=>!document.querySelector('[data-a="terra"]'));
    const a=await page.evaluate(r0=>({job:G.sys[View.selSys.id].planets.find(p=>p.terraJob)?.terraJob||null,paid:{min:r0.min-G.p.res.min,ene:r0.ene-G.p.res.ene},
     start:G.log.slice(r0.log).filter(x=>/Terraform başladı/.test(x.m)).length,t:terraText(),btn:document.querySelectorAll('[data-a="terra"]').length}),r0);
    assert.deepEqual(a.job,{left:420,tot:420});assert.deepEqual(a.paid,{min:420,ene:260});assert.equal(a.start,1);assert.equal(a.btn,0,'iş sürerken düğme kalkar');
    assert.ok(a.t,'ilerleme satırı yok');assert.match(a.t.text,new RegExp('kademe 1 · %0 · 14 ay kaldı · hedef yaşanabilirlik %'+(r0.hab+12)));assert.equal(a.t.bar,'0%');
    /* ikinci giriş: aynı eylem (çift dokunuş / eski düğme) motor gerekçesi, ödeme yok */
    const b=await page.evaluate(x=>{const r={min:G.p.res.min,ene:G.p.res.ene};UI.act('terra',x);return {paid:r.min-G.p.res.min+r.ene-G.p.res.ene,last:G.log.at(-1).m};},fx.sid+':'+fx.pi);
    assert.equal(b.paid,0);assert.match(b.last,/Terraform zaten sürüyor — 14 ay kaldı/);
    await page.screenshot({path:path.join(out,'koloni-'+tag+'.png')});
    return {t:a.t.text.slice(0,80)};
   });
   await test('B '+tag+' ilerleme: duraklatılmışken gerçek zaman ilerletmez; 2 gerçek ay %14 / 12 ay; kayıt → yükleme aynı; 14. ayda tek tamamlanma',async()=>{
    const left0=await page.evaluate(()=>G.sys[View.selSys.id].planets.find(p=>p.terraJob).terraJob.left);await page.waitForTimeout(1500);
    const paused=await page.evaluate(()=>({left:G.sys[View.selSys.id].planets.find(p=>p.terraJob).terraJob.left,speed:G.speed}));
    assert.equal(paused.speed,0);assert.equal(paused.left,left0);
    const t2=await page.evaluate(()=>{monthOnce();monthOnce();showSys(View.selSys.id);return terraText();});
    assert.match(t2.text,/%14 · 12 ay kaldı/);assert.equal(t2.bar,'14%');
    const t3=await page.evaluate(()=>{const id=View.selSys.id,s=serialize();deserialize(s);showSys(id);return terraText();});
    assert.deepEqual(t3,t2);
    const done=await page.evaluate(()=>{const n0=G.log.length;for(let i=0;i<12;i++)monthOnce();const id=View.selSys.id;showSys(id);const p=G.sys[id].planets.find(p=>p.col&&p.owner===0);
     const n=G.log.slice(n0).filter(x=>/terraform edildi/.test(x.m)).length;for(let i=0;i<2;i++)monthOnce();
     return {n,again:G.log.slice(n0).filter(x=>/terraform edildi/.test(x.m)).length,terra:p.terra,job:p.terraJob,max:!!document.querySelector('.colTerra[data-terra="max"]')};});
    assert.equal(done.n,1);assert.equal(done.again,1);assert.equal(done.terra,1);assert.equal(done.job,null);assert.equal(done.max,true);
    return {t2:t2.text.slice(0,60)};
   });
   await test('B '+tag+' Gaia: ölü dünya kartı ayrı düğme, yetersizlikte eksik miktar; yeterlide gerçek dokunuş tek ödeme, ayrı çubuk %0 / 5 yıl',async()=>{
    const d=await page.evaluate(()=>{const d=deadWorld();G.p.res.ala=1000;showSys(d.sid);return d;});
    const btn=`[data-a="terraform"][data-x="${d.sid}:${d.pi}"]`;assert.equal(await page.locator(btn).count(),1,'Gaia düğmesi yok');
    const why=await page.evaluate(()=>document.querySelector('.gaiaWhy')?.innerText||'');assert.equal(why,'Yetersiz kaynak: 1200 Alaşım eksik');
    await page.evaluate(d=>{G.p.res.ala=3000;showSys(d.sid);},d);
    const r0=await page.evaluate(()=>({ala:G.p.res.ala,min:G.p.res.min,ene:G.p.res.ene,log:G.log.length}));
    await press(btn);await page.waitForTimeout(150);
    const g=await page.evaluate(([d,r0])=>{const p=G.sys[d.sid].planets[d.pi];showSys(d.sid);const el=document.querySelector('.gaiaTerra');
     return {tf:p.terraform&&{by:p.terraform.by,left:p.terraform.left},paid:{ala:r0.ala-G.p.res.ala,min:r0.min-G.p.res.min,ene:r0.ene-G.p.res.ene},
      start:G.log.slice(r0.log).filter(x=>/TERRAFORM BAŞLADI/.test(x.m)).length,bar:el&&el.querySelector('.gBar').style.width,text:el&&el.innerText.replace(/\s+/g,' '),
      colonyBar:!!document.querySelector('.colTerra[data-terra="job"]')};},[d,r0]);
    assert.deepEqual(g.tf,{by:0,left:60});assert.deepEqual(g.paid,{ala:2200,min:3600,ene:1800});assert.equal(g.start,1);assert.equal(g.bar,'0%');
    assert.match(g.text,/Gaia terraformu sürüyor · 5 yıl kaldı/);
    await page.screenshot({path:path.join(out,'gaia-'+tag+'.png')});
    return {text:g.text.slice(0,70)};
   });
   await test('B '+tag+' sayfa hatası yok',async()=>{assert.deepEqual(errors,[]);});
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
