'use strict';
// node tedarik-kiyas.cjs <#138 kökü> <aday kökü>
// Dış ekonomi sabit. Gerçek Commerce, oyuncu onayı ve gün adımı kullanılır.
const assert=require('node:assert/strict'),path=require('node:path');
const [control,candidate]=process.argv.slice(2).map(s=>path.resolve(s));
function run(root,mode,months){
 const {cargoWorld}=require(path.join(root,'tests/helpers/96a-fixture'));
 const h=cargoWorld();
 return JSON.parse(h.run(`JSON.stringify((()=>{
  const e=G.p,o=G.emps[1],span=${months}*30,mode=${JSON.stringify(mode)},start=G.day;
  G.cfg.culture=mode!=='normal';e.ai=o.ai=false;
  for(const x of [e,o])Object.assign(x.res,{min:5000,ene:5000,ala:5000,yiy:5000,tuk:5000,etk:5000});
  G.sys[0].planets[0].col.b.liman=G.sys[3].planets[0].col.b.liman=3;
  Object.assign(e.inc,{yiy:-50,min:120});Object.assign(o.inc,{yiy:100,min:-22});
  const begin={...e.res},go=(k,...a)=>{const q=cultureCommand(e,k,a);if(!q.ok)throw Error(q.why);};
  const approve=()=>{const q=cultureAsks(o)[0];if(!q)throw Error('Onay kaydı yok');if(!cultureCommand(o,'yanit',[q.by,q.u,1]).ok)throw Error('Onay başarısız');};
  const f=mode==='normal'?null:newFleet(e,3,[{c:'tem',h:1}],'Temsil');
  const leg=(r,v,source,target)=>({t:'freight',r,v,source,target,every:30,months:${months}});
  if(mode==='normal'&&!executeDeal({from:0,to:1,give:[leg('min',40,0,3)],want:[leg('yiy',50,3,0)]}))throw Error('Normal imza başarısız');
  if(f){
   for(const id of ['E0','E1','ET0','ET2']){const n=CULTURE_BY_ID.get(id),s=cultureState(e);s.done.push(id);s.in+=n.k;s.out+=n.k;}
   go('temsil',f.id);approve();
  }
  let initial=0,offers=0,last=0,first=null,prev=null;
  for(let elapsed=0;elapsed<span;elapsed++){
   if(f&&elapsed&&elapsed%360===0){go('temsil',f.id);approve();}
   if(f&&mode==='fuar'&&!cultureOps(e,'fuar').length){
    go('fuar_ac',cultureOps(e,'kira')[0].u,'yiy','min');approve();offers++;
   }
   if(f&&mode==='tedarik'&&elapsed%90===0){
    const u=cultureOps(e,'kira')[0].u,row=cultureSupplyRows(e,[u])[0];
    if(!row)throw Error('Tedarik taslağı yok');
    go('tedarik_agi',u,...row[1]);approve();offers++;
   }
   if(!elapsed)initial=G.commerce.contracts.length;
   advanceCargo(1);if(f)cultureTick(1);
   const arrivals=G.commerce.convoys.filter(v=>v.to===0&&v.status==='delivered');
   const at=arrivals.at(-1)?.id;
   if(at!==prev&&at!==undefined){first??=G.day-start;last=G.day-start;prev=at;}
  }
  const delta=Object.fromEntries(['yiy','min','ene','ala','tuk','etk'].map(k=>[k,e.res[k]-begin[k]]));
  return {mode,months:${months},delta,offers,initial,
    cargo:G.commerce.convoys.filter(v=>v.status==='delivered').length,first,last,
    lineCapacity:Commerce.volume(e,0,3),agent:SHIPS.tem.cost,agentUp:SHIPS.tem.up};
 })())`));
}
const out=[];
for(const months of [12,24]){
 for(const [root,mode] of [[control,'normal'],[control,'fuar'],[candidate,'tedarik']])out.push(run(root,mode,months));
}
assert.equal(out.length,6);
console.log(JSON.stringify(out,null,2));
