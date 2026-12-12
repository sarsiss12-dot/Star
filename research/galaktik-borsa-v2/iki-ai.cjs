'use strict';
const assert=require('node:assert/strict');
const {fresh}=require('../../tests/helpers/dispatch-fixture');
const {setup}=require('../../tests/helpers/96a-fixture');
const root=process.env.STARS_ROOT;
for(const n of [50,100,150]){
 const a=fresh(0,root);
 a.run(setup);
 const result=JSON.parse(a.run(`JSON.stringify((()=>{
  const need=${n};
  G.cfg.strategic=true;G.autoSave=false;
  G.council={name:'Sınama',founder:0,members:G.emps.map(e=>e.id),laws:{borsaKur:true},targeted:{},treasury:0,president:0,termStart:G.day,terms:{0:1},voteIn:12,vote:null,dead:false};
  const buyer=G.emps[1],seller=G.emps[2];
  G.p.colonies=[];port(seller,0);buyer.pact[2]=seller.pact[1]=true;
  for(const i of [0,3]){G.sys[i].planets[0].col.pop=180;G.sys[i].planets[0].col.b.liman=5;}
  Object.assign(buyer.res,{ene:9000,min:2500,ala:0,yiy:0,tuk:0,etk:500});
  Object.assign(buyer.inc,{ene:350,min:-need,ala:0,yiy:0,tuk:0});
  Object.assign(seller.res,{ene:200,min:9000,ala:0,yiy:0,tuk:0,etk:500});
  Object.assign(seller.inc,{ene:-100,min:400,ala:0,yiy:0,tuk:0});
  EconomyLedger.start();
  const rng=RND_STATE,steps=[Commerce.boardAiTick(buyer,{routes:16})];
  const L=Commerce.boardState()?.list.find(x=>x.by===1&&x.mode==='monthly');
  if(!L)return {need,steps,why:'Aylık ilan yok',list:Commerce.boardState()?.list};
  const before=[buyer.res.min,buyer.res.ene,seller.res.min,seller.res.ene];
  steps.push(Commerce.boardAiTick(seller,{routes:16}));steps.push(Commerce.boardAiTick(buyer,{routes:16}));
  const c=Commerce.state().contracts.find(c=>c.borsa===L.id);
  for(let i=0;i<24;i++)advanceCargo(1);
  return {need,steps,status:L.st,qty:L.v,price:L.price,bids:L.bids,contract:c?.id||null,
   convoys:Commerce.state().convoys.filter(c=>c.borsa===L.id).map(c=>[c.r,c.delivered,c.receipt]),
   before,after:[buyer.res.min,buyer.res.ene,seller.res.min,seller.res.ene],rngSame:rng===RND_STATE};
 })())`));
 const delivered=r=>result.convoys.filter(row=>row[0]===r).reduce((sum,row)=>sum+row[1],0);
 const expected=process.env.BV_AI_BASELINE==='1'?20:n;
 assert.equal(result.status,'matched',JSON.stringify(result));
 assert.equal(result.qty,expected);
 assert.equal(result.bids.filter(b=>b.st==='accepted').length,1);
 assert.equal(delivered('min'),expected);
 assert.equal(delivered('ene'),result.price.v);
 assert.equal(new Set(result.convoys.map(row=>row[2])).size,result.convoys.length);
 assert.deepEqual(result.after.map((v,i)=>v-result.before[i]),[expected,-result.price.v,-expected,result.price.v]);
 assert.equal(result.rngSame,true);
 console.log(JSON.stringify(result));
}
