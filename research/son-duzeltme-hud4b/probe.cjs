'use strict';
/* SON-DÜZELTME-HUD4B — olay kartı / geçici bildirim katman probu (gerçek Chromium). STARS_ROOT=<kök>, STARS_CHROMIUM_PATH, PROBE_OUT=<dizin>.
   Vaka "normal": 1 uzun uyarı + 1 olay kartı (browser-mobile-hud0 ile aynı). Vaka "dolu": 6 uzun uyarı (yerleşimin kaçacak yer bulamadığı durum).
   Ölçüm: dikdörtgenler, çakışma, stacking zinciri, görsel üstlük (yalnız ölçüm anında #alerts pointer-events:auto ile elementFromPoint),
   gerçek dokunma erişimi (#alerts kendi değeriyle), ekran görüntüsü. */
const {createServer}=require('node:http'),{readFile}=require('node:fs'),path=require('node:path'),fs=require('node:fs'),{chromium}=require('playwright');
const root=path.resolve(process.env.STARS_ROOT||path.join(__dirname,'../..')),out=process.env.PROBE_OUT||null;
const server=createServer((req,res)=>{const p=new URL(req.url,'http://x').pathname,f=path.resolve(root,'.'+(p==='/'?'/index.html':p));if(!f.startsWith(root+path.sep))return res.writeHead(403).end();
 readFile(f,(e,d)=>{if(e)return res.writeHead(404).end();res.setHeader('Content-Type',{'.js':'text/javascript','.html':'text/html'}[path.extname(f)]||'application/json');res.end(d);});});
function setup(){setupGame({...CFG,seed:22,size:'orta',aiCount:5});G.autoSave=false;$('title').classList.add('hidden');enterGame(true);LOOP.on=false;UI.setSpeed(0);UI.closeModal();UI.tab('sistem');UI.refresh();}
function measure(){
 const R=el=>{const r=el.getBoundingClientRect();return {l:Math.round(r.left),t:Math.round(r.top),r:Math.round(r.right),b:Math.round(r.bottom)};};
 const ov=(a,b)=>Math.min(a.r,b.r)>Math.max(a.l,b.l)&&Math.min(a.b,b.b)>Math.max(a.t,b.t);
 const card=$('inbox').querySelector('.nCard'),hud=$('eventHud'),alerts=$('alerts'),list=[...alerts.children];
 const c=R(card),cx=(c.l+c.r)/2,cy=(c.t+c.b)/2;
 const chain=el=>{const o=[];for(let x=el;x&&x!==document.documentElement;x=x.parentElement){const s=getComputedStyle(x);if(s.zIndex!=='auto'||s.transform!=='none'||s.position==='fixed'||Number(s.opacity)<1)o.push((x.id?'#'+x.id:x.tagName.toLowerCase())+'[z='+s.zIndex+',pos='+s.position+(s.transform!=='none'?',tf':'')+(Number(s.opacity)<1?',op='+s.opacity:'')+']');}return o;};
 const hitReal=document.elementFromPoint(cx,cy);
 const pe=alerts.style.pointerEvents;alerts.style.pointerEvents='auto';for(const a of list)a.style.pointerEvents='auto';
 const hitVisual=document.elementFromPoint(cx,cy);alerts.style.pointerEvents=pe;for(const a of list)a.style.pointerEvents='';
 return {card:c,hud:R(hud),alerts:list.map(R),overlapAny:list.some(a=>ov(R(a),c)),
  visualTop:hitVisual?(hitVisual.closest('#alerts')?'alerts':hitVisual.closest('#inbox')?'eventCard':hitVisual.id||hitVisual.tagName):null,
  touchHit:hitReal?(hitReal.closest('#inbox .nCard')?'eventCard':hitReal.id||hitReal.tagName):null,
  alertsPE:getComputedStyle(alerts).pointerEvents,stackEvent:chain(card),stackAlerts:chain(list[0]||alerts)};}
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:process.env.STARS_CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage']});const res={root:path.basename(root),cases:[]};
 try{for(const [w,h,m] of [[640,360,true],[800,360,true],[844,390,true],[915,412,true],[1280,720,false]])for(const kind of ['normal','dolu','zorla','kenar']){
  const ctx=await browser.newContext({viewport:{width:w,height:h},isMobile:m,hasTouch:m});const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port);await page.evaluate(setup);
  await page.evaluate(n=>{$('alerts').replaceChildren();for(let i=0;i<n;i++)UI.alert('Geçici bildirim '+i+' '+'uzun metin '.repeat(10));UI.notify({kind:'test',title:'Olay kartı',sub:'Öncelikli karar',ico:'✉'});},kind==='dolu'?6:1);
  await page.locator('#inbox .nCard').first().waitFor();await page.waitForTimeout(250);
  const sbBefore=await page.evaluate(()=>$('sidebar').classList.contains('off'));
  if(kind==='kenar')await page.evaluate(()=>{$('sbToggle').click();UI.refresh();});
  if(kind==='kenar')await page.waitForTimeout(250);
  /* zorla: yerleşim karesi çalışmadan olay çubuğu ilk uyarının üstüne taşınır ve aynı görevde ölçülür (z sırası / dokunma önceliği) */
  const m2=kind==='zorla'?await page.evaluate(src=>{const a=$('alerts').firstElementChild.getBoundingClientRect(),hud=$('eventHud'),c=$('inbox').querySelector('.nCard').getBoundingClientRect(),h=hud.getBoundingClientRect();
   hud.style.setProperty('--hud-x',Math.round(h.left+(a.left-c.left)+10)+'px');hud.style.setProperty('--hud-y',Math.round(h.top+(a.top-c.top)+4)+'px');return (0,eval)('('+src+')')();},measure.toString()):await page.evaluate(measure);
  /* gerçek dokunma: kart merkezine tap → openNote (test kartı türü pencere açmaz; kart kuyruktan kalkar) */
  const before=await page.evaluate(()=>G.inbox.length);const c=m2.card;
  if(kind==='zorla')await page.evaluate(({x,y})=>{const el=document.elementFromPoint(x,y);el&&el.click();},{x:(c.l+c.r)/2,y:(c.t+c.b)/2});
  else if(m)await page.touchscreen.tap((c.l+c.r)/2,(c.t+c.b)/2);else await page.mouse.click((c.l+c.r)/2,(c.t+c.b)/2);
  const after=await page.evaluate(()=>G.inbox.length);
  let shot=null;if(out){fs.mkdirSync(out,{recursive:true});shot=path.join(out,`${res.root}-${w}x${h}-${kind}.png`);}
  res.cases.push({vp:w+'x'+h,kind,sidebarOff:{before:sbBefore,after:await page.evaluate(()=>$('sidebar').classList.contains('off'))},...m2,tapConsumedCard:after<before,errors});
  if(shot){await page.evaluate(n=>{for(let i=0;i<n;i++)UI.alert('Geçici bildirim '+i+' '+'uzun metin '.repeat(10));UI.notify({kind:'test',title:'Olay kartı',sub:'Öncelikli karar',ico:'✉'});},kind==='dolu'?6:1);await page.waitForTimeout(250);await page.screenshot({path:shot});}
  await ctx.close();}}
 finally{await browser.close();server.close();}
 console.log(JSON.stringify(res,null,1));})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
