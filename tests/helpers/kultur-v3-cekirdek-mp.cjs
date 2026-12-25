'use strict';
/* KÜLTÜR-V3-ÇEKİRDEK — MP8_SCEN=KV: host + B + C gerçek STARS misafir arayüzü, yerel üretim relay'i (MP8_KV500=1 → 500 / 16).
   KV1 lobi ayarı herkese görünür, dünyada açık; KV2 B gerçek dokunuşla I0 alır, ekran ayna kurulumlarında korunur, C hiçbir şey görmez;
   KV3 yetki: bayat rev, uygulanmamış düğüm, başkasının gemisi, aynı cid; KV4 zincir: Modül, etüt, habitat misafirin gerçek düğmeleriyle; KV6 ağaç komutları (rezerv, inceleme) misafirin düğmeleriyle; KV5 kayıt → yeni oda.
   Puan ve iskele fikstürdür; zaman host motor adımıyla ilerler (doğal oyun sayılmaz). */
const assert=require('node:assert/strict');
module.exports=async({test,pg,metrics,shot,wait,tap,settle,syncCheck,sleep,origin,open,ctx,getCode,setCode,CANON,HOSTLIB,GUESTLIB,TIMERS})=>{
 const M=metrics.kv={},Hp=()=>pg.H,{B,C}=pg,ids=[await B.evaluate(()=>MP1Join.empireId),await C.evaluate(()=>MP1Join.empireId)],[b,c]=ids;
 const cmdx=async(n,x,cid0)=>{const p=pg[n],r=await p.evaluate(([c,cid])=>MP1Join.cmd(c,cid),[x,cid0]);if(!r.ok)return {status:'local',code:r.why};
  await wait(p,cid=>MP1Join.results.some(x=>x.cid===cid),r.cid,20000);return p.evaluate(cid=>{const x=MP1Join.results.filter(y=>y.cid===cid).at(-1);return {status:x.status,code:x.code||null,detail:x.detail||null,cid};},r.cid);};
 const adv=n=>Hp().evaluate(n=>{for(let i=0;i<n*2;i++){G.day+=.5;dailyTick(.5);structTick(.5);if(Math.floor(G.day/30)>Math.floor((G.day-.5)/30))cultureMonth();}MP1Host.host.publish();},n);
 const give=(id,k)=>Hp().evaluate(([id,k])=>{const s=cultureState(G.emps[id]);s.k+=k;s.in+=k;MP1Host.host.publish();},[id,k]);
 const H=x=>Hp().evaluate(new Function('b','return '+x),b);
 await Hp().evaluate(()=>{UI.closeModal();MP1Host.host.local({kind:'speed',value:0});});
 await test('KV1 · lobi ayarı dünyada açık; üç oyuncuda da kültür düğmesi ve üst çubuk hücresi var',async()=>{await settle('KV1');
  for(const p of [Hp(),B,C])assert.deepEqual(await p.evaluate(()=>{UI.refresh(true);return [G.cfg.culture,!document.getElementById('cultureBtn').classList.contains('hidden'),document.querySelectorAll('#resourceStrip [data-a="cultureOpen"]').length];}),[true,true,1]);});
 await test('KV2 · B gerçek dokunuşla I0 alır: host tek ödeme, ekran ve seçim ayna kurulumlarında korunur; C\'de iz yok',async()=>{
  await give(b,100);await settle('KV2-a');await tap(B,'#resourceStrip [data-a="cultureOpen"]');await tap(B,'.cuTab[data-x="insaat"]');await tap(B,'.cuNode[data-x="I0"]');await tap(B,'[data-a="cultureAsk"]');await shot(B,'kv2-onay');
  const k0=await H('G.emps[b].culture.k');await tap(B,'[data-a="cultureBuy"]');await wait(Hp(),b=>G.emps[b].culture.jobs.length===1,b);assert.equal(await H('G.emps[b].culture.k'),k0-40);
  await Hp().evaluate(()=>MP1Host.host.publish());await wait(B,()=>/Benimseniyor/.test(document.getElementById('cuDetail')?.innerText||''));assert.equal(await B.evaluate(()=>UI._culture.node+':'+UI._culture.tree),'I0:insaat');await shot(B,'kv2-benimseniyor');
  await adv(181);await wait(B,()=>/Benimsendi/.test(document.querySelector('.cuNode[data-x="I0"]')?.innerText||''));await B.evaluate(()=>UI.act('closeDiplo'));await syncCheck('KV2');
  const seen=await C.evaluate(()=>({own:G.emps[0].culture?.done?.length||0,others:G.emps.filter((e,i)=>i&&e.culture).length,raw:/"done":\["I0"\]/.test(JSON.stringify(MP6Stars.S.mirror))}));assert.deepEqual(seen,{own:0,others:0,raw:false});});
 await test('KV3 · yetki: bayat rev, uygulanmamış düğüm, başkasının gemisi reddedilir; aynı cid ikinci ödeme üretmez',async()=>{
  await give(b,400);const rev=await H('G.emps[b].culture.rev'),r={stale:await cmdx('B',{kind:'culture',node:'I1',rev:rev+3}),off:await cmdx('B',{kind:'culture',node:'D1',rev}),extra:await cmdx('B',{kind:'culture',node:'I1',rev,empire:c})};
  const f=await Hp().evaluate(b=>{const e=G.emps[b],s=G.sys[e.home];Object.assign(e.res,{min:5000,ala:5000,ene:5000});e.techs.t_habitat=true;s.built=s.built||{};s.built.montaj_iskelesi=b;let p=s.planets.find(p=>habitatSiteOk(e,s,p));if(!p){p=s.planets.find(p=>!p.col);p.t=Object.keys(PLANETS).find(t=>!['hab','ast'].includes(PLANETS[t].k));delete p.strategic;}if(!s.surv.includes(b))s.surv.push(b);
   const f=newFleet(e,s.id,[{c:'ins'}],'KV Usta');MP1Host.host.publish();return {f:f.id,s:s.id,p:p.i,ok:habitatSiteOk(e,s,p)};},b);assert.equal(f.ok,true);M.f=f;
  r.fleet=await cmdx('C',{kind:'cultureModule',fleet:f.f});for(const [k,v] of Object.entries(r))assert.notEqual(v.status,'ok',k);
  const k0=await H('G.emps[b].culture.k'),x=await cmdx('B',{kind:'culture',node:'I1',rev});assert.equal(x.status,'ok',JSON.stringify(x));await cmdx('B',{kind:'culture',node:'I1',rev},x.cid);assert.equal(await H('G.emps[b].culture.k'),k0-60);assert.equal(await H('G.emps[b].culture.jobs.length'),1);
  return r;});
 await test('KV4 · zincir misafirin gerçek düğmeleriyle: Modül, etüt, habitat; bedel bir kez, bildirim B\'de',async()=>{const {f,s,p}=M.f,id=s+':'+p;
  await adv(91);await Hp().evaluate(b=>{for(const id of ['IY0','IY1']){const s=cultureState(G.emps[b]);s.k+=200;s.in+=200;}},b);await settle('KV4-a');
  await B.evaluate(f=>{UI.closeModal();View.sel=G.fleets.find(x=>x.id===f);UI.tab('filo');UI.refresh(true);},f);const m0=await H('G.emps[b].res.min');await tap(B,'[data-a="cultureModule"]');await wait(Hp(),f=>G.fleets.find(x=>x.id===f).ships[0].mod===1,f);assert.equal(await H('G.emps[b].res.min'),m0-60);
  for(const n of ['IY0','IY1']){const x=await cmdx('B',{kind:'culture',node:n,rev:await H('G.emps[b].culture.rev')});assert.equal(x.status,'ok',n+JSON.stringify(x));await adv(181);}await settle('KV4-b');
  const open=()=>B.evaluate(([s,p])=>{UI.closeModal();View.selSys=G.sys[s];View.sel=null;UI.planetOpen=p;UI.tab('sistem');UI.refresh(true);},[s,p]);
  await open();await tap(B,'[data-a="cultureSurvey"][data-x="'+id+'"]');await wait(Hp(),b=>G.emps[b].culture.work.length===1,b);await settle('KV4-c');await open();await shot(B,'kv4-etut');await adv(31);await settle('KV4-d');
  await open();const r0=await H('[G.emps[b].res.min,G.emps[b].res.ala]');await tap(B,'[data-a="habitat"][data-x="'+id+'"]');await wait(Hp(),b=>G.emps[b].culture.work[0]?.t==='habitat',b);assert.deepEqual(await H('[G.emps[b].res.min,G.emps[b].res.ala]'),[r0[0]-280,r0[1]-70]);await adv(60);await settle('KV4-e');await open();await shot(B,'kv4-habitat');
  assert.ok(await B.evaluate(()=>/Etüt tamamlandı/.test(JSON.stringify(MP6Stars.S.mirror))));assert.ok(!await C.evaluate(()=>/Etüt tamamlandı|"mod":1/.test(JSON.stringify(MP6Stars.S.mirror))));await syncCheck('KV4');});
 await test('KV6 · ağaç komutları misafirin gerçek düğmeleriyle: rezerv ve inceleme; tek ödeme, aynı cid, yetki, C\'de iz yok',async()=>{
  const fx=await Hp().evaluate(([b,c])=>{const e=G.emps[b],o=G.emps[c],go=id=>{const n=CULTURE_BY_ID.get(id);for(const r of n.req)go(r);const s=cultureState(e);if(!s.done.includes(id)){s.in+=n.k;s.out+=n.k;s.done.push(id);}};for(const id of ['EF3','S1'])go(id);
   Object.assign(e.res,{min:5000,ala:5000,ene:5000,etk:500});const s=G.sys[e.home],h=G.sys[o.home];s.built={...s.built,aku:b,egitim_buro:b};G._structAt=-1;e.contact[c]=o.contact[b]=true;if(!h.surv.includes(b))h.surv.push(b);if(!h.seen.includes(b))h.seen.push(b);newFleet(e,h.id,[{c:'kor'}],'KV Gözcü');updateVision();MP1Host.host.publish();return {s:s.id,h:h.id,name:h.name,ene:e.res.ene};},[b,c]);
  await settle('KV6-a');await B.evaluate(()=>{UI.closeModal();UI.openCulture('EF3');});await tap(B,'[data-a="cultureOp"][data-x^="rezerv:"]');await wait(Hp(),b=>G.emps[b].culture.ops?.some(w=>w.t==='rezerv'),b);
  const v=await H('G.emps[b].culture.ops.find(w=>w.t==="rezerv").v');assert.equal(await H('G.emps[b].res.ene'),fx.ene-v);await Hp().evaluate(()=>MP1Host.host.publish());await wait(B,()=>/Rezerv/.test(document.querySelector('#cuDetail .cuJob')?.innerText||''));await shot(B,'kv6-rezerv');
  const e0=await H('G.emps[b].res.etk');await B.evaluate(()=>UI.openCulture('S1'));await tap(B,'[data-a="cultureOp"][data-x="incele:'+fx.h+'"]');await wait(Hp(),b=>G.emps[b].culture.ops.some(w=>w.t==='incele'),b);assert.equal(await H('G.emps[b].res.etk'),e0-15);await shot(B,'kv6-inceleme');
  const ene=await H('G.emps[b].res.ene'),x=await cmdx('B',{kind:'cultureOp',op:'rezerv_coz',args:[fx.s]});assert.equal(x.status,'ok');await cmdx('B',{kind:'cultureOp',op:'rezerv_coz',args:[fx.s]},x.cid);assert.equal(await H('G.emps[b].res.ene'),ene+v);
  for(const y of [{op:'rezerv',args:[fx.s,60]},{op:'aksat',args:[fx.s,'liman']}])assert.notEqual((await cmdx('C',{kind:'cultureOp',...y})).status,'ok');assert.notEqual((await cmdx('B',{kind:'cultureOp',op:'rezerv',args:[fx.s,60],empire:c})).status,'ok');
  assert.ok(!await C.evaluate(()=>/"t":"incele"|İnceleme/.test(JSON.stringify(MP6Stars.S.mirror))));await adv(61);await settle('KV6-b');assert.ok(await B.evaluate(()=>cultureOps(G.p,'kayit').length===1));await B.evaluate(()=>UI.act('closeDiplo'));await syncCheck('KV6');return fx;});
 await test('KV5 · kayıt → yeni oda: ilerleme ve yarım habitat işi birebir; iş yeni odada bir kez biter',async()=>{
  const before=await H('JSON.stringify(G.emps.map(e=>e.culture))');await Hp().evaluate(async()=>{MP1Host.lastSave=null;await MP1Host.mp4.saveNow('manual');});await wait(Hp(),()=>MP1Host.lastSave?.ok);await newRoom('KV-yeni-oda');
  assert.equal(await H('JSON.stringify(G.emps.map(e=>e.culture))'),before);assert.equal(await H('MP1Host.host.lobby.settings.culture'),true);const {s,p}=M.f;await adv(301);await settle('KV5');
  assert.deepEqual(await B.evaluate(([s,p])=>[G.sys[s].planets[p].hab,G.sys[s].planets[p].owner,G.emps[0].culture.work.length],[s,p]),[true,0,0]);await syncCheck('KV5');});
 async function newRoom(label){
  const oldCode=getCode();await ctx.H.close();
  const h=await open('H');pg.H=h;await h.addInitScript(TIMERS);await h.goto(origin.H+'/');
  await wait(h,()=>typeof setupGame==='function'&&document.getElementById('mp1Btn'));
  await tap(h,'#mp1Btn');await wait(h,()=>MP1Host.screen==='menu');
  await tap(h,'[data-m="saves"][data-mode="resume"]');await wait(h,()=>document.querySelector('#mp1 [data-save]'));
  await tap(h,'#mp1 [data-save] [data-m="resume"]');await wait(h,()=>document.getElementById('mp1Sheet'));
  await tap(h,'#mp1Sheet [data-m="sheetOk"]');await wait(h,()=>MP1Host.lobby?.phase==='resume');
  const code=await h.evaluate(()=>MP1Host.code);assert.notEqual(code,oldCode);setCode(code);
  await h.evaluate(CANON);await h.evaluate(HOSTLIB);
  for(const [i,n] of ['B','C'].entries()){const p=pg[n];await p.goto(origin[n]+'/mp/play?code='+code);
   await wait(p,()=>window.MP1Join&&(MP1Join.ws||document.getElementById('jName')));
   if(await p.evaluate(()=>!MP1Join.ws&&!!document.querySelector('[data-j="go"]')))await tap(p,'[data-j="go"]');
   await wait(p,e=>MP1Join.empireId===e,ids[i],40000);}
  await tap(h,'[data-m="resumeGo"]');await sleep(800);
  if(await h.evaluate(()=>!!document.getElementById('mp1Sheet')))await tap(h,'#mp1Sheet [data-m="sheetOk"]');
  await wait(h,()=>MP1Host.started&&MP1Host.host.lobby.phase==='ingame',undefined,40000);
  for(const n of ['B','C']){await wait(pg[n],()=>MP6Stars.S.started);await pg[n].evaluate(CANON+GUESTLIB);}
  await h.evaluate(()=>MP1Host.host.local({kind:'speed',value:0}));await syncCheck(label);
 }
 await B.evaluate(()=>{try{UI.closeModal();}catch{}});
};
