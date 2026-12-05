'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {runtime} = require('../../tests/helpers/runtime');
const [p60,p61,input,out] = process.argv.slice(2);
const raw = fs.readFileSync(input,'utf8');
const now = () => Number(process.hrtime.bigint())/1e6;
const fixture = runtime({root:path.resolve(p60)});
fixture.sb.input = raw;
assert(fixture.run('deserialize(input)'));
const save = fixture.run(`
  G.cfg.council='normal';
  if(!councilExists())foundCouncilByConvention();
  const senate=G.council;
  senate.members=G.emps.filter(e=>e.ai&&!e.dead&&!e.wild&&!e.crisisSide&&e.id!==0).slice(0,16).map(e=>e.id);
  if(senate.members.length!==16)throw Error('Konsey stres girdisinde 16 yaşayan AI gerekir');
  senate.campaign=null;senate.vote=null;senate.voteIn=1;senate.firstLaw=null;senate.laws={ticaretStd:true};
  senate.agenda=['arastirma','madenTekel','serbest','gocSerbest','sinirGuv','bilim'].map((key,i)=>({
    key,age:20-i,by:senate.members[i],backers:[senate.members[i],senate.members[(i+1)%16]],target:null
  }));
  serialize();
`);
const results=[];
for(const [name,root] of [['p60',p60],['p61',p61]]){
  const h=runtime({root:path.resolve(root)});
  h.sb.input=save;
  assert(h.run('deserialize(input)'));
  h.run(`var entries=[],profiles=0;
    const profile=aiProfile;aiProfile=function(e){profiles++;return profile(e);};
    const open=prepareCouncilVote;prepareCouncilVote=function(){
      const count=G.council.agenda.length,r=open.apply(this,arguments);
      if(G.council.campaign)entries.push({day:G.day,count,law:G.council.campaign.key});
      return r;
    };`);
  const samples=[];
  for(let m=0;m<108;m++){
    const t0=now();
    h.run('G.day+=30;G.memAge++;councilTick()');
    samples.push(now()-t0);
  }
  const log=JSON.parse(h.run('JSON.stringify({entries,profiles,rng:RND_STATE,queue:G.council.agenda.length})'));
  assert(log.entries.length>=5 && log.entries.length<=10);
  results.push({name,...log,samples});
}
fs.writeFileSync(out,JSON.stringify(results,null,2)+'\n');
