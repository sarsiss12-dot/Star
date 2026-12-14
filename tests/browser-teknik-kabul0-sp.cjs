'use strict';
/* TEKNİK-KABUL.0 B11 — gerçek Chromium SP (800×360 / 844×390 / 915×412 dokunmatik, 1280×720 PC): aktif hiper röle hattı
   haritada çizilir (View._relayDrawn), tek uç çizilmez, KATMANLAR "Röle hatları" düğmesi kapatır / açar, RNG değişmez.
   STARS_ROOT=<K0> negatif (View.relayLegList yok), STARS_OUTPUT, STARS_CHROMIUM_PATH. Sıralı çalıştırın. */
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const fss=require('node:fs');
const zlib=require('node:zlib');
const path=require('node:path');
const {createServer}=require('node:http');
const {chromium}=require('playwright');

const root=path.resolve(process.env.STARS_ROOT||path.join(__dirname,'..'));
const out=path.resolve(process.env.STARS_OUTPUT||'/tmp/stars-tk0-sp');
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

/* Fikstür: doğal 100/9 galaksisi (seed 11); başkent ve başkente doğrudan bağlı bir komşu oyuncunun, ikisinde de Hiper Röle. */
function fixture(){
 setupGame({...CFG,size:'ulu',aiCount:9,seed:11});
 G.autoSave=false;ADVISOR_OFF=true;
 $('title').classList.add('hidden');enterGame(true);UI.setSpeed(0);UI.closeModal();
 const H=G.sys[G.p.home],n=G.sys[H.lanes.find(l=>!G.sys[l].nebulaS)];territoryOwnerSet(n,0);
 H.built=H.built||{};n.built=n.built||{};return {home:H.id,n:n.id};
}
async function run(browser){
 for(const [width,height] of [[800,360],[844,390],[915,412],[1280,720]]){
  const touch=width<1000,tag=width+'x'+height;
  const ctx=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,serviceWorkers:'block'});
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  const press=async sel=>{const b=page.locator(sel).first();await b.scrollIntoViewIfNeeded();if(touch)await b.tap();else await b.click();};
  try{
   await page.goto('http://127.0.0.1:'+server.address().port);
   await page.waitForFunction(()=>typeof setupGame==='function'&&typeof CFG==='object');
   const fx=await page.evaluate('('+fixture.toString()+')()');
   await test('B11 '+tag+' röle hattı: tek uçta çizilmez, iki uçlu doğrudan hatta turkuaz kesik çizgi; KATMANLAR düğmesi kapatır/açar; Save8/RNG değişmez',async()=>{
    assert.equal(await page.evaluate(()=>typeof View.relayLegList),'function','View.relayLegList yok (K0)');
    const wait=()=>page.waitForTimeout(250);
    await page.evaluate(fx=>{G.sys[fx.home].built.role=0;G._structAt=-1;View.focus&&View.focus(G.sys[fx.home]);View.zoom=Math.max(View.zoom||0,.6);},fx);await wait();
    const one=await page.evaluate(()=>({legs:View.relayLegList().length,drawn:View._relayDrawn|0}));
    await page.evaluate(fx=>{G.sys[fx.n].built.role=0;G._structAt=-1;},fx);await wait();
    const two=await page.evaluate(()=>({legs:View.relayLegList().map(x=>x.join('-')),drawn:View._relayDrawn|0}));
    const s0=await page.evaluate(()=>{UI.setSpeed(0);return {s:serialize(),r:RND_STATE,sp:G.speed};});
    await page.screenshot({path:path.join(out,'role-'+tag+'.png')});
    const openMenu=async()=>{if(!(await page.locator('#relayLinksBtn').isVisible()))await press('[data-a="grpTog"][data-x="map"]');};
    await openMenu();await press('#relayLinksBtn');await wait();
    const off=await page.evaluate(()=>({on:RELAY_LINKS_ON,drawn:View._relayDrawn|0,btn:!!document.querySelector('#relayLinksBtn')&&document.querySelector('#relayLinksBtn').classList.contains('on')}));
    await openMenu();await press('#relayLinksBtn');await wait();
    const on=await page.evaluate(()=>({on:RELAY_LINKS_ON,drawn:View._relayDrawn|0}));
    const s1=await page.evaluate(()=>({s:serialize(),r:RND_STATE,sp:G.speed}));
    assert.equal(s1.sp,0,'oyun hızı düğmeyle değişti');
    assert.equal(one.legs,0,'tek uç');assert.equal(one.drawn,0,'tek uç çizildi');
    assert.equal(two.legs.length,1,'iki uçlu hat listede');assert.ok(two.drawn>=1,'iki uçlu hat çizilmedi');
    assert.equal(off.on,false);assert.equal(off.drawn,0,'kapalıyken çizim');assert.equal(off.btn,false,'düğme kapalı görünmeli');assert.equal(on.on,true);assert.ok(on.drawn>=1);
    assert.equal(s1.r,s0.r,'RNG değişti');if(s1.s!==s0.s){const a=JSON.parse(s0.s),b=JSON.parse(s1.s),d=[];(function f(x,y,p){if(JSON.stringify(x)===JSON.stringify(y))return;if(x&&y&&typeof x=='object'&&typeof y=='object'){for(const k of new Set([...Object.keys(x),...Object.keys(y)]))f(x[k],y[k],p+'.'+k);return;}d.push(p+':'+JSON.stringify(x)+'→'+JSON.stringify(y));})(a,b,'');assert.fail('Save8 değişti '+d.slice(0,6).join(' ; '));}assert.deepEqual(errors,[]);
    return {one,two,off,on};
   });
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
