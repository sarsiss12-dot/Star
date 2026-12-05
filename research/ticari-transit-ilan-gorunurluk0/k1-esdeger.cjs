'use strict';

const fs=require('node:fs');
const {createHash}=require('node:crypto');
const {runtime}=require('../../tests/helpers/runtime');
const [control,candidate,out]=process.argv.slice(2);
const months=Number(process.env.STARS_EQ_MONTHS||12);
const sha=x=>createHash('sha256').update(x).digest('hex');

const fixture=`
resetSetupNaming();
Object.assign(CFG,{seed:seedIn,size:'ulu',aiCount:9});
setupGame({...CFG});
G.autoSave=false;
function nextMonth(){
  const start=Math.floor(G.day/30);
  do{
    G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();
  }while(Math.floor(G.day/30)===start);
  monthTick();
}
`;
const results=[];
for(const seed of [11,99,404]){
  const arms=[control,candidate].map(root=>{
    const h=runtime({root});
    h.sb.seedIn=seed;
    h.run(fixture);
    return h;
  });
  const rows=[];
  for(let m=0;m<=months;m++){
    if(m)for(const h of arms)h.run('nextMonth()');
    rows.push(arms.map(h=>({save:sha(h.run('serialize()')),rng:h.run('RND_STATE')})));
  }
  const diff=rows.findIndex(([a,b])=>a.save!==b.save||a.rng!==b.rng);
  results.push({seed,months,firstDifference:diff===-1?null:diff,rows});
  fs.writeFileSync(out,JSON.stringify(results,null,2)+'\n');
  console.log(seed,diff===-1?'PASS':'FAIL',diff);
}
process.exitCode=results.some(row=>row.firstDifference!==null)?1:0;
