'use strict';/* UZAY-ALTYAPI.0 A1: aiStrategicTrade içindeki aiMaterialProject(…,replace) çağrısının Save8 + RNG üzerinde yan etkisi var mı?
   node saflik.cjs <kök> <düz kayıt> [ay]  — her çağrıdan önce/sonra serialize() + RND_STATE karşılaştırılır (salt ölçüm). */
const fs=require('fs'),path=require('path'),{runtime}=require(path.resolve(__dirname,'../../tests/helpers/runtime'));const [root,save,ay='3']=process.argv.slice(2);
const h=runtime({root:path.resolve(root)});h.sb.S=fs.readFileSync(save,'utf8');h.run('deserialize(S);G.autoSave=false;G.speed=0;');
h.run(`var P={calls:0,diff:0,rng:0,truthy:0,ex:[]};
 {const o=aiMaterialProject;aiMaterialProject=function(e,key,loose,replace){if(!replace)return o.apply(this,arguments);
  const a=serialize(),r=RND_STATE;const v=o.apply(this,arguments);const b=serialize();P.calls++;if(v)P.truthy++;
  if(a!==b){P.diff++;if(P.ex.length<3){let i=0;while(a[i]===b[i])i++;P.ex.push(a.slice(Math.max(0,i-80),i+40)+' ||| '+b.slice(Math.max(0,i-80),i+40));}}if(r!==RND_STATE)P.rng++;return v;};}
 for(let k=0;k<${+ay};k++){const m=Math.floor(G.day/30);while(Math.floor(G.day/30)<=m){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>m)monthTick();}}`);
console.log(path.basename(save),h.run('JSON.stringify(P)'));
