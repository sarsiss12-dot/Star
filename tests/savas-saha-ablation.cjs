'use strict';

const path=require('node:path');
const fs=require('node:fs');
const {runtime}=require('./helpers/runtime');
const k0=process.env.STARS_ROOT;
const candidate=path.resolve(__dirname,'..');
function source(root,file,name){
  const text=fs.readFileSync(path.join(root,file),'utf8');
  const start=text.indexOf('function '+name+'('),end=text.indexOf('\n}',start)+2;
  if(start<0||end<=start)throw Error(name);
  return text.slice(start,end);
}
const oldBattle=fs.readFileSync(path.join(k0,'combat.js'),'utf8');
const oldFatigue=source(k0,'diplomacy.js','warExhTick');
const newFatigue=source(candidate,'diplomacy.js','warExhTick');
const newBattle=fs.readFileSync(path.join(candidate,'combat.js'),'utf8');
const newStats=source(candidate,'main.js','sideStats');
const newDamage=source(candidate,'main.js','applyDamage');

for(const mode of ['K0','yorgunluk','muharebe','bütünleşik']){
  const h=runtime({root:mode==='K0'||mode==='yorgunluk'?k0:candidate});
  if(mode==='yorgunluk')h.run([newFatigue,newBattle,newStats,newDamage].join('\n'));
  if(mode==='muharebe')h.run([oldFatigue,oldBattle].join('\n'));
  h.run(`setupGame({...CFG,seed:22,size:'orta',aiCount:5,pirates:false,randomEvents:false});
    G.fleets=[];G.day=29;var A=G.p,B=G.emps[1];A.contact[B.id]=B.contact[A.id]=true;
    A.civics=B.civics=[];recalcMods(A);recalcMods(B);
    var S=G.sys.find(s=>s.owner<0&&!s.ruin&&!s.nest&&!s.pulsar);S.built={};
    declareWar(A,B);A.exh={[B.id]:0};B.exh={[A.id]:82};
    var front=warLedgerFind(A.id,B.id);
    newFleet(A,S.id,Array.from({length:75},()=>({c:'zir'})));
    newFleet(B,S.id,Array.from({length:95},()=>({c:'zir'})));
    rndSeed(11);
    for(let i=1;i<=20;i++){G.day=29+i*.05;dailyTick(.05);}
    var before=[exhOf(A,B.id),exhOf(B,A.id)];
    warExhTick();`);
  console.log(JSON.stringify({mode,...JSON.parse(h.run(`JSON.stringify({
    losses:front.metrics.map(m=>m.shipsLost),rounds:front.metrics[0].rounds,before,after:[exhOf(A,B.id),exhOf(B,A.id)],end:front.endReason,rng:RND_STATE
  })`))}));
}
