'use strict';
const fs=require('node:fs'),{gunzipSync}=require('node:zlib'),{createHash}=require('node:crypto');
const {runtime}=require('../../tests/helpers/runtime');
const [root,size,ai,seed,months,out,file]=process.argv.slice(2);
const h=runtime({root,processGlobal:process.env.BV_PROCESS_GLOBAL==='1'});
h.sb.args={size,aiCount:+ai,seed:+seed,months:+months,forced:process.env.ZORLA==='1'};
h.sb.raw=file?gunzipSync(fs.readFileSync(file)).toString():null;
h.sb.hash=s=>createHash('sha256').update(s).digest('hex');
const sim=h.run(`(()=>{
 if(raw){if(!deserialize(raw))throw Error('Girdi yüklenemedi');}
 else setupGame({...CFG,size:args.size,aiCount:args.aiCount,seed:args.seed,strategic:true});
 G.autoSave=false;
 if(args.forced){
  G.council=G.council||{name:'Deney Konseyi',founder:0,members:G.emps.filter(e=>!e.wild&&!e.dead).map(e=>e.id),laws:{},targeted:{},treasury:0,president:0,termStart:G.day,terms:{0:1},voteIn:12,vote:null,dead:false};
  G.council.laws.borsaKur=true;
 }
 const keys=['ene','min','ala','yiy','tuk',...STRATEGIC_IDS],quick=[],posted=[],bid=[],accepted=[],delivery=[],rows=[];
 const wrap=(name,action)=>{const original=Commerce[name];Commerce[name]=function(...args){const value=original.apply(this,args);action(value,...args);return value;};};
 const original=marketTrade;
 marketTrade=function(e,sat,al,amount,...args){const r=original(e,sat,al,amount,...args);
  if(r.ok)quick.push({day:G.day,e:e.id,sat,al,amount,got:r.alinan,fee:r.komisyon});return r;};
 wrap('boardPost',(v,e,spec)=>{if(v?.ok)posted.push({day:G.day,owner:e.id,...spec});});
 wrap('boardBid',(v,e,id,pay)=>bid.push({day:G.day,e:e.id,id,pay,ok:!!v?.ok,why:v?.why||null}));
 wrap('boardAccept',(v,e,id,b)=>{const l=Commerce.boardGet(id);
  accepted.push({day:G.day,e:e.id,id,b,mode:l?.mode,r:l?.r,v:l?.v,terms:l?.terms,ok:!!v?.ok,why:v?.why||null,contract:v?.contract});});
 wrap('finish',(r,v,state)=>{if(r&&v.borsa)delivery.push({day:G.day,id:v.id,from:v.e,to:v.to,c:v.contract,state,r:v.r,loaded:v.loaded,delivered:v.delivered,lost:v.lost});});
 const record=()=>({day:G.day,open:marketOpen(),rng:RND_STATE,sha:hash(serialize()),war:G.warLedger.fronts.filter(w=>w.ended===null).length,
  empires:G.emps.filter(e=>!e.wild&&!e.crisisSide).map(e=>({id:e.id,dead:!!e.dead,
   wars:Object.values(e.war).filter(Boolean).length,cols:e.colonies.length,upkeep:fleetUpkeep(e),
   stock:keys.map(k=>e.res[k]??0),net:keys.map(k=>e.inc[k]??0)})),
  physical:(G.commerce?.convoys||[]).filter(v=>!Commerce.terminal(v)).length});
 rows.push(record());
 for(let i=1;i<=args.months;i++){
  const before=Math.floor(G.day/30);
  while(Math.floor(G.day/30)===before){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();}
  monthTick();rows.push(record());
 }
 return JSON.stringify({args,world:{systems:G.sys.length,seed:G.cfg.seed,ai:G.cfg.aiCount},keys,rows,quick,posted,bid,accepted,delivery});
})()`);
fs.writeFileSync(out,sim+'\n');
