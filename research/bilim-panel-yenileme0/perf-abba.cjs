'use strict';
/* BİLİM-PANEL-YENİLEME.0 — T3 performans: K0 ve aday ABBA (A B B A [A B B A …]), her koşu ayrı Chromium bağlamı, aynı tohum / aynı panel durumu.
   Kullanım: STARS_CHROMIUM_PATH=/opt/pw-browsers/chromium node research/bilim-panel-yenileme0/perf-abba.cjs <K0 kökü> <aday kökü> <çıkış.json> [tur=2]
   Ölçüm (sayfa içinde, performance.now): açık bilim paneli (MÜHENDİSLİK, %130, odak + açık ayrıntı, açık özet, kuyruk açık); 120 güncelleme =
   SENTETİK imza değişimi (E.rp.muh += 0,5 — yalnız ölçüm, oyun ilerlemez) + UI.refreshScience() + zorunlu yerleşim (offsetHeight). Ayrıca
   panel KAPALIYKEN 120 × UI.tick() ve refreshScience süresi. Çıkış: koşu başına p50 / p95 / ort, eklenen DOM düğümü sayısı; kök başına birleşik
   örnekler; A/A (aynı kökün iki koşusu arasındaki p95 farkı) ve aday/K0 p95 oranı. */
const path=require('path'),fs=require('fs');
const {chromium}=require(require.resolve('playwright',{paths:[path.join(__dirname,'../../tests/node_modules')]}));
const [A,Bk,outFile]=process.argv.slice(2).map((x,i)=>i<2?path.resolve(x):x),ROUNDS=+(process.argv[5]||2),N=+(process.env.PERF_N||120);
const roots={K0:A,aday:Bk};
const serve=root=>new Promise(r=>{const http=require('http'),srv=http.createServer((q,res)=>{const u=decodeURIComponent(new URL(q.url,'http://x').pathname),f=path.join(root,u==='/'?'index.html':u.replace(/^\/+/,''));
  if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){res.writeHead(404);res.end();return;}
  res.writeHead(200,{'Content-Type':{'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res);});
  srv.listen(0,'127.0.0.1',()=>r(srv));});
const q=(a,p)=>{const s=a.slice().sort((x,y)=>x-y);return s[Math.min(s.length-1,Math.floor(p*(s.length-1)+.5))];};
const stat=a=>({n:a.length,p50:+q(a,.5).toFixed(3),p95:+q(a,.95).toFixed(3),mean:+(a.reduce((x,y)=>x+y,0)/a.length).toFixed(3),max:+Math.max(...a).toFixed(3)});
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.STARS_CHROMIUM_PATH||undefined,args:['--no-sandbox','--disable-gpu']});
 const runs=[],order=[];for(let r=0;r<ROUNDS;r++)order.push('K0','aday','aday','K0');
 try{for(const [i,name] of order.entries()){const srv=await serve(roots[name]);const url='http://127.0.0.1:'+srv.address().port+'/';
  const ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1});const page=await ctx.newPage();
  await page.goto(url);await page.evaluate(()=>{try{localStorage.clear();}catch{}resetSetupNaming();leaveTitle('setup');Object.assign(CFG,{seed:22,size:'orta',aiCount:5,pirates:false});safeRenderSetup();startGame();});
  await page.waitForFunction(()=>typeof G!=='undefined'&&G.p&&!document.getElementById('game').classList.contains('hidden'),undefined,{timeout:60000});
  await page.waitForTimeout(1200);
  const r=await page.evaluate(N=>{for(let i=0;i<6&&!document.getElementById('modal').classList.contains('hidden');i++){if(document.querySelector('#modal [data-a="advClose"]'))UI.act('advClose');else UI.closeModal();}UI.setSpeed(0);
    const E=G.p,pane=document.getElementById('diploPane');
    /* kapalı panel: tik ve refreshScience */
    const closedTick=[],closedRefresh=[];
    for(let k=0;k<N;k++){E.rp.muh+=.5;let t=performance.now();UI.tick();closedTick.push(performance.now()-t);E.rp.muh+=.5;t=performance.now();UI.refreshScience();closedRefresh.push(performance.now()-t);}
    UI.openGlobal('bilim');UI.act('scienceTab','muh');UI.scienceApplyZoom(1.3);UI.act('scienceFocus',Object.keys(TECHS).find(id=>TECHS[id].b==='muh'&&TECHS[id].t>=2));
    const v=pane.querySelector('.scViewport');v.scrollLeft=137;v.scrollTop=41;pane.querySelector('.scSummary').open=true;void pane.offsetHeight;
    let added=0;const mo=new MutationObserver(ms=>{for(const m of ms)added+=m.addedNodes.length;});mo.observe(pane,{subtree:true,childList:true});
    const open=[];const t0=performance.now();
    for(let k=0;k<N;k++){E.rp.muh+=.5;const t=performance.now();UI.refreshScience();void pane.offsetHeight;open.push(performance.now()-t);}
    const total=performance.now()-t0;for(const m of mo.takeRecords())added+=m.addedNodes.length;mo.disconnect();   /* eşzamanlı döngü: bekleyen kayıtlar takeRecords ile alınır */
    const vp=pane.querySelector('.scViewport');
    return {open,closedTick,closedRefresh,total,added,same:vp===v,sl:vp.scrollLeft,st:vp.scrollTop,sum:!!pane.querySelector('.scSummary')?.open,nodes:pane.querySelectorAll('*').length};},N);
  runs.push({i,name,open:stat(r.open),closedTick:stat(r.closedTick),closedRefresh:stat(r.closedRefresh),totalMs:+r.total.toFixed(1),addedNodes:r.added,addedPerUpdate:+(r.added/N).toFixed(1),sameVp:r.same,scroll:[r.sl,r.st],sumOpen:r.sum,paneNodes:r.nodes,raw:{open:r.open,closedTick:r.closedTick}});
  console.log(JSON.stringify({i,name,open:runs.at(-1).open,closedTick:runs.at(-1).closedTick,addedPerUpdate:runs.at(-1).addedPerUpdate,sameVp:r.same}));
  await ctx.close();srv.close();}}
 finally{await browser.close();}
 const by=n=>runs.filter(r=>r.name===n),merged=(n,k)=>stat(by(n).flatMap(r=>r.raw[k]));
 const sum={K0:{open:merged('K0','open'),closedTick:merged('K0','closedTick')},aday:{open:merged('aday','open'),closedTick:merged('aday','closedTick')}};
 const aa=n=>{const p=by(n).map(r=>r.open.p95);return p.length>1?+((Math.max(...p)/Math.min(...p)-1)*100).toFixed(1):null;};
 const aaClosed=n=>{const p=by(n).map(r=>r.closedTick.p95);return p.length>1?+((Math.max(...p)/Math.min(...p)-1)*100).toFixed(1):null;};
 const res={order,N,rounds:ROUNDS,roots,sum,aaOpenP95Pct:{K0:aa('K0'),aday:aa('aday')},aaClosedTickP95Pct:{K0:aaClosed('K0'),aday:aaClosed('aday')},
   openP95RatioPct:+((sum.aday.open.p95/sum.K0.open.p95-1)*100).toFixed(1),openP50RatioPct:+((sum.aday.open.p50/sum.K0.open.p50-1)*100).toFixed(1),
   closedTickP95RatioPct:+((sum.aday.closedTick.p95/sum.K0.closedTick.p95-1)*100).toFixed(1),closedTickP50RatioPct:+((sum.aday.closedTick.p50/sum.K0.closedTick.p50-1)*100).toFixed(1),
   runs:runs.map(({raw,...r})=>r)};
 fs.mkdirSync(path.dirname(path.resolve(outFile)),{recursive:true});fs.writeFileSync(outFile,JSON.stringify(res,null,1));
 console.log(JSON.stringify({sum,aaOpenP95Pct:res.aaOpenP95Pct,aaClosedTickP95Pct:res.aaClosedTickP95Pct,openP95RatioPct:res.openP95RatioPct,openP50RatioPct:res.openP50RatioPct,closedTickP95RatioPct:res.closedTickP95RatioPct,closedTickP50RatioPct:res.closedTickP50RatioPct}));
})().catch(e=>{console.error(e);process.exit(1);});
