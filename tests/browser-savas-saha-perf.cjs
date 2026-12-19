'use strict';

const {createServer}=require('node:http');
const {createHash}=require('node:crypto');
const fs=require('node:fs/promises');
const path=require('node:path');
const {chromium}=require('playwright');

const roots={A:path.resolve(process.env.STARS_ROOT),B:path.resolve(process.env.STARS_CANDIDATE_ROOT||path.resolve(__dirname,'..'))};
const runs=['AAAA','ABBA','BAAB'];
const paired=process.env.STARS_PERF_PAIRED==='1';
const detailed=paired||process.env.STARS_PERF_CPU==='1';
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json'};
const server=createServer(async(q,r)=>{
  const match=new URL(q.url,'http://localhost').pathname.match(/^\/(A|B)\/(.*)$/);
  if(!match)return r.writeHead(404).end();
  const root=roots[match[1]],file=path.resolve(root,match[2]||'index.html');
  if(!file.startsWith(root+path.sep))return r.writeHead(404).end();
  try{
    const body=await fs.readFile(file);
    const headers={'Content-Type':types[path.extname(file)]||'application/octet-stream'};
    if(detailed){headers['Cross-Origin-Opener-Policy']='same-origin';headers['Cross-Origin-Embedder-Policy']='require-corp';}
    r.writeHead(200,headers).end(body);
  }catch{r.writeHead(404).end();}
});

// Aynı üretim başlangıcı, ısınmış sekmeler, sıra dengeli ve her kolda ölçüm dışı yükleme.
async function pairedRuns(browser,base){
  const hash=s=>createHash('sha256').update(s).digest('hex');
  const field=process.env.STARS_PERF_SAVE?await fs.readFile(process.env.STARS_PERF_SAVE,'utf8'):null;
  const front=process.env.STARS_PERF_FOREGROUND==='1';
  function step({daily}){
    const ms=[],first=G.day;
    for(let i=1;i<=(daily?120:6);i++){
      const start=performance.now();
      if(daily){
        G.day=first+i*.25;
        dailyTick(.25);structTick(.25);colonyBuildTick(.25);autoExploreTick();
      }else{monthTick();G.day+=30;}
      ms.push(performance.now()-start);
    }
    return {ms,rng:RND_STATE};
  }
  const worlds=field?[['saha',9]]:[['ulu',9],['s500',16]];
  for(const [size,ai] of worlds){
    if(process.env.STARS_PERF_SIZE&&size!==process.env.STARS_PERF_SIZE)continue;
    const ctx=await browser.newContext({viewport:{width:844,height:390},serviceWorkers:'block'});
    try {
      const pages={};
      let wire;
      for(const arm of ['A','B']){
        const page=await ctx.newPage();
        await page.goto(base+'/'+arm+'/');
        await page.waitForFunction(()=>typeof setupGame==='function');
        const own=await page.evaluate(({size,ai,field})=>{
          if(field){if(!deserialize(field))throw Error('Saha Save8 yüklenemedi');}
          else setupGame({...CFG,seed:404,size,aiCount:ai,pirates:false,randomEvents:false});
          G.autoSave=false;G.speed=0;LOOP.on=false;
          return serialize();
        },{size,ai,field});
        if(arm==='A')wire=field||own;
        if(!field&&own!==wire)throw Error('Başlangıç Save8 eşitliği sağlanmadı');
        await page.evaluate(s=>{window.sahaPerfSave=s;},wire);
        const session=await ctx.newCDPSession(page);
        await session.send('Performance.enable',{timeDomain:'threadTicks'});
        pages[arm]={page,session,loadedHash:hash(own)};
      }
      const startHash=hash(wire);
      async function sample(arm){
        const {page,session,loadedHash}=pages[arm];
        if(front)await page.bringToFront();
        await page.evaluate(()=>{
          if(!deserialize(window.sahaPerfSave))throw Error('Save8 yüklenemedi');
          G.autoSave=false;G.speed=0;LOOP.on=false;
        });
        const cpu=async()=>1000*(await session.send('Performance.getMetrics')).metrics.find(x=>x.name==='TaskDuration').value;
        const c0=await cpu();
        const daily=await page.evaluate(step,{daily:true});
        const c1=await cpu();
        const month=await page.evaluate(step,{daily:false});
        const c2=await cpu();
        const endHash=hash(await page.evaluate(()=>serialize()));
        return {daily,month,dailyCpuMs:c1-c0,monthCpuMs:c2-c1,endHash,loadedHash};
      }
      for(const arm of 'ABBA')await sample(arm);
      if(process.env.STARS_PERF_PROFILE==='1'){
        for(const arm of 'ABBA'){
          const {page,session}=pages[arm];await page.bringToFront();
          await page.evaluate(()=>{if(!deserialize(window.sahaPerfSave))throw Error('Save8');G.autoSave=false;G.speed=0;LOOP.on=false;});
          await session.send('Profiler.enable');
          for(const daily of [true,false]){
            await session.send('Profiler.start');
            const wall=await page.evaluate(step,{daily});
            const {profile}=await session.send('Profiler.stop');
            const nodes=new Map(profile.nodes.map(n=>[n.id,n])),self={},total={},stacks=new Map();
            for(const n of profile.nodes)for(const child of n.children||[])stacks.set(child,n.id);
            for(const [i,id] of (profile.samples||[]).entries()){
              const dt=(profile.timeDeltas?.[i]||0)/1000;
              const name=n=>n?.callFrame.functionName||'(anonim)';
              const own=name(nodes.get(id));self[own]=(self[own]||0)+dt;
              const seen=new Set();
              for(let at=id;at!==undefined;at=stacks.get(at)){
                const fn=name(nodes.get(at));if(seen.has(fn))continue;
                total[fn]=(total[fn]||0)+dt;seen.add(fn);
              }
            }
            const top=m=>Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,30);
            console.log(JSON.stringify({size,arm,phase:daily?'day':'month',startHash,worldDays:daily?30:180,wall,self:top(self),total:top(total)}));
          }
          await session.send('Profiler.disable');
        }
        continue;
      }
      for(const [block,order] of ['AAAA','ABBA','BAAB','ABBA','BAAB','AAAA'].entries()){
        for(const [slot,arm] of [...order].entries()){
          const row=await sample(arm);
          console.log(JSON.stringify({size,ai,startHash,block,order,slot,arm,...row}));
        }
      }
    }finally{await ctx.close();}
  }
}

