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
const negative = process.env.HUD_LOG_NEGATIVE;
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
  for (const type of ['click','pointerdown','pointerup']) document.addEventListener(type,e=>{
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
    if(result.hits.event){
      await page.evaluate(alerts,6);await settle(page);
      await tap(page,touch,result.hits.event);
      result.eventInput=await page.evaluate(()=>hudFixture.clicks.some(e=>e.type==='click'&&e.action==='openNote'));
    }
  }
  return result;
}

async function togglePanel(page,touch,off,keyboard=false) {
  const button=page.locator('#sbToggle');
  if(control||keyboard)await button.press('Enter');
  else if(touch){
    // CDP sürüklemesinin ardından Chromium'un dokunma ayırma penceresi kapanır.
    await page.waitForTimeout(300);
    const r=await button.boundingBox(),x=r.x+r.width/2,y=r.y+r.height/2;
    const cdp=await page.context().newCDPSession(page);
    try{
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
      await page.waitForTimeout(45);
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    }finally{await cdp.detach();}
  }else await use(button,touch);
  await page.waitForFunction(off=>$('sidebar').classList.contains('off')===off&&
    $('sidebar').getAnimations().every(a=>a.playState==='finished'),off,{timeout:3000}).catch(async error=>{
      console.error('Panel girdisi',await page.evaluate(()=>({class:$('sidebar').className,inputs:hudFixture.clicks.slice(-8)})));
      throw error;
    });
  await settle(page);
}

async function panelMatrix(page,touch,width,beforeWorld) {
  const results={initial:await measure(page)};
  const endX=width-25;
  await drag(page,'eventHudGrip',endX,124,touch);
  await page.waitForFunction(()=>localStorage.getItem('stars:eventHud')!==null);
  results.dragged=await measure(page);
  await page.screenshot({path:path.join(out,'panel-acik-'+width+'.png')});
  await togglePanel(page,touch,true);
  results.closed=await measure(page);
  await page.screenshot({path:path.join(out,'panel-kapali-'+width+'.png')});
  await togglePanel(page,touch,false);
  results.reopened=await measure(page);
  assert.deepEqual(await world(page),beforeWorld);
  if(negative==='k0')assert(distance(results.dragged.event,results.closed.event)<=1,'K0 panel değişimi event konumunu kaydırdı');
  if(control)return results;
  assert(overlap(results.dragged.event,results.dragged.panel),'Event sağ panelin üzerinde');
  assert(results.dragged.event.x<results.dragged.panel.x,'Kısmi örtüşme');
  const anchor=results.dragged.event;
  const same=async label=>{
    const current=await measure(page);
    assert(distance(current.event,anchor)<=1,label+' konumu '+JSON.stringify(current.event));
    assert.equal(current.event.width,anchor.width,label+' genişliği');
    assert.equal(current.eventAnchor,results.dragged.eventAnchor,label+' kayıtlı konumu');
    results[label]=current;
  };
  await same('panel-donusu');
  assert(distance(anchor,results.closed.event)<=1);
  await use(page.locator('#tabs [data-x="intel"]'),touch);
  const widthBefore=(await box(page,'sidebar')).width;
  await page.locator('#sbResize').press('Home');await settle(page);
  const widest=await box(page,'sidebar');
  assert(widest.width>widthBefore,'İstihbarat genişliği değişti');
  await same('panel-genis');
  const card=await page.locator('#inbox .nCard').first().boundingBox();
  assert(card.x>=widest.x-1&&card.x+card.width<=widest.x+widest.width+1,'Kart sağ panelin tamamıyla üzerinde');
  results.fullCard={card,panel:widest};
  await use(page.locator('#tabs [data-x="filo"]'),touch);await settle(page);
  await page.evaluate(()=>{
    const q=UI.fleetQuickState();
    for(const id of hudFixture.fleets)q.pins.set(id,G.fleets.find(f=>f.id===id));
    UI.fleetQuickRefresh();
    for(let i=1;i<6;i++)UI.notify({kind:'hudTest',key:'hud-next-'+i,title:'Yeni olay '+i});
  });
  await page.locator('#inbox .nCard').nth(5).waitFor();await settle(page);
  await same('dokuz-filo-alti-olay');
  await page.waitForFunction(()=>[...$('inbox').querySelectorAll('.nCard')].every(e=>e.getAnimations().every(a=>a.playState==='finished')));
  const gap=await page.evaluate(()=>{
    const [a,b]=[...$('inbox').querySelectorAll('.nCard')].map(e=>e.getBoundingClientRect());
    const x=(a.left+a.right)/2,y=(a.bottom+b.top)/2;
    const top=document.elementFromPoint(x,y);
    return {x,y,space:b.top-a.bottom,tag:top?.id||top?.tagName,event:!!top?.closest('#eventHud')};
  });
  assert(gap.space>1&&!gap.event,'Kartlar arası boşluk açık '+JSON.stringify(gap));
  results.gap=gap;
  await page.evaluate(alerts,6);await settle(page);
  await same('alti-log');
  const list=page.locator('#inbox');
  assert(await list.evaluate(e=>e.scrollHeight>e.clientHeight));
  if(touch){
    const r=await box(page,'inbox'),x=r.x+r.width*.7,y=r.y+r.height-14;
    const cdp=await page.context().newCDPSession(page);
    try{
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
      for(let i=1;i<=7;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-i*8}]});
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    }finally{await cdp.detach();}
  }else{
    await list.hover();await page.mouse.wheel(0,95);
  }
  await page.waitForFunction(()=>$('inbox').scrollTop>0);
  await same('liste-kaydirma');
  await page.evaluate(()=>{G.inbox=[];UI.drawInbox();});await settle(page);
  assert.equal(await box(page,'eventHud'),null);
  await page.evaluate(()=>UI.notify({kind:'hudTest',key:'hud-back',title:'Geri gelen olay'}));
  await page.locator('#inbox .nCard').first().waitFor();await settle(page);
  await same('olay-geri');
  if(touch){
    const state=await world(page),panel=await page.locator('#panel').evaluate(e=>e.scrollTop);
    await drag(page,'eventHudGrip',endX-45,190,touch,{cancel:true});await same('iptal');
    await drag(page,'eventHudGrip',endX-45,180,touch,{second:true});await same('iki-parmak');
    assert.deepEqual(await world(page),state);
    assert.equal(await page.locator('#panel').evaluate(e=>e.scrollTop),panel);
  }
  return results;
}

