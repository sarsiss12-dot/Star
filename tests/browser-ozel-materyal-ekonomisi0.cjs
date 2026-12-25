'use strict';
/* ÖZEL-MATERYAL-EKONOMİSİ.0 — gerçek Chromium kabulü.
   OME_STAGE=A : madde 1–4 — doğal 100/11 galaksisindeki gerçek Aether (gaz devi) yatağı; gezegen kartı yolu (yörünge, habitat
                 gerekmez), uzaktan inşaat penceresinde araştırma kilidi gerekçesi + süre/verim/bakım, gerçek dokunuşla kuyruğa ekleme,
                 varışta tek ödeme, kurulmadan üretim yok, kurulunca aylık Aether ve enerji bakımı. 800×360, 844×390, 915×412 dokunma;
                 1280×720 fare.
   STARS_ROOT=<kök> başka kökü (K0) koşar; STARS_OUTPUT ekran görüntüsü / sonuç dizini. Chromium: STARS_CHROMIUM_PATH. Sıralı çalıştırın. */
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const {createServer}=require('node:http');
const {chromium}=require('playwright');

const root=path.resolve(process.env.STARS_ROOT||path.join(__dirname,'..'));
const out=path.resolve(process.env.STARS_OUTPUT||'/tmp/stars-ome0');
const stage=process.env.OME_STAGE||'A';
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

/* Fikstür: doğal galaksi; oyuncu gerçek Aether yatağını taramış, inşaat gemisi yatağın sisteminde. Teknoloji başta YOK. */
function aetherFixture(){
 setupGame({...CFG,size:'ulu',aiCount:9,seed:11,strategic:true});
 G.autoSave=false;ADVISOR_OFF=true;
 $('title').classList.add('hidden');enterGame(true);UI.setSpeed(0);UI.closeModal();
 /* mevcut sahipsiz sistem kuralı: başka devletin hak iddiası altındaki yatak (100/11'de sistem 15) kapalı kalır; iddiasız olanı seç */
 const s=G.sys.find(s=>s.owner<0&&claimOf(s)<0&&s.planets.some(p=>p.strategic==='aet'));
 if(!s.seen.includes(0))s.seen.push(0);if(!s.surv.includes(0))s.surv.push(0);
 delete G.p.techs.m_aether;Object.assign(G.p.res,{min:4000,ala:1500,ene:3000});G.p.res.aet=0;
 const f=newFleet(G.p,s.id,[{c:'ins'}],'Kurucu');
 View.sel=f;View.selSys=s;UI.tab('sistem');UI.refresh&&UI.refresh();
 return {sid:s.id,fid:f.id,pl:s.planets.find(p=>p.strategic==='aet').t};
}
function monthOnce(){const m=Math.floor(G.day/30);while(Math.floor(G.day/30)===m){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);}monthTick();}

