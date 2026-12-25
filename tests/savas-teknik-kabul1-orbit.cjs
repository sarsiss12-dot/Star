'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {runtime}=require('./helpers/runtime');

const root=process.env.STARS_ROOT||path.resolve(__dirname,'..');
const mirror=fs.readFileSync(path.join(root,'research/mp6/mirror.js'),'utf8');
const json=(h,expr)=>JSON.parse(h.run('JSON.stringify('+expr+')'));

function fixture({key='platform',colony=false,coalition=false}={}){
  const h=runtime({root});
  h.run(mirror);
  h.sb.spec={key,colony,coalition};
  h.run(`setupGame({...CFG,size:'ulu',aiCount:5,seed:11,pirates:false,randomEvents:false,strategic:true});
    var A=G.p,B=G.emps[1],C=G.emps[2],D=G.emps[3];
    var S=spec.colony?G.sys[B.home]:G.sys.find(s=>s.owner<0&&!s.pulsar&&!s.nest&&!s.ruin
      &&s.lanes.some(id=>G.sys[id].owner<0&&!G.sys[id].nest&&!G.sys[id].ruin));
    var sid=S.id;
    G.fleets=[];G.day=5;G.council=null;
    for(const e of [A,B,C,D])for(const o of [A,B,C,D])if(e!==o)e.contact[o.id]=true;
    B.techs.m_zirh2=true;territoryOwnerSet(S,B.id);
    if(spec.key==='notron_kale'&&typeof restoreLegacyNeutron==='function'){
      B.res.neu=10;B.res.min=1000;B.res.ala=1000;S.built={};
      const builder=newFleet(B,S.id,[{c:'ins'}]);
      if(!startStruct(B,S,spec.key,builder))throw Error('Platform kuyruğu');
      structTick(S.work[0].left);G.fleets=G.fleets.filter(f=>f!==builder);
    }else S.built={[spec.key]:B.id};
    for(const e of [A,B,C,D])recalcMods(e);
    A.war[B.id]=B.war[A.id]=true;var front=warLedgerOpen(A.id,B.id);
    const ships=spec.key==='notron_kale'&&S.neutron
      ? Array.from({length:3},()=>({c:'kru'})) : [{c:'kor'},{c:'kor'}];
    var F=newFleet(A,S.id,ships), fid=F.id;
    if(spec.coalition){
      C.ally[A.id]=A.ally[C.id]=true;
      C.war[B.id]=B.war[C.id]=true;
      warLedgerOpen(C.id,B.id,{sponsor:A.id,enemy:B.id,kind:'promise'});
      var ally=newFleet(C,S.id,[{c:'kor'}]);
      var neutral=newFleet(D,S.id,[{c:'kor'}]);
      var next=S.lanes.find(id=>G.sys[id].owner<0);
      if(!orderMove(neutral,next,false))throw Error('Tarafsız rotası');
      neutral.combat=2;neutral.mv=null;
    }
    S.seen=[0,1,2,3];S.surv=[0,1,2,3];updateVision();
    function step(n){
      for(let i=0;i<n;i++){
        const month=Math.floor(G.day/30);G.day+=.25;dailyTick(.25);structTick(.25);
        colonyBuildTick(.25);autoExploreTick();if(Math.floor(G.day/30)>month)monthTick();
      }
    }
    function snap(){
      const s=G.sys[sid];
      const unit=spec.key==='notron_kale'?s.neutron?.units[0]:null;
      return {owner:s.owner,power:orbitDefenseAlive(s,s.owner),built:unit?s.owner:s.built[spec.key]??null,
        damage:unit?.damage??s.orbitDamage?.[spec.key]??0,report:battleReportForPlayer(s),
        flagship:G.fleets.find(f=>f.id===fid)?.combat??null};
    }
  `);
  return h;
}

