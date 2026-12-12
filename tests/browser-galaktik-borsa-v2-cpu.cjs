'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const {gunzipSync}=require('node:zlib');
const {createServer}=require('node:http');
const {chromium}=require('playwright');
const [base,candidate,fixture,out]=process.argv.slice(2);
const roots={A:path.resolve(base),B:path.resolve(candidate)};
const count=Number(process.env.N||8);
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json'};
const server=createServer(async(req,res)=>{
 const url=new URL(req.url,'http://localhost'),root=roots[url.pathname[1]];
 if(!root)return res.writeHead(404).end();
 const file=path.resolve(root,url.pathname.slice(3)||'index.html');
 if(!file.startsWith(root+path.sep))return res.writeHead(403).end();
 try{const data=await fs.readFile(file);res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'}).end(data);}
 catch{res.writeHead(404).end();}
});
function instrument(){
 const init={trade:{},war:{},int:0};
 window.borsaMeter=init;
 function wrap(object,key,bucket){
  const f=object[key];if(typeof f!=='function')return;
  const row=bucket[key]={n:0,ms:0};
  object[key]=function(...args){const t=performance.now();try{return f.apply(this,args);}finally{row.n++;row.ms+=performance.now()-t;}};
 }
 for(const k of ['route','dispatch','boardBid','boardAccept','boardAiTick','supplyForecast','finish'])wrap(Commerce,k,init.trade);
 for(const k of ['marketTrade','marketQuote'])wrap(window,k,init.trade);
 for(const k of ['warSupportRouteState','warSupportReach','warSupportGate','fedAutoAttackSupport','aiWarAidPassage','aiWarHelpAsk'])wrap(window,k,init.war);
}
function load(raw){
 if(!deserialize(raw))throw Error(JSON.stringify(SAVE_LOAD_REJECT));
 G.autoSave=false;G.speed=0;
 for(const group of [borsaMeter.trade,borsaMeter.war])for(const row of Object.values(group))row.n=row.ms=0;
}
async function month(){
 const timer=performance.now(),before=Math.floor(G.day/30);
 const market=marketOpen(),active=Commerce.state().convoys.filter(v=>!Commerce.terminal(v)).length;
 while(Math.floor(G.day/30)===before){
  G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();
 }
 monthTick();
 return {wall:performance.now()-timer,market,active,day:G.day,systems:G.sys.length,trade:borsaMeter.trade,war:borsaMeter.war,rng:RND_STATE};
}
const p95=rows=>rows.map(r=>r.cpu).sort((a,b)=>a-b)[Math.round(.95*(rows.length-1))];
const med=rows=>rows.map(r=>r.cpu).sort((a,b)=>a-b)[Math.round(.5*(rows.length-1))];
async function run(){
 const bytes=gunzipSync(await fs.readFile(fixture));
 const raw=bytes.toString();
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const browser=await chromium.launch({executablePath:process.env.STARS_CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  const page={};
  for(const arm of ['A','B']){
   const ctx=await browser.newContext({serviceWorkers:'block'});
   page[arm]=await ctx.newPage();
   await page[arm].goto('http://127.0.0.1:'+server.address().port+'/'+arm+'/');
   await page[arm].evaluate(instrument);
  }
  if(process.env.FRAME==='1'){
   for(const arm of ['A','B'])await page[arm].evaluate(save=>{
    if(!deserialize(save))throw Error('Save8');
    G.autoSave=false;ADVISOR_OFF=true;
    $('title').classList.add('hidden');enterGame(true);UI.setSpeed(0);UI.act('marketPane');
   },raw);
   const rows={A:[],B:[]};
   for(const arm of ['A','B','B','A','B','A','A','B']){
    await page[arm].bringToFront();
    rows[arm].push(...await page[arm].evaluate(async()=>{
     const raf=()=>new Promise(resolve=>requestAnimationFrame(resolve));
     for(let i=0;i<4;i++)await raf();
     const times=[];let previous=await raf();
     for(let i=0;i<20;i++){
      const stamp=await raf(),clock=performance.now();
      View.draw();
      const draw=performance.now()-clock;
      if(i%4===0)UI.marketRender();
      times.push({interval:stamp-previous,draw,ui:i%4===0?performance.now()-clock-draw:null});
      previous=stamp;
     }
     return times;
    }));
   }
   const stats=results=>Object.fromEntries(['interval','draw','ui'].map(key=>{
    const a=results.map(r=>r[key]).filter(Number.isFinite).sort((x,y)=>x-y);
    return [key,a[Math.round(.95*(a.length-1))]];
   }));
   await fs.writeFile(out,JSON.stringify({fixture,rows,p95:{A:stats(rows.A),B:stats(rows.B)}},null,2)+'\n');
   return;
  }
  const cdp={};
  for(const arm of ['A','B']){cdp[arm]=await page[arm].context().newCDPSession(page[arm]);await cdp[arm].send('Performance.enable',{timeDomain:'threadTicks'});}
  const meter=async arm=>(await cdp[arm].send('Performance.getMetrics')).metrics.find(x=>x.name==='TaskDuration').value*1000;
  async function trial(arm){
   await page[arm].bringToFront();await page[arm].evaluate(load,raw);
   const t=await meter(arm),row=await page[arm].evaluate(month);
   return {...row,cpu:await meter(arm)-t};
  }
  await trial('A');await trial('B');
  const aa=[[],[]],ab=[[],[]];
  for(let i=0;i<count;i++){
   const order=i%2===0?[0,1]:[1,0];
   for(const j of order)aa[j].push(await trial('A'));
   for(const j of order)ab[j].push(await trial(j===0?'A':'B'));
  }
  const compare=([left,right])=>({left,right,p95:[p95(left),p95(right)],med:[med(left),med(right)],
   delta95:100*(p95(right)/p95(left)-1),deltaMed:100*(med(right)/med(left)-1)});
  assert(aa.every(a=>a.every(r=>r.rng===aa[0][0].rng)),'A/A aynı RNG');
  await fs.writeFile(out,JSON.stringify({fixture,count,aa:compare(aa),ab:compare(ab)},null,2)+'\n');
 }finally{await browser.close();await new Promise(done=>server.close(done));}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