function decisionFixture({kind,sequence}) {
  G.inbox=[];
  UI.drawInbox();
  if(kind==='event'){
    UI.event(EVENTS.find(e=>e.ch?.length>1&&!e.chain));
    return {uid:G.inbox.find(n=>n.kind==='event').uid};
  }
  const other=G.emps.find(e=>e.ai&&!e.dead&&!e.wild);
  G.p.contact[other.id]=other.contact[0]=true;
  G.p.rel[other.id]=other.rel[0]=75;
  other.res.etk=500;
  const worth=7+sequence;
  if(!UI.aiOffer({from:other.id,to:0,give:[{t:'res',r:'etk',v:worth}],want:[],born:G.day,expires:G.day+180}))throw new Error('Teklif kurulamadı');
  return {who:other.id,worth,uid:G.inbox.find(n=>n.kind==='aideal').uid};
}

async function coverWithPanelButton(page,selector,action) {
  const target=page.locator(selector);
  await target.waitFor();await target.scrollIntoViewIfNeeded();await settle(page);
  const rect=await target.boundingBox(),x=rect.x+rect.width/2,y=rect.y+rect.height/2;
  return page.evaluate(({x,y,action})=>{
    $('hudBelow')?.remove();
    const sidebar=$('sidebar'),r=sidebar.getBoundingClientRect();
    if(x<r.left||y<r.top||x>r.right||y>r.bottom)throw new Error('Alt düğme panelin dışında '+JSON.stringify({x,y,left:r.left}));
    const b=document.createElement('button');b.id='hudBelow';b.className='abtn';b.textContent='Sınama alt paneli';
    b.dataset.a=action;
    const home=G.sys[G.p.home],pl=home.planets.find(p=>p.col&&p.owner===G.p.id)||home.planets.find(p=>p.col);
    const building=Object.keys(BUILDINGS).find(k=>!BUILDINGS[k].tech&&!BUILDINGS[k].deposit&&
      (pl.col.b[k]||0)+colonyQueuedOf(pl.col,k)<BUILDINGS[k].max&&Object.entries(buildingCost(G.p,k)).every(([r,v])=>G.p.res[r]>=v));
    b.dataset.x=action==='build'?home.id+':'+pl.i+':'+building:action==='selfleet'?hudFixture.fleets[2]:home.id;
    b.style.cssText='position:absolute;width:44px;height:36px;left:'+(x-r.left-22)+'px;top:'+(y-r.top-18)+'px';
    sidebar.appendChild(b);
    const hit=document.elementFromPoint(x,y);
    const under=document.elementsFromPoint(x,y).includes(b);
    return {x,y,under,target:hit?.closest('[data-a]')?.dataset.a,given:b.dataset.x};
  },{x,y,action});
}

