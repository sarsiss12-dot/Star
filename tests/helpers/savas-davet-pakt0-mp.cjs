'use strict';
/* SAVAŞ-DAVET-PAKT.0 — host + misafir B (davet eden) + misafir C (hedefle paktlı), ayrı Chromium, gerçek STARS arayüzü.
   DP1 ilan öncesi: B "Tüm uygun devletlere davet gönder…" → tek onay (C riskli bölümde) → çift basış → host'ta aday başına tek teklif; C kutusunda
       rıza kutusu + "ÖN TAAHHÜT VER"; kabul paktı bozmaz; B ilan eder → C tek cezayla savaşta; taraf olmayan host oyuncusu teklifi görmez
   DP2 aktif savaş: B Savaş Merkezi'nden C'ye pakt ihlaliyle destek ister; C önce reddeder (pakt / ilişki aynı); ikinci teklifin kabulü sırasında C'nin
       hattı donar + kopar → yeniden bağlanır; tek giriş, tek ceza; aynı kabul yeniden gönderilse de etkisiz
   DP3 sahte emirler: şartsız teklif, istemciden pakt kimliği, başkasının adına kabul → ret, host dünyası aynı */
module.exports=async X=>{const {test,pg,metrics,out,sleep,shot,assert,lanes,wait,tap,settle,cmd}=X;const M=metrics.dp={},H=()=>pg.H,B=()=>pg.B,C=()=>pg.C,E={};
 const val=async(p,fn,a,t)=>(await wait(p,fn,a,t)).jsonValue(),lid=(p,r)=>p.evaluate(r=>{const me=MP1Join.empireId;return r===me?0:r===0?me:r;},r);
 const clean=p=>p.evaluate(()=>{for(let i=0;i<6&&!document.getElementById('modal').classList.contains('hidden');i++)UI.closeModal();try{UI.act('closeDiplo');}catch{}});
 for(const n of ['B','C'])E[n]=await pg[n].evaluate(()=>MP1Join.empireId);
 Object.assign(E,await H().evaluate(([b,c])=>{try{UI.closeModal();}catch{}MP1Host.host.local({kind:'speed',value:0});G.feds=[];
   const ais=G.emps.filter(e=>e.ai&&!e.wild&&!e.dead&&!e.crisisSide&&!isPurifier(e)),T=ais[0],U=ais[1],B=G.emps[b],Cg=G.emps[c];
   for(const e of G.emps){if(e.wild)continue;e.civics=[];e.overlord=null;e.nap={};for(const o of G.emps)if(o!==e&&!o.wild){e.contact[o.id]=true;e.ally[o.id]=false;e.war[o.id]=false;e.rel[o.id]=40;(e.intel||={})[o.id]=3;}for(const r of ['min','ene','ala','yiy','tuk','etk'])e.res[r]=4000;}
   for(const s of G.sys)for(const e of G.emps)if(!e.wild&&!s.seen.includes(e.id))s.seen.push(e.id);
   for(const X of [T,U]){for(const l of G.sys[X.home].lanes.filter(l=>G.sys[l].owner<0).slice(0,3))territoryOwnerSet(G.sys[l],X.id);(X.nap||={})[c]=Cg.nap[X.id]=G.day+3000;remember(X,b,'savasIlan');}
   B.mapOwners||={};for(const s of G.sys)if(s.owner===T.id||s.owner===U.id)B.mapOwners[s.id]=s.owner;
   window.DPS=t=>JSON.stringify({n:[Cg.id&&G.emps[c].nap?.[t]||0,G.emps[t].nap?.[c]||0],o:(G.emps[c].oathLog||[]).length,w:!!G.emps[c].war[t],r:G.emps.map(e=>Math.round(e.rel[c]||0)),a:Math.round(G.emps[c].res.ala)});
   MP1Host.host.publish();return {T:T.id,U:U.id};},[E.B,E.C]));M.fx=E;await settle('dp0');
 const S=t=>H().evaluate(t=>DPS(t),t),offers=n=>H().evaluate(n=>MP1Host.host.dip.offers.slice(n).map(o=>({id:o.id,f:o.from,t:o.to,s:o.status})),n),cnt=()=>H().evaluate(()=>MP1Host.host.dip.offers.length);
 const openRec=async id=>{const rid=await val(C(),id=>{try{MP71Dip.tick();}catch{}const r=DiplomaticInbox.state().records.find(r=>r.mp===id&&r.status==='pending');return r?r.id:null;},id,25000);await clean(C());await C().evaluate(r=>{UI.act('diplomaticInbox');UI.act('diplomaticRecord',r);},rid);await wait(C(),()=>document.getElementById('inboxYes'),undefined,10000);return rid;};

 await test('DP1 ilan öncesi toplu davet: tek onay ekranı, C bilinçli ön taahhüt verir, pakt ancak B\'nin ilanında tek cezayla bozulur',async()=>{
  const xB=await lid(B(),E.T),cB=await lid(B(),E.C),s0=await S(E.T),n0=await cnt();await clean(B());
  await B().evaluate(x=>{WarCoal.open(x,{key:'fetih',targets:warFetihDefault(G.p,G.emps[x]).slice(0,1)});},xB);await wait(B(),()=>document.getElementById('coalBulkAll'),undefined,25000);
  await tap(B(),'.coalAllies > summary');await sleep(500);
  await tap(B(),'#coalBulkAll');await wait(B(),()=>document.getElementById('bulkSend'),undefined,10000);
  const rows=await B().evaluate(()=>[...document.querySelectorAll('.bulkRow')].map(r=>[+r.dataset.bulk,+r.dataset.risk,+r.dataset.on]));M.rows=rows;assert.ok(rows.some(r=>r[0]===cB&&r[1]===1),'C riskli bölümde '+JSON.stringify(rows));await shot(B(),'dp1-onay');
  await sleep(500);await B().evaluate(()=>{const b=document.getElementById('bulkSend');b.click();b.click();});await wait(B(),()=>document.querySelector('.bulkResult'),undefined,25000);await shot(B(),'dp1-sonuc');
  const inv=await H().evaluate(([b,t])=>(G.warLedger.preparations||[]).filter(p=>p.owner===b&&p.target===t).map(p=>p.invites.map(v=>[v.member,v.state])),[E.B,E.T]);M.inv=inv;assert.equal(inv.length,1);assert.equal(new Set(inv[0].map(x=>x[0])).size,inv[0].length);assert.equal(inv[0].length,rows.filter(r=>r[2]).length);
  const os=(await offers(n0)).filter(o=>o.t===E.C);assert.equal(os.length,1,'C\'ye tek teklif');assert.equal(await S(E.T),s0,'gönderim yan etkisiz');
  await openRec(os[0].id);const box=await C().locator('.napConsent').innerText(),yes=await C().locator('#inboxYes').innerText();M.box=box;M.yes=yes;assert.match(yes,/ÖN TAAHHÜT/);assert.match(box,/ihlal/);await shot(C(),'dp1-riza');
  assert.equal(await H().evaluate(id=>DiplomaticInbox.state().records.some(r=>r.mp===id),os[0].id),false,'host oyuncusunun kutusunda yok');
  await C().evaluate(()=>{const b=document.getElementById('inboxYes');b.click();b.click();});await wait(H(),id=>MP1Host.host.dip.offers.find(o=>o.id===id).status==='accepted',os[0].id,20000);assert.equal(await S(E.T),s0,'ön taahhüt paktı bozmaz');await settle('dp1-taahhut');
  await clean(B());await B().evaluate(x=>WarCoal.open(x,{key:'fetih',targets:warFetihDefault(G.p,G.emps[x]).slice(0,1)}),xB);await wait(B(),()=>/Destekçiyle/.test(document.getElementById('warFinalConfirm')?.innerText||'')&&!document.getElementById('warFinalConfirm').disabled,undefined,25000);
  await B().evaluate(()=>{const b=document.getElementById('warFinalConfirm');b.click();b.click();});await wait(H(),([c,t])=>!!G.emps[c].war[t],[E.C,E.T],25000);
  const e=JSON.parse(await S(E.T)),z=JSON.parse(s0);assert.deepEqual(e.n,[0,0]);assert.equal(e.o,1);M.rel=[z.r,e.r];await settle('dp1-savas');
  const me=await lid(C(),E.T);await wait(C(),t=>!!G.p.war[t]&&!(G.p.nap?.[t]>G.day),me,20000);await clean(B());await clean(C());});

 await test('DP2 aktif savaş: ret pakta dokunmaz; kabul sırasında kopan C yeniden bağlanır; tek giriş, tek ceza',async()=>{
  const w=await cmd('B',{kind:'war',target:E.U,goal:'boyun',vtype:'haracguzar',war:'none'});assert.equal(w.status,'ok',JSON.stringify(w));const F=await H().evaluate(([b,u])=>warLedgerFind(b,u).id,[E.B,E.U]);await settle('dp2-savas');
  const s0=await S(E.U),uB=await lid(B(),E.U),cB=await lid(B(),E.C),n0=await cnt();await clean(B());await B().evaluate(f=>WarCenterUI.open(f),F);await wait(B(),f=>document.querySelector(`[data-a="warCenterSupport"][data-x="${f}:0"]`),F,30000);await tap(B(),`[data-a="warCenterSupport"][data-x="${F}:0"]`);
  await wait(B(),c=>document.querySelector(`.supCand[data-cand="${c}"] .supGate`)?.dataset.ok==='1',cB,25000);assert.match(await B().locator(`.supCand[data-cand="${cB}"]`).innerText(),/saldırmazlık paktını ihlal eder/);await shot(B(),'dp2-aday');
  await tap(B(),`[data-a="warCenterAsk"][data-x="${F}:${uB}:${cB}"]`);await wait(H(),n=>MP1Host.host.dip.offers.length>n,n0,20000);const o1=(await offers(n0)).find(o=>o.t===E.C);
  await openRec(o1.id);assert.match(await C().locator('#inboxYes').innerText(),/PAKTI BOZ/);assert.match(await C().locator('.napConsent').innerText(),/ANINDA/);await shot(C(),'dp2-riza');await tap(C(),'#inboxNo');await wait(H(),id=>MP1Host.host.dip.offers.find(o=>o.id===id).status==='rejected',o1.id,20000);assert.equal(await S(E.U),s0,'ret');
  const n1=await cnt(),r=await cmd('B',{kind:'offer',to:E.C,give:[{t:'res',r:'ala',v:250}],want:[{t:'warJoin',front:F,target:E.U,breakNap:true}]});assert.equal(r.status,'ok',JSON.stringify(r));const o2=(await offers(n1)).find(o=>o.t===E.C),rid=await openRec(o2.id);
  lanes.C.freeze();await C().evaluate(id=>{DiplomaticInbox.resolve(id,true,'haracguzar',G.emps);},rid);await sleep(600);await lanes.C.down();await sleep(2000);await lanes.C.up();await wait(C(),()=>MP1Join.hostOnline&&MP1Join.ws&&MP1Join.ws.readyState===1&&MP1Join.screen!=='join',undefined,60000);await settle('dp2-donus');
  M.afterCut=JSON.parse(await S(E.U)).w;if(!M.afterCut){const a=await cmd('C',{kind:'respond',offer:o2.id,action:'accept'});assert.equal(a.status,'ok',JSON.stringify(a));}
  const e=JSON.parse(await S(E.U));assert.equal(e.w,true);assert.deepEqual(e.n,[0,0]);assert.equal(e.o-JSON.parse(s0).o,1,'tek ceza kaydı');assert.equal(e.a-JSON.parse(s0).a,250,'vaat bir kez');
  const s2=await S(E.U),b=await cmd('C',{kind:'respond',offer:o2.id,action:'accept'});assert.notEqual(b.status,'ok');assert.equal(await S(E.U),s2);await settle('dp2-son');});

 await test('DP3 sahte emirler reddedilir, host dünyası aynı',async()=>{
  const F=await H().evaluate(([b,c,u])=>{G.emps[c].war[u]=G.emps[u].war[c]=false;const f=warLedgerFind(c,u);if(f)f.ended=G.day;(G.emps[c].nap||={})[u]=(G.emps[u].nap||={})[c]=G.day+900;return warLedgerFind(b,u).id;},[E.B,E.C,E.U]);await settle('dp3');
  const s0=await S(E.U),n0=await cnt(),j=x=>[{t:'warJoin',front:F,target:E.U,...x}];M.dp3=[];
  for(const x of [{},{breakNap:true,nap:99999},{breakNap:'true'},{breakNap:false}]){const r=await cmd('B',{kind:'offer',to:E.C,give:[],want:j(x)});M.dp3.push([x,r.status,r.code]);assert.notEqual(r.status,'ok',JSON.stringify(x));}
  assert.equal(await cnt(),n0);const r=await cmd('B',{kind:'offer',to:E.C,give:[],want:j({breakNap:true})});assert.equal(r.status,'ok',JSON.stringify(r));const o=(await offers(n0))[0];assert.notEqual((await cmd('B',{kind:'respond',offer:o.id,action:'accept'})).status,'ok');assert.equal(await S(E.U),s0);await settle('dp3-son');});
};
