'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {runtime}=require('../../tests/helpers/runtime');
const [mode,root,input,out]=process.argv.slice(2);
const engine=runtime({root:path.resolve(root),processGlobal:true});
if(mode==='capture'){
  engine.sb.input=fs.readFileSync(input,'utf8');
  assert(engine.run('deserialize(input)'));
  engine.run(`
    G.autoSave=false;
    var captured=null;
    const beforeVote=startCouncilVote;
    startCouncilVote=function(campaign){
      if(!captured&&campaign?.key==='borsaKur')captured={world:serialize(),campaign,day:G.day,rng:RND_STATE};
      return beforeVote.apply(this,arguments);
    };
    function advance(){
      const month=Math.floor(G.day/30);
      do{G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();}while(Math.floor(G.day/30)===month);
      monthTick();
    }
  `);
  while(!engine.run('captured||G.over')&&engine.run('G.day')<5400)engine.run('advance()');
  assert(engine.run('!!captured'),'borsa oylaması 180. aya kadar başlamalı');
  fs.writeFileSync(out,engine.run('JSON.stringify(captured)')+'\n');
}else{
  assert.equal(mode,'replay');
  const {world,campaign,day,rng}=JSON.parse(fs.readFileSync(input,'utf8'));
  engine.sb.input=world;
  engine.sb.campaign=campaign;
  assert(engine.run('deserialize(input)'));
  assert.equal(engine.run('G.day'),day);
  assert.equal(engine.run('RND_STATE'),rng);
  engine.run('startCouncilVote(campaign)');
  const row=engine.run(`JSON.stringify({day:G.day,rng:RND_STATE,result:G.council.lastVote,
    open:marketOpen(),remaining:G.council.vote,agenda:G.council.agenda.map(a=>a.key)})`);
  fs.writeFileSync(out, row+'\n');
}