async function decisions(page,touch) {
  await use(page.locator('#tabs [data-x="intel"]'),touch);
  await page.locator('#sbResize').press('Home');await settle(page);
  await page.evaluate(()=>{
    const act=UI.act;
    window.hudActs=[];
    UI.act=function(a,x,el){hudActs.push({a,x,below:el?.id==='hudBelow'});return act.apply(this,arguments);};
    $('alerts').replaceChildren();
  });
  const taken=[];
  for(const [sequence,choice,under] of [[0,'y','build'],[1,'n','selsys'],[2,'c','selfleet'],[3,'event','build']]){
    const f=await page.evaluate(decisionFixture,{kind:choice,sequence});
    if(choice==='event')await use(page.locator('#inbox [data-a="noteOptions"]'),touch);
    const selector=choice==='event'?'#inbox [data-a="noteChoice"][data-x="'+f.uid+':0"]':
      '#inbox [data-a="noteQuick"][data-x="'+f.uid+':'+choice+'"]';
    const point=await coverWithPanelButton(page,selector,under);
    const expectedAction=choice==='event'?'noteChoice':'noteQuick';
    if(negative!=='panel')assert.equal(point.target,expectedAction,'Üstteki gerçek olay eylemi');
    assert.equal(point.under,true,'Aynı koordinatta altta panel düğmesi');
    const before=await page.evaluate(f=>({ours:G.p.res.etk,theirs:G.emps[f.who]?.res.etk,
      queue:G.sys[G.p.home].planets.map(p=>p.col?colonyQueued(p.col):0),camera:JSON.stringify(View.cam),actions:hudActs.length}),f);
    await tap(page,touch,point);
    if(negative==='panel')assert.equal(await page.evaluate(()=>hudActs.filter(x=>x.below).length),0,'Yanlış katmanda alt panel eylemi işlendi');
    if(choice==='c')await page.waitForFunction(()=>UI.dealCounter&&$('diploPane').classList.contains('show'));
    else await page.locator(selector).waitFor({state:'detached'});
    const after=await page.evaluate(({f,actions})=>({ours:G.p.res.etk,theirs:G.emps[f.who]?.res.etk,
      queue:G.sys[G.p.home].planets.map(p=>p.col?colonyQueued(p.col):0),camera:JSON.stringify(View.cam),acts:hudActs.slice(actions),
      click:hudFixture.clicks.findLast(e=>e.type==='click'),pending:G.inbox.some(n=>n.uid===f.uid)}),{f,actions:before.actions});
    assert.equal(after.acts.filter(x=>x.a===expectedAction).length,1);
    assert.equal(after.acts.filter(x=>x.below).length,0);
    assert.deepEqual(after.queue,before.queue);
    assert.equal(after.camera,before.camera);
    assert.equal(after.click?.action,expectedAction);
    if(choice==='y')assert.deepEqual([after.ours-before.ours,after.theirs-before.theirs],[f.worth,-f.worth]);
    if(choice==='n'||choice==='c')assert.deepEqual([after.ours-before.ours,after.theirs-before.theirs],[0,0]);
    if(choice==='event')assert.equal(after.pending,false);
    taken.push({choice,under,point,before,after});
    await page.evaluate(()=>{
      UI.closeModal();UI.setSpeed(0);
      $('diploPane').classList.remove('show');UI.deal=null;UI.dealCounter=null;
    });
    if(choice==='event'){
      const underButton=page.locator('#hudBelow');
      await use(underButton,touch);
      const lower=await page.evaluate(()=>({queue:G.sys[G.p.home].planets.map(p=>p.col?colonyQueued(p.col):0),count:hudActs.filter(x=>x.below).length}));
      assert.equal(lower.count,1,'Açığa çıkan alt kontrol erişilebilir');
      assert.equal(lower.queue.reduce((a,b)=>a+b,0),before.queue.reduce((a,b)=>a+b,0)+1,'Alt düğme gerçek üretim kuyruğunu çalıştırıyor');
      taken.at(-1).lowerExposed=lower;
    }
    await page.evaluate(()=>$('hudBelow')?.remove());
  }
  return taken;
}

