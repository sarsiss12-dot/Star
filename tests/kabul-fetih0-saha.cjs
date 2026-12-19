'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {runtime}=require('./helpers/runtime');

const J=(h,text)=>JSON.parse(h.run('JSON.stringify('+text+')'));
const h=runtime();
const state=J(h,`(()=>{
  setupGame({...CFG,seed:22,size:'ulu',aiCount:9,pirates:false});
  const p=G.p,o=G.emps[1];
  p.contact[o.id]=o.contact[p.id]=true;p.res.etk=10000;G.council=null;
  const border=G.sys.find(s=>s.owner<0&&!s.planets.some(p=>p.col));
  territoryOwnerSet(border,o.id);
  for(const id of [border.id,o.home])if(!G.sys[id].seen.includes(0))G.sys[id].seen.push(0);
  const targets=[border.id,o.home],opts={targets},q=warDeclarationPreview(p,o,'fetih',opts);
  const applied=warDeclareFetih(p,o,opts,q,()=>declareWar(p,o));
  if(!applied)throw Error(q.blockers.join(' / '));
  const front=warLedgerFind(p.id,o.id),start=targets.map(id=>G.sys[id].owner);
  captureSystem(border,p.id,'conquest');
  const halfway={own:border.owner,alive:!o.dead,war:!!p.war[o.id]};
  captureSystem(G.sys[o.home],p.id,'conquest');
  return {start,halfway,final:targets.map(id=>G.sys[id].owner),dead:o.dead,
    colonies:G.sys[o.home].planets.filter(p=>p.col).map(p=>p.owner),closed:front.ended!==null};
})()`);
assert.deepEqual(state.start,[1,1]);assert.deepEqual(state.halfway,{own:0,alive:true,war:true});
assert.deepEqual(state.final,[0,0]);assert(state.dead&&state.closed&&state.colonies.length>0);
assert(state.colonies.every(id=>id===0));console.log(JSON.stringify({controlledConquest:state}));

const limits=J(h,`(()=>{
  setupGame({...CFG,seed:404,size:'s500',aiCount:16,pirates:false});
  const a=G.p,b=G.emps[1];
  for(const s of G.sys){territoryOwnerSet(s,b.id);s.seen=[0];}
  const ids=G.sys.map(s=>s.id),valid=targets=>!!warGoalOptions(a,b,'fetih',{targets});
  const counts=[0,1,5,6,256,257,500].map(n=>[n,valid(ids.slice(0,n))]);
  return {counts,tooMany:valid(ids.concat(500)),duplicate:valid([0,0]),
    overflow:valid([Number.MAX_SAFE_INTEGER+1]),foreign:(territoryOwnerSet(G.sys[0],a.id),valid([0]))};
})()`);
assert.deepEqual(limits.counts,[[0,false],[1,true],[5,true],[6,true],[256,true],[257,true],[500,true]]);
for(const key of ['tooMany','duplicate','overflow','foreign'])assert.equal(limits[key],false);
console.log(JSON.stringify({boundedTargets:limits}));

if(process.argv[2]){
  const R=runtime();R.sb.saveText=fs.readFileSync(process.argv[2],'utf8');assert(R.run('deserialize(saveText)'));
  const proof=J(R,`(()=>{
    const e=G.p,fleets=G.fleets.filter(f=>f.e===e.id&&!f.mv&&!f.combat&&f.building===undefined&&f.ships.some(s=>s.c==='ins'&&s.busy===undefined));
    const systems=G.sys.filter(s=>s.owner<0&&pSeen(s)&&claimOf(s)===e.id&&structAllowed(e,s,'karakol')&&!s.nest&&!s.ruin);
    let picked=null;
    for(const s of systems){
      for(const f of fleets){
        if(f.sys===s.id||orderMove(f,s.id,false)){picked={s,f};break;}
      }
      if(picked)break;
    }
    if(!picked)return {readyFleets:fleets.length,candidates:systems.length,result:'NO_ROUTE_OR_FLEET'};
    const {s,f}=picked;
    for(let i=0;i<1440&&f.sys!==s.id;i++){G.day+=.25;stepFleets(.25);}
    if(f.sys!==s.id)return {result:'NO_ARRIVAL'};
    const cost=structCost(e,'karakol'),before={...e.res};
    const order=startStruct(e,s,'karakol',f),prior=s.owner;
    const spent=Object.fromEntries(Object.keys(cost).map(k=>[k,before[k]-e.res[k]]));
    if(order)for(let i=0;i<500&&s.owner<0;i++){G.day++;structTick(1);}
    return {result:order?'BUILT':'BUILD_REJECTED',prior,owner:s.owner,built:s.built?.karakol,spent,cost};
  })()`);
  console.log(JSON.stringify({realRecord:'2263.02',...proof}));
  assert.equal(proof.result,'BUILT');assert.equal(proof.prior,-1);assert.equal(proof.owner,0);
  assert.deepEqual(proof.spent,proof.cost);
}
