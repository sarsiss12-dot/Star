'use strict';// 11 ay ilerlet, 12. ayda her yarım gün e.mods taze recalcMods ile aynı mı (klon üstünde)
const fs=require('fs'),path=require('path');const [root,src,eid='7',M='12']=process.argv.slice(2);
const {runtime}=require(path.resolve(root,'tests/helpers/runtime'));const h=runtime({root:path.resolve(root)});
h.sb.S=fs.readFileSync(src,'utf8');if(!h.run('deserialize(S)'))throw Error('yük');h.run('G.autoSave=false;G.speed=0;');
h.run(`var __chk=(id)=>{const e=G.emps[id];const c=Object.assign(Object.create(Object.getPrototypeOf(e)),e);recalcMods(c);const a=JSON.stringify(e.mods),b=JSON.stringify(c.mods);return a===b?'':JSON.stringify({extra:e.extra,civ:e.civics,techs:Object.keys(e.techs||{}).length,lux:e.luxury,fury:e.furyUntil,war:Object.keys(e.war||{}).filter(k=>e.war[k]).length,dead:e.dead,diffs:Object.keys(e.mods).filter(k=>e.mods[k]!==c.mods[k]).map(k=>k+':'+e.mods[k]+'/'+c.mods[k])});};`);
for(let m=1;m<=+M;m++){
 h.run(`{const m=Math.floor(G.day/30);let g=0;globalThis.__log=[];while(Math.floor(G.day/30)<=m&&g++<400){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);
   if(Math.floor(G.day/30)>m){const pre=__chk(${eid});monthTick();__log.push('d'+G.day+' preMonth:'+(pre?'STALE':'ok')+' postMonth:'+(__chk(${eid})||'ok'));}
   else {const x=__chk(${eid});if(x)__log.push('d'+G.day+' '+x);}}}`);
 const log=JSON.parse(h.run('JSON.stringify(__log)'));console.log('AY',m,log.length>3?log.slice(0,2).concat(['…'],log.slice(-2)):log);
}
