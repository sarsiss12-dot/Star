'use strict';
/* SON-DÜZELTME-ROTA0 P2 — host yayınındaki borsa rota / ETA profili (salt ölçüm). publish-abba.cjs ile aynı fikstür (host + B + C,
   Konsey borsası, 4 açık ilan + teklifler). Commerce yöntemlerine sayaç / süre sarmalayıcısı (yalnız bu süreçte; sonuç değişmez).
   node profil.cjs <kök> <ulu|s500> [yayın=30] */
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const [,,ROOT,SIZE='s500',PER='30']=process.argv;
const {runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const conf=SIZE==='s500'?{size:'s500',aiCount:16,seed:404}:{size:'ulu',aiCount:9,seed:11};
const src=fs.readFileSync(path.resolve(__dirname,'../../reports/codex/evidence/fed-harita-ticaret-ux0/SON/perf/publish-abba.cjs'),'utf8');
const body=src.slice(src.indexOf('h.run(`var MP='),src.indexOf('MP.publish();`);')+'MP.publish();`);'.length);
const root=path.resolve(ROOT),h=runtime({root});let n=0;h.sb.out=[];h.sb.rand=k=>crypto.createHash('sha256').update(String(n++)).digest('hex').slice(0,k*2);
h.sb.__hr=()=>Number(process.hrtime.bigint())/1e6;
h.run(fs.readFileSync(path.join(root,'research/mp0/mp-core.js'),'utf8'));h.run(fs.readFileSync(path.join(root,'research/mp6/mirror.js'),'utf8'));
new Function('h','conf',body)(h,conf);
const M=['boardRouteInfo','boardPlan','freightPlan','route','autoTerminals','identifiedPort','volume','routeVolume','pairGate','boardView','boardWith','boardDeal'];
h.run(`globalThis.__P={};for(const m of ${JSON.stringify(M)}){const f=Commerce[m];if(typeof f!=='function')continue;__P[m]={n:0,ms:0};
 Commerce[m]=function(){const t=__hr();try{return f.apply(this,arguments);}finally{__P[m].n++;__P[m].ms+=__hr()-t;}};}
 {const g=globalThis.routeVolume;if(typeof g==='function'){__P.routeVolume_g={n:0,ms:0};globalThis.routeVolume=function(){const t=__hr();try{return g.apply(this,arguments);}finally{__P.routeVolume_g.n++;__P.routeVolume_g.ms+=__hr()-t;}};}}
 {const f=globalThis.aiView;__P.aiView={n:0,miss:0,missMs:0,by:{}};globalThis.aiView=function(e){const m=!aiViewCached(e),t=__hr();try{return f.apply(this,arguments);}finally{__P.aiView.n++;if(m){__P.aiView.miss++;__P.aiView.missMs+=__hr()-t;const id=e&&e.id;__P.aiView.by[id]=(__P.aiView.by[id]||0)+1;}}};}`);
// kapsayıcı süre (iç içe çağrılar her yöntemde ayrı sayılır)
const pub=[];h.run('for(const k in __P)__P[k]={n:0,ms:0,miss:0,missMs:0,by:{}};');
for(let i=0;i<+PER;i++){h.run('G.day+=1;');const t0=process.hrtime.bigint();h.run('MP.publish()');pub.push(Number(process.hrtime.bigint()-t0)/1e6);}
const P=JSON.parse(h.run('JSON.stringify(__P)'));for(const k in P)P[k].ms=+P[k].ms.toFixed(2);
const sum=pub.reduce((a,b)=>a+b,0);
console.log(JSON.stringify({root:path.basename(root),size:SIZE,publishes:pub.length,publishMsTotal:+sum.toFixed(1),publishMsMean:+(sum/pub.length).toFixed(3),outerMs:P},null,0));
console.log(h.run("JSON.stringify(MP.stats&&MP.stats.lastPublishError||null)"))
