'use strict';
const assert=require('node:assert/strict');
const {createServer}=require('node:http');
const fs=require('node:fs/promises');
const path=require('node:path');
const {chromium}=require('playwright');

const candidate=path.resolve(__dirname,'..');
const baseline=process.env.STARS_FQ_LEGACY && path.resolve(process.env.STARS_FQ_LEGACY);
const out=path.resolve(process.env.STARS_OUTPUT || '/tmp/stars-fleet-quick');
const server=createServer(async(req,res)=>{
  const url=new URL(req.url,'http://localhost');
  const base=url.pathname.startsWith('/A/') ? baseline : candidate;
  const relative=url.pathname.slice(3) || 'index.html';
  const file=path.resolve(base,relative);
  if(!file.startsWith(base+path.sep))return res.writeHead(403).end();
  try{
    const data=await fs.readFile(file);
    const mime={'.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json'};
    res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'}).end(data);
  }catch{res.writeHead(404).end();}
});

function setup({size,ai}){
  setupGame({...CFG,size,aiCount:ai,seed:11});
  G.autoSave=false;
  $('title').classList.add('hidden');
  enterGame(true);
  LOOP.on=false;
  UI.closeModal();
  UI.setSpeed(0);
  const home=G.sys[G.p.home];
  const far=G.sys.reduce((a,b)=>Math.hypot(b.x-home.x,b.y-home.y)>Math.hypot(a.x-home.x,a.y-home.y)?b:a,home);
  const add=(name,sys=home.id,e=G.p,ships=['kor'])=>newFleet(e,sys,ships.map(c=>({c})),name);
  window.fq={home,far,near:add('Ana Muhafız',home.id,G.p,['kor','ins']),distant:add('Uzak Devriye',far.id),
    extra:Array.from({length:7},(_,i)=>add('Görev Filosu '+(i+1))),foreign:add('Yabancı Devriye',home.id,G.emps[1]),civil:add('İnşaat',home.id,G.p,['ins'])};
  View.sel=fq.near;
  View.center(home.x,home.y);
  View.cam.z=1;
  UI.tab('filo');
  return {near:fq.near.id,distant:fq.distant.id,extra:fq.extra.map(f=>f.id)};
}

const pin='#panel [data-a="fleetQuickPin"]';
const pick=id=>`#fleetQuickbar [data-x="${id}"]`;
const state=()=>({cam:[View.cam.x,View.cam.y,View.cam.z],pan:View._pan??null,aim:View.aimFleet??null,
  rng:RND_STATE,select:View.sel?.id,panel:UI.cur});

