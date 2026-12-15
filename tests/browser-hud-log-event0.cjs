'use strict';
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const {createServer} = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const {chromium} = require('playwright');

const candidate = path.resolve(__dirname, '..');
const root = path.resolve(process.env.STARS_ROOT || candidate);
const out = path.resolve(process.env.STARS_OUTPUT || '/tmp/hud-log-event0');
const stage = process.env.HUD_LOG_STAGE || 'A';
const control = process.env.HUD_LOG_CONTROL === '1';
const views = [[640,360,true],[800,360,true],[844,390,true],[915,412,true],[1280,720,false]];
const settle = page => page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
const box = (page, id) => page.locator('#'+id).boundingBox();
const tap = (page, touch, point) => touch ? page.touchscreen.tap(point.x, point.y) : page.mouse.click(point.x, point.y);
const use = (locator, touch) => touch ? locator.tap() : locator.click();
const distance = (a,b) => Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y));
const overlap = (a,b) => a && b && a.x < b.x+b.width && b.x < a.x+a.width && a.y < b.y+b.height && b.y < a.y+a.height;

function serve(roots) {
  return createServer(async (req,res) => {
    const route = new URL(req.url, 'http://localhost').pathname;
    const match = route.match(/^\/([AB])\/(.*)$/);
    if (!match) return res.writeHead(404).end();
    const base = roots[match[1]];
    const file = path.resolve(base, match[2] || 'index.html');
    if (!file.startsWith(base+path.sep)) return res.writeHead(403).end();
    const types = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json'};
    try {
      const bytes = await fs.readFile(file);
      return res.writeHead(200,{'Content-Type':types[path.extname(file)] || 'application/octet-stream'}).end(bytes);
    } catch {
      return res.writeHead(404).end();
    }
  });
}

function instrument() {
  const raf = window.requestAnimationFrame;
  window.hudMeasure = [];
  window.requestAnimationFrame = function (callback) {
    if (callback.name !== 'layout') return raf.call(window, callback);
    return raf.call(window, t => {
      const start = performance.now();
      try { callback(t); } finally { hudMeasure.push(performance.now()-start); }
    });
  };
}

function setup({size='ulu',ai=9,notes=1,pins=1}={}) {
  setupGame({...CFG,seed:11,size,aiCount:ai});
  G.autoSave=false;
  ADVISOR_OFF=true;
  $('title').classList.add('hidden');
  enterGame(true);
  LOOP.on=false;
  UI.closeModal();
  UI.setSpeed(0);
  AUTO_EVENT=false;
  $('alerts').replaceChildren();
  G.inbox=[];
  const q=UI.fleetQuickState();
  window.hudFixture={fleets:[],clicks:[]};
  for (let i=0;i<9;i++) {
    const f=newFleet(G.p,G.p.home,[{c:'kor'}],'HUD Muhafızı '+i);
    hudFixture.fleets.push(f.id);
    if (i<pins) q.pins.set(f.id,f);
  }
  View.sel=G.fleets.find(f=>f.id===hudFixture.fleets[0]);
  UI.tab('filo');
  UI.fleetQuickRefresh();
  for(let i=0;i<notes;i++) UI.notify({kind:'hudTest',key:'hud-fixture-'+i,title:'HUD bildirimi '+i,sub:'Sınama'});
  UI.drawInbox();
  for (const type of ['click','pointerup']) document.addEventListener(type,e=>{
    const action=e.target.closest('[data-a]');
    if (e.isTrusted) hudFixture.clicks.push({type,target:e.target.id||e.target.tagName,action:action?.dataset.a,id:action?.dataset.x});
  },true);
}

