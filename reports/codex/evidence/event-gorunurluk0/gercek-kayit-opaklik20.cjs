const {chromium}=require('/home/user/Star/tests/node_modules/playwright');
const {createServer}=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2],sav=fs.readFileSync(process.argv[3],'utf8');
const srv=createServer((q,r)=>{const f=path.join(root,new URL(q.url,'http://x').pathname.replace(/^\/$/,'/index.html'));try{const t={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json'};r.writeHead(200,{'Content-Type':t[path.extname(f)]||'application/octet-stream'}).end(fs.readFileSync(f));}catch{r.writeHead(404).end()}}).listen(0,async()=>{
 const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--no-sandbox']});
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:'block'});const p=await c.newPage();
 p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.waitForFunction(()=>typeof setupGame==='function');await p.evaluate(()=>localStorage.setItem('stars:eventHud',JSON.stringify({position:null,opacity:20})));await p.reload();await p.waitForFunction(()=>typeof setupGame==='function');await p.waitForTimeout(500);
 const r=await p.evaluate(async s=>{const ok=deserialize(s);ADVISOR_OFF=true;$('title').classList.add('hidden');enterGame(true);LOOP.on=false;
  await new Promise(r=>setTimeout(r,800));
  const rc=e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(Math.round)};
  const cs=getComputedStyle($('inbox')),card=document.querySelector('#inbox .nCard');
  return {ok,inbox:G.inbox.map(n=>[n.uid,n.kind,!!n.hidden,n.pause]),hud:rc($('eventHud')),hudHidden:$('eventHud').hidden,inboxR:rc($('inbox')),kids:$('inbox').childElementCount,cardR:card&&rc(card),op:cs.opacity,disp:cs.display,mh:cs.maxHeight,hh:$('eventHud').style.cssText,ls:localStorage.getItem('stars:eventHud'),min:G.minNote,speed:G.speed,cfgRE:G.cfg.randomEvents};},sav);
 console.log(JSON.stringify(r));
 await p.screenshot({path:'/tmp/claude-0/s/200774718855/scratchpad/real20.png'});await b.close();srv.close();});
