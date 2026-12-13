'use strict';
/* FED-HARITA-TICARET-UX.0 (Paket 2) — MP8_SCEN=FH: host + B + C gerçek STARS misafir arayüzü.
   A35: misafirde federasyon uzun basma yardımı gerçek dokunuşla (CDP touch); pasif seçenek, arşiv pusulası ve bir aktif karar.
   Yardım yalnız bilgi: host dünyası (federasyon, savaş, kaynak, RNG) değişmez; normal dokunuş host komutuyla uygulanır. */
const assert=require('node:assert/strict');
module.exports=async({test,pg,metrics,shot,wait,tap,settle,syncCheck,sleep})=>{
 const {H,B,C}=pg,M=metrics.fht={};
 const ids=[await B.evaluate(()=>MP1Join.empireId),await C.evaluate(()=>MP1Join.empireId)];
 const hostState=()=>H.evaluate(()=>JSON.stringify({feds:G.feds.map(f=>({v:f.vote&&{yes:f.vote.yes,no:f.vote.no,motion:f.vote.motion},d:f.decisions})),w:G.emps.map(e=>e.war),r:G.emps.map(e=>e.res),rng:RND_STATE}));
 /* gerçek dokunuşla uzun basma → #fedHoldHelp; bırakınca kapanır; ekran içinde; metin aria-description ile aynı */
 const hold=async(p,sel)=>{
  const loc=p.locator(sel).first();await loc.scrollIntoViewIfNeeded();await sleep(250);
  const bb=await loc.boundingBox(),vp=p.viewportSize(),cdp=await p.context().newCDPSession(p);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:bb.x+bb.width/2,y:bb.y+bb.height/2}]});
  const tip=p.locator('#fedHoldHelp');await tip.waitFor({state:'visible',timeout:4000});
  const text=await tip.innerText(),box=await tip.boundingBox(),desc=await loc.getAttribute('aria-description');
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();await sleep(200);
  assert.equal(text,desc);assert.ok(box.x>=0&&box.y>=0&&box.x+box.width<=vp.width+1&&box.y+box.height<=vp.height+1,'ipucu ekran dışı');
  assert.equal(await tip.isVisible(),false,'bırakınca kapanmadı');
  return {text,box:[box.x,box.y,box.width,box.height].map(Math.round)};
 };
 await test('FH-A35 · host fikstürü: host + B + C federasyonu, açık başkan oyu, B önerisinde onaylı ortak saldırı kararı',async()=>{
  const fx=await H.evaluate(([b,c])=>{
   MP1Host.host.local({kind:'speed',value:0});
   const members=[0,b,c],f={id:++G.fedUid,name:'Sınama Birliği',type:'askeri',members,leader:0,founder:0,
    laws:{savasOnay:true,filo:true},charter:fedDefaultCharter('askeri'),nextVote:G.day+900,vote:null,treasury:0,fund:{ala:60,ene:3000},
    founded:G.day,typeSince:G.day,cohesion:100};
   for(const id of members){const e=G.emps[id];e.res.etk=id===c?0:400;
    for(const o of G.emps)if(o.id!==id&&!o.wild){(e.contact||={})[o.id]=true;(e.intel||={})[o.id]=3;e.rel[o.id]=70;if(members.includes(o.id))(e.ally||={})[o.id]=true;}}
   G.feds.push(f);fedNormalize(f);fedRefreshRepresentation(f,true);
   /* Ulaşım bu kapının konusu değil (Node A32 ve SP A35 ile aynı sabit erişim); uygulama ve savaş ilanı gerçek. */
   aiFedHelp=(e,o)=>e&&o?{ok:true,eta:30}:null;
   const t=G.emps.find(o=>!o.dead&&!o.wild&&!members.includes(o.id)&&fedSupportGate(G.emps[b],o).ok);
   f.decisions={k1:{id:'k1',kind:'newWar',sponsor:b,target:t.id,by:b,approved:[b,0],expires:G.day+120,state:'ready'}};
   const v=proposeFedMotion(G.p,'elect',{target:b});if(!v.ok)throw Error('oy açılmadı: '+v.why);
   MP1Host.host.publish();return {fid:f.id,t:t.id};
  },ids);
  M.fixture=fx;await syncCheck('FH-A35-fikstur');return fx;
 });
 for(const [seat,p] of [['B',B],['C',C]]){
  await test('FH-A35 · '+seat+' gerçek dokunuşla uzun basma: temsil (pasif/aktif), arşiv pusulası, karar yardımı; host dünyası değişmez',async()=>{
   const s0=await hostState();
   await p.evaluate(()=>{UI.closeModal();UI.openFed();UI.fedTab='manage';UI.openFed();for(const d of document.querySelectorAll('#diploPane .fedTabBody details'))d.open=true;});
   const temsil=await hold(p,'#diploPane [data-a="fedMotion"][data-x="charter:ballot:equal"]');
   const ballot=await p.evaluate(()=>FED_BALLOTS.equal.d);assert.ok(temsil.text.includes(ballot),'temsil açıklaması kanonik değil');assert.match(temsil.text,/bedeli 100 Etki/);
   if(seat==='C')assert.match(temsil.text,/Kullanılamıyor · /,'C (0 Etki) pasif seçenek nedeni yok');
   const rec=await p.evaluate(()=>{DiplomaticInbox.sync&&DiplomaticInbox.sync();const r=DiplomaticInbox.state().records.find(n=>n.kind==='fedvote'&&n.status==='pending');if(!r)return null;UI.closeDiplo&&UI.closeDiplo();ArchiveUI.record(r.id);return r.id;});
   assert.ok(rec,'misafirde pusula kaydı yok');
   const arsiv=await hold(p,'[data-a="inboxYes"]');assert.match(arsiv.text,/açık pusulaya evet oyu verir/);
   await p.evaluate(()=>{UI.closeModal();UI.openFed();UI.fedTab='military';UI.openFed();});
   const karar=await hold(p,'#diploPane .fedTabBody .fedReady [data-a="fedExecute"]');
   assert.match(karar.text,/^Ortak saldırı kararı · ORTAK SAVAŞI BAŞLAT\..*Uygulayabilen: başkan veya öneren/);
   if(seat==='C')assert.match(karar.text,/Kullanılamıyor · Başkan veya yetkili önerici gerekli$/);
   await shot(p,'fh-a35-'+seat);
   await settle('FH-A35-'+seat);
   assert.equal(await hostState(),s0,'misafir uzun basması host dünyasını değiştirdi');
   M[seat]={temsil:temsil.box,arsiv:arsiv.box,karar:karar.box};return M[seat];
  });
 }
 await test('FH-A35 · B normal dokunuşla kararı uygular: host gerçek savaş ilanı, tek kez',async()=>{
  const t=M.fixture.t;
  await B.evaluate(()=>{UI.closeModal();UI.openFed();UI.fedTab='military';UI.openFed();});
  await tap(B,'#diploPane .fedTabBody .fedReady [data-a="fedExecute"]');
  await wait(H,([b,t])=>G.emps[b].war[t]===true,[ids[0],t],20000);
  const r=await H.evaluate(([fid,b,t])=>({state:fedOf(fid).decisions.k1.state,war:G.emps[b].war[t],host:G.emps[0].war[t]}),[M.fixture.fid,ids[0],t]);
  assert.equal(r.state,'applied');assert.equal(r.war,true);
  await syncCheck('FH-A35-uygula');return r;
 });
};
