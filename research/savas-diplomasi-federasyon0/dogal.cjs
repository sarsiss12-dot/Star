'use strict';
const fs=require('node:fs'),{createHash}=require('node:crypto');
const {runtime}=require('../../tests/helpers/runtime');
const [root,size,ai,seed,months,out]=process.argv.slice(2);
const h=runtime({root});
h.sb.params={size,aiCount:+ai,seed:+seed,months:+months};
h.sb.sum=s=>createHash('sha256').update(s).digest('hex');
const result=h.run(`JSON.stringify((()=>{
  setupGame({...CFG,...params});G.autoSave=false;
  const events=[],rows=[],orig=aiPlanEvent;
  aiPlanEvent=function(e,kind,data){if(/war-help|coalition|support-|war-fed/.test(kind))events.push({day:G.day,e:e.id,kind,...data});return orig.apply(this,arguments);};
  const snap=()=>({month:G.day/30,rng:RND_STATE,sha:sum(serialize()),
    active:G.warLedger.fronts.filter(f=>f.ended===null).length,fronts:G.warLedger.fronts.length,
    fed:G.feds.length,energy:G.emps.filter(e=>!e.wild&&!e.dead).map(e=>[e.id,e.res.ene,e.inc.ene,fleetUpkeep(e)]),
    waiting:G.p.directiveWarnings||null});
  const initial=snap();
  for(let i=1;i<=params.months;i++){
    const goal=i*30;
    while(G.day<goal){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();}
    monthTick();rows.push(snap());
  }
  return {params,initial,rows,events,fronts:G.warLedger.fronts.map(f=>({id:f.id,entry:f.entryKind,sides:f.sides,campaign:f.campaign,start:f.opened,end:f.ended,
  losses:f.metrics?.map(m=>m.shipsLost||0),kills:f.metrics?.map(m=>m.shipsDestroyed||0)}))};
})())`);
fs.writeFileSync(out,JSON.stringify(JSON.parse(result),null,2)+'\n');
