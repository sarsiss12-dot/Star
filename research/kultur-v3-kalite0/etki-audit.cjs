'use strict';
// node etki-audit.cjs <arşivlenmiş doğal Save8 dosyası...>
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {runtime}=require('../../tests/helpers/runtime'),{cargoWorld}=require('../../tests/helpers/96a-fixture');
const worlds=[];
for(const file of process.argv.slice(2)){
 const h=runtime();h.loadSave(path.resolve(file));
 const row=JSON.parse(h.run(`JSON.stringify((()=>{
  const c=(G.commerce?.contracts||[]).filter(x=>!Commerce.closed(x)),alive=G.emps.filter(e=>!e.dead&&!e.wild&&!e.crisisSide);
  return {day:G.day,systems:G.sys.length,seed:G.cfg.seed,active:c.length,
   counts:alive.map(e=>c.filter(x=>x.a===e.id||x.b===e.id).length),
   atLimit:alive.filter(e=>c.filter(x=>x.a===e.id||x.b===e.id).length>=Commerce.maxPerEmpire).length};
 })())`));
 row.sha=crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');worlds.push(row);
}
const h=cargoWorld();
const warp=JSON.parse(h.run(`JSON.stringify((()=>{
 const e=G.p,f=newFleet(e,0,[{c:'kor',h:1},{c:'kor',h:1}],'Fikstür');
 G.cfg.culture=true;
 const D=cultureWarpUnit(e),source=G.sys[0],target=G.sys[4];
 const size=f.ships.reduce((n,s)=>n+SHIPS[s.c].sz,0),speed=fleetSpeed(f,{from:0,to:4,gate:false});
 const rows=[1,2,2.5].map(x=>{
  target.x=source.x+x*D;target.y=source.y;
  const q=[0,1,2].map(p=>cultureWarpPlan(e,f,target.id,p));
  return {x,normalD:x*D/speed,gateTravel:.1/speed,relayFactor:(1+e.mods.spdMul)/(1+e.mods.spdMul+.4),
   base:q[0],far:q[1],economy:q[2],baseLegal:x<=q[0].max,farLegal:x<=q[1].max};
 });
 return {D,size,speed,rows};
})())`));
console.log(JSON.stringify({worlds,warp},null,2));
