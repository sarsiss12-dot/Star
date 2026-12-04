'use strict';
// Same Save8 on P60/P61. Optional, explicit one-draw placebo at an absolute game month.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const {runtime} = require('../../tests/helpers/runtime');
const [root,input,end,placebo,out,saveOut] = process.argv.slice(2);
const plot = runtime({root:path.resolve(root),processGlobal:true});
const sha = text => createHash('sha256').update(text).digest('hex');
const raw = fs.readFileSync(input,'utf8');
plot.sb.p61Input = raw;
plot.sb.p61Placebo = Number(placebo);
assert(plot.run('deserialize(p61Input)'));
const start = plot.run('serialize()');
plot.run(`
  G.autoSave=false;
  var p61Wars=[],p61Draws=[],p61Deliveries=[];
  const p61War=declareWar;
  declareWar=function(a,b){
    const prior=!!a?.war?.[b?.id], result=p61War.apply(this,arguments);
    if(a?.ai&&!prior&&a.war?.[b?.id])p61Wars.push([G.day,a.id,b.id]);
    return result;
  };
  const p61Finish=Commerce.finish;
  Commerce.finish=function(convoy,status){
    const result=p61Finish.apply(this,arguments);
    if(result&&convoy?.borsa&&convoy.status==='delivered')p61Deliveries.push({
      day:G.day, id:convoy.id, contract:convoy.contract, source:convoy.e, recipient:convoy.to,
      resource:convoy.r, amount:convoy.delivered
    });
    return result;
  };
  function p61Step(){
    const month=Math.floor(G.day/30);
    do{G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();}while(Math.floor(G.day/30)===month);
    monthTick();
    if(Math.floor(G.day/30)===p61Placebo){rnd();p61Draws.push(G.day);}
  }
  function p61Row(){
    const c=G.council;
    const s=G.emps.filter(e=>e.ai&&!e.dead&&!e.wild&&!e.crisisSide&&e.id!==0);
    return {day:G.day,rng:RND_STATE,open:marketOpen(),
      campaign:c?.campaign?.key??null,lastVote:c?.lastVote?.key??null,lastEnded:c?.lastVote?.ended??null,
      agenda:(c?.agenda||[]).map(a=>[a.key,a.by,a.age,a.backers]),
      energy:s.reduce((v,e)=>v+(e.inc.ene||0),0),deficit:s.filter(e=>e.inc.ene<0).map(e=>e.id),
      shortage:s.filter(e=>e.shortage).map(e=>e.id),crisis:s.filter(e=>e.crisis).map(e=>e.id),
      colonies:s.reduce((v,e)=>v+e.colonies.length,0),
      techs:s.reduce((v,e)=>v+Object.values(e.techs).filter(Boolean).length,0),
      ships:G.fleets.filter(f=>s.some(e=>e.id===f.e)).reduce((v,f)=>v+f.ships.length,0)};
  }`);
const rows = [];
while(plot.run('Math.floor(G.day/30)')<Number(end)&&!plot.run('G.over')){
  plot.run('p61Step()');
  const row=JSON.parse(plot.run('JSON.stringify(p61Row())'));
  row.save=sha(plot.run('serialize()'));
  rows.push(row);
}
fs.writeFileSync(out,JSON.stringify({input:sha(raw),loaded:sha(start),rows,
  draws:JSON.parse(plot.run('JSON.stringify(p61Draws)')),
  wars:JSON.parse(plot.run('JSON.stringify(p61Wars)')),
  deliveries:JSON.parse(plot.run('JSON.stringify(p61Deliveries)')),end:plot.run('G.over?.txt||null')},null,2)+'\n');
if(saveOut)fs.writeFileSync(saveOut,plot.run('serialize()'));
