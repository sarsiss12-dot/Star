'use strict';

const assert=require('node:assert/strict');
const {fresh}=require('../../tests/helpers/dispatch-fixture');

function probe(root){
  const h=fresh(0,root);
  return JSON.parse(h.run(`JSON.stringify((()=>{
    const [a,b,c]=G.emps;
    G.fleets=[];
    for(const e of G.emps){e.visionFrom={};e.shareVis={};e.civics=[];e.war={};}
    for(const s of G.sys){s.seen=[];s.surv=[];s.lanes=[];s.owner=-1;delete s.nativeChart;}
    const privateSystem=G.sys[8];privateSystem.owner=c.id;privateSystem.seen=[c.id];
    a.visionFrom[b.id]=true;b.visionFrom[c.id]=true;
    visionTick();visionTick();
    return {directRecipient:privateSystem.seen.includes(b.id),
      thirdParty:privateSystem.seen.includes(a.id),
      unauthorizedLive:nativeSensorVision(a).has(privateSystem.id)};
  })())`));
}
const [baseline,isolation]=process.argv.slice(2);
const before=probe(baseline),after=probe(isolation);
assert.deepEqual(before,{directRecipient:true,thirdParty:true,unauthorizedLive:false});
assert.deepEqual(after,{directRecipient:true,thirdParty:false,unauthorizedLive:false});
console.log(JSON.stringify({before,after},null,2));
