'use strict';/* ÖZEL-MATERYAL-EKONOMİSİ.0 perf: bir ay boyunca aiMaterialProject içindeki alt işlev süreleri (salt ölçüm). node ay-dokum.cjs <kök> <kayıt.sav (düz)> */
const fs=require('fs'),path=require('path'),{runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));const [root,save]=process.argv.slice(2);
const h=runtime({root});h.sb.S=fs.readFileSync(save,'utf8');h.sb.now=()=>Number(process.hrtime.bigint())/1e6;h.run('deserialize(S);G.autoSave=false;G.speed=0;');
h.run(`var C={in:0,T:{},N:{}};
 function wrap(name){const o=globalThis[name];globalThis[name]=function(){if(!C.in)return o.apply(this,arguments);const t=now();try{return o.apply(this,arguments)}finally{C.T[name]=(C.T[name]||0)+now()-t;C.N[name]=(C.N[name]||0)+1}}}
 for(const n of ['aiEconomyPlan','aiDemolitionChoice','aiBuildingDelta','colonyStaffing','colonySlots','colonyUsed','strategicStructureIssue','empireIncome'])wrap(n);
 {const o=aiMaterialProject;aiMaterialProject=function(){const outer=!C.in;C.in++;const t=now();try{return o.apply(this,arguments)}finally{C.in--;if(outer)C.T.total=(C.T.total||0)+now()-t}}}
 const m=Math.floor(G.day/30);while(Math.floor(G.day/30)<=m){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>m)monthTick();}`);
const C=JSON.parse(h.run('JSON.stringify(C)'));for(const k in C.T)C.T[k]=+C.T[k].toFixed(1);console.log(JSON.stringify(C));
