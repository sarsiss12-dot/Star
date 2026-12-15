'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const {createServer}=require('node:http');
const {chromium}=require('playwright');

const root=path.resolve(process.env.STARS_ROOT||path.join(__dirname,'..'));
const out=path.resolve(process.env.STARS_OUTPUT||'/tmp/stars-event-hud');
const stage=process.env.HUD_STAGE||'A';
const oldSave=process.env.STARS_HUD_OLD_SAVE;
const server=createServer(async(req,res)=>{
 const url=new URL(req.url,'http://localhost');
 const file=path.resolve(root,'.'+(url.pathname==='/'?'/index.html':url.pathname));
 if(!file.startsWith(root+path.sep))return res.writeHead(403).end();
 const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json'}[path.extname(file)];
 try{const bytes=await fs.readFile(file);res.writeHead(200,{'Content-Type':type||'application/octet-stream'}).end(bytes);}
 catch{res.writeHead(404).end();}
});
function start({size='ulu',ai=9,notes=1}={}){
 setupGame({...CFG,seed:11,size,aiCount:ai});G.autoSave=false;ADVISOR_OFF=true;
 $('title').classList.add('hidden');enterGame(true);LOOP.on=false;UI.closeModal();UI.setSpeed(0);
 G.inbox=[];for(let i=0;i<notes;i++)UI.notify({kind:'hudTest',key:'hud-test-'+i,title:'Bildirim '+i,sub:'Kısa bilgi'});
 UI.drawInbox();
}
const box=(page,id)=>page.locator('#'+id).boundingBox();
const camera=page=>page.evaluate(()=>JSON.stringify([View.cam,View._pan,View.aimFleet,View.sel?.id,View.selSys?.id,View.route]));
async function drag(page,handle,dx,dy,{touch=false,hold=true,cancel=false}={}){
 const r=typeof handle==='string'?await box(page,handle):handle;
 assert(r,'Tutacak görünür');const x=r.x+r.width/2,y=r.y+r.height/2;
 if(!touch){
  await page.mouse.move(x,y);await page.mouse.down();
  if(hold)await page.waitForTimeout(390);
  await page.mouse.move(x+dx,y+dy,{steps:8});await page.mouse.up();return;
 }
 const cdp=await page.context().newCDPSession(page);
 try{
  const send=(type,px,py)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:typeof px==='number'?[{x:px,y:py}]:[]});
  await send('touchStart',x,y);if(hold)await page.waitForTimeout(390);
  for(let i=1;i<=8;i++)await send('touchMove',x+dx*i/8,y+dy*i/8);
  await send(cancel?'touchCancel':'touchEnd');
 }finally{await cdp.detach();}
}
async function settled(page){await page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok))));}
function near(a,b,tolerance=2){assert(Math.abs(a-b)<=tolerance,`${a} ≠ ${b}`);}
async function baseline(page){
 const before=await box(page,'inbox');
 assert.equal(await page.locator('#eventHudGrip').count(),0);
 await drag(page,before,-40,70,{touch:true});
 const after=await box(page,'inbox');near(before.y,after.y);
 await page.evaluate(()=>{const f=newFleet(G.p,G.p.home,[{c:'kor'}],'Sınama filosu');View.sel=f;UI.fleetQuickPin(String(f.id));});
 await settled(page);const fleet=await box(page,'fleetQuickbar'),shifted=await box(page,'inbox');
 assert(shifted.y-before.y>=40);
 await page.screenshot({path:path.join(out,'k0-800x360.png')});
 let oldSaveEvent;
 if(oldSave){
  const data=await page.evaluate(()=>{
   G.inbox=[];AUTO_EVENT=false;UI.event(EVENTS.find(e=>e.ch?.length>1&&!e.chain));
   const note=G.inbox.find(n=>n.kind==='event');
   return {save:serialize(),event:note.key};
  });
  assert(data.event);oldSaveEvent=data.event;
  await fs.writeFile(oldSave,data.save);
 }
 return {before,after,shifted,fleet,oldSaveEvent};
}
async function stageA(page,touch){
 const grip=page.locator('#eventHudGrip');await grip.waitFor();
 const before=await box(page,'eventHud'),cam=await camera(page);
 const snap=async()=>{const [save,rng]=await page.evaluate(()=>[serialize(),RND_STATE]);return [require('node:crypto').createHash('sha256').update(save).digest('hex'),rng];};
 const data=await snap();
 await drag(page,'eventHudGrip',-28,70,{touch});await settled(page);
 const moved=await box(page,'eventHud');assert(moved.y>=before.y+65);
 assert.deepEqual(await snap(),data);assert.equal(await camera(page),cam);
 await page.evaluate(()=>{UI.notify({kind:'hudTest',key:'hud-test-next',title:'Yeni bildirim'});});
 await page.locator('#inbox [data-a="openNote"]').nth(1).waitFor();await settled(page);
 const next=await box(page,'eventHud');near(next.x,moved.x);assert(next.height>moved.height);
 await page.evaluate(()=>{G.inbox.length=0;UI.drawInbox();});await settled(page);
 assert.equal(await box(page,'eventHud'),null);
 await page.evaluate(()=>UI.notify({kind:'hudTest',key:'hud-test-back',title:'Geri gelen bildirim'}));
 await settled(page);const returned=await box(page,'eventHud');near(returned.x,moved.x);near(returned.y,moved.y);
 if(touch){
  await drag(page,'eventHudGrip',12,50,{touch:true,cancel:true});await settled(page);
  const cancelled=await box(page,'eventHud');near(cancelled.x,moved.x);near(cancelled.y,moved.y);
  const hand=await box(page,'eventHudGrip'),cdp=await page.context().newCDPSession(page);
  const a={id:1,x:hand.x+hand.width/2,y:hand.y+hand.height/2};
  const b={id:2,x:200,y:245};
  const send=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
  try{
   await send('touchStart',[a]);await page.waitForTimeout(390);
   await send('touchMove',[{...a,y:a.y+30}]);
   await send('touchStart',[{...a,y:a.y+30},b]);
   await send('touchMove',[{...a,y:a.y+50},{...b,x:b.x+38,y:b.y+30}]);
   await send('touchEnd',[]);
  }finally{await cdp.detach();}
  await settled(page);
  const multitouch=await box(page,'eventHud');near(multitouch.x,moved.x);near(multitouch.y,moved.y);
  assert.equal(await camera(page),cam);
 }else{
  await grip.focus();await page.keyboard.press('ArrowUp');await settled(page);
  const keyed=await box(page,'eventHud');assert(keyed.y<returned.y);
  const r=await box(page,'eventHudGrip'),x=r.x+r.width/2,y=r.y+r.height/2;
  await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x,y+42,{steps:4});await settled(page);
  assert((await box(page,'eventHud')).y>keyed.y);
  await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
  await page.mouse.up();await settled(page);
  const blurred=await box(page,'eventHud');near(blurred.x,keyed.x);near(blurred.y,keyed.y);
  assert.equal(await camera(page),cam);
 }
 await page.evaluate(()=>UI.saveMenu());
 const opacity=page.locator('#eventHudOpacity');await opacity.focus();await page.keyboard.press('Home');
 assert.equal(await opacity.inputValue(),'20');await page.locator('#modal [data-a="closem"]').first().click();
 const actualOpacity=await page.locator('#inbox').evaluate(el=>getComputedStyle(el).opacity);
 assert.equal(actualOpacity,'0.2');
 await page.screenshot({path:path.join(out,`a-${touch?'800x360':'1280x720'}.png`)});
 const remembered=await box(page,'eventHud');
 await page.waitForFunction(()=>JSON.parse(localStorage.getItem('stars:eventHud')||'{}').opacity===20);
 await page.reload();await page.evaluate(start,{});await settled(page);
 await page.waitForFunction(()=>getComputedStyle($('inbox')).opacity==='0.2');
 near((await box(page,'eventHud')).y,remembered.y);
 let oldSaveProof;
 if(oldSave){
  const save=await fs.readFile(oldSave,'utf8');
  const old=await page.evaluate(save=>{
   deserialize(save);UI.refresh();UI.drawInbox();
   return {event:G.inbox.find(n=>n.kind==='event')?.key,speed:G.speed};
  },save);
  assert(old.event);await settled(page);near((await box(page,'eventHud')).y,remembered.y);
  const saved=await snap(),loadedCamera=await camera(page);
  await drag(page,'eventHudGrip',22,42,{touch});await settled(page);
  const loaded=await box(page,'eventHud');assert(loaded.y>=remembered.y+35);
  assert.deepEqual(await snap(),saved);assert.equal(await camera(page),loadedCamera);
  oldSaveProof={...old,sha256:require('node:crypto').createHash('sha256').update(save).digest('hex'),loaded,saveRngEqual:true};
 }
 const preferred=await page.evaluate(()=>localStorage.getItem('stars:eventHud'));
 await page.locator('#sbToggle').click();
 await settled(page);
 assert.equal(await page.evaluate(()=>localStorage.getItem('stars:eventHud')),preferred);
 if(!touch)await page.evaluate(()=>UI.setUIScale(125));
 await page.setViewportSize(touch?{width:360,height:800}:{width:1000,height:640});await settled(page);
 const clipped=await box(page,'eventHud');const viewport=page.viewportSize();
 assert(clipped.x>=0&&clipped.x+clipped.width<=viewport.width+1&&clipped.y+clipped.height<=viewport.height+1);
 if(touch){await page.setViewportSize({width:800,height:360});await page.locator('#rotate').waitFor({state:'hidden'});}
 await page.evaluate(()=>UI.saveMenu());await page.locator('#eventHudReset').click();
 await page.waitForFunction(()=>JSON.parse(localStorage.getItem('stars:eventHud')).position===null);
 assert.equal(await page.locator('#eventHudOpacity').inputValue(),'20');
 await page.evaluate(()=>localStorage.setItem('stars:eventHud','{"position":[1e9,2],"opacity":-8}'));
 await page.reload();await page.evaluate(start,{});await settled(page);
 assert.equal(await page.locator('#inbox').evaluate(el=>getComputedStyle(el).opacity),'1');
 return {before,moved,next,returned,remembered,clipped,actualOpacity,interruption:touch?'pointercancel + multitouch':'window blur',saveRngEqual:true,cameraEqual:true,oldSaveProof};
}
async function stageB(page,touch){
 const snap=()=>page.evaluate(()=>{
  const save=JSON.parse(serialize()),notes=save.events.inbox;
  delete save.events.inbox;
  return {state:JSON.stringify(save),notes,cards:G.inbox.filter(n=>!n.hidden).length,speed:G.speed,rng:RND_STATE};
 });
 const setup=kind=>page.evaluate(kind=>{
  G.inbox=[];AUTO_EVENT=false;
  if(kind==='one'){UI.setSpeed(2);UI.event(EVENTS.find(e=>e.ch?.length>1&&!e.chain));}
  else{
   UI.event(EVENTS.find(e=>e.ch?.length>1&&!e.chain));
   UI.anomaly(ANOMALIES.find(a=>a.ch?.length>1),G.sys[G.p.home]);
   const o=G.emps.find(e=>e.ai&&!e.dead&&!e.wild);
   G.p.contact[o.id]=o.contact[G.p.id]=true;
   (G.p.rel||={})[o.id]=70;(o.rel||={})[G.p.id]=70;
   UI.aiOffer({from:o.id,to:G.p.id,give:[{t:'res',r:'etk',v:2}],want:[],born:G.day,expires:G.day+180});
   const ids=[G.p.id,o.id,G.emps.find(e=>e.ai&&!e.dead&&!e.wild&&e!==o).id];
   const f={id:++G.fedUid,name:'HUD sınama',type:'bilimsel',members:ids,leader:G.p.id,
    charter:fedDefaultCharter('bilimsel'),laws:{},fund:{ala:0,ene:0},vote:null,nextVote:G.day+92,founded:G.day,typeSince:G.day};
   G.feds.push(f);fedNormalize(f);fedRefreshRepresentation(f,true);G.p.res.etk=300;
   const law=Object.keys(FED_LAWS).find(k=>k!=='savasOnay');
   if(!proposeFedLaw(G.p,law).ok)throw Error('Açık oy oluşturulamadı');
  }
  UI.drawInbox();UI.topbar();
 },kind);
 const stash=page.locator('#eventHudStash');
 const trace=await page.evaluateHandle(()=>{
  const rows=[];
  for(const type of ['pointerdown','pointerup','pointercancel','click'])document.addEventListener(type,e=>{
   rows.push([type,e.target.id||e.target.closest('button')?.dataset.a||e.target.tagName,e.clientX,e.clientY,e.detail,e.pointerId]);
  },true);
  return rows;
 });
 async function move(cancel=false,small=false){
  const r=await stash.boundingBox();
  const startX=r.x+r.width/2,dx=small?-15:-(startX-3);
  await drag(page,r,dx,0,{touch,hold:false,cancel});
 }
 await setup('one');await page.locator('#inbox .nCard').first().waitFor();
 const before=await snap(),oldCam=await camera(page);
 assert.equal(before.cards,1);assert.equal(before.speed,0);
 const options=page.locator('#inbox [data-a="noteOptions"]');
 const hit=locator=>touch?locator.tap():locator.click();
 await hit(options);
 const choices=page.locator('#inbox .nOptions.expanded [data-a="noteChoice"]');
 await choices.last().waitFor();
 await page.evaluate(()=>UI.mapToast('Siyasi','Harita modu sınaması'));
 await page.waitForFunction(()=>$('mapToast').classList.contains('show')&&
   $('mapToast').getAnimations().every(a=>a.playState==='finished'));
 await page.waitForFunction(()=>{
  const toast=$('mapToast').getBoundingClientRect(),r=$('eventHud').getBoundingClientRect();
  return $('mapToast').classList.contains('show')&&r.left>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&
    (r.left>=toast.right-1||r.right<=toast.left+1||r.top>=toast.bottom-1||r.bottom<=toast.top+1);
 });
 await choices.last().scrollIntoViewIfNeeded();
 await page.waitForFunction(()=>{
  const last=[...document.querySelectorAll('#inbox .nOptions.expanded [data-a="noteChoice"]')].at(-1),r=last.getBoundingClientRect();
  return !!document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('[data-a="noteChoice"]');
 });
 const expanded=await box(page,'eventHud'),toast=await box(page,'mapToast');
 assert(expanded.x>=toast.x+toast.width-1||expanded.x+expanded.width<=toast.x+1||
   expanded.y>=toast.y+toast.height-1||expanded.y+expanded.height<=toast.y+1,JSON.stringify({expanded,toast}));
 await hit(options);await settled(page);
 await page.evaluate(()=>$('mapToast').classList.remove('show'));await settled(page);
 assert.deepEqual(await snap(),before);
 if(touch){
  await move(false,true);await page.waitForTimeout(190);
  assert.deepEqual(await snap(),before);
  assert(await page.locator('#modal').isHidden(),'gizleme denemesi kaydetme düğmesini tetikledi');
  await move(true);await page.waitForTimeout(190);
  assert.deepEqual(await snap(),before);
  await move();
 }else await stash.press('Enter');
 await page.locator('#eventHud').waitFor({state:'hidden'}).catch(async error=>{
  console.error('B ayrı jestler',JSON.stringify(await trace.jsonValue()));throw error;
 });
 const one=await snap();assert.equal(one.state,before.state);assert.equal(one.speed,0);assert.equal(one.rng,before.rng);
 assert.equal(one.notes.length,before.notes.length);assert.equal(one.notes[0].hidden,true);
 assert.equal(await camera(page),oldCam);
 await setup('many');await page.locator('#inbox [data-a="noteQuick"]').last().waitFor();
 const many=await snap();assert(many.cards>=4,JSON.stringify({cards:many.cards,notes:many.notes.map(x=>x.kind)}));
 const access=await page.evaluate(()=>({pending:DiplomaticInbox.state().records.filter(r=>r.status==='pending').map(r=>r.kind),top:UI.topStatusItems().items.map(x=>x.label)}));
 assert(access.pending.includes('aideal')&&access.pending.includes('fedvote'));
 await page.screenshot({path:path.join(out,'b-before-'+page.viewportSize().width+'.png')});
 if(touch)await move();else await stash.press('Enter');
 await page.locator('#eventHud').waitFor({state:'hidden'});
 const after=await snap();assert.equal(after.state,many.state);assert.equal(after.speed,0);
 assert.deepEqual(after.notes.map(n=>[n.kind,n.hidden]),[['event',true],['anomaly',true]]);
 const check=await page.evaluate(()=>({top:UI.topStatusItems().items.map(x=>x.label),pending:DiplomaticInbox.state().records.filter(r=>r.status==='pending').map(r=>r.kind)}));
 assert.deepEqual(check.pending,access.pending);
 assert(check.top.some(x=>x.includes('Anomali')));
 await page.locator('#topbar [data-a="topStatus"]').click();
 await page.locator('#modal .ch').filter({hasText:'Anomali'}).first().click();
 const choice=page.locator('#modal [data-a="anomch"]').first();await choice.waitFor();
 const chosen=await page.evaluate(()=>{window.stashedAnomaly=UI._openNote;return UI._openNote.key;});
 await choice.click();
 assert.equal(await page.evaluate(key=>G.inbox.some(it=>it.key===key),chosen),false);
 assert.equal(await page.evaluate(()=>UI.applyEventChoice(window.stashedAnomaly,0).ok),false);
 await page.evaluate(()=>{UI.closeModal();UI.setSpeed(0);UI.notify({kind:'hudTest',key:'hud-new',title:'Gizlemeden sonra yeni olay'});});
 await page.locator('#inbox .nCard').filter({hasText:'Gizlemeden sonra yeni olay'}).waitFor();
 assert.equal(await page.locator('#inbox .nStash').count(),0);
 return {before:before.notes.map(n=>n.kind),hidden:after.notes.map(n=>n.kind),archived:access.pending,expanded,toast,zeroSpeed:true,decisionOnce:true};
}