async function preferences(page,touch,width,height) {
  const saved=await page.evaluate(()=>localStorage.getItem('stars:eventHud'));
  await page.reload();await page.evaluate(setup,{});
  await page.locator('#eventHudGrip').waitFor();await settle(page);
  const stored=await measure(page);
  assert.equal(stored.eventAnchor,saved);
  const gear=page.locator('#tools [data-a="save"]');
  await use(gear,touch);
  await page.locator('#eventHudOpacity').press('Home');
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('stars:eventHud')).opacity===20);
  assert.equal(await page.locator('#fleetHudOpacity').inputValue(),'100');
  await use(page.locator('#modal .mhd [data-a="closem"]').first(),touch);
  await page.evaluate(()=>{UI.setSpeed(0);UI.setUIScale(125);});
  await page.setViewportSize(touch?{width:360,height:800}:{width:1000,height:650});await settle(page);
  const rotated=await measure(page),vp=page.viewportSize();
  assert(rotated.event.x>=0&&rotated.event.y>=0&&rotated.event.x+rotated.event.width<=vp.width+1&&rotated.event.y+rotated.event.height<=vp.height+1);
  assert.deepEqual(JSON.parse(rotated.eventAnchor).position,JSON.parse(saved).position);
  await page.setViewportSize({width,height});await page.evaluate(()=>UI.setUIScale(100));await settle(page);
  await use(gear,touch);
  await use(page.locator('#eventHudReset'),touch);
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('stars:eventHud')).position===null);
  assert.equal(await page.locator('#eventHudOpacity').inputValue(),'20');
  await page.evaluate(()=>localStorage.setItem('stars:eventHud','{"position":[99,-1],"opacity":2}'));
  await page.reload();await page.evaluate(setup,{});await settle(page);
  const repaired=await measure(page);
  const expected=await page.locator('#inbox').evaluate(el=>getComputedStyle(el).opacity);
  assert.equal(expected,'1');
  assert(repaired.event.x>=0&&repaired.event.x+repaired.event.width<=width+1);
  return {stored,rotated,repaired};
}

