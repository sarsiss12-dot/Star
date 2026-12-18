'use strict';

const fs=require('node:fs');
const {createHash}=require('node:crypto');
const path=require('node:path');
const {runtime}=require('./helpers/runtime');
const root=process.env.STARS_ROOT||path.resolve(__dirname,'..');

for(const [record,file] of process.argv.slice(2).entries()){
  const raw=fs.readFileSync(file,'utf8'),sha256=createHash('sha256').update(raw).digest('hex');
  const h=runtime({root});h.sb.raw=raw;
  if(!h.run('deserialize(raw)'))throw Error('Save8 açılmadı');
  const result=JSON.parse(h.run(`JSON.stringify((()=>{
    const e=G.p,own=G.sys.filter(s=>s.owner===e.id),neutralRings=G.sys.filter(s=>s.owner<0&&s.built?.tersane_h===e.id);
    const nearby=G.sys.filter(s=>pSeen(s)&&claimOf(s)===e.id&&s.owner<0);
    const byReason={};for(const s of nearby){
      const why=typeof structPlacementIssue==='function'?structPlacementIssue(e,s,'karakol'):structAllowed(e,s,'karakol')?null:'Kural kapalı';
      const detail=why||'Yerleşim koşulu açık';byReason[detail]=(byReason[detail]||0)+1;
    }
    const ports=(typeof shipyardOwner==='function'?own.concat(neutralRings):own).filter(hasYard),orders=ports.flatMap(s=>s.queue.filter(q=>q.e===e.id));
    const ring=neutralRings.find(s=>!(s.yardLock>(G.memAge||0))&&!s.cr);
    let realOrder=null;
    if(ring){
      const stock=e.res.ala;const ok=queueShip(e,ring,'kor');
      const jobs=ring.queue.filter(q=>q.e===e.id&&q.cls==='kor');
      realOrder={ok,delta:e.res.ala-stock,quote:shipCost(e,'kor').ala,jobs:jobs.length,completed:false};
      if(ok){
        const job=jobs.at(-1),days=shipProductionDays(e,'kor');
        const ships=()=>G.fleets.filter(f=>f.e===e.id&&f.sys===ring.id&&!f.mv).reduce((n,f)=>n+f.ships.filter(s=>s.c==='kor').length,0);
        const before=ships();
        for(let i=0;i<days+1&&ring.queue.includes(job);i++){G.day++;dailyTick(1);}
        realOrder.completed=!ring.queue.includes(job);realOrder.shipDelta=ships()-before;
      }
    }
    return {systems:G.sys.length,own:own.length,colonyYards:own.reduce((n,s)=>n+s.planets.reduce((i,p)=>i+(p.col&&p.owner===e.id?p.col.b.tersane||0:0),0),0),
      ownRings:own.filter(s=>s.built?.tersane_h===e.id).length,neutralRings:neutralRings.length,
      availableSlots:ports.reduce((n,s)=>n+(s.yardLock>(G.memAge||0)?0:yardCount(s)),0),orders:orders.length,
      eligibleYards:ports.length,neutralWithinInfluence:nearby.length,byReason,realOrder};
  })())`));
  console.log(JSON.stringify({record,sha256,...result}));
}
