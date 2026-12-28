'use strict';
/* KÜLTÜR-V3-BOYUTSAL.3 A — host + misafir B (davet eden) + misafir C (davetli), 16 AI, ayrı Chromium, gerçek STARS arayüzü.
   DU1 ilan öncesi bütün uygun adaylara tek onay (8'den çok); DU2 süren cephede tek komut; DU3 gizlilik ve tekrar. */
module.exports=async X=>{const {test,pg,metrics,sleep,shot,assert,wait,tap,settle,cmd}=X;const M=metrics.db={},H=()=>pg.H,B=()=>pg.B,E={};
 const lid=(p,r)=>p.evaluate(r=>{const me=MP1Join.empireId;return r===me?0:r===0?me:r;},r);
 const clean=p=>p.evaluate(()=>{for(let i=0;i<6&&!document.getElementById('modal').classList.contains('hidden');i++)UI.closeModal();try{UI.act('closeDiplo');}catch{}});
 for(const n of ['B','C'])E[n]=await pg[n].evaluate(()=>MP1Join.empireId);
 Object.assign(E,await H().evaluate(([b,c])=>{try{UI.closeModal();}catch{}MP1Host.host.local({kind:'speed',value:0});G.feds=[];const ais=G.emps.filter(e=>e.ai&&!e.wild&&!e.dead&&!e.crisisSide&&!isPurifier(e)),T=ais[0],U=ais[1],B=G.emps[b];
   for(const e of G.emps){if(e.wild)continue;e.civics=[];e.overlord=null;e.nap={};for(const o of G.emps)if(o!==e&&!o.wild){e.contact[o.id]=true;e.ally[o.id]=false;e.war[o.id]=false;e.rel[o.id]=40;(e.intel||={})[o.id]=3;}for(const r of ['min','ene','ala','yiy','tuk','etk'])e.res[r]=6000;}
   for(const s of G.sys)for(const e of G.emps)if(!e.wild&&!s.seen.includes(e.id))s.seen.push(e.id);
   for(const X of [T,U]){for(const l of G.sys[X.home].lanes.filter(l=>G.sys[l].owner<0).slice(0,3))territoryOwnerSet(G.sys[l],X.id);remember(X,b,'savasIlan');}
   B.mapOwners||={};for(const s of G.sys)if(s.owner===T.id||s.owner===U.id)B.mapOwners[s.id]=s.owner;MP1Host.host.publish();return {T:T.id,U:U.id};},[E.B,E.C]));await settle('db0');
 const offers=n=>H().evaluate(n=>MP1Host.host.dip.offers.slice(n).map(o=>({f:o.from,t:o.to,s:o.status})),n),cnt=()=>H().evaluate(()=>MP1Host.host.dip.offers.length);
 await test('DU1 misafir B ilan öncesi bütün uygun adayları tek onayla davet eder (8\'den çok); çift basış tek gönderim; C\'ye tek bekleyen teklif',async()=>{
  const x=await lid(B(),E.T),n0=await cnt();await clean(B());await B().evaluate(x=>WarCoal.open(x,{key:'fetih',targets:warFetihDefault(G.p,G.emps[x]).slice(0,1)}),x);await wait(B(),()=>document.getElementById('coalBulkAll'),undefined,25000);await tap(B(),'.coalAllies > summary');await sleep(400);
  await tap(B(),'#coalBulkAll');await wait(B(),()=>document.getElementById('bulkSend'),undefined,10000);const n=await B().locator('.bulkRow').count();M.db1=n;assert.ok(n>8,'aday '+n);await shot(B(),'db1-onay');await sleep(500);
  await B().evaluate(()=>{const b=document.getElementById('bulkSend');b.click();b.click();});await wait(B(),()=>document.querySelector('.bulkResult'),undefined,25000);assert.equal(await B().locator('.bulkResult [data-member]').count(),n);await shot(B(),'db1-sonuc');
  const p=await H().evaluate(([b,t])=>G.warLedger.preparations.filter(p=>p.owner===b&&p.target===t).map(p=>p.invites.map(v=>v.member)),[E.B,E.T]);assert.equal(p.length,1);assert.equal(p[0].length,n);assert.equal(new Set(p[0]).size,n);
  assert.equal((await offers(n0)).filter(o=>o.t===E.C&&o.s==='pending').length,1);await clean(B());await settle('db1');});
 await test('DU2 süren cephe: adaylar tek sorguyla gelir, tek komutla aday başına bir teklif; hız sınırına takılan emir yok; ikinci basış tekrar üretmez',async()=>{
  const w=await cmd('B',{kind:'war',target:E.U,goal:'boyun',vtype:'haracguzar',war:'none'});assert.equal(w.status,'ok',JSON.stringify(w));const F=await H().evaluate(([b,u])=>warLedgerFind(b,u).id,[E.B,E.U]);await settle('db2-savas');await clean(B());
  const s0=await B().evaluate(()=>({...MP6Stars.S.stats.sent})),n0=await cnt();await B().evaluate(f=>WarCenterUI.open(f),F);await wait(B(),f=>document.querySelector(`[data-a="warCenterSupport"][data-x="${f}:0"]`),F,30000);await tap(B(),`[data-a="warCenterSupport"][data-x="${F}:0"]`);
  await wait(B(),()=>document.getElementById('warSupportAll'),undefined,25000);const n=+(await B().locator('#warSupportAll').innerText()).match(/\((\d+)\)/)[1];M.db2=n;assert.ok(n>8,'aday '+n);await tap(B(),'#warSupportAll');await wait(B(),()=>document.getElementById('bulkSend'),undefined,10000);await shot(B(),'db2-onay');await sleep(500);
  await B().evaluate(()=>{const b=document.getElementById('bulkSend');b.click();b.click();});await wait(B(),()=>document.querySelector('.bulkResult')&&!/Gönderiliyor/.test(document.querySelector('.bulkResult').innerText),undefined,25000);await shot(B(),'db2-sonuc');
  const o=(await offers(n0)).filter(o=>o.f===E.B),s1=await B().evaluate(()=>({...MP6Stars.S.stats.sent}));M.sent=[s0,s1];assert.equal(new Set(o.map(x=>x.t)).size,o.length);assert.equal(o.length,n);assert.equal((s1.warSupportInvite||0)-(s0.warSupportInvite||0),1);assert.equal((s1.offer||0)-(s0.offer||0),0);assert.equal((s1.warSupportList||0)-(s0.warSupportList||0),0);
  assert.equal(await B().evaluate(()=>[...document.querySelectorAll('.bulkResult [data-sent="0"]')].length),0);await clean(B());await settle('db2');});
 await test('DU3 C yalnız kendisine gelen teklifi görür; taraf olmayan C cephe adaylarını okuyamaz, B adına toplu davet gönderemez',async()=>{
  const F=await H().evaluate(([b,u])=>warLedgerFind(b,u).id,[E.B,E.U]),n0=await cnt();assert.notEqual((await cmd('C',{kind:'warFrontSupport',front:F})).status,'ok');assert.notEqual((await cmd('C',{kind:'warSupportInvite',front:F,target:E.U,give:[],members:[0],nap:[]})).status,'ok');
  const v=await H().evaluate(c=>MP1Host.host.dipView(G.emps[c]).offers.filter(o=>o.from!==c&&o.to!==c).length,E.C);assert.equal(v,0);assert.equal(await cnt(),n0);await settle('db3');});
};
