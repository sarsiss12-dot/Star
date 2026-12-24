'use strict';
const assert=require('node:assert/strict');
const {runtime}=require('./helpers/runtime');
const h=runtime();
const json=code=>JSON.parse(h.run('JSON.stringify('+code+')'));
function difference(a,b,path='$'){
  if(a===b)return null;
  if(!a||!b||typeof a!=='object'||typeof b!=='object')return path;
  for(const k of new Set([...Object.keys(a),...Object.keys(b)])){const d=difference(a[k],b[k],path+'.'+k);if(d)return d;}
  return null;
}
h.run(`setupGame({...CFG,size:'ulu',aiCount:9,seed:11,pirates:false,randomEvents:false,strategic:true});
  var A=G.p,B=G.emps[1],S=G.sys[A.home],T=G.sys[S.lanes[0]],target=T.id;
  territoryOwnerSet(T,A.id);T.seen=[...new Set([...T.seen,A.id])];
  A.contact[B.id]=B.contact[A.id]=true;if(!declareWar(A,B))throw Error('Savaş açılamadı');
  var F=newFleet(A,S.id,[{c:'kor'},{c:'kor'}]),F2=newFleet(A,S.id,[{c:'kor'}]),X=newFleet(B,T.id,[{c:'kor'}]);
  var fid=F.id;
  function sync(){A=G.p;B=G.emps[1];S=G.sys[A.home];T=G.sys[target];F=G.fleets.find(f=>f.id===fid);}
  if(!setFleetDefense(A,F,[target,S.id,target],'start')||!setFleetDefense(A,F2,[target],'start'))throw Error('Görev atanmadı');
  fleetDefenseTick();`);
const route=json('({a:F.path,b:F2.path,targets:F.defenseOrder.targets,eta:F.defenseOrder.eta,id:target,enemy:!setFleetDefense(B,F,[target],"start")})');
assert.deepEqual(route.a,[route.id]);assert.deepEqual(route.b,[]);assert(route.eta>0&&route.enemy);
assert.equal(route.targets.length,2);
const saved=h.run('serialize()'),seed=h.run('RND_STATE');
h.run('if(!deserialize(serialize())||!deserialize(serialize()))throw Error("Savunma kayıt")');
const replay=h.run('serialize()');
assert(replay===saved,difference(JSON.parse(replay),JSON.parse(saved)));assert.equal(h.run('RND_STATE'),seed);
h.run('sync();if(!orderMove(F,S.id,false))throw Error("Manuel emir")');
assert.equal(h.run('F.defenseOrder.state'), 'paused');
console.log('PASS iki filo, tek tehdit ataması, geçerli rota, elle askıya alma ve Save8/RNG',JSON.stringify(route));

const repair=json(`(()=>{
  A.techs.m_zirh2=true;A.res.neu=40;A.res.min=5000;A.res.ala=5000;
  const y=newFleet(A,S.id,[{c:'ins'}]);
  if(!startStruct(A,S,'notron_kale',y))throw Error('İnşa');
  structTick(S.work.at(-1).left);
  const u=S.neutron.units[0];orbitalStructDamage(S,A.id,120);
  const q=defenseRepairQuote(A,S,'notron_kale',u.id),before=A.res.min;
  const first=startDefenseRepair(A,S,'notron_kale',u.id),duplicate=startDefenseRepair(A,S,'notron_kale',u.id);
  const left=S.work.find(w=>w.repair===u.id).left,cost=before-A.res.min;
  S.cr=1;structTick(5);const paused=S.work.find(w=>w.repair===u.id).left===left;
  const snap=serialize(),rng=RND_STATE;if(!deserialize(snap))throw Error('Onarım devamı');
  const equal=serialize()===snap&&RND_STATE===rng;sync();
  orbitalStructDamage(S,A.id,25);S.cr=0;structTick(left);
  return {q,first:first.ok,duplicate:duplicate.ok,cost,paused,equal,remaining:S.neutron.units[0].damage};
})()`);
assert(repair.first&&!repair.duplicate&&repair.paused&&repair.equal);
assert.equal(repair.q.cost.min,repair.cost);assert.equal(repair.remaining,25);
console.log('PASS bedelli tek onarım, muharebede bekleme ve sonradan alınan hasarı koruma',JSON.stringify(repair));

const rebuild=json(`(()=>{
  if(!setDefensePlan(A,S,'rebuild'))throw Error('Bakım planı');
  const id=S.neutron.units[0].id;
  orbitalStructDamage(S,A.id,2100);
  const old=A.res.neu,cost=structCost(A,'notron_kale').neu;
  G.day=1;structTick(.25);
  const work=S.work.find(w=>w.key==='notron_kale');
  if(!work)throw Error('Yeniden inşa yok');
  for(let day=2;day<=8;day++){G.day=day;structTick(.25);}
  const single=S.work.filter(w=>w.key==='notron_kale').length;
  structTick(work.left);
  const next=S.neutron.units[0]?.id;
  territoryOwnerSet(S,B.id);
  return {single,cost,paid:old-A.res.neu,id,next,plan:!!S.defensePlan};
})()`);
assert.equal(rebuild.single,1);assert.equal(rebuild.paid,rebuild.cost);
assert(rebuild.next>rebuild.id&&!rebuild.plan);
console.log('PASS gerçek bedel ve yeni kimlikle bir kez yeniden inşa, devirde otomasyon sona erer',JSON.stringify(rebuild));

const intel=json(`(()=>{
  B.contact[A.id]=A.contact[B.id]=true;
  S.surv=[...new Set([...S.surv,A.id])];
  B.techs.f_kalkan1=true;(S.built||={}).yorunge_kalkani=B.id;setOrbitalShield(B,S,true);
  A.intel={...A.intel,[B.id]:2};
  G.vis=new Set([S.id]);G._sensorVision=new Map();
  const before=serialize(),rng=RND_STATE,live=View.readDefenseIntel(S);
  G.vis.clear();G.day+=3;
  const unknown=orbitalDefenseObservation(S,A,false),old=View.readDefenseIntel(S);
  G.day-=3;
  return {live,old,unknown,unchanged:serialize()===before&&RND_STATE===rng};
})()`);
assert(intel.unchanged&&intel.live.neutron===1&&intel.live.shield==='unknown'&&intel.old.stale&&intel.unknown===null);
console.log('PASS salt okuma, güncel ve eski istihbarat, yetkisiz kalkan durumu kapalı',JSON.stringify(intel));
