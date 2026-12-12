'use strict';
const assert=require('node:assert/strict');
module.exports=async({test,pg,metrics,shot,wait,tap,settle,syncCheck,cmd})=>{
 const {H,B,C}=pg,M=metrics.borsaV2={};
 const ids=[await B.evaluate(()=>MP1Join.empireId),await C.evaluate(()=>MP1Join.empireId)];
 const snapshot=()=>H.evaluate(([b,c])=>({
  stocks:[G.p,G.emps[b],G.emps[c]].map(e=>({min:e.res.min,ene:e.res.ene})),
  seq:G.market.instantSeq||0,rng:RND_STATE,rate:marketPrice('ene')
 }),ids);
 await test('BV0 · gerçek oda ve izleyiciye özel başlangıç aynası',async()=>{
  M.fixture=await H.evaluate(([b,c])=>{
   MP1Host.host.local({kind:'speed',value:0});
   G.council={name:'Sınama',founder:0,members:G.emps.filter(e=>!e.dead&&!e.wild).map(e=>e.id),laws:{borsaKur:true},targeted:{},treasury:0,president:0,termStart:G.day,terms:{0:1},voteIn:12,vote:null,dead:false};
   for(const e of [G.p,G.emps[b],G.emps[c]])Object.assign(e.res,{ene:2500,min:2500,ala:2500,yiy:2500,tuk:2500});
   marketInit();MP1Host.host.publish();return {systems:G.sys.length,b,c};
  },ids);
  await syncCheck('BV0');
  for(const p of [H,B,C]){
   await p.evaluate(()=>{UI.closeModal();UI.act('mktTrade','');});
   await p.locator('#instantMarket').waitFor({state:'visible'});
  }
 });
 const click=(p,a,x)=>tap(p,'#instantMarket [data-a="'+a+'"]'+(x?'[data-x="'+x+'"]':''));
 await test('BV1 · iki misafir aynı kuru okur; B gerçek dokunuşla yalnız bir kez öder',async()=>{
  await B.setViewportSize({width:800,height:360});await C.setViewportSize({width:844,height:390});
  await click(B,'instantStep','=100');
  const quote=await B.locator('#instantQuote').innerText();
  const stamp=await B.locator('[data-a="instantCommit"]').getAttribute('data-x');
  const before=await snapshot();
  await click(B,'instantCommit');await wait(B,()=>document.getElementById('instantResult')?.textContent.includes('İşlendi'),null,20000);
  await syncCheck('BV1');
  const after=await snapshot(),rates=await Promise.all([H,B,C].map(p=>p.evaluate(()=>marketPrice('ene'))));
  assert.deepEqual(rates,[after.rate,after.rate,after.rate]);
  assert.equal(before.stocks[1].min-after.stocks[1].min,100);
  assert(after.stocks[1].ene>before.stocks[1].ene);
  for(const index of [0,2])assert.deepEqual(after.stocks[index],before.stocks[index]);
  assert.equal(after.seq,before.seq+1);assert.equal(after.rng,before.rng);
  M.valid={quote,stamp,before,after,rates};await shot(B,'bv1-onay');
 });
 await test('BV2 · eski önizleme, yabancı aktör ve yedi özel materyal ağdan reddedilir',async()=>{
  const before=await snapshot(),stamp=M.valid.stamp;
  const stale=await cmd('B',{kind:'market',sat:'min',al:'ene',amount:100,expect:stamp});
  const forged=await cmd('B',{kind:'market',sat:'min',al:'ene',amount:100,expect:stamp,actor:ids[1]});
  const keys=await H.evaluate(()=>[...STRATEGIC_IDS]),rejected=[];
  for(const key of keys)for(const [sat,al] of [[key,'ene'],['min',key]])rejected.push(await cmd('B',{kind:'market',sat,al,amount:100,expect:stamp}));
  assert([stale,forged,...rejected].every(x=>['reject','rejected','no','err','local','error','fail'].includes(x.status)),JSON.stringify({stale,forged,rejected}));
  assert.deepEqual(await snapshot(),before);
  await settle('BV2');M.rejected={stale,forged,rejected};
 });
};
