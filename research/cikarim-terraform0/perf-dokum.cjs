'use strict';/* ÇIKARIM-TERRAFORM.0 perf dökümü: aynı kayıttan M ay; yeni / değişen işlevlerin kapsayıcı süresi ve çağrı sayısı (K0'da olmayan ad atlanır).
   node perf-dokum.cjs <kök> <kayıt> <ay> */
const path=require('path'),fs=require('fs'),{performance}=require('perf_hooks'),{runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [root,save,months='2']=process.argv.slice(2);const h=runtime({root:path.resolve(root)});h.sb.performance=performance;h.sb.S=fs.readFileSync(save,'utf8');
if(h.run('deserialize(S)')!==true)throw Error('yükleme');
const N=['aiTurn','monthTick','dailyTick','economyTick','aiConstructionCandidate','aiPickStruct','structAllowed','strategicStructureIssue','strategicDepositHolder','strategicDepositSites',
 'aiStrategicOrbitSite','aiPrefersColonyMine','aiStrategicBuild','aiStrategicV2Research','aiDepositColonyBonus','strategicBuildingIssue','strategicExtractionOptions','rebuildStructIndex','territoryOwnerSet','structTick','isSupplyNode','colonyBuildTick','aiEconomyPlan','findPath'];
h.run(`G.autoSave=false;G.speed=0;var __B={};function __step(){const b=Math.floor(G.day/30);for(let i=0;i<70;i++){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>b){monthTick();break;}}}
 for(const n of ${JSON.stringify(N)}){if(typeof globalThis[n]!=='function')continue;const o=globalThis[n];const r=__B[n]={d:0,n:0,t:0};
  globalThis[n]=function(){r.n++;if(r.d++)try{return o.apply(this,arguments);}finally{r.d--;}const t=performance.now();try{return o.apply(this,arguments);}finally{r.d--;r.t+=performance.now()-t;}};}`);
h.run('__step()');h.run('for(const k in __B){__B[k].n=0;__B[k].t=0;}');const t0=performance.now();for(let m=0;m<+months;m++)h.run('__step()');
const B=JSON.parse(h.run('JSON.stringify(__B)'));const out={root:path.basename(root),wall:Math.round(performance.now()-t0),fn:Object.fromEntries(Object.entries(B).map(([k,v])=>[k,{n:v.n,ms:Math.round(v.t)}]))};
console.log(JSON.stringify(out));