async function main(){
  await new Promise(done=>server.listen(0,'127.0.0.1',done));
  const base='http://127.0.0.1:'+server.address().port;
  const browser=await chromium.launch({executablePath:process.env.STARS_CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--enable-precise-memory-info']});
  try {
    if(paired)return await pairedRuns(browser,base);
    for(const [size,ai] of [['ulu',9],['s500',16]])for(const order of runs)for(const arm of order){
      const c=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:'block'});
      try{
        const p=await c.newPage();
        await p.goto(base+'/'+arm+'/');
        await p.waitForFunction(()=>typeof setupGame==='function');
        const before=await p.evaluate(async({size,ai})=>{
          const seed=404;
          setupGame({...CFG,seed,size,aiCount:ai,pirates:false,randomEvents:false});
          G.autoSave=false;
          ADVISOR_OFF=true;
          $('title').classList.add('hidden');
          enterGame(true);
          UI.setSpeed(0);
          const expectation={systems:G.sys.length,fleets:G.fleets.length,rng:RND_STATE};
          const old=View.draw;
          const draw=[];
          View.draw=function(...args){
            const start=performance.now();
            try{return old.apply(this,args);}finally{draw.push(performance.now()-start);}
          };
          await new Promise(resolve=>setTimeout(resolve,350));
          View.draw=old;
          LOOP.on=false;
          return {expectation,draw};
        },{size,ai});
        let session, cpu0=null;
        if(detailed){session=await c.newCDPSession(p);await session.send('Performance.enable',{timeDomain:'threadTicks'});
          cpu0=(await session.send('Performance.getMetrics')).metrics.find(x=>x.name==='TaskDuration').value;}
        const result=await p.evaluate(()=>{
          const samples=[],months=[];
          for(let i=1;i<=120;i++){
            G.day=i*.25;
            const start=performance.now();
            dailyTick(.25);
            structTick(.25);
            colonyBuildTick(.25);
            autoExploreTick();
            if(i>24)samples.push(performance.now()-start);
          }
          for(let i=0;i<6;i++){
            const start=performance.now();
            monthTick();
            if(i>0)months.push(performance.now()-start);
            G.day+=30;
          }
          return {samples,months,heap:performance.memory?.usedJSHeapSize??null,endRng:RND_STATE};
        });
        const cpuMs=session?1000*((await session.send('Performance.getMetrics')).metrics.find(x=>x.name==='TaskDuration').value-cpu0):null;
        console.log(JSON.stringify({size,ai,order,arm,cpuMs,...before,...result}));
      }finally{await c.close();}
    }
  }finally{await browser.close();server.close();}
}
main().catch(error=>{console.error(error);server.close();process.exitCode=1;});
