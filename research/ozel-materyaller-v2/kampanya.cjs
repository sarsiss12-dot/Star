'use strict';
// node kampanya.cjs <kök> <ulu|s500> <tohum> <ay> <açık:1|kapalı:0> [son kayıt .gz]
const fs=require('node:fs'),zlib=require('node:zlib'),path=require('node:path'),crypto=require('node:crypto');
const {runtime}=require('../../tests/helpers/runtime');
const [root,size,seed,months,enabled,save]=process.argv.slice(2);
const strategic=enabled==='1',ai=size==='ulu'?9:16;
const h=runtime({root:path.resolve(root)});
h.sb.config={size,aiCount:ai,seed:Number(seed),strategic};
h.run(`setupGame({...CFG,...config});G.autoSave=false;
 var captures=[],ever={},projects={},signed={},lastDelivery={};
 function advance(){
   const m=Math.floor(G.day/30);
   while(Math.floor(G.day/30)===m){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();}
   monthTick();
 }
 function capture(){
   const available=typeof V2_STRATEGIC_IDS==='undefined'?[]:V2_STRATEGIC_IDS;
   const resources=Object.fromEntries([...STRATEGIC_IDS].map(key=>{
     const owners=G.emps.filter(e=>e.ai&&!e.dead&&!e.wild&&!e.crisisSide);
     const stocked=owners.filter(e=>e.res[key]>0).map(e=>[e.id,Math.round(e.res[key]*100)/100]);
     const d=STRATEGIC[key],built=[],owned=[];
     for(const s of G.sys)for(const p of s.planets){
       if(p.strategic!==key)continue;
       const owner=d.orbit?s.built?.[d.orbit]:p.col?.b?.[d.mine]?p.owner:undefined;
       if(p.owner>=0)owned.push(p.owner);
       if(Number.isInteger(owner))built.push(owner);
     }
     for(const e of stocked)if(!ever[key])ever[key]={day:G.day,state:e[0],amount:e[1]};
     if(d.project)for(const e of owners)if((G.sys.some(s=>s.built?.[d.project]===e.id)||
       e.colonies.some(c=>G.sys[c.s]?.planets[c.p]?.col?.b?.[d.project]))&&!projects[key])projects[key]={day:G.day,state:e.id};
     for(const deal of G.commerce?.contracts||[])if(!signed[key]&&deal.legs.some(l=>l.r===key))signed[key]={day:deal.born,deal:deal.id};
     for(const v of G.commerce?.convoys||[])if(!lastDelivery[key]&&v.r===key&&v.receipt&&v.delivered>0)lastDelivery[key]={day:v.finished,amount:v.delivered};
     return [key,{stocked,owned,built,available:available.includes(key)}];
   }));
   return {day:G.day,resources,rng:RND_STATE,active:G.commerce?.contracts.filter(c=>!Commerce.closed(c)).length||0};
 }`);
for(let month=1;month<=Number(months)&&!h.run('G.over');month++){
 h.run('advance();var sample=capture();');
 if(month%30===0||month===Number(months)||h.run('G.over'))h.run('captures.push(sample);');
}
const raw=h.run('serialize()');
const verify=runtime({root:path.resolve(root)});verify.sb.raw=raw;
const loaded=verify.run('deserialize(raw)')===true;
if(save)fs.writeFileSync(save,zlib.gzipSync(raw));
console.log(JSON.stringify({size,seed:Number(seed),strategic,ai,requested:Number(months),elapsed:h.run('G.day'),sha:crypto.createHash('sha256').update(raw).digest('hex'),loaded,
 rngAfterLoad:loaded&&h.run('RND_STATE')===verify.run('RND_STATE'),sameBytesOnLoad:loaded&&verify.run('serialize()')===raw,...JSON.parse(h.run('JSON.stringify({captures,ever,projects,signed,lastDelivery})'))},null,2));