async function drag(page,id,x,y,touch,{cancel=false,second=false}={}) {
  const grip=await box(page,id);
  assert(grip,'Tutamak görünür');
  const a={id:1,x:grip.x+grip.width/2,y:grip.y+grip.height/2};
  if (!touch) {
    await page.mouse.move(a.x,a.y); await page.mouse.down();
    await page.mouse.move(x,y,{steps:8}); await page.mouse.up();
  } else {
    const cdp=await page.context().newCDPSession(page);
    try {
      const send=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
      await send('touchStart',[a]);
      await page.waitForTimeout(375);
      for(let i=1;i<=8;i++) await send('touchMove',[{...a,x:a.x+(x-a.x)*i/8,y:a.y+(y-a.y)*i/8}]);
      if(second) {
        await send('touchStart',[{...a,x,y},{id:2,x:145,y:245}]);
        await send('touchMove',[{...a,x,y},{id:2,x:190,y:255}]);
      }
      await send(cancel?'touchCancel':'touchEnd',[]);
    } finally { await cdp.detach(); }
  }
  await settle(page);
}

async function measure(page) {
  return page.evaluate(()=>{
    const read=id=>{
      const e=$(id),r=e.getBoundingClientRect();
      return {x:r.x,y:r.y,width:r.width,height:r.height,hidden:e.hidden,z:getComputedStyle(e).zIndex};
    };
    return {
      event:read('eventHud'),fleet:read('fleetHud'),log:read('alerts'),panel:read('sidebar'),toggle:read('sbToggle'),
      logCount:$('alerts').childElementCount,
      logPointer:[...document.querySelectorAll('#alerts,#alerts *')].map(e=>getComputedStyle(e).pointerEvents),
      eventAnchor:localStorage.getItem('stars:eventHud'),fleetAnchor:localStorage.getItem('stars:fleetHud'),
      layoutCount:hudMeasure.length
    };
  });
}

async function world(page) {
  const row=await page.evaluate(()=>({save:serialize(),rng:RND_STATE,cam:JSON.stringify([View.cam,View._pan,View.aimFleet]),speed:G.speed}));
  return {...row,save:createHash('sha256').update(row.save).digest('hex')};
}

function alerts(count) {
  $('alerts').replaceChildren();
  for(let i=0;i<count;i++) UI.alert(i%2?'Otomasyon sınaması · uzun günlük uyarısı '.repeat(8):'Otomasyon sınaması '+i,i%2?'war':'sci');
}

