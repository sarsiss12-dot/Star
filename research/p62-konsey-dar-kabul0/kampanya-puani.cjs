'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const {runtime}=require('../../tests/helpers/runtime');
const [input,out,...arms]=process.argv.slice(2);
const raw=fs.readFileSync(input,'utf8');
const results={};
for(const spec of arms){
  const [name,root]=spec.split('=',2);
  const h=runtime({root});
  h.sb.input=raw;
  assert(h.run('deserialize(input)'));
  results[name]=JSON.parse(h.run(`JSON.stringify((()=>{
    G.council.campaign={key:'borsaKur',sponsor:10,left:3,bribed:{},blackmailed:[],agenda:null};
    const scores=G.council.members.map(id=>{
      const e=G.emps[id];
      return [id,borsaKurNeed(e).d,agendaDesire(e,'borsaKur'),agendaDesire(e,'borsaKur',true)];
    });
    const events=[],old=bribeVote;
    bribeVote=function(e,target,material,side){
      const result=old.apply(this,arguments);
      if(result.ok)events.push([e.id,target.id,material,side]);
      return result;
    };
    const before=RND_STATE;
    aiCampaignTick();
    return {day:G.day,before,after:RND_STATE,scores,events};
  })())`));
}
assert.deepEqual(results.k0.events,results.k1.events);
assert.deepEqual([results.k1.before,results.k1.after],[results.k0.before,results.k0.after]);
assert.notDeepEqual(results.ilk.events,results.k1.events);
fs.writeFileSync(out,JSON.stringify(results,null,2)+'\n');
