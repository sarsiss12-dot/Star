'use strict';
/* KÜLTÜR-V3-KALİTE.1B maliyet: node maliyet.cjs <kayıt.save> [ay=6] — kültür açık kayıtta ay süresi ve yeni işlevlerin payı (aynı süreç, gerçek saat). */
const fs=require('fs'),path=require('path'),{runtime}=require('../../tests/helpers/runtime'),[,,SRC,M=6]=process.argv;
const h=runtime({root:path.resolve(__dirname,'../..')});h.sb.S0=fs.readFileSync(SRC,'utf8');h.sb.__now=()=>Number(process.hrtime.bigint())/1e6;if(h.run('deserialize(S0)')!==true)throw Error('kayıt açılmadı');
h.run(`G.autoSave=false;G.speed=0;G.p.ai=true;var T={},IC=0;for(const k of ['aiCultureTurn','aiCultureAlloy','aiCultureWants','aiCultureBuilder','aiFoundCouncilByChoice','aiCouncilSaving']){const o=globalThis[k];globalThis[k]=function(...a){if(IC)return o.apply(this,a);IC=1;const t=__now();try{return o.apply(this,a);}finally{IC=0;const x=T[k]||(T[k]={n:0,ms:0,max:0}),d=__now()-t;x.n++;x.ms+=d;x.max=Math.max(x.max,d);}};}
 function ay(){const m=Math.floor(G.day/30);do{G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>m)monthTick();}while(Math.floor(G.day/30)===m);}`);
h.run('ay()');h.run('T={}');const a=[];for(let i=0;i<+M;i++){const t=process.hrtime.bigint();h.run('ay()');a.push(Number(process.hrtime.bigint()-t)/1e6);}
const T=JSON.parse(h.run('JSON.stringify(T)')),top=a.reduce((x,y)=>x+y,0),yeni=Object.values(T).reduce((s,x)=>s+x.ms,0);
console.log(JSON.stringify({kayit:path.basename(SRC),kultur:h.run('cultureOn()'),ayMs:Math.round(top/a.length),yeniMs:+(yeni/a.length).toFixed(1),pay:+(yeni/top*100).toFixed(1)+'%',islev:Object.fromEntries(Object.entries(T).map(([k,x])=>[k,[x.n,+(x.ms/a.length).toFixed(1),+x.max.toFixed(1)]]))}));
