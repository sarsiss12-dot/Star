'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {gunzipSync}=require('node:zlib');
const {createHash}=require('node:crypto');
const {runtime}=require('./helpers/runtime');
const root=process.env.STARS_ROOT||path.resolve(__dirname,'..');
const input=process.argv[2],months=Number(process.argv[3]||12);
assert(input&&Number.isInteger(months)&&months>=0&&months<=60);
const raw=fs.readFileSync(input),save=input.endsWith('.gz')?gunzipSync(raw):raw;
const h=runtime({root,processGlobal:true});
globalThis.__startSave=save.toString('utf8');
globalThis.__months=months;
assert(h.run('deserialize(__startSave)'));
// Hedefli kol: borsa yasası zorla açılır. Sonuç "doğal" sayılmaz, çıktıya forced:true yazılır.
const forced=process.env.STARS_FORCE_BORSA==='1';
if(forced)h.run('G.council.laws.borsaKur=true;if(!Commerce.boardOpen())throw Error("borsa açılamadı")');
h.run(`G.autoSave=false;G.speed=0;
 var startDay=G.day,marketAt=Commerce.boardOpen()?G.day:null,aiMonths=0,openAiMonths=0, crisisMonths=0, aidMonths=0;
 var summary={review:0,reviewActors:{},route:0,routeBudget:0,posts:{once:0,monthly:0},failedPosts:0,bids:0,counters:0,
   matches:{once:0,monthly:0},contracts:0,loadConvoys:0,delivered:{once:{},monthly:{}},deliveries:{once:0,monthly:0},lost:{},energy:0,periods:[]};
 function monitor(key,after){
   const old=Commerce[key];Commerce[key]=function(...args){const r=old.apply(this,args);after(r,args);return r;};
 }
 monitor('boardAiTick',(r,[a,b])=>{summary.review++;summary.routeBudget+=b.routes;summary.reviewActors[a.id]=(summary.reviewActors[a.id]||0)+1;});
 monitor('boardRouteInfo',()=>{summary.route++;});
 monitor('boardPost',(r,[a,spec])=>{if(a.ai){if(r.ok)summary.posts[spec.mode]++;else summary.failedPosts++;}});
 monitor('boardBid',r=>{if(r.ok)summary.bids++;});monitor('boardCounter',r=>{if(r.ok)summary.counters++;});
 monitor('boardAccept',(r,[a,id])=>{if(r.ok){const L=Commerce.boardGet(id);summary.matches[L.mode]++;}});
 monitor('dispatch',(r,[c])=>{if(r&&c.borsa)summary.loadConvoys+=Commerce.state().convoys.filter(v=>v.contract===c.id&&v.started===G.day).length;});
 monitor('finish',(r,[v,status])=>{
   if(!r||!v.borsa)return;
   if(status==='delivered'){
     const mode=v.once?'once':'monthly';summary.deliveries[mode]++;
     summary.delivered[mode][v.r]=(summary.delivered[mode][v.r]||0)+v.delivered;
   }else summary.lost[v.r]=(summary.lost[v.r]||0)+v.lost;
 });
 function recordMonth(){
   const ai=G.emps.filter(e=>e.ai&&!e.dead&&!e.wild&&!e.crisisSide);
   const open=Commerce.boardOpen();if(open&&marketAt===null)marketAt=G.day;
   aiMonths+=ai.length;crisisMonths+=ai.filter(e=>e.crisis||e.shortage).length;
   if(open){openAiMonths+=ai.length;aidMonths+=ai.filter(e=>tradeHubs(e).length).length;}
   summary.periods.push({day:G.day,open,eligible:open?ai.filter(e=>tradeHubs(e).length).length:0,stockE:ai.reduce((sum,e)=>sum+e.res.ene,0),
     review:summary.review,posts:{...summary.posts},deliveries:{...summary.deliveries}});
 }
 recordMonth();for(let i=1;i<=__months*60&&!G.over;i++){
   const m=Math.floor(G.day/30);G.day=startDay+i*.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);autoExploreTick();
   if(Math.floor(G.day/30)>m){monthTick();recordMonth();}
 }
 summary.contracts=Commerce.state().contracts.filter(c=>c.borsa&&!Commerce.closed(c)).length;
 summary.energy=G.emps.filter(e=>e.ai&&!e.dead&&!e.wild&&!e.crisisSide).reduce((sum,e)=>sum+e.res.ene,0);
 summary.neutron=G.sys.reduce((sum,s)=>sum+(s.neutron?.units.length||Number(s.built?.notron_kale!==undefined)),0);
 summary.shields=G.sys.filter(s=>s.built?.yorunge_kalkani!==undefined).length;
`);
const saveHash=createHash('sha256').update(h.run('serialize()')).digest('hex');
const result=JSON.parse(h.run('JSON.stringify({systems:G.sys.length,seed:G.seed,startDay,end:G.day,marketAt,aiMonths,openAiMonths,aidMonths,crisisMonths,rng:RND_STATE,summary})'));
if(process.env.STARS_PRIVATE_CHECKPOINT)fs.writeFileSync(process.env.STARS_PRIVATE_CHECKPOINT,h.run('serialize()'),{mode:0o600});
process.stdout.write(JSON.stringify({input:createHash('sha256').update(save).digest('hex'),months,forced,saveHash,...result})+'\n');
