'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const {gunzipSync, gzipSync} = require('node:zlib');
const {runtime} = require('../../tests/helpers/runtime');

const [root, source, mode, output, endText='205', input] = process.argv.slice(2);
const end = Number(endText);
assert(['N','R','H','N-bare','R-bare','S'].includes(mode));
assert(Number.isInteger(end) && end > 180);
fs.mkdirSync(output, {recursive:true});
const h = runtime({root:path.resolve(root), processGlobal:true});
const hash = data => createHash('sha256').update(data).digest('hex');
const observed = !mode.endsWith('bare') && mode !== 'S';
const resumed = mode.startsWith('R');
const evidence = {source,mode,seed:42,size:'s500',aiCount:16,step:0.5,fleetProgress:true,argv:process.argv.slice(2),node:process.version,initial:null,load:null,months:[]};
function save(name){
  const raw = h.run('serialize()');
  fs.writeFileSync(path.join(output, name+'.save.gz'),gzipSync(raw));
  return raw;
}
function readInput(file){
  const bytes=fs.readFileSync(file);
  return (file.endsWith('.gz')?gunzipSync(bytes):bytes).toString('utf8');
}
function restore(raw){
  h.sb.frozenSave = raw;
  assert(h.run('deserialize(frozenSave)'),h.run('JSON.stringify(SAVE_LOAD_REJECT)'));
  delete h.sb.frozenSave;
  h.run('G.autoSave=false;');
}
if(resumed){
  const raw=readInput(input);
  evidence.initial=hash(raw);
  restore(raw);
  evidence.load=hash(save('180-load'));
}else{
  h.run("resetSetupNaming();setupGame({...CFG,seed:42,size:'s500',aiCount:16});G.autoSave=false;");
  if(mode!=='N-bare') evidence.initial=hash(h.run('serialize()'));
}

h.run(`
 const trace={events:[],fine:[]};
 function phaseState(){
   return {day:G.day, rng:RND_STATE,
     stocks:G.emps.map(e=>[e.res.ene,e.res.etk,e.res.min,e.res.ala,e.res.yiy,e.res.tuk]),
     fleets:G.fleets.map(f=>[f.id,f.e,f.sys,f.mv?.to,f.mv?.t,f.ships.length]),
     war:G.warLedger?.next,nextFleet:G.nextFleet};
 }
 function phaseMark(tag){
   if((G.day>5400&&G.day<=5402)||(G.day>=6059&&G.day<=6120.5))
     trace.fine.push({tag,...phaseState()});
 }
 function fullState(){
   const fleets=new Map();
   for(const f of G.fleets){
     const v=fleets.get(f.e)||[0,0,0];
     v[0]+=f.ships.length;v[1]+=fleetPower(f);v[2]+=!!f.mv;
     fleets.set(f.e,v);
   }
   return {day:G.day,rng:RND_STATE,states:G.emps.map(e=>({
     id:e.id,ai:e.ai,wild:e.wild,dead:e.dead,crisisSide:e.crisisSide,crisis:e.crisis,stock:e.res,
     net:e.inc,fleetMaintenance:e.fleetUp,fleetAlloys:e.fleetAlloyUp,tradeNetwork:e.trade?.mul,
     incomeParts:(e._incomeDetail?.rows||[]).filter(x=>x.r==='ene'),
     colonies:e.colonies.map(c=>[c.s,c.p]),military:fleets.get(e.id)||[0,0,0],
     allies:e.ally,lord:e.overlord,war:e.war,goals:e.wg})),
     council:G.council,feds:G.feds,
     fronts:G.warLedger?.fronts.map(f=>({id:f.id,parent:f.parent,campaign:f.campaign,kind:f.entryKind,sides:f.sides,
        sponsor:f.sponsor,opened:f.opened,ended:f.ended,endReason:f.endReason,reason:f.reason,
        member:f.membership,goals:f.goals,metrics:f.metrics})),
     commerce:{contracts:G.commerce?.contracts?.length,convoys:G.commerce?.convoys?.length},
     end:G.over?.txt||null};
 }
`);
if(observed){
  const raw=h.run('serialize()');
  const rng=h.run('RND_STATE');
  h.run('JSON.stringify(fullState())');
  assert.equal(h.run('serialize()'),raw,'Gözlemci Save8');
  assert.equal(h.run('RND_STATE'),rng,'Gözlemci RNG');
  h.run(fs.readFileSync(path.join(__dirname,'gozlem.js'),'utf8'));
}
function row(tag){
  const raw=h.run('serialize()');
  const state=observed?JSON.parse(h.run('JSON.stringify(fullState())')):JSON.parse(h.run('JSON.stringify({day:G.day,rng:RND_STATE})'));
  evidence.months.push({tag,save:hash(raw),...state});
  return raw;
}
if(resumed) row('load');
const checkpointDays = new Set([5400,5640,5700,6030,6090,6120,6150,7200]);
while(h.run('G.day')<end*30&&!h.run('G.over')){
  h.run(`{
    const m=Math.floor(G.day/30);
    do {
      G.day+=.5;
      dailyTick(.5);
      ${observed?'phaseMark("daily");':''}
      structTick(.5);
      colonyBuildTick(.5);
      autoExploreTick();
      ${observed?'phaseMark("daily-complete");':''}
    } while(Math.floor(G.day/30)===m);
    monthTick();
    ${observed?'phaseMark("month");':''}
  }`);
  const day=h.run('G.day');
  if(day===5400 && (mode==='N'||mode==='H'||mode==='S')){
    const raw=save('180');
    if(mode==='H'){
      restore(raw);
      evidence.load=hash(save('180-load'));
      row('load');
    }
  }
  if(day>=5400 || day%900===0){
    const raw=row('month');
    if(checkpointDays.has(day) && mode!=='N-bare' && mode!=='R-bare' && mode!=='S')
      fs.writeFileSync(path.join(output,`day-${day}.save.gz`),gzipSync(raw));
    if(day%900===0 || day===6150) process.stdout.write([mode,source,day,evidence.months.at(-1).save].join(' ')+'\n');
  }
}
evidence.final=JSON.parse(h.run('JSON.stringify({day:G.day,rng:RND_STATE,end:G.over?.txt||null,fronts:G.warLedger?.fronts})'));
if(resumed){
  const first=readInput(path.join(output,'180-load.save.gz'));
  restore(first);
  evidence.second=hash(save('180-load-twice'));
}

if(observed) evidence.trace=JSON.parse(h.run('JSON.stringify(trace)'));
fs.writeFileSync(path.join(output,'son.json.gz'),gzipSync(JSON.stringify(evidence)+'\n'));
