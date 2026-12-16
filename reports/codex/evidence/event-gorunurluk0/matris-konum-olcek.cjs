const {chromium}=require('/home/user/Star/tests/node_modules/playwright');
const {createServer}=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2];
const srv=createServer((q,r)=>{const f=path.join(root,new URL(q.url,'http://x').pathname.replace(/^\/$/,'/index.html'));try{const t={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json'};r.writeHead(200,{'Content-Type':t[path.extname(f)]||'application/octet-stream'}).end(fs.readFileSync(f));}catch{r.writeHead(404).end()}}).listen(0,async()=>{
 const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--no-sandbox']});
 const c=await b.newContext({viewport:{width:1280,height:720},isMobile:false,hasTouch:false,serviceWorkers:'block'});const p=await c.newPage();
 p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto('http://127.0.0.1:'+srv.address().port+'/');
 await p.waitForFunction(()=>typeof setupGame==='function');
 const r=await p.evaluate(()=>{
  setupGame({...CFG,seed:11,size:'ulu',aiCount:9,randomEvents:false});G.autoSave=false;ADVISOR_OFF=true;$('title').classList.add('hidden');enterGame(true);LOOP.on=false;UI.closeModal();UI.setSpeed(0);
  G.inbox=[];
  const mk=(f,a,d)=>({attacker:a,defender:d,rootAttacker:a,rootDefender:d,front:f,campaign:1,day:G.day,year:G.year,month:G.month,reason:'declaration',sponsor:null});
  for(const [f,d] of [[7,1],[20,2],[21,3],[19,4],[28,5]])UI.warDeclared(mk(f,0===d?1:d,0));
  UI.notify({kind:'borsa',key:'b1',title:'Borsa',sub:'x',hidden:true});
  const out={n:G.inbox.length,vis:G.inbox.filter(n=>!n.hidden).length};
  const q=id=>{const e=$(id),r=e.getBoundingClientRect(),cs=getComputedStyle(e);return {r:[r.x,r.y,r.width,r.height].map(Math.round),mh:cs.maxHeight,hh:e.style.getPropertyValue('--hud-height'),op:cs.opacity,disp:cs.display}};
  window.__q=()=>({hud:q('eventHud'),inbox:q('inbox'),tp:q('timepod'),top:q('topbar'),tools:q('tools')});
  return out;});
 await p.waitForTimeout(300);
 for(const pos of [null,[1,1],[0.5,0.9]])for(const side of [true])for(const sc of [80,100,125]){
  await p.evaluate(([pos,side,sc])=>{localStorage.setItem('stars:uiScale',String(sc));localStorage.setItem('stars:eventHud',JSON.stringify({position:pos,opacity:100}));
   const sb=$('sidebar');sb.classList.toggle('off',!side);},[pos,side,sc]);
  await p.reload();await p.waitForFunction(()=>typeof setupGame==='function');
  const r=await p.evaluate(async([pos,side,sc])=>{await new Promise(r=>setTimeout(r,400));
   setupGame({...CFG,seed:11,size:'ulu',aiCount:9,randomEvents:false});G.autoSave=false;ADVISOR_OFF=true;$('title').classList.add('hidden');enterGame(true);LOOP.on=false;UI.closeModal();UI.setSpeed(0);
   $('sidebar').classList.toggle('off',!side);G.inbox=[];
   const mk=(f,a,d)=>({attacker:a,defender:d,rootAttacker:a,rootDefender:d,front:f,campaign:1,day:G.day,year:G.year,month:G.month,reason:'declaration',sponsor:null});
   for(const [f,d] of [[7,1],[20,2],[21,3],[19,4],[28,5]])UI.warDeclared(mk(f,d,0));
   await new Promise(r=>setTimeout(r,500));
   const rc=e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(Math.round)};
   const c=document.querySelector('#inbox .nCard');
   return {pos,sc,sc2:UI.getUIScale().effective,hud:rc($('eventHud')),inbox:rc($('inbox')),card:c&&rc(c),hh:$('eventHud').style.getPropertyValue('--hud-height'),mh:getComputedStyle($('inbox')).maxHeight,tp:rc($('timepod')),sb:rc($('sidebar'))};},[pos,side,sc]);
  console.log(JSON.stringify(r));}
 await b.close();srv.close();});
