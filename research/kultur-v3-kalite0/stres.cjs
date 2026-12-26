'use strict';
// node stres.cjs <runtime kökü> <etkin-kayit.cjs çıktısı> [tur=4]
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {runtime}=require('../../tests/helpers/runtime');
const [root,file,n='4']=process.argv.slice(2),h=runtime({root:path.resolve(root)});
const save=fs.readFileSync(file,'utf8'),hash=s=>crypto.createHash('sha256').update(s).digest('hex');
h.sb.start=save;h.sb.now=()=>Number(process.hrtime.bigint())/1e6;h.sb.sampleCPU=()=>process.cpuUsage();
h.run(`var C=0,I=0,T=0,ID=0;
 const oldTick=cultureTick,oldDeal=dealTxBegin,oldSign=cultureSignAll;
 cultureTick=function(dt){const t=now();try{return oldTick(dt);}finally{C+=now()-t;}};
 cultureSignAll=function(offers){I++;return oldSign(offers);};
 dealTxBegin=function(){const t=now();try{return oldDeal();}finally{T+=now()-t;ID++;}};
 function loadS(s){if(!deserialize(s))throw Error(JSON.stringify(saveLoadReject()));G.autoSave=false;G.speed=0;}
 function stepS(days){for(let i=0;i<days*2;i++){
  const m=Math.floor(G.day/30);G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);
  if(Math.floor(G.day/30)>m)monthTick();
 }}
 loadS(start);`);
const shape=JSON.parse(h.run('JSON.stringify({systems:G.sys.length,day:G.day,works:G.emps.reduce((n,e)=>n+(e.culture?.ops?.length||0),0),pending:G.emps.reduce((n,e)=>n+(e.culture?.ops?.filter(w=>w.q).length||0),0)})'));
function run(mode){
 h.run('loadS(start);C=I=T=ID=0');const t=process.hrtime.bigint(),cpu=process.cpuUsage();
 h.run('stepS(15)');
 if(mode!=='N')h.run('loadS(serialize())');
 h.run('stepS(15)');
 if(mode==='R2')h.run('loadS(serialize())');
 const c=process.cpuUsage(cpu);
 return {mode,wall:Number(process.hrtime.bigint()-t)/1e6,cpu:(c.user+c.system)/1000,
  legacy:JSON.parse(h.run('JSON.stringify({C,I,T,ID,rng:RND_STATE})')),sha:hash(h.run('serialize()'))};
}
const measurements=[];
for(let i=0;i<+n;i++)measurements.push(run('N'));
const roundTrip=['N','R','R2'].map(run);
const equal=roundTrip.every(r=>r.sha===roundTrip[0].sha&&r.legacy.rng===roundTrip[0].legacy.rng);
assert.ok(measurements.every(r=>r.sha===roundTrip[0].sha));
console.log(JSON.stringify({shape,inputSHA:hash(save),measurements,roundTrip,equal},null,2));
