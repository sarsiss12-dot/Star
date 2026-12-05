'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const crypto = require('node:crypto');
const {runtime} = require('../../tests/helpers/runtime');
const [root,input,months='1'] = process.argv.slice(2);
assert(Number.isInteger(+months)&&+months>0&&+months<=4);
const engine = runtime({root,processGlobal:true});
engine.sb.p61BenchInput = fs.readFileSync(input,'utf8');
engine.sb.profileMonths=+months;
engine.sb.cpuMsNow = () => {
  const t = process.cpuUsage();
  return (t.user+t.system)/1000;
};
engine.run(`
  let measured={};
  function profile(owner,keys){
    for (const key of keys){
      const previous=owner[key];
      owner[key]=function(){
        const at=cpuMsNow();
        try{return previous.apply(this,arguments);}
        finally{
          const row=measured[key]||={calls:0,cpuMs:0};
          row.calls++;row.cpuMs+=cpuMsNow()-at;
        }
      };
    }
  }
  profile(globalThis,['councilTick','agendaTick','topAgenda','borsaKurNeed','prepareCouncilVote','startCouncilVote','monthTick','dealTxBegin']);
  profile(Commerce,['aiOpportunityTick','tick']);
  function replay(){
    measured={};
    G.autoSave=false;
    G.speed=0;
    const start=cpuMsNow();
    for(let i=0;i<profileMonths;i++){
      const m=Math.floor(G.day/30);
      do{G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();}while(Math.floor(G.day/30)===m);
      monthTick();
    }
    return {cost:measured,total:cpuMsNow()-start,rng:RND_STATE};
  }
`);
const samples = [];
for (let index = 0; index < 6; index++){
  assert(engine.run('deserialize(p61BenchInput)'));
  const row = JSON.parse(engine.run('JSON.stringify(replay())'));
  row.heapBytes = process.memoryUsage().heapUsed;
  row.save = crypto.createHash('sha256').update(engine.run('serialize()')).digest('hex');
  if (index >= 2) samples.push(row);
}
assert(samples.every(row => row.save === samples[0].save && row.rng === samples[0].rng));
process.stdout.write(JSON.stringify(samples,null,2)+'\n');
