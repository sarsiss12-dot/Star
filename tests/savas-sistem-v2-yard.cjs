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
  const noDouble=fleetCompositionStatus(e,receiver).queued===1&&!reinforceFleet(e,receiver).ok;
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
    target:targets.orders?.[0]?.sys===id,noDouble,queue:n.queue,ships:n.ships,save:n.txt===r.txt,rng:n.rng===r.rng&&rng!==undefined,transfer});
})()`));
console.log(JSON.stringify(result));
assert.deepEqual(result,{untouched:true,slots:2,foreign:false,direct:true,paid:-2*result.cost,cost:result.cost,active:2,
  blocked:true,target:true,noDouble:true,queue:0,ships:2,save:true,rng:true,transfer:[1,1,2,false,false]});
console.log('PASS sahipsiz halkada gerçek inşaat, iki sipariş, ödeme, takviye, sabotaj, Save8 ve devir');

const ownership=JSON.parse(h.run(`(()=>{
  const e=G.p,s=G.sys.find(s=>s.owner<0&&claimOf(s)===e.id&&structAllowed(e,s,'karakol'));
  e.res.min=1000;e.res.ala=1000;e.res.etk=1000;
  const builder=newFleet(e,s.id,[{c:'ins'}]);s.seen.push(e.id);
  const before=[s.owner,claimOf(s)],debit=structCost(e,'karakol'),min=e.res.min;
  const begun=startStruct(e,s,'karakol',builder);if(!begun)throw Error('Sahipsiz komşuda karakol başlamadı');
  structTick(s.work[0].left);
  const foreign=structPlacementIssue(G.emps[1],s,'karakol');
  return JSON.stringify({before,begun,after:s.owner,built:s.built.karakol,once:e.res.min===min-debit.min,foreign});
})()`));
console.log(JSON.stringify(ownership));
assert.deepEqual(ownership,{before:[-1,0],begun:true,after:0,built:0,once:true,foreign:'Bu yapı zaten kurulu'});
console.log('PASS etki alanındaki sahipsiz sistemde bedelli karakol tamamlanınca mülkiyet değişir');

if(process.env.STARS_YARD_LONG==='1'){
  const rows=JSON.parse(h.run(`(()=>{
    setupGame({...CFG,seed:11,size:'ulu',aiCount:9,pirates:false,randomEvents:false});
    G.fleets=[];const e=G.p,s=G.sys[e.home],p=s.planets.find(p=>p.col&&p.owner===e.id);
    p.col.b.tersane=3;s.built={tersane_h:e.id};
    for(const k of Object.keys(RES))e.res[k]=100000;
    const f=newFleet(e,s.id,[{c:'kor'}]),rows=[],cost=shipCost(e,'kor').ala;
    for(const target of [301,500,1000]){
      setFleetTemplate(e,f,{kor:target},false);
      const start=e.res.ala,ships=f.ships.length;let batches=0,ordered=0,maxBatch=0;
      while(f.ships.length<target&&batches<50){
        const q=reinforceFleet(e,f);if(!q.ok)throw Error(q.why);
        batches++;ordered+=q.siparis;maxBatch=Math.max(maxBatch,q.siparis);
        for(let day=0;s.queue.length&&day<400;day++){G.day++;dailyTick(1);}
        if(s.queue.length)throw Error('Kuyruk tamamlanmadı');
      }
      rows.push({target,ships:f.ships.length,ordered,batches,maxBatch,delta:e.res.ala-start,expected:(ships-target)*cost});
    }
    return JSON.stringify(rows);
  })()`));
  console.log(JSON.stringify(rows));
  for(const row of rows){assert.equal(row.ships,row.target);assert.equal(row.delta,row.expected);assert(row.maxBatch<=30);}
  console.log('PASS 301, 500 ve 1000 gemiye gerçek ödemeli üretim ve teslim');
}