const rows={};
for(const key of ['platform','notron_kale']){
  const h=fixture({key});
  const pre=json(h,'snap()');
  h.run('step(12)');
  const mid=json(h,'snap()');
  const stacked=key==='notron_kale'&&h.run("typeof restoreLegacyNeutron==='function'");
  assert.equal(pre.power,key==='platform'?220:stacked?3600:360);
  assert(mid.damage>0&&mid.built===1&&mid.owner===1&&mid.flagship===2,JSON.stringify({pre,mid}));
  assert(mid.report.orbitHit>0&&mid.report.orbitHit<=mid.damage);
  assert(Math.abs(mid.report.orbitLeft-(pre.power*.5-mid.damage))<1e-7);
  h.run('var saved=serialize(),seed=RND_STATE;step(8);var uninterrupted=serialize(), after=RND_STATE;');
  assert(h.run('deserialize(saved)&&RND_STATE===seed'));
  h.run('step(4);if(!deserialize(serialize()))throw Error("R2");step(4);');
  assert(h.run('serialize()===uninterrupted&&RND_STATE===after'));
  const invalid=JSON.parse(h.run('saved'));
  const rec=invalid.simulation.systems.find(s=>s.od);
  if(stacked)invalid.sys[h.run('sid')].nd.units[0].damage=pre.power;
  else rec.od[key]=pre.power;
  h.sb.invalid=JSON.stringify(invalid);
  if(stacked)assert(h.run('!deserialize(invalid)&&serialize()===uninterrupted&&RND_STATE===after'));
  else assert(h.run('deserialize(invalid)&&snap().damage===0&&snap().built===1&&RND_STATE===seed'));
  rows[key]={pre,mid,saveRng:true,invalidDamage:stacked?'atomic-ret':'legacy-ignore'};
  if(process.env.STARS_KF1){
    const old=runtime({root:process.env.STARS_KF1});
    old.sb.incoming=h.run('saved');
    assert(old.run('deserialize(incoming)'));
    assert(old.run('JSON.parse(serialize()).simulation.systems.every(s=>s.od===undefined)'));
    rows[key].legacyReaderDropsPartialDamage=true;
  }
}
const h=fixture({coalition:true});
h.run('step(12)');
const c=json(h,`(()=>{
  const actor=StarsMirror.build(2,{cosmeticSeed:1}),observer=StarsMirror.build(3,{cosmeticSeed:2});
  const own=actor.simulation?.systems.find(r=>r.i===S.id)?.br;
  const ownRecord=own&&[own.a,own.b,own.last?.orbitHit];
  const next=JSON.parse(JSON.stringify(actor));delete next.simulation;
  const delta=StarsMirror.diff(actor,next);StarsMirror.apply(actor,delta);
  return {host:battleReportForPlayer(S),canonical:S.battleReport.a,
    participants:S._battleExchanges.reports.map(r=>r.a),neutral:{c:neutral.combat,moving:!!neutral.mv},
    ownRecord,hidden:!observer.simulation?.systems.some(r=>r.i===S.id),staleCleared:!actor.simulation};
})()`);
assert(c.host.active&&c.host.mine.id===0);
assert.equal(c.canonical,2);
assert.deepEqual(c.participants,[0,2]);
assert.deepEqual(c.neutral,{c:0,moving:true});
assert.equal(c.ownRecord[0],0);
assert(c.hidden);
assert(c.staleCleared);
const colony=fixture({colony:true});
const surface=json(colony,`(()=>{
  F.ships=Array.from({length:100},()=>({c:'zir',h:1}));
  const pl=S.planets.find(p=>p.col);
  step(4);
  return {owner:S.owner,colony:pl.owner,orbital:S.built.platform??null,shield:pl.col.shield||0};
})()`);
assert.deepEqual([surface.owner,surface.colony,surface.orbital],[1,1,null]);
const yard=fixture();
const infrastructure=json(yard,`(()=>{
  S.built.tersane_h=B.id;
  B.res.ala=1000;
  const stock=B.res.ala,ok=queueShip(B,S,'kor',false);
  F.ships=Array.from({length:100},()=>({c:'zir',h:1}));
  step(4);
  return {ok,paid:stock-B.res.ala,owner:S.owner,ring:S.built.tersane_h,platform:S.built.platform??null,
    ships:G.fleets.filter(f=>f.sys===S.id&&f.e===B.id).length};
})()`);
assert.deepEqual(infrastructure,{ok:true,paid:32,owner:0,ring:0,platform:null,ships:0});
const routes={};
for(const closed of [false,true]){
  const arm=fixture();
  arm.sb.closed=closed;
  const state=json(arm,`(()=>{
    const next=S.lanes.map(id=>G.sys[id]).find(s=>s.owner<0&&!s.nest&&!s.ruin);
    territoryOwnerSet(next,A.id);
    D.civics=[];
    delete A.ally[D.id];
    if(D.passage)delete D.passage[A.id];
    step(12);
    const held=F.combat>0;
    const ordered=orderMove(F,next.id,false);
    if(closed)territoryOwnerSet(next,D.id);
    const legal=canEnter(A,next);
    // Hem açık hem kapalı kol aynı hazır kuvvetle son turu tamamlar.
    F.ships=Array.from({length:100},()=>({c:'zir',h:1}));
    step(8);
    const blocked=G.log.some(n=>n.m.includes('Rota artık geçerli değil'));
    return {held,ordered,legal,owner:S.owner,combat:F.combat,moving:!!F.mv,
      stillThere:F.sys===S.id,blocked};
  })()`);
  assert.deepEqual(state,{held:true,ordered:true,legal:!closed,owner:0,combat:0,
    moving:!closed,stillThere:closed,blocked:closed});
  routes[closed?'closedAfterTransfer':'open']=state;
}
console.log(JSON.stringify({controlled:rows,coalition:c,surface,infrastructure,routes}));
