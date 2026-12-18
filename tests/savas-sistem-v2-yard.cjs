'use strict';

const assert=require('node:assert/strict');
const {runtime}=require('./helpers/runtime');
const h=runtime();
const result=JSON.parse(h.run(`(()=>{
  setupGame({...CFG,seed:11,size:'ulu',aiCount:9,pirates:false,randomEvents:false});
  const e=G.p,other=G.emps[1],home=G.sys[e.home];
  const s=home.lanes.map(id=>G.sys[id]).find(s=>s.owner<0&&structAllowed(e,s,'tersane_h'));
  if(!s)throw Error('Kontrol sistemi yok');
  for(const k of Object.keys(RES))e.res[k]=10000;
  e.techs[STRUCTS.tersane_h.tech]=true;
  s.seen.push(e.id);s.surv.push(e.id);
  const builder=newFleet(e,s.id,[{c:'ins'}]), initial=G.fleets.length;
  if(!startStruct(e,s,'tersane_h',builder))throw Error('Yasal halka inşası başlamadı');
  structTick(s.work[0].left);structTick(1);
  const untouched=G.fleets.length===initial&&s.owner===-1&&s.built.tersane_h===e.id;
  const slots=yardCount(s),foreign=queueShip(other,s,'kor');
  const start=e.res.ala,cost=shipCost(e,'kor').ala;
  const direct=queueShip(e,s,'kor');
  const receiver=newFleet(e,s.id,[{c:'kor'}]);
  setFleetTemplate(e,receiver,{kor:2},false);
  const targets=reinforceFleet(e,receiver,{limit:1});
  const paid=e.res.ala-start;
  const active=activeShipQueue(s).length;
  const lock=(G.memAge||0)+1;s.yardLock=lock;
  const blocked=activeShipQueue(s).length===0&&!queueShip(e,s,'kor');delete s.yardLock;
  const id=s.id,fid=receiver.id,snapshot=serialize(),rng=RND_STATE;
  const run=()=>{
    const S=G.sys[id],F=G.fleets.find(f=>f.id===fid);
    for(let i=0;i<shipProductionDays(G.p,'kor')+2;i++){G.day++;dailyTick(1);}
    return {queue:S.queue.length,ships:F.ships.length,txt:serialize(),rng:RND_STATE};
  };
  const n=run();if(!deserialize(snapshot))throw Error('Halka Save8 açılmadı');
  const r=run();
  const S=G.sys[id];S.loopBuild='kor';territoryOwnerSet(S,1);
  const transfer=[S.owner,S.built.tersane_h,yardCount(S),!!S.loopBuild,queueShip(G.p,S,'kor')];
  return JSON.stringify({untouched,slots,foreign,direct,paid,cost,active,blocked,
    target:targets.orders?.[0]?.sys===id,queue:n.queue,ships:n.ships,save:n.txt===r.txt,rng:n.rng===r.rng&&rng!==undefined,transfer});
})()`));
console.log(JSON.stringify(result));
assert.deepEqual(result,{untouched:true,slots:2,foreign:false,direct:true,paid:-2*result.cost,cost:result.cost,active:2,
  blocked:true,target:true,queue:0,ships:2,save:true,rng:true,transfer:[1,1,2,false,false]});
console.log('PASS sahipsiz halkada gerçek inşaat, iki sipariş, ödeme, takviye, sabotaj, Save8 ve devir');