async function stageA(browser){
 for(const [width,height] of [[800,360],[844,390],[915,412],[1280,720]]){
  const touch=width<1000,tag=width+'x'+height;
  const ctx=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,serviceWorkers:'block'});
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  const press=async sel=>{const b=page.locator(sel).first();await b.scrollIntoViewIfNeeded();if(touch)await b.tap();else await b.click();};
  try{
   await page.goto('http://127.0.0.1:'+server.address().port);
   await page.evaluate('window.monthOnce='+monthOnce.toString());
   const fx=await page.evaluate(aetherFixture);
   await test('A '+tag+' gezegen kartı: kolonileştirilemez dünya, yörünge tesisi, habitat gerekmez, araştırma kilidi',async()=>{
    /* Gemi sistemdeyken visionSync (SON-DÜZELTME-SAVE0) kartı er geç "Tesis yok" yapar; okuma anı yarışıyordu. İki durum da açıkça kurulur. */
    const seen=await page.evaluate(sid=>{updateVision();UI.refresh(true);return [...document.querySelectorAll('.materialDeposit')].map(x=>x.innerText).find(x=>/Aether/.test(x))||'';},fx.sid);
    assert.match(seen,/Tesis yok · iki yöntemden biri seçilebilir/);
    const t=await page.evaluate(sid=>{G.vis.delete(sid);UI.refresh(true);return [...document.querySelectorAll('.materialDeposit')].map(x=>({way:x.dataset.way,text:x.innerText,opts:[...x.querySelectorAll('.materialOption')].map(o=>o.dataset.method+':'+o.dataset.ok)}));},fx.sid);
    await page.evaluate(()=>{updateVision();UI.refresh(true);});
    const row=t.find(x=>/Aether/.test(x.text));assert.ok(row,'Aether satırı yok: '+JSON.stringify(t));
    /* ÇIKARIM-TERRAFORM.0 A2: tesis yokken kart iki yöntemi birlikte gösterir (data-way="choice"); şu an görünmeyen yabancı
       olmayan sistemde tesis / kilit durumu sızdırılmaz ("Tesis durumu bilinmiyor"), yörünge seçeneği araştırma kilidiyle. */
    assert.equal(row.way,'choice');assert.deepEqual(row.opts,['colony:0','orbit:0']);assert.match(row.text,/Aether Yörünge Toplayıcısı/);assert.match(row.text,/habitat gerekmez/);assert.match(row.text,/🔒/);assert.match(row.text,/Tesis durumu bilinmiyor/);
    return {pl:fx.pl,text:row.text.replace(/\s+/g,' ').slice(0,160)};
   });
   await test('A '+tag+' uzaktan inşaat: kilit gerekçesi, süre/verim/bakım; teknolojiyle gerçek dokunuş kuyruğa ekler, varışta tek ödeme',async()=>{
    await press('#panel [data-a="remoteBuild"], [data-a="remoteBuild"]');
    await page.waitForSelector('#remoteStructure');
    await page.selectOption('#remoteTarget',String(fx.sid));await page.selectOption('#remoteStructure','aether_toplayici');
    try{await page.waitForFunction(()=>/Egzotik Akışkan/.test(document.getElementById('remoteQuote')?.innerText||''),null,{timeout:8000});}
    catch(e){throw new Error('önizleme: '+await page.evaluate(()=>document.getElementById('remoteQuote')?.innerText+' | '+document.getElementById('remoteStructure')?.value+' | '+document.getElementById('remoteTarget')?.value));}
    const lock=await page.evaluate(()=>({q:document.getElementById('remoteQuote').innerText,dis:document.getElementById('remoteConfirm').disabled}));
    assert.equal(lock.dis,true);assert.match(lock.q,/Gereken araştırma: Egzotik Akışkan Mühendisliği/);assert.match(lock.q,/\(eksik\)/);assert.match(lock.q,/7 enerji\/ay/);
    await page.evaluate(()=>{G.p.techs.m_aether=true;});
    await page.selectOption('#remoteStructure','bilim_ist');await page.selectOption('#remoteStructure','aether_toplayici');
    try{await page.waitForFunction(()=>!document.getElementById('remoteConfirm').disabled,null,{timeout:8000});}
    catch(e){throw new Error('onay kapalı: '+await page.evaluate(()=>document.getElementById('remoteQuote')?.innerText));}
    const ok=await page.evaluate(()=>document.getElementById('remoteQuote').innerText);
    /* UZAY-ALTYAPI.0 A4: bilgi satırına gerçek bedel eklendi (Süre · Bedel · Araştırma); bedel parçası zorunlu */
    assert.match(ok,/Süre \d+ gün · Bedel \d+ Mineral · \d+ Alaşım · Araştırma: Egzotik Akışkan Mühendisliği ✓ · Verim 1\.25 Aether Gazı\/ay · Bakım 7 enerji\/ay/);
    await page.screenshot({path:path.join(out,'A-onizleme-'+tag+'.png')});
    const before=await page.evaluate(()=>({min:G.p.res.min,ala:G.p.res.ala}));
    await press('#remoteConfirm');
    const st=await page.evaluate(([fid,sid,b])=>{const f=G.fleets.find(f=>f.id===fid);for(let i=0;i<20&&!G.sys[sid].work?.length;i++){RemoteConstruction.tick?.(1);dailyTick(.01);}
     const paid=b.min-G.p.res.min,dup=RemoteConstruction.enqueue(newFleet(G.p,sid,[{c:'ins'}],'İkinci'),sid,'aether_toplayici');
     return {tasks:RemoteConstruction.tasks(f).map(t=>t.key+':'+t.state),cost:structCost(G.p,'aether_toplayici'),paid:Math.round(paid*100)/100,works:G.sys[sid].work.length,dup:dup.ok,dupWhy:dup.why};},[fx.fid,fx.sid,before]);
    assert.equal(st.paid,st.cost.min);assert.equal(st.works,1);assert.equal(st.dup,false);
    /* gemi yatağın sisteminde: görev aynı dokunuşta 'building' olabilir (ödeme yalnız bu aşamada, bir kez) */
    assert.equal(st.tasks.length,1);assert.match(st.tasks[0],/^aether_toplayici:(queued|travel|building)$/);
    const run=await page.evaluate(sid=>{const s=G.sys[sid],r={};for(let i=0;i<20&&!s.work?.length;i++){RemoteConstruction.tick?.(1);dailyTick(.5);}
     r.started=!!s.work?.length;r.aet0=G.p.res.aet;monthOnce();r.aetBuilding=G.p.res.aet;
     for(let i=0;i<14&&s.built?.aether_toplayici===undefined;i++)monthOnce();r.built=s.built?.aether_toplayici;
     const a=G.p.res.aet;monthOnce();r.month=Math.round((G.p.res.aet-a)*100)/100;r.hab=s.planets.some(p=>p.hab);return r;},fx.sid);
    assert.equal(run.started,true);assert.equal(run.aetBuilding,0);assert.equal(run.built,0);assert.equal(run.month,1.25);assert.equal(run.hab,false);
    return {...run,paidMin:st.paid,task:st.tasks[0],dupWhy:st.dupWhy};
   });
   await test('A '+tag+' sayfa hatası yok',async()=>{assert.deepEqual(errors,[]);});
  }finally{await ctx.close();}
 }
}
(async()=>{
 await fs.mkdir(out,{recursive:true});await new Promise(done=>server.listen(0,'127.0.0.1',done));
 const browser=await chromium.launch({executablePath:process.env.STARS_CHROMIUM_PATH||'/opt/pw-browsers/chromium',args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  if(stage==='A')await stageA(browser);
  else throw new Error('Bilinmeyen OME_STAGE '+stage);
 }finally{await browser.close();server.close();
  await fs.writeFile(path.join(out,'sonuc-'+stage+'.json'),JSON.stringify({root,stage,passed,failed,rows},null,1));
  console.log(`GEÇEN: ${passed} KALAN: ${failed}`);process.exitCode=failed?1:0;}
})();
