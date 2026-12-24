'use strict';
// 100/9, tohum 11, gün 7215,5. Geçici karşılaştırma kolları ürün davranışını değiştirmez.
// node ay240-tanik.cjs <kök> <çıktı.json>
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {createHash}=require('node:crypto');
const {runtime}=require('../../tests/helpers/runtime');
const [root,out]=process.argv.slice(2);
const advance=`
let observeBirth=false, firstNonfinite=null;
function advanceTo(day){
 while(G.day<day){
  const month=Math.floor(G.day/30);
  G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();
  if(Math.floor(G.day/30)>month){
   monthTick();
   if(observeBirth&&!firstNonfinite&&Number.isNaN(G.emps[12]?.rel?.[10]))
    firstNonfinite={day:G.day,name:G.emps[12].name,contact:[10,11].map(id=>!!G.emps[12].contact[id])};
  }
 }
}`;
function arm(raw){
  const h=runtime({root});
  h.run(advance);
  if(raw===undefined)h.run("resetSetupNaming();setupGame({...CFG,seed:11,size:'ulu',aiCount:9});observeBirth=true;");
  else{
    h.sb.input=raw;
    assert.equal(h.run('deserialize(input)'),true);
    delete h.sb.input;
  }
  h.run('G.autoSave=false');
  return h;
}
function facts(h){
  const raw=h.run('serialize()');
  const row=JSON.parse(h.run(`JSON.stringify((()=>{
   const fields=[10,11];
   return {day:G.day,rng:RND_STATE,
    relations:fields.map(id=>({id,type:Number.isNaN(G.emps[12].rel[id])?'NaN':String(G.emps[12].rel[id]),
      contact:!!G.emps[12].contact[id],reverse:String(G.emps[id].rel[12])})),
    player:[10,11,12].map(id=>({id,knows:!!G.p.contact[id],relation:String(G.p.rel[id]),war:!!G.p.war[id],ally:!!G.p.ally[id]})),
    systems:[5,13,73,82,84].map(id=>{
     const s=G.sys[id];return {id,name:s.name,seen:pSeen(s),visible:pVis(s),owner:s.owner,
      visiblePorts:s.planets.reduce((n,p)=>n+((p.owner===0||pVis(s))?(p.col?.b?.liman||0):0),0)};
    }),
    foreignFleets:G.fleets.filter(f=>f.e!==0&&View.fleetVisible(f)).map(f=>[f.id,f.e,f.sys,f.mv?.to??null]),
    stock:G.p.res,fronts:G.warLedger?.fronts?.length??0,fleets:G.fleets.length};
  })())`));
  assert.equal(h.run('serialize()'),raw,'gözlemci salt okunur');
  return {...row,sha256:createHash('sha256').update(raw).digest('hex')};
}
const N=arm();
N.run('advanceTo(7215.5)');
const raw=N.run('serialize()'),R=arm(raw),R2=arm(R.run('serialize()'));
const sameVision=arm(raw),sameRelation=arm(raw);
sameVision.sb.visibility=N.run('JSON.stringify([[...G.vis],Array.from(G._sensorVision||[],([id,s])=>[id,[...s]])])');
sameVision.run('const [v,s]=JSON.parse(visibility);G.vis=new Set(v);G._sensorVision=new Map(s.map(([id,systems])=>[id,new Set(systems)]));G._shareVisSet=null;');
assert.equal(N.run('[10,11].every(id=>Number.isNaN(G.emps[12].rel[id]))'),true);
assert.equal(R.run('[10,11].every(id=>G.emps[12].rel[id]===null)'),true);
sameRelation.run('for(const id of [10,11])G.emps[12].rel[id]=NaN;');
const firstNonfinite=JSON.parse(N.run('JSON.stringify(firstNonfinite)'));
const arms={N,R,R2,sameVision,sameRelation};
const results=[];
for(const day of [7215.5,7216,7230,7275.5]){
  for(const h of Object.values(arms))h.run(`advanceTo(${day})`);
  results.push({day,...Object.fromEntries(Object.entries(arms).map(([name,h])=>[name,facts(h)]))});
}
const first=results.find(row=>row.N.sha256!==row.R.sha256);
assert.equal(first.day,7230);
assert.equal(first.sameVision.sha256,first.R.sha256,'eski görüş ilişki ayrışmasını önlemez');
assert.equal(first.sameRelation.sha256,first.N.sha256,'iki NaN ilişkiyi yalıtmak bayt eşitliğini geri getirir');
fs.writeFileSync(out,JSON.stringify({firstNonfinite,results},null,2)+'\n');
console.log(JSON.stringify({firstNonfinite,firstSaveDiff:first.day,after60:results.at(-1).day}));