async function performancePair(browser,url) {
  const output=[];
  for(const [size,ai] of [['ulu',9],['s500',16]]){
    if(process.env.HUD_LOG_PERF_SIZE&&process.env.HUD_LOG_PERF_SIZE!==size)continue;
    const samples=[];
    for(const [phase,order] of [['AA','AAAA'],['ABBA','ABBA'],['BAAB','BAAB']])for(const arm of order){
      const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:'block'});
      try{
        await context.addInitScript(instrument);
        const page=await context.newPage();
        page.setDefaultTimeout(8000);
        await page.goto(url+arm+'/');
        await page.evaluate(setup,{size,ai,notes:6,pins:9});await settle(page);
        const before=await world(page);
        await page.evaluate(()=>{
          hudMeasure.length=0;
          window.hudFrames=[];
          window.hudSampling=true;
          let last=0;
          const frame=t=>{
            if(!hudSampling)return;
            if(last)hudFrames.push(t-last);
            last=t;
            requestAnimationFrame(frame);
          };
          requestAnimationFrame(frame);
        });
        const logCounts=[];
        for(const count of [1,6,2,0,6,0]){
          const prior=await page.evaluate(()=>hudMeasure.length);
          await page.evaluate(alerts,count);await settle(page);
          logCounts.push(await page.evaluate(()=>hudMeasure.length)-prior);
        }
        await togglePanel(page,true,true,true);await togglePanel(page,true,false,true);
        await drag(page,'eventHudGrip',792,155,true);
        await drag(page,'eventHudGrip',449,121,true);
        const measured=await page.evaluate(()=>{hudSampling=false;return {frames:hudFrames,layouts:hudMeasure};});
        assert.deepEqual(await world(page),before);
        if(arm==='B')assert(logCounts.every(x=>x===0),'Salt log geçişi yerleşim çalıştırdı '+logCounts);
        samples.push({phase,arm,before,logCounts,...measured});
      }finally{await context.close();}
    }
    assert(samples.every(r=>r.before.save===samples[0].before.save&&r.before.rng===samples[0].before.rng));
    const p95=values=>values.toSorted((a,b)=>a-b)[Math.ceil(values.length*.95)-1];
    const summarise=rows=>({frameP95:p95(rows.flatMap(r=>r.frames)),frameCount:rows.flatMap(r=>r.frames).length,
      layoutP95:p95(rows.flatMap(r=>r.layouts)),layoutCount:rows.flatMap(r=>r.layouts).length,
      logLayouts:rows.flatMap(r=>r.logCounts).reduce((a,b)=>a+b,0)});
    const summary={AA:samples.filter(r=>r.phase==='AA').map(r=>summarise([r]))};
    for(const arm of ['A','B'])summary[arm]=summarise(samples.filter(r=>r.phase!=='AA'&&r.arm===arm));
    output.push({size,ai,summary,samples});
    console.log('ÖLÇÜM '+size+' '+JSON.stringify(summary));
  }
  assert(output.length,'Ölçülecek galaksi boyutu');
  await fs.writeFile(path.join(out,'performans.json'),JSON.stringify(output,null,2)+'\n');
}

async function main() {
  await fs.mkdir(out,{recursive:true});
  const server=serve({A:root,B:stage==='perf'?candidate:root});
  await new Promise(done=>server.listen(0,'127.0.0.1',done));
  const browser=await chromium.launch({executablePath:process.env.STARS_CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage']});
  try {
    if(stage==='perf')return await performancePair(browser,'http://127.0.0.1:'+server.address().port+'/');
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
        if(negative==='logs')await page.addStyleTag({content:'#alerts,#alerts *{pointer-events:auto!important}'});
        const row={width,height,touch,beforeWorld:await world(page)};
        if(stage==='A')Object.assign(row,await logMatrix(page,touch,width,row.beforeWorld));
        else {
          Object.assign(row,await panelMatrix(page,touch,width,row.beforeWorld));
          if(!control&&(width===800||width===1280)){
            if(negative==='panel')await page.addStyleTag({content:'#eventHud{z-index:17!important}'});
            row.decisions=await decisions(page,touch);
            row.preferences=await preferences(page,touch,width,height);
          }
        }
        assert.deepEqual(errors,[]);
        result.push(row);
        console.log((control?'K0':'PASS')+' '+stage+' '+width+'×'+height);
      } finally { await context.close(); }
    }
    if(stage==='A'&&control)assert(result.some(r=>distance(r.empty.fleet,r.six.fleet)>1),'K0 log kayması yeniden üretilmeli');
    if(stage==='A'&&!control)assert(result.some(r=>r.fleetInput)&&result.some(r=>r.mapInput)&&result.some(r=>r.eventInput),'Filo, olay ve harita log kesişimi');
    if(stage==='B'&&control)assert(result.some(r=>distance(r.dragged.event,r.closed.event)>1),'K0 panel kayması yeniden üretilmeli');
    await fs.writeFile(path.join(out,stage+'.json'),JSON.stringify(result,null,2)+'\n');
  } finally {
    await browser.close();
    await new Promise(done=>server.close(done));
  }
}
main().catch(e=>{console.error(e);process.exitCode=1;});
