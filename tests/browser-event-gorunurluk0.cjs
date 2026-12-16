'use strict';
/* EVENT-GORUNURLUK.0 (madde 62): kayıtlı HUD opaklığı %20 iken olay kartları hayalet kalıyordu (sol çizgi #inbox dışında, tam görünür).
   Gerçek saha kaydı: STARS_REAL_SAVE=<stars-2240-08.sav.json> (yoksa aynı dağılım fikstürle kurulur). Kullanım: node tests/browser-event-gorunurluk0.cjs */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{createServer}=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(process.env.STARS_ROOT||path.resolve(__dirname,'..'));
const real=process.env.STARS_REAL_SAVE&&fs.existsSync(process.env.STARS_REAL_SAVE)?fs.readFileSync(process.env.STARS_REAL_SAVE,'utf8'):null;
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json'};
const srv=createServer((q,r)=>{const f=path.join(root,new URL(q.url,'http://x').pathname.replace(/^\/$/,'/index.html'));try{r.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'}).end(fs.readFileSync(f));}catch{r.writeHead(404).end();}});
(async()=>{
 await new Promise(r=>srv.listen(0,r));const url='http://127.0.0.1:'+srv.address().port+'/';
 const b=await chromium.launch({executablePath:process.env.STARS_CHROMIUM_PATH||'/opt/pw-browsers/chromium',args:['--no-sandbox']});
 let pass=0,fail=0;const ok=(n,f)=>{try{f();pass++;console.log('PASS',n);}catch(e){fail++;console.log('FAIL',n,e.message);}};
 for(const stored of [null,20,35,50,100]){
  const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:'block'}),p=await c.newPage();
  await p.goto(url);await p.waitForFunction(()=>typeof setupGame==='function');
  await p.evaluate(v=>{if(v!==null)localStorage.setItem('stars:eventHud',JSON.stringify({position:null,opacity:v}));},stored);
  await p.reload();await p.waitForFunction(()=>typeof setupGame==='function');await p.waitForTimeout(400);
  const r=await p.evaluate(async s=>{
   if(s){if(!deserialize(s))return {err:'yükleme'};}
   else{setupGame({...CFG,seed:11,size:'ulu',aiCount:9,randomEvents:false});G.inbox=[];
    for(const [f,d] of [[7,1],[20,2],[21,3],[19,4],[28,5]])UI.warDeclared({attacker:d,defender:0,rootAttacker:d,rootDefender:0,front:f,campaign:1,day:G.day,year:G.year,month:G.month,reason:'declaration',sponsor:null});}
   ADVISOR_OFF=true;$('title').classList.add('hidden');enterGame(true);LOOP.on=false;await new Promise(r=>setTimeout(r,700));
   const card=document.querySelector('#inbox .nCard'),rc=card.getBoundingClientRect(),cs=getComputedStyle($('inbox'));
   const hit=document.elementFromPoint(rc.x+rc.width/2,rc.y+rc.height/2);
   return {visible:G.inbox.filter(n=>!n.hidden).length,kids:$('inbox').childElementCount,op:Number(cs.opacity),hit:!!hit&&!!hit.closest('#inbox .nCard'),w:rc.width,h:rc.height,hudHidden:$('eventHud').hidden};},real);
  const tag=(real?'gerçek kayıt':'fikstür')+' · kayıtlı opaklık '+stored;
  ok(tag+': kartlar çiziliyor',()=>{assert(!r.err,r.err);assert(!r.hudHidden);assert.equal(r.kids,r.visible);assert(r.w>100&&r.h>20);});
  ok(tag+': kart okunabilir (opaklık ≥ 0,5) ve tıklanabilir',()=>{assert(r.op>=.5,'opaklık '+r.op);assert(r.hit);});
  if(stored!==null&&stored>=50)ok(tag+': kullanıcı tercihi korunur',()=>assert.equal(r.op,stored/100));
  await c.close();
 }
 await b.close();srv.close();console.log('GEÇEN: '+pass+' KALAN: '+fail);process.exit(fail?1:0);
})();
