'use strict';
const assert=require('node:assert/strict');
module.exports=async({test,pg,metrics,shot,wait,tap,settle,syncCheck,cmd,sleep,lanes,origin,open,ctx,getCode,setCode,CANON,HOSTLIB,GUESTLIB,TIMERS})=>{
 const {H,B,C}=pg,M=metrics.borsaV2={};
 const ids=[await B.evaluate(()=>MP1Join.empireId),await C.evaluate(()=>MP1Join.empireId)];
 if(process.env.MP8_BV_FED_HELP==='1'){
  await test('BVF · host ve iki misafirde federasyon yardımının yetki ve işlem sınırı',async()=>{
   const fid=await H.evaluate(([b,c])=>{
    MP1Host.host.local({kind:'speed',value:0});
    const members=[0,b,c],f={id:++G.fedUid,name:'Sınama Birliği',type:'bilimsel',members,leader:0,founder:0,
     laws:{},charter:fedDefaultCharter('bilimsel'),nextVote:G.day+90,vote:null,treasury:0,fund:{ala:0,ene:0},
     founded:G.day,typeSince:G.day,cohesion:100};
    for(const id of members){
     const e=G.emps[id];e.res.etk=0;
     for(const o of members)if(o!==id){
      (e.contact||={})[o]=true;(e.ally||={})[o]=true;e.rel[o]=70;
     }
    }
    G.feds.push(f);fedNormalize(f);fedRefreshRepresentation(f,true);
    MP1Host.host.publish();return f.id;
   },ids);
   await syncCheck('BVF-federasyon');
   const before=await H.evaluate(([fid,b,c])=>JSON.stringify({f:fedOf(fid),etk:[0,b,c].map(i=>G.emps[i].res.etk),rng:RND_STATE}),[fid,...ids]);
   M.fedHelp=[];
   for(const [seat,p] of Object.entries(pg)){
    await p.evaluate(()=>{UI.closeModal();UI.openFed();});
    await tap(p,'.fedTabs [data-x="members"]');
    const el=p.locator('#diploPane [data-x^="elect:"]').first();
    await el.scrollIntoViewIfNeeded();
    const desc=await el.getAttribute('aria-description');
    assert.match(desc,/50 Etki.*başkanlık.*federal gemi.*Kullanılamıyor/i);
    const cdp=await p.context().newCDPSession(p),box=await el.boundingBox();
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]});
    const tip=p.getByRole('tooltip');await tip.waitFor({state:'visible'});
    assert.equal(await tip.innerText(),desc);
    await shot(p,'bvf-baskan-'+seat);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();
    M.fedHelp.push({seat,desc});
   }
   await settle('BVF-yardim');
   assert.equal(await H.evaluate(([fid,b,c])=>JSON.stringify({f:fedOf(fid),etk:[0,b,c].map(i=>G.emps[i].res.etk),rng:RND_STATE}),[fid,...ids]),before);
  });
  return;
 }
 if(process.env.MP8_BV_PORTS==='1'){
  await test('BVP · istihbaratla tanınan liman seçilir; ambargo açık formu gerekçeli günceller',async()=>{
   const fixture=await H.evaluate(([b,c])=>{
    MP1Host.host.local({kind:'speed',value:0});
    const buyer=G.emps[b],observer=G.emps[c],seller=G.emps.find(e=>e.ai&&!e.dead&&!e.wild&&!e.crisisSide&&!isPurifier(e));
    const {col:template}=G.sys[buyer.home].planets.find(p=>p.col&&p.owner===b);
    const free=G.sys.filter(s=>s.owner<0&&s.planets.length&&!s.planets.some(p=>p.col)).slice(0,4);
    if(free.length!==4)throw Error('Dört boş sistem gerekli');
    const chain=new Set(free.map(s=>s.id));
    for(const e of [buyer,observer]){
     e.civics=[];e.mizac='tuccar';e.mods.sensor=0;e.visionFrom={};e.shareVis={};
     for(const f of G.fleets)if(f.e===e.id&&chain.has(f.sys))f.sys=e.home;
    }
    for(const s of G.sys){s.lanes=s.lanes.filter(id=>!chain.has(id));for(const p of s.planets)if(p.col?.b)delete p.col.b.liman;}
    for(const [i,s] of free.entries()){
     s.x=-40000+i*90;s.y=-40000;s.cr=0;s.nebulaS=false;s.surv=[];s.seen=[b,c,seller.id];
     s.lanes=[free[i-1]?.id,free[i+1]?.id].filter(Number.isInteger);
    }
    for(const [e,s] of [[buyer,free[0]],[seller,free[3]]]){
     const p=s.planets[0];p.owner=s.owner=e.id;p.col={...structuredClone(template),e:e.id,b:{liman:2},pop:180,q:[]};
     e.colonies.push({s:s.id,p:0});
    }
    for(const e of [buyer,observer])for(const [a,o] of [[e,seller],[seller,e]]){
     (a.contact||={})[o.id]=true;(a.intel||={})[o.id]=a===buyer?2:0;a.rel[o.id]=90;
     (a.pact||={})[o.id]=true;delete a.war?.[o.id];delete a.embargo?.[o.id];
    }
    buyer.res.min=4000;buyer.inc.min=80;updateVision();
    const target=free[3].id,visible=explorationContext(buyer).visible.has(target);
    const known=Commerce.identifiedPort(buyer,G.sys[target],seller);
    const authorized=Commerce.portSelectionView(buyer,humanVisionContext(buyer).visible)[seller.id];
    MP1Host.host.publish();
    return {seller:seller.id,name:seller.name,source:free[0].id,target,visible,known,authorized};
   },ids);
   assert.equal(fixture.visible,false);assert.equal(fixture.known,true);
   assert.deepEqual(fixture.authorized?.ids,[fixture.target],JSON.stringify(fixture));
   await syncCheck('BVP-taninan');
   for(const p of [B,C])await p.evaluate(name=>{
    UI.closeModal();UI.act('commerceNew',String(G.emps.find(e=>e.name===name).id));
   },fixture.name);
   const selected=await B.evaluate(()=>{
    const id=+$('cargoPartner').value;
    return {id,ports:G.p.mpTradePorts?.[id],mirror:MP6Stars.S.mirror?.emps?.[0]?.mpTradePorts?.[id],
     options:[...$('cargoTarget').options].map(o=>+o.value),info:$('cargoReason').textContent};
   });
   assert.deepEqual(selected.options,[fixture.target],JSON.stringify(selected));
   assert.equal(await C.locator('#cargoTarget option').count(),0);
   await B.selectOption('#cargoTarget',String(fixture.target));
   await B.fill('#cargoGiveN','33');await B.locator('#cargoGiveN').dispatchEvent('change');
   const before=await B.locator('#cargoReason').innerText();
   await shot(B,'bvp-taninmis-liman');
   await H.evaluate(([b,z])=>{(G.emps[b].embargo||={})[z]=G.day+60;MP1Host.host.publish();},[ids[0],fixture.seller]);
   await wait(B,()=>document.querySelector('#cargoTarget')?.options.length===0&&/ambargo/i.test(document.querySelector('#cargoReason')?.textContent));
   assert.equal(await B.locator('#cargoGiveN').inputValue(),'33');
   const blocked=await B.locator('#cargoReason').innerText();
   await shot(B,'bvp-ambargo-form');
   await syncCheck('BVP-ambargo');
   M.portView={fixture,before,blocked,preservedAmount:33,couldSeeThirdParty:false};
  });
  return;
 }
 const snapshot=()=>pg.H.evaluate(([b,c])=>({
  stocks:[G.p,G.emps[b],G.emps[c]].map(e=>({min:e.res.min,ene:e.res.ene})),
  seq:G.market.instantSeq||0,rng:RND_STATE,rate:marketPrice('ene'),quota:marketVolumeLeft(G.emps[b])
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


 const mixed=process.env.MP8_BV_CARGO==='1';
 const cargoSnapshot=id=>pg.H.evaluate(([b,id])=>{
  const c=G.commerce.contracts.find(x=>x.id===id);
  return {contract:c,loads:G.commerce.convoys.filter(v=>v.contract===id).map(v=>
   [v.id,v.r,v.loaded,v.amount,v.status,v.step,v.t,v.receipt,v.delivered]),
   stock:[G.p.res.min,G.emps[b].res.min,G.p.res.nul,G.emps[b].res.nul],day:G.day};
 },[ids[0],id]);
 if(mixed)await test('BV4 · gerçek teklif ve onayla 100+50 mineral ve 2 Nulllit tek kez yüklenir',async()=>{
  const b=ids[0],f=await H.evaluate(b=>{
   const a=G.p,p=G.emps[b],home=G.sys[a.home],origin=home.planets.find(x=>x.col&&x.owner===a.id);
   const neighbor=home.lanes.map(i=>G.sys[i]).find(x=>x.owner<0&&!x.cr&&x.planets.length&&!x.planets.some(y=>y.col));
   if(!neighbor)throw Error('Sınama için komşu liman bulunamadı');
   origin.col.pop=220;origin.col.b.liman=2;
   const dest=neighbor.planets[0];dest.owner=b;dest.col=structuredClone(origin.col);
   dest.col.e=b;dest.col.b={liman:2};dest.col.q=[];
   neighbor.owner=b;p.colonies.push({s:neighbor.id,p:0});
   for(const [x,y] of [[a,p],[p,a]]){
    (x.contact||={})[y.id]=true;(x.intel||={})[y.id]=2;
    (x.pact||={})[y.id]=true;x.rel[y.id]=90;
    if(x.war)delete x.war[y.id];if(x.embargo)delete x.embargo[y.id];
   }
   for(const sys of [home,neighbor])for(const id of [a.id,b]){
    if(!sys.seen.includes(id))sys.seen.push(id);
    if(!sys.surv.includes(id))sys.surv.push(id);
   }
   G.cfg.strategic=true;a.res.nul=14.5;p.res.nul=.25;p.res.min=5000;
   a.inc.nul=0;p.inc.min=120;EconomyLedger.start();
   Commerce.state();updateVision();
   return {source:neighbor.id,target:home.id};
  },b);
  await settle('BV4-fikstur');
  await B.evaluate(host=>{UI.closeModal();UI.act('closeMarket');UI.act('commerceNew',host);},b);
  await B.selectOption('#cargoSource',String(f.source));
  await B.selectOption('#cargoTarget',String(f.target));
  await B.selectOption('#cargoGive','min');await B.selectOption('#cargoWant','nul');
  await B.fill('#cargoGiveN','150');await B.fill('#cargoWantN','2');await B.fill('#cargoMonths','3');
  await B.locator('#cargoMonths').dispatchEvent('change');
  await shot(B,'bv4-ozel-aylik');
  await tap(B,'[data-a="commercePropose"]');
  const incoming=await H.waitForFunction(sender=>MP1Host.host.dip.offers.find(x=>
   x.from===sender&&x.to===0&&x.status==='pending'&&x.want.some(i=>i.t==='freight'&&i.r==='nul'))?.id||null,b).then(x=>x.jsonValue());
  const unauthorized=await cmd('C',{kind:'respond',offer:incoming,action:'accept'});
  assert.notEqual(unauthorized.status,'ok');assert.notEqual(unauthorized.status,'no-reply');
  await H.evaluate(()=>{UI.closeModal();UI.act('closeMarket');MP71Dip.sync();});
  const uid=await H.waitForFunction(id=>G.inbox.find(n=>n.key==='mp71:'+id)?.uid||null,incoming).then(x=>x.jsonValue());
  await tap(H,'[data-a="openNote"][data-x="'+uid+'"]');await tap(H,'#inboxYes');
  const id=await H.waitForFunction(from=>G.commerce.contracts.find(c=>c.a===from&&c.b===0&&!c.once)?.id||null,b).then(x=>x.jsonValue());
  const before=await cargoSnapshot(id);
  assert.equal(before.loads.length,0);
  await H.evaluate(()=>{G.day+=Commerce.prepareDays;Commerce.tick(Commerce.prepareDays);});
  const loaded=await cargoSnapshot(id);
  assert.deepEqual(loaded.loads.map(v=>v.slice(1,3)),[['min',100],['min',50],['nul',2]]);
  assert(loaded.loads.every(v=>v[7]===null));
  assert.deepEqual(loaded.stock,[before.stock[0],before.stock[1]-150,before.stock[2]-2,before.stock[3]]);
  await B.evaluate(()=>UI.closeModal());await H.evaluate(()=>UI.closeModal());
  await syncCheck('BV4-yuk');
  const other=await C.evaluate(id=>[G.commerce.contracts.some(c=>c.id===id),G.commerce.convoys.some(v=>v.contract===id)],id);
  assert.deepEqual(other,[false,false]);M.cargo={id,before,loaded,unauthorized};
 });
 const pending=id=>pg.H.evaluate(id=>{
  const o=MP1Host.host.dip.offers.find(x=>x.id===id);
  return o?{id:o.id,from:o.from,to:o.to,status:o.status,give:o.give,want:o.want}:null;
 },id);
 if(process.env.MP8_BV_RETURN==='1')await test('BV5 · aynı odaya dönüşte bekleyen özel teklif ve yüklü konvoylar korunur',async()=>{
  const cid=M.cargo.id,loaded=await cargoSnapshot(cid),ports=loaded.contract.legs[0];
  const term=(r,v,source,target)=>({t:'freight',r,v,source,target,every:30,months:3});
  const give=[term('min',50,ports.source,ports.target)],want=[term('nul',1,ports.target,ports.source)];
  const reply=await cmd('B',{kind:'offer',to:0,give,want});
  assert.equal(reply.status,'ok',JSON.stringify(reply));
  const id=await H.evaluate(from=>MP1Host.host.dip.offers.find(o=>
   o.from===from&&o.to===0&&o.status==='pending'&&o.give.some(i=>i.t==='freight'&&i.v===50))?.id,ids[0]);
  assert(id);const before=await pending(id),room=await B.evaluate(()=>MP1Join.saveId);
  await lanes.B.down();
  try{await wait(B,()=>!MP1Join.ws||MP1Join.ws.readyState!==1,undefined,30000);}
  finally{await lanes.B.up();}
  await wait(B,()=>MP1Join.hostOnline&&MP1Join.ws?.readyState===1&&MP6Stars.S.started,undefined,60000);
  await syncCheck('BV5-ayni-oda');
  assert.equal(await B.evaluate(()=>MP1Join.saveId),room);
  assert.deepEqual(await pending(id),before);
  assert.deepEqual(await cargoSnapshot(cid),loaded);
  M.pending={id,before};
 });
 if(process.env.MP8_BV_RESUME==='1')await test('BV3 · kayıttan yeni oda; kur, kota, stok ve eski emir korunur',async()=>{
  const hostTrade=await H.evaluate(()=>{
   const q=marketQuote('tuk','yiy',50),r=MP1Host.host.local({kind:'market',sat:'tuk',al:'yiy',amount:50,expect:q.stamp});
   return r.ok;
  });assert.equal(hostTrade,true);
  const durable=()=>pg.H.evaluate(()=>({seq:G.market.instantSeq,rate:marketPrice('yiy'),payment:marketPrice('tuk'),stock:G.p.res.yiy}));
  const before=await snapshot(),beforeExtra=await durable(),oldCode=getCode();
  const beforeCargo=M.cargo?await cargoSnapshot(M.cargo.id):null;
  await H.evaluate(async()=>{MP1Host.lastSave=null;await MP1Host.mp4.saveNow('manual');});
  await wait(H,()=>MP1Host.lastSave?.ok);
  await ctx.H.close();
  const h=await open('H');
  await h.addInitScript(TIMERS);await h.goto(origin.H+'/');
  await wait(h,()=>typeof setupGame==='function'&&document.getElementById('mp1Btn'));
  await tap(h,'#mp1Btn');await wait(h,()=>MP1Host.screen==='menu');
  await tap(h,'[data-m="saves"][data-mode="resume"]');await wait(h,()=>document.querySelector('#mp1 [data-save]'));
  await tap(h,'#mp1 [data-save] [data-m="resume"]');await wait(h,()=>document.getElementById('mp1Sheet'));
  await tap(h,'#mp1Sheet [data-m="sheetOk"]');await wait(h,()=>MP1Host.lobby?.phase==='resume');
  const code=await h.evaluate(()=>MP1Host.code);assert.notEqual(code,oldCode);setCode(code);
  await h.evaluate(CANON);await h.evaluate(HOSTLIB);
  for(const [i,n] of ['B','C'].entries()){
   const p=pg[n];await p.goto(origin[n]+'/mp/play?code='+code);
   await wait(p,()=>window.MP1Join&&(MP1Join.ws||document.getElementById('jName')));
   if(await p.evaluate(()=>!MP1Join.ws&&!!document.querySelector('[data-j="go"]')))await tap(p,'[data-j="go"]');
   await wait(p,e=>MP1Join.empireId===e,ids[i],40000);
  }
  await tap(h,'[data-m="resumeGo"]');await sleep(800);
  if(await h.evaluate(()=>!!document.getElementById('mp1Sheet')))await tap(h,'#mp1Sheet [data-m="sheetOk"]');
  await wait(h,()=>MP1Host.started&&MP1Host.host.lobby.phase==='ingame',undefined,40000);
  for(const n of ['B','C']){await wait(pg[n],()=>MP6Stars.S.started);await pg[n].evaluate(CANON+GUESTLIB);}
  await h.evaluate(()=>MP1Host.host.local({kind:'speed',value:0}));
  await syncCheck('BV3-yeni-oda');
  const again=await cmd('B',{kind:'market',sat:'min',al:'ene',amount:100,expect:M.valid.stamp});
  assert.notEqual(again.status,'ok');assert.notEqual(again.status,'no-reply');
  const after=await snapshot(),afterExtra=await durable();assert.deepEqual(after,before);assert.deepEqual(afterExtra,beforeExtra);M.resume={before,after,afterExtra,replay:again};
  if(M.pending)assert.deepEqual(await pending(M.pending.id),M.pending.before);
  if(beforeCargo){
   assert.deepEqual(await cargoSnapshot(M.cargo.id),beforeCargo);
   await h.evaluate(id=>{
    const until=G.day+29;
    while(G.day<until&&G.commerce.convoys.some(v=>v.contract===id&&!Commerce.terminal(v))){
     G.day+=.5;Commerce.tick(.5);
    }
   },M.cargo.id);
   const delivered=await cargoSnapshot(M.cargo.id);
   assert.deepEqual(delivered.loads.map(v=>[v[4],v[8]]),[['delivered',100],['delivered',50],['delivered',2]]);
   assert.equal(new Set(delivered.loads.map(v=>v[7])).size,3);
   assert.deepEqual(delivered.stock,[beforeCargo.stock[0]+150,beforeCargo.stock[1],beforeCargo.stock[2],beforeCargo.stock[3]+2]);
   await syncCheck('BV4-teslim');
   const guest=await pg.B.evaluate(id=>G.commerce.convoys.filter(c=>c.contract===id).map(c=>[c.id,c.status,c.delivered]),M.cargo.id);
   assert.deepEqual(guest,delivered.loads.map(v=>[v[0],v[4],v[8]]));
   M.cargo.delivered=delivered;
  }

 });
};