async function checks(browser,url){
  const evidence=[];
  for(const [width,height] of [[800,360],[844,390],[915,412]]){
    const ctx=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1,serviceWorkers:'block'});
    try{
      const page=await ctx.newPage(),errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      await page.goto(url+'B/');
      const ids=await page.evaluate(setup,{size:'ulu',ai:9});
      assert.equal(await page.locator('#fleetQuickbar').isHidden(),true);
      const select=(id)=>page.evaluate(id=>{View.sel=G.fleets.find(f=>f.id===id);UI.tab('filo');},id);
      const touch=selector=>page.locator(selector).tap();
      await page.evaluate(()=>{
        const record=(selector,e)=>{if(e.target.closest(selector))(window.fqInput??=[]).push(e.isTrusted);};
        document.body.addEventListener('click',e=>record('.fleetQuickHead',e));
        document.body.addEventListener('pointerup',e=>record('#fleetQuickbar button',e));
      });
      await touch(pin);
      assert.equal(await page.locator(pin).getAttribute('aria-pressed'),'true');
      await touch(pin);
      await page.locator('#fleetQuickbar').waitFor({state:'hidden'});
      await touch(pin);
      await select(ids.distant);
      await touch(pin);
      const before=await page.evaluate(state);
      const ring=await page.evaluate(()=>{
        window.fqRing=[];
        const original=UI.fleetQuickRing;
        UI.fleetQuickRing=function(g,f,p){
          if(UI._fleetQuick?.highlight===f.id)fqRing.push({id:f.id,point:p});
          return original.call(this,g,f,p);
        };
        const {x,y}=View.w2s(fq.distant.x,fq.distant.y);
        return x<0||y<0||x>View.vw||y>View.vh;
      });
      assert.equal(ring,true,'uzak filo ekranda olmamalı');
      await touch(pick(ids.near));
      await page.waitForFunction(id=>fqRing.some(r=>r.id===id),ids.near);
      const near=await page.evaluate(state);
      assert.deepEqual(near,{...before,select:ids.near,panel:'filo'});
      assert.match(await page.locator('.fleetQuickHead .ph').innerText(),/Ana Muhafız/);
      await touch(pick(ids.distant));
      const far=await page.evaluate(state);
      assert.deepEqual(far,{...before,select:ids.distant,panel:'filo'});
      assert.match(await page.locator('.fleetQuickHead .ph').innerText(),/Uzak Devriye/);
      assert.equal(await page.locator(pick(ids.distant)).getAttribute('aria-pressed'),'true');
      await page.evaluate(()=>{fq.distant.name='Uzak Devriye & Birlik';UI.tick();});
      assert.match(await page.locator(pick(ids.distant)).innerText(),/Uzak Devriye & Birlik/);
      await page.evaluate(()=>{View.sel=fq.civil;UI.tab('filo');});
      assert.equal(await page.locator(pin).count(),0);
      await page.evaluate(()=>{const own=fq.foreign;View.sel=own;UI.tab('filo');
        UI.act('fleetQuickPin',String(own.id));UI.act('fleetQuickSelect',String(own.id));});
      assert.equal(await page.locator(pin).count(),0);
      assert.equal(await page.locator('#fleetQuickbar button').count(),2);
      for(const id of ids.extra){await select(id);await touch(pin);}
      await touch(pick(ids.near));
      await page.evaluate(()=>{UI.alert('Bildirim konumu kontrolü','sci');});
      await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
      const layout=await page.locator('#fleetQuickbar').evaluate(el=>{
        const box=n=>{const r=n.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height};};
        return {bar:box(el),width:el.clientWidth,scrollWidth:el.scrollWidth,
          buttons:[...el.children].map(box),tools:box($('tools')),top:box($('topbar')),
          sidebar:box($('sidebar')),time:box($('timepod')),alert:box($('alerts'))};
      });
      assert(layout.scrollWidth>layout.width,'yatay taşma kaydırılabilir');
      assert(layout.bar.left>=layout.tools.right-1 && layout.bar.right<layout.sidebar.left);
      assert(layout.bar.top>=layout.top.bottom && layout.bar.bottom<=layout.time.top);
      const overlap=layout.bar.left<layout.alert.right&&layout.bar.right>layout.alert.left&&
        layout.bar.top<layout.alert.bottom&&layout.bar.bottom>layout.alert.top;
      if(overlap)assert.equal(await page.evaluate(({bar,alert})=>{
        const x=(Math.max(bar.left,alert.left)+Math.min(bar.right,alert.right))/2;
        const y=(Math.max(bar.top,alert.top)+Math.min(bar.bottom,alert.bottom))/2;
        return !!document.elementFromPoint(x,y)?.closest('#fleetQuickbar');
      },layout),true,'Geçici uyarı üstteki filo kontrolüne girdiyi geçirir');
      assert(layout.buttons.every(b=>b.width===86&&b.height===40),'K0 kompakt filo kartları 86×40');
      const trace=await page.evaluateHandle(()=>{
        const rows=[];
        for(const type of ['pointerdown','pointerup','pointercancel','click'])document.addEventListener(type,e=>{
          rows.push([type,e.target.closest('#fleetQuickbar button')?.dataset.x||e.target.id||e.target.tagName,e.clientX,e.clientY,e.detail,e.pointerId]);
        },true);
        return rows;
      });
      const devtools=await ctx.newCDPSession(page);
      const y=layout.bar.top+22,x=layout.bar.right-22,fingers=[{x,y}];
      await devtools.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:fingers});
      for(let i=1;i<=8;i++)await devtools.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x-i*20,y}]});
      await devtools.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      await page.waitForFunction(()=>$('fleetQuickbar').scrollLeft>30);
      assert.equal(await page.evaluate(()=>View.sel.id),ids.near,'kaydırma filo değiştirmedi');
      await touch(pick(ids.extra.at(-1)));
      await page.waitForFunction(id=>View.sel.id===id,ids.extra.at(-1),{timeout:1000}).catch(async error=>{
        console.error('Kaydırmadan sonra seçim',JSON.stringify(await trace.jsonValue()));throw error;
      });
      await touch(pick(ids.near));
      const trusted=await page.evaluate(()=>window.fqInput);
      assert(trusted.length>=15 && trusted.every(Boolean));
      assert.deepEqual(errors,[]);
      await page.screenshot({path:path.join(out,`mobil-${width}x${height}.png`)});
      const line={width,height,ids,camera:{before,near,far},layout,touches:trusted.length};
      evidence.push(line);
      console.log(`PASS ${width}×${height} · ${trusted.length} gerçek dokunuş · kamera ve taşma`);
    }finally{await ctx.close();}
  }
  await fs.writeFile(path.join(out,'mobil.json'),JSON.stringify(evidence,null,2)+'\n');
}