async function logMatrix(page,touch,width,beforeWorld) {
  const result={};
  const capture=async name=>{
    await settle(page);
    result[name]=await measure(page);
  };
  await capture('empty');
  await page.evaluate(alerts,1); await capture('one');
  await page.evaluate(alerts,6); await capture('six');
  assert.equal(result.six.logCount,4,'Dört kısa log sınırı');
  assert(result.six.logPointer.every(x=>x==='none'));
  result.hits=await page.evaluate(()=>{
    const log=$('alerts'),children=[...log.children];
    const inside=(r,x,y)=>r.left<x&&x<r.right&&r.top<y&&y<r.bottom;
    const find=(selector,scope)=>{
      for(const entry of children){
        const r=entry.getBoundingClientRect();
        for(let y=Math.ceil(r.top)+2;y<r.bottom-1;y+=4)for(let x=Math.ceil(r.left)+2;x<r.right-1;x+=4){
          const el=document.elementFromPoint(x,y);
          if(selector==='#map'&&[[-14,0],[14,0],[0,-14],[0,14]].some(([dx,dy])=>document.elementFromPoint(x+dx,y+dy)?.id!=='map'))continue;
          if(el?.closest(selector)&&(!scope||inside($(scope).getBoundingClientRect(),x,y)))return {x,y,hit:el.closest(selector).dataset.x||el.id};
        }
      }
      return null;
    };
    return {map:find('#map'),fleet:find('#fleetQuickbar button','fleetQuickbar'),event:find('#inbox .nCard','inbox')};
  });
  await page.screenshot({path:path.join(out,'log-'+width+'.png')});
  await page.evaluate(alerts,0); await capture('removed');
  assert.deepEqual(await world(page),beforeWorld);
  if (!control) {
    for (const row of [result.one,result.six,result.removed]) {
      assert.equal(row.layoutCount,result.empty.layoutCount,'Log boyutu yerleşim çalıştırdı');
      for(const item of ['event','fleet']) {
        assert(distance(row[item],result.empty[item])<=1, item+' konumu logla değişti');
        assert.equal(row[item].width,result.empty[item].width);
        assert.equal(row[item+'Anchor'],result.empty[item+'Anchor']);
      }
    }
    await page.evaluate(alerts,6);await settle(page);
    const cam=await page.evaluate(()=>JSON.stringify(View.cam));
    if(result.hits.map){
      assert.equal(await page.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id,result.hits.map),'map');
      await tap(page,touch,result.hits.map);
      result.mapInput=await page.evaluate(()=>hudFixture.clicks.some(e=>e.type==='pointerup'&&e.target==='map'));
      assert(result.mapInput,'Log içindeki boş harita dokunuşu '+JSON.stringify(await page.evaluate(()=>hudFixture.clicks)));
    }
    if(result.hits.fleet){
      await tap(page,touch,result.hits.fleet);
      assert.equal(await page.evaluate(()=>View.sel?.id),Number(result.hits.fleet.hit));
      result.fleetInput=await page.evaluate(()=>hudFixture.clicks.some(e=>e.type==='pointerup'&&e.action==='fleetQuickSelect'));
      assert(result.fleetInput,'Log üzerinden gerçek filo girdisi');
    }
    assert.equal(await page.evaluate(()=>JSON.stringify(View.cam)),cam);
    const before=await measure(page);
    if(width===800){
      await page.evaluate(()=>UI.saveMenu());
      const slider=page.locator('#alertOpacity');
      await slider.press('Home');
      await page.waitForFunction(()=>localStorage.getItem('stars:alertOpacity')==='25');
      await use(page.locator('#modal .mhd [data-a="closem"]').first(),touch);
      const after=await measure(page);
      assert.equal(await page.locator('#alerts').evaluate(e=>getComputedStyle(e).opacity),'0.25');
      assert(distance(before.event,after.event)<=1&&distance(before.fleet,after.fleet)<=1);
      await page.waitForFunction(()=>$('alerts').childElementCount===0);
      await settle(page);
      const faded=await measure(page);
      assert(distance(before.event,faded.event)<=1&&distance(before.fleet,faded.fleet)<=1);
      result.opacityAndFade={before,after,faded};
    }
  }
  return result;
}

async function main() {
  await fs.mkdir(out,{recursive:true});
  const server=serve({A:root,B:root});
  await new Promise(done=>server.listen(0,'127.0.0.1',done));
  const browser=await chromium.launch({executablePath:process.env.STARS_CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage']});
  try {
    const result=[];
    for (const [width,height,touch] of views) {
      const context=await browser.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch,serviceWorkers:'block'});
      try {
        await context.addInitScript(instrument);
        const page=await context.newPage();
        const errors=[];
        page.on('pageerror',e=>errors.push(e.message));
        await page.goto('http://127.0.0.1:'+server.address().port+'/B/');
        await page.evaluate(setup,{});
        await settle(page);
        const row={width,height,touch,beforeWorld:await world(page)};
        Object.assign(row,await logMatrix(page,touch,width,row.beforeWorld));
        assert.deepEqual(errors,[]);
        result.push(row);
        console.log((control?'K0':'PASS')+' '+stage+' '+width+'×'+height);
      } finally { await context.close(); }
    }
    if(control) assert(result.some(r=>distance(r.empty.fleet,r.six.fleet)>1),'K0 log kayması yeniden üretilmeli');
    else assert(result.some(r=>r.fleetInput)&&result.some(r=>r.mapInput),'Filo ve harita log kesişimi');
    await fs.writeFile(path.join(out,stage+'.json'),JSON.stringify(result,null,2)+'\n');
  } finally {
    await browser.close();
    await new Promise(done=>server.close(done));
  }
}
main().catch(e=>{console.error(e);process.exitCode=1;});
