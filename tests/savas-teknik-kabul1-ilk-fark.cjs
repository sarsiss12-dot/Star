'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const zlib=require('node:zlib');
const path=require('node:path');
const {runtime}=require('./helpers/runtime');

const [control,save]=process.argv.slice(2);
const raw=zlib.gunzipSync(fs.readFileSync(save)).toString('utf8');
const sides=[control,path.resolve(__dirname,'..')].map(root=>{
  const h=runtime({root});
  h.sb.raw=raw;
  assert(h.run('deserialize(raw)'));
  h.run(`G.autoSave=false;G.speed=0;
    var trace=[],start=G.day,b0=battleRound;
    battleRound=function(s,a,fa,b,fb){
      const row={s:s.id,a,b,owner:s.owner,savedDef:s.def,liveDef:sysDefense(s),
        structures:structDefense(s),colonies:s.planets.filter(p=>p.col).length,
        orbit:[orbitDefenseAlive(s,a),orbitDefenseAlive(s,b)],incoming:[fa.length,fb.length]};
      const result=b0.apply(this,arguments);
      trace.push({...row,report:{done:s.battleReport?.done,winner:s.battleReport?.winner},
        after:s.owner});
      return result;
    };
    function step(i){
      trace=[];const m=Math.floor(G.day/30);G.day=start+i*.5;
      dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();
      if(Math.floor(G.day/30)>m)monthTick();
    }
  `);
  return h;
});
const saveCompare=()=>{
  const [a,b]=sides.map(h=>JSON.parse(h.run('serialize()')));
  const paths=[];
  function walk(a,b,p){
    if(a===b||paths.length>=16)return;
    if(a&&b&&typeof a==='object'&&typeof b==='object'){
      for(const k of new Set([...Object.keys(a),...Object.keys(b)]))walk(a[k],b[k],p+'.'+k);
    }else paths.push(p);
  }
  walk(a,b,'');
  return paths;
};
assert.deepEqual(saveCompare(),[]);
let first=null, firstRng=null;
for(let i=1;i<=60;i++){
  for(const h of sides)h.run('step('+i+')');
  const fields=saveCompare();
  const rng=sides.map(h=>h.run('RND_STATE'));
  if(fields.length&&!first||rng[0]!==rng[1]&&!firstRng){
    const row={at:sides[0].run('G.day'),rng,fields,
      battles:sides.map(h=>JSON.parse(h.run('JSON.stringify(trace)'))),
      fleetDifference:sides.map(h=>JSON.parse(h.run(`JSON.stringify(JSON.parse(serialize()).fl[105]&&
        (({id,e,sys,combat,mv})=>({id,e,sys,combat,moving:!!mv}))(JSON.parse(serialize()).fl[105]))`)))};
    if(fields.length&&!first)first=row;
    if(rng[0]!==rng[1]&&!firstRng)firstRng=row;
  }
  if(first&&firstRng)break;
}
console.log(JSON.stringify({first,firstRng}));