async function perf(browser,url){
  assert(baseline,'STARS_FQ_LEGACY gerekli');
  const phases=[['AA','AAAA'],['ABBA','ABBA'],['BAAB','BAAB']];
  const matchPins=process.env.STARS_FQ_MATCH_PINS==='1',eventHud=process.env.STARS_FQ_EVENT_HUD==='1';
  const all=[];
  function percentile(samples,p){
    const a=[...samples].sort((a,b)=>a-b);
    return a[Math.ceil(a.length*p)-1];
  }
  for(const [size,ai] of [['ulu',9],['s500',16]]){
    const runs=[];
    for(const [phase,order] of phases)for(const arm of order){
      const ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1,serviceWorkers:'block'});
      try{
        const page=await ctx.newPage();
        await page.goto(url+arm+'/');
        await page.evaluate(setup,{size,ai});
        const observed=await page.evaluate(async ({pinned,eventHud})=>{
          if(pinned){
            for(const f of [fq.near,fq.distant,...fq.extra]){View.sel=f;UI.act('fleetQuickPin',String(f.id));}
            UI.act('fleetQuickSelect',String(fq.near.id));
          }
          View.selSys=null;
          if(eventHud){
            for(let i=0;i<6;i++)UI.notify({kind:'hudPerf',key:'hud-perf-'+i,title:'HUD ölçümü '+i,sub:'Açık bildirim'});
            UI.drawInbox();
          }
          const save=serialize(),rng=RND_STATE;
          const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(save)))].map(n=>n.toString(16).padStart(2,'0')).join('');
          await new Promise(done=>setTimeout(done,eventHud?240:650));
          const draw=[],frame=[],ui=[],quick=[];
          const track=(o,name,rows)=>{
            const fn=o[name];
            if(typeof fn==='function')o[name]=function(...args){const t=performance.now();try{return fn.apply(this,args);}finally{rows.push(performance.now()-t);}};
            return ()=>{if(typeof fn==='function')o[name]=fn;};
          };
          const undo=[track(View,'draw',draw),track(UI,'tick',ui),track(UI,'fleetQuickRefresh',quick)];
          await new Promise(done=>{
            let prev;
            const sample=t=>{if(prev!==undefined)frame.push(t-prev);prev=t;if(frame.length<(eventHud?28:72))requestAnimationFrame(sample);else done();};
            requestAnimationFrame(sample);
          });
          for(const f of undo)f();
          const batch=[],hudTick=[];
          if(eventHud)for(let i=0;i<16;i++){
            const t=performance.now();
            for(let j=0;j<25;j++)UI.tick();
            hudTick.push((performance.now()-t)/25);
          }
          if(pinned&&!eventHud)for(let i=0;i<20;i++){
            const t=performance.now();for(let j=0;j<300;j++)UI.fleetQuickRefresh();batch.push((performance.now()-t)/300);
          }
          return {hash,rng,draw,frame,ui,quick,batch,hudTick,systems:G.sys.length,pins:pinned?UI.fleetQuickState().pins.size:0,
            notices:document.querySelectorAll('#inbox .nCard:not(.nStash)').length};
        },{pinned:matchPins||arm==='B',eventHud});
        if(eventHud&&arm==='B'&&!runs.some(r=>r.drag)){
          const grip=await page.locator('#eventHudGrip').boundingBox();
          const x=grip.x+grip.width/2,y=grip.y+grip.height/2;
          await page.mouse.move(x,y);await page.mouse.down();
          await page.evaluate(()=>{
            window.hudFrames=[];let t0;
            window.hudSampling=true;
            function frame(t){if(t0!==undefined)hudFrames.push(t-t0);t0=t;if(hudSampling)requestAnimationFrame(frame);}
            requestAnimationFrame(frame);
          });
          const t=process.hrtime.bigint();
          await page.mouse.move(x-65,y+100,{steps:18});await page.mouse.up();
          observed.drag={wallMs:Number(process.hrtime.bigint()-t)/1e6,frames:await page.evaluate(()=>{hudSampling=false;return hudFrames;})};
        }
        runs.push({phase,arm,...observed});
        console.log(size,phase,arm,'draw p95',percentile(observed.draw,.95),'frame p95',percentile(observed.frame,.95));
      }finally{await ctx.close();}
    }
    assert(runs.every(r=>r.hash===runs[0].hash&&r.rng===runs[0].rng),'karşılaştırma aynı Save8 ve RNG ile başlamalı');
    const stats=rows=>Object.fromEntries(['draw','frame','ui','quick','batch','hudTick'].filter(k=>rows.some(r=>r[k].length)).map(k=>{
      const samples=rows.flatMap(r=>r[k]);return [k,{n:samples.length,median:percentile(samples,.5),p95:percentile(samples,.95)}];
    }));
    const summary={AA:runs.filter(r=>r.phase==='AA').map(r=>stats([r])),
      A:stats(runs.filter(r=>r.phase!=='AA'&&r.arm==='A')),B:stats(runs.filter(r=>r.arm==='B'))};
    all.push({size,ai,summary,runs});
  }
  await fs.writeFile(path.join(out,'performans.json'),JSON.stringify(all,null,2)+'\n');
}

async function main(){
  await fs.mkdir(out,{recursive:true});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const browser=await chromium.launch({executablePath:process.env.STARS_CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage']});
  const url='http://127.0.0.1:'+server.address().port+'/';
  try{await (process.argv.includes('--perf')?perf(browser,url):checks(browser,url));}
  finally{await browser.close();server.close();}
}
main().catch(error=>{console.error(error);server.close();process.exitCode=1;});