async function stageC(page,touch){
 const ids=await page.evaluate(()=>{
  const ids=[];
  const q=UI.fleetQuickState();
  for(let i=0;i<10;i++){
   const f=newFleet(G.p,G.p.home,[{c:'kor'}],'Muhafız Filosu '+(i+1));
   ids.push(f.id);q.pins.set(f.id,f);
  }
  View.sel=null;UI.fleetQuickRefresh();return ids;
 });
 const bar=page.locator('#fleetQuickbar');
 const fleet=()=>box(page,'fleetHud'),event=()=>box(page,'eventHud');
 const hit=locator=>touch?locator.tap():locator.click();
 const snapshot=()=>page.evaluate(()=>[serialize(),RND_STATE,G.fleets.map(f=>[f.id,f.path,f.mv])]);
 const safe=async()=>{
  const f=await fleet(),e=await event(),vp=page.viewportSize();
  for(const r of [f,e])assert(r.x>=0&&r.y>=0&&r.x+r.width<=vp.width+1&&r.y+r.height<=vp.height+1,JSON.stringify({r,vp}));
  assert(f.x+f.width<=e.x+1||e.x+e.width<=f.x+1||f.y+f.height<=e.y+1||e.y+e.height<=f.y+1,JSON.stringify({f,e}));
  return {fleet:f,event:e};
 };
 await page.locator('#fleetHudGrip').waitFor();await settled(page);
 const first=await safe(),button=bar.locator('button').first(),card=await button.boundingBox();
 assert.equal(card.width,86);assert.equal(card.height,40);
 const cam=()=>page.evaluate(()=>JSON.stringify([View.cam,View._pan,View.aimFleet,View.route]));
 const originalCam=await cam(),save=await snapshot();
 await hit(button);assert.equal(await page.evaluate(()=>View.sel.id),ids[0]);assert.equal(await cam(),originalCam);
 const clip=await bar.boundingBox();
 const scrollOrigin={x:clip.x+clip.width*.55-4,y:clip.y+10,width:8,height:14};
 await drag(page,scrollOrigin,-Math.min(140,clip.width*.40),0,{touch,hold:false});await settled(page);
 const scrolled=await bar.evaluate(el=>el.scrollLeft);
 assert.ok(scrolled>=30,JSON.stringify({scrolled,clip,first}));assert.equal(await page.evaluate(()=>View.sel.id),ids[0]);
 const beforeDrag=await fleet();
 const start={x:clip.x+clip.width*.36-4,y:clip.y+10,width:8,height:14};
 await drag(page,start,0,95,{touch});await settled(page);
 const moved=await fleet();
 assert(moved.y>=beforeDrag.y+85,JSON.stringify({moved,beforeDrag,scrolled}));
 assert.equal(await page.evaluate(()=>View.sel.id),ids[0]);assert.deepEqual(await snapshot(),save);assert.equal(await cam(),originalCam);
 const a=await safe();
 if(touch){
  await drag(page,'fleetHudGrip',25,-70,{touch:true,cancel:true});await settled(page);
  near((await fleet()).x,a.fleet.x);near((await fleet()).y,a.fleet.y);
 }
 const fPref=await page.evaluate(()=>localStorage.getItem('stars:fleetHud'));
 const eBefore=await event(),fBefore=await fleet();
 await drag(page,'eventHudGrip',fBefore.x-eBefore.x,fBefore.y-eBefore.y,{touch});await settled(page);
 const constrained=await safe();
 assert.equal(await page.evaluate(()=>localStorage.getItem('stars:fleetHud')),fPref);
 near(constrained.event.x,fBefore.x);
 await page.evaluate(()=>{window.hudCNotes=G.inbox;G.inbox=[];UI.drawInbox();});
 await page.locator('#eventHud').waitFor({state:'hidden'});await settled(page);
 const freed=await fleet();near(freed.x,fBefore.x);near(freed.y,fBefore.y);
 await page.evaluate(()=>{G.inbox=window.hudCNotes;UI.drawInbox();});
 await page.locator('#inbox .nCard').nth(5).waitFor({state:'attached'});await settled(page);
 assert.deepEqual(await safe(),constrained);
 assert.equal(await cam(),originalCam);assert.deepEqual(await snapshot(),save);
 await page.screenshot({path:path.join(out,'c-'+page.viewportSize().width+'x'+page.viewportSize().height+'.png')});
 await page.evaluate(()=>UI.saveMenu());
 const opacity=page.locator('#fleetHudOpacity');await opacity.focus();await page.keyboard.press('Home');
 assert.equal(await opacity.inputValue(),'20');assert.equal(await page.locator('#eventHudOpacity').inputValue(),'100');
 await page.locator('#fleetHudReset').click();
 await page.waitForFunction(()=>{const p=JSON.parse(localStorage.getItem('stars:fleetHud')||'{}');return p.position===null&&p.opacity===20;});
 assert.ok(await page.evaluate(()=>JSON.parse(localStorage.getItem('stars:eventHud')).position));
 return {card:{width:card.width,height:card.height},before:first,after:constrained,scrolled,saveRngEqual:true,cameraEqual:true};
}

async function run(){
 await fs.mkdir(out,{recursive:true});await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 const browser=await chromium.launch({executablePath:process.env.STARS_CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage']});
 const rows=[];
 try{
  const views=stage==='K0'?[[800,360,true]]:stage==='C'?[[800,360,true],[844,390,true],[915,412,true],[1280,720,false]]:[[800,360,true],[1280,720,false]];
  for(const [width,height,touch] of views){
   const errors=[];
   const context=await browser.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch,serviceWorkers:'block'});
   try{
    const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(10000);
    await page.goto('http://127.0.0.1:'+server.address().port);await page.evaluate(start,{notes:stage==='C'?6:1});await settled(page);
    const result=stage==='K0'?await baseline(page):stage==='B'?await stageB(page,touch):stage==='C'?await stageC(page,touch):await stageA(page,touch);
    assert.deepEqual(errors,[]);rows.push({stage,width,height,touch,...result});
    console.log('PASS '+stage+' '+width+'×'+height);
   }finally{await context.close();}
  }
  await fs.writeFile(path.join(out,stage+'.json'),JSON.stringify(rows,null,2)+'\n');
 }finally{await browser.close();await new Promise(ok=>server.close(ok));}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
