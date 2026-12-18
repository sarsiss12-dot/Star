'use strict';

const path=require('node:path');
const {performance}=require('node:perf_hooks');
const {runtime}=require('./helpers/runtime');

const root=process.env.STARS_ROOT||path.resolve(__dirname,'..');
for(const [size,ai] of [['ulu',9],['s500',16]]){
  const rows=[];
  for(const seed of [11,99,404]){
    const h=runtime({root});h.sb.cfg={size,ai,seed};
    h.run(`setupGame({...CFG,seed:cfg.seed,size:cfg.size,aiCount:cfg.ai,pirates:false,randomEvents:false});
      G.fleets=[];G.day=5;var A=G.p,B=G.emps[1],s=G.sys.find(x=>x.owner<0&&!x.nest&&!x.ruin&&!x.pulsar);
      A.war[B.id]=B.war[A.id]=true;var f=warLedgerOpen(A.id,B.id);
      newFleet(A,s.id,Array.from({length:1000},()=>({c:'zir'})));
      newFleet(B,s.id,Array.from({length:1000},()=>({c:'zir'})));
    `);
    const ms=[];
    for(let day=6;day<=15;day++){
      const start=performance.now();
      h.run(`for(let i=1;i<=4;i++){G.day=${day}-1+i*.25;dailyTick(.25);}`);
      ms.push(performance.now()-start);
    }
    rows.push({seed,ms,...JSON.parse(h.run('JSON.stringify({rng:RND_STATE,rounds:f.metrics[0].rounds,losses:f.metrics.map(m=>m.shipsLost)})'))});
  }
  console.log(JSON.stringify({size,ai,rows}));
}
