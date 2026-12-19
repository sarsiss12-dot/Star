'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const {createHash}=require('node:crypto');
const {createServer}=require('node:http');
const {chromium}=require('playwright');

const root=path.resolve(process.env.STARS_ROOT||path.join(__dirname,'..'));
const rawPath=process.argv[2];
const isControl=process.env.ZORPOL_CONTROL==='1';
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json'};
const server=createServer(async(req,res)=>{
  const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname.replace(/^\/$/,'/index.html'));
  if(!file.startsWith(root+path.sep))return res.writeHead(404).end();
  try{res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'}).end(await fs.readFile(file));}
  catch{res.end();}
});
async function run(){
  const raw=await fs.readFile(rawPath,'utf8');
  assert.equal(createHash('sha256').update(raw).digest('hex'),'475b2308d6c81435de039ac4689e7f560b891a3f550c71efa459b7f661b835c6');
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const browser=await chromium.launch({executablePath:process.env.STARS_CHROMIUM_PATH,args:['--no-sandbox']});
  try{
    const page=await browser.newPage({viewport:{width:800,height:360},hasTouch:true,isMobile:true,serviceWorkers:'block'});
    const errs=[];
    page.on('pageerror',e=>errs.push(e.name));
    await page.goto('http://127.0.0.1:'+server.address().port);
    const origin=await page.evaluate(raw=>{
      ADVISOR_OFF=true;
      if(!deserialize(raw))throw Error('Save8 yükleme');
      $('title').classList.add('hidden');
      enterGame(true);UI.setSpeed(0);
      G.autoSave=false;
      const s=G.sys[84];
      View.cam.x=s.x;View.cam.y=s.y;
      return G.day;
    },raw);
    const before=await page.evaluate(()=>[serialize(),RND_STATE]);
    // Aynı sistemde filo varken çift dokunuş yıldız panelini seçer.
    const point=await page.evaluate(()=>{
      const s=G.sys[84],m=$('map').getBoundingClientRect(),q=View.w2s(s.x,s.y);
      return {x:q.x+m.left,y:q.y+m.top};
    });
    await page.touchscreen.tap(point.x,point.y);
    await page.touchscreen.tap(point.x,point.y);
    await page.waitForFunction(()=>View.selSys?.id===84,undefined,{timeout:2500});
    assert.deepEqual(await page.evaluate(()=>[serialize(),RND_STATE]),before);
    const initial=await page.locator('.battleWait').count();
    const t0=performance.now();
    await page.evaluate(()=>UI.setSpeed(1));
    await page.waitForFunction(t=>G.day>=t+1,origin,{timeout:15000});
    await page.evaluate(()=>UI.setSpeed(0));
    const advanceMs=Math.round(performance.now()-t0);
    // Sistem paneli, simülasyon adımından ayrı olan normal arayüz döngüsünde yenilenir.
    if(!isControl){
      await page.getByText('Son tur yörünge yapısı hasarı',{exact:true}).waitFor({state:'visible',timeout:8000});
      await page.locator('.battleWait').waitFor({state:'hidden',timeout:8000});
    }
    const observed=await page.evaluate(()=>{
      const s=G.sys[84],r=battleReportForPlayer(s);
      return {day:G.day,owner:s.owner,mode:G.speed,active:r?.active??null,displayedDamage:r?.orbitHit||0,
        waiting:document.querySelector('.battleWait')!==null,
        visibleDamage:document.body.innerText.includes('Son tur yörünge yapısı hasarı'),
        moving:[1,1271].map(id=>Boolean(G.fleets.find(f=>f.id===id)?.mv))};
    });
    console.log(JSON.stringify({control:isControl,viewport:[800,360],input:'touch',initialWaiting:initial>0,uiReadOnly:true,advanceMs,domMs:Math.round(performance.now()-t0),observed,errors:errs.length}));
    assert.equal(errs.length,0);
    if(isControl){
      assert.equal(observed.owner,3);
      assert.equal(observed.active,null);
      assert.deepEqual(observed.moving,[false,false]);
    }else{
      assert(initial>0);
      assert.equal(observed.owner,0);
      assert.equal(observed.active,false);
      assert(observed.displayedDamage>0&&observed.visibleDamage);
      assert.deepEqual(observed.moving,[true,true]);
    }
  }finally{await browser.close();}
}
run().catch(error=>{console.error(error);process.exitCode=1;}).finally(()=>server.close());
