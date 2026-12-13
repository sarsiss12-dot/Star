'use strict';/* ÇIKARIM-TERRAFORM.0: K0 ↔ aday ilk ayrışma ayının nedeni. Aynı başlangıçtan (seed:boyut:ai) ayrışmadan bir ay önceye kadar
   K0 ile ilerler (Save8 aynı), kaydı iki köke yükler, ayrışma ayında çıkarım / AI karar işlevlerinin girdi → çıktılarını kaydeder ve
   ilk farklı çağrıyı yazar. Salt okunur sarmalayıcılar (dönüş değeri aynen), RNG çekmez.
   node ayrisma.cjs <K0> <aday> <seed:boyut:ai> <ayrışma ayı> [çıktı.json] */
const fs=require('fs'),path=require('path'),{runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));
const [k0,cand,src,mon,out]=process.argv.slice(2);const D=+mon;
const STEP=`var __m=()=>{G.autoSave=false;G.speed=0;const m=Math.floor(G.day/30);let g=0;while(Math.floor(G.day/30)<=m&&g++<400){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>m)monthTick();}};`;
const [seed,size,ai]=src.split(':');
const base=runtime({root:path.resolve(k0)});base.run(STEP);base.run(`resetSetupNaming();setupGame({...CFG,seed:${+seed},size:'${size}',aiCount:${+ai},strategic:true});G.autoSave=false;G.speed=0;`);
for(let m=0;m<D-1;m++)base.run('__m()');const save=base.run('serialize()');
const FNS=['aiStrategicOrbitSite','aiPickStruct','strategicBuildingIssue','strategicStructureIssue','aiDepositColonyBonus','aiStrategicV2Research','aiStrategicResearch','aiStrategicBuild','buildingOrderCost','queueBuilding','startStruct','colonyBuildTick'];
const run=root=>{const h=runtime({root:path.resolve(root)});h.run(STEP);h.sb.S=save;if(!h.run('deserialize(S)'))throw Error('yükleme');h.run('G.autoSave=false;G.speed=0;var __log=[];');
 h.run(`for(const n of ${JSON.stringify(FNS)}){if(typeof globalThis[n]!=='function')continue;const f=globalThis[n];globalThis[n]=function(...a){const r=f.apply(this,a);
  try{__log.push(n+'('+a.map(x=>x&&typeof x==='object'?(x.id!==undefined?(x.planets?'S':x.colonies?'E':'?')+x.id:(x.i!==undefined?'P'+x.i:'o')):JSON.stringify(x)).join(',')+')='+JSON.stringify(r&&typeof r==='object'?(r.s?{s:r.s.id,p:r.p?.i}:r):r));}catch{}return r;};}`);
 h.run('__m()');return {log:JSON.parse(h.run('JSON.stringify(__log)')),sha:h.run('serialize()').length};};
const K=run(k0),N=run(cand);
let i=0;while(i<K.log.length&&i<N.log.length&&K.log[i]===N.log[i])i++;
const res={month:D,callsK:K.log.length,callsN:N.log.length,firstDiff:i,K:K.log.slice(Math.max(0,i-3),i+4),N:N.log.slice(Math.max(0,i-3),i+4)};
console.log(JSON.stringify(res,null,1));if(out)fs.writeFileSync(out,JSON.stringify(res,null,1));
