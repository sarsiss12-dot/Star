'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const {createServer}=require('node:http');
const {chromium}=require('playwright');

const root=path.resolve(process.env.STARS_ROOT||path.join(__dirname,'..'));
const out=path.resolve(process.env.STARS_OUTPUT||'/tmp/stars-event-hud');
const stage=process.env.HUD_STAGE||'A';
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
 return {before,after,shifted,fleet};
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
 }else{
  await grip.focus();await page.keyboard.press('ArrowUp');await settled(page);
  const keyed=await box(page,'eventHud');assert(keyed.y<returned.y);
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
 return {before,moved,next,returned,remembered,clipped,actualOpacity,saveRngEqual:true,cameraEqual:true};
}
async function run(){
 await fs.mkdir(out,{recursive:true});await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 const browser=await chromium.launch({executablePath:process.env.STARS_CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage']});
 const rows=[];
 try{
  for(const touch of stage==='K0'?[true]:[true,false]){
   const width=touch?800:1280,height=touch?360:720,errors=[];
   const context=await browser.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch,serviceWorkers:'block'});
   try{
    const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(10000);
    await page.goto('http://127.0.0.1:'+server.address().port);await page.evaluate(start,{});await settled(page);
    const result=stage==='K0'?await baseline(page):await stageA(page,touch);
    assert.deepEqual(errors,[]);rows.push({stage,width,height,touch,...result});
    console.log('PASS '+stage+' '+width+'×'+height);
   }finally{await context.close();}
  }
  await fs.writeFile(path.join(out,stage+'.json'),JSON.stringify(rows,null,2)+'\n');
 }finally{await browser.close();await new Promise(ok=>server.close(ok));}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
