'use strict';
// KÜLTÜR-V3-ÇEKİRDEK — ay hesabı ve MP ayna yayını: A = taban kök, A2 = taban kök ikinci bağlam (A/A), K = aday kültür kapalı, E = aday kültür etkin.
// node perf.cjs <taban kök (runtime + research/mp0, mp6)> <kapalı.save> <etkin.save> [örnek=12]   Sıra her turda döner (kurulum sırası etkisi).
const fs=require('fs'),path=require('path'),crypto=require('crypto');const {runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [base,offF,onF,n='12']=process.argv.slice(2),here=path.resolve(__dirname,'../..'),N=+n,now=()=>Number(process.hrtime.bigint())/1e6;
const OFF=fs.readFileSync(offF,'utf8'),ON=fs.readFileSync(onF,'utf8');
function arm(root,save){const h=runtime({root});for(const f of ['mp0/mp-core.js','mp6/mirror.js'])h.run(fs.readFileSync(path.join(root,'research',f),'utf8'));h.sb.S=save;h.sb.__now=now;
  h.run('var __c=0;if(typeof cultureMonth==="function")for(const k of ["cultureMonth","cultureTick"]){const o=globalThis[k];globalThis[k]=function(){const t=__now();try{return o.apply(this,arguments);}finally{__c+=__now()-t;}};}'+
   'var __month=()=>{G.autoSave=false;G.speed=0;const m=Math.floor(G.day/30);let g=0;while(Math.floor(G.day/30)<=m&&g++<200){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>m)monthTick();}};'+
   'var __mir=()=>[1,2].map(i=>JSON.stringify(StarsMirror.build(i,{cosmeticSeed:1,log:[],news:[]})).length)');return h;}
const arms={A:arm(base,OFF),A2:arm(base,OFF),K:arm(here,OFF),E:arm(here,ON)},keys=Object.keys(arms),R={};for(const k of keys)R[k]={month:[],mirror:[],culture:[],bytes:null,sha:null};
for(const k of keys)arms[k].run('deserialize(S);__month();__mir()');
for(let i=0;i<N;i++)for(let j=0;j<4;j++){const k=keys[(i%2?3-j+i:j+i)%4],h=arms[k];h.run('if(!deserialize(S))throw Error("yükleme");__c=0');let t=now();h.run('__month()');R[k].month.push(now()-t);R[k].culture.push(h.run('__c'));
  if(!i)R[k].sha=crypto.createHash('sha256').update(h.run('serialize()')).digest('hex').slice(0,16);
  for(let m=0;m<3;m++){t=now();const b=h.run('__mir()');R[k].mirror.push(now()-t);R[k].bytes=[...b];}}
const q=(x,p)=>{x=[...x].sort((a,b)=>a-b);const i=(x.length-1)*p,l=Math.floor(i);return x[l]+(x[Math.min(l+1,x.length-1)]-x[l])*(i-l);},f=v=>+v.toFixed(2),st=x=>({p50:f(q(x,.5)),p95:f(q(x,.95)),max:f(Math.max(...x))});
const out={n:N,save:[path.basename(offF),path.basename(onF)],arms:{}};for(const k of keys)out.arms[k]={ay:st(R[k].month),ayna2:st(R[k].mirror),kulturMs:st(R[k].culture),aynaBayt:R[k].bytes,sha:R[k].sha};
const d=(a,b,x)=>({p50:f((q(R[b][x],.5)/q(R[a][x],.5)-1)*100),p95:f((q(R[b][x],.95)/q(R[a][x],.95)-1)*100)});
out.fark={ay:{'A2/A':d('A','A2','month'),'K/A':d('A','K','month'),'E/K':d('K','E','month')},ayna:{'A2/A':d('A','A2','mirror'),'K/A':d('A','K','mirror'),'E/K':d('K','E','mirror')}};console.log(JSON.stringify(out,null,1));
