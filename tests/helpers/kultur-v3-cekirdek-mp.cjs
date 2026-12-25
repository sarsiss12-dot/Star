'use strict';
/* KÜLTÜR-V3-ÇEKİRDEK — MP8_SCEN=KV: host + B + C gerçek STARS misafir arayüzü, yerel üretim relay'i (MP8_KV500=1 → 500 / 16).
   KV1 lobi ayarı herkese görünür, dünyada açık; KV2 B gerçek dokunuşla I0 alır, ekran ayna kurulumlarında korunur, C hiçbir şey görmez;
   KV3 yetki: bayat rev, uygulanmamış düğüm, başkasının gemisi, aynı cid; KV4 zincir: Modül, etüt, habitat misafirin gerçek düğmeleriyle; KV6 ağaç komutları (rezerv, inceleme) misafirin düğmeleriyle; KV7 seçim kilidi: iki yolu dolu B ekranda ve emirde kapalı, C'nin aynı anda giden iki giriş emrinden biri kabul; KV5 kayıt → yeni oda.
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
  await give(b,400);const rev=await H('G.emps[b].culture.rev'),r={stale:await cmdx('B',{kind:'culture',node:'I1',rev:rev+3}),off:await cmdx('B',{kind:'culture',node:'DH3',rev}),extra:await cmdx('B',{kind:'culture',node:'I1',rev,empire:c})};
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
 await test('KV6 · ağaç komutları misafirlerin gerçek düğmeleriyle: B inceleme, C rezerv; tek ödeme, aynı cid, yetki, birbirinde iz yok',async()=>{
  const fx=await Hp().evaluate(([b,c])=>{const e=G.emps[b],o=G.emps[c],go=(e,id)=>{const n=CULTURE_BY_ID.get(id);for(const r of n.req)go(e,r);const s=cultureState(e);if(!s.done.includes(id)){s.in+=n.k;s.out+=n.k;s.done.push(id);}};go(e,'S1');go(o,'EF3');
   for(const x of [e,o])Object.assign(x.res,{min:5000,ala:5000,ene:5000,etk:500});const s=G.sys[e.home],h=G.sys[o.home];s.built={...s.built,egitim_buro:b};h.built={...h.built,aku:c};G._structAt=-1;e.contact[c]=o.contact[b]=true;if(!h.surv.includes(b))h.surv.push(b);if(!h.seen.includes(b))h.seen.push(b);newFleet(e,h.id,[{c:'kor'}],'KV Gözcü');updateVision();MP1Host.host.publish();return {s:s.id,h:h.id,ene:o.res.ene,etk:e.res.etk};},[b,c]);
  await settle('KV6-a');const R='rezerv:'+fx.h+':60',CH=x=>Hp().evaluate(new Function('c','return '+x),c);
  await C.evaluate(()=>{UI.closeModal();UI.openCulture('EF3');});await tap(C,'[data-a="cultureOp"][data-x="'+R+'"]');await wait(Hp(),c=>G.emps[c].culture.ops?.some(w=>w.t==='rezerv'),c);assert.equal(await CH('G.emps[c].res.ene'),fx.ene-60);await Hp().evaluate(()=>MP1Host.host.publish());await wait(C,()=>/Rezerv/.test(document.querySelector('#cuDetail .cuJob')?.innerText||''));await shot(C,'kv6-rezerv');
  await B.evaluate(()=>{UI.closeModal();UI.openCulture('S1');});await tap(B,'[data-a="cultureOp"][data-x="incele:'+fx.h+'"]');await wait(Hp(),b=>G.emps[b].culture.ops?.some(w=>w.t==='incele'),b);assert.equal(await H('G.emps[b].res.etk'),fx.etk-15);await shot(B,'kv6-inceleme');
  const x=await cmdx('C',{kind:'cultureOp',op:'rezerv_coz',args:[fx.h]});assert.equal(x.status,'ok');await cmdx('C',{kind:'cultureOp',op:'rezerv_coz',args:[fx.h]},x.cid);assert.equal(await CH('G.emps[c].res.ene'),fx.ene);
  for(const y of [{op:'rezerv',args:[fx.h,60]},{op:'aksat',args:[fx.h,'liman']},{op:'incele',args:[fx.h],empire:c}])assert.notEqual((await cmdx('B',{kind:'cultureOp',...y})).status,'ok',y.op);
  assert.ok(!await C.evaluate(()=>/"t":"incele"|İnceleme/.test(JSON.stringify(MP6Stars.S.mirror))));await adv(61);await settle('KV6-b');assert.ok(await B.evaluate(()=>cultureOps(G.p,'kayit').length===1));for(const p of [B,C])await p.evaluate(()=>UI.act('closeDiplo'));await syncCheck('KV6');return fx;});
 await test('KV7 · seçim kilidi: B üçüncü yolu ve kardeş dalı ekranda kapalı görür, emirle de alamaz; C\'nin aynı anda giden iki yol emrinden biri kabul',async()=>{
  await give(b,900);await give(c,900);await settle('KV7-a');const see=i=>Hp().evaluate(i=>JSON.stringify([G.emps[i].culture,RND_STATE]),i),o={};
  await B.evaluate(()=>{UI.closeModal();UI.openCulture();});assert.equal(await B.locator('.cuTab[data-shut]').count(),4);
  for(const [t,id,re] of [['bilim','B0',/Kalıcı kapalı: iki ana yolun (İnşaat ve İstihbarat|İstihbarat ve İnşaat)/],['insaat','IM0',/Kalıcı kapalı: bu yolda Yörünge Yerleşimleri/]]){await tap(B,'.cuTab[data-x="'+t+'"]');await tap(B,'.cuNode[data-x="'+id+'"]');assert.match(await B.evaluate(()=>document.getElementById('cuDetail').innerText),re);assert.equal(await B.locator('[data-a="cultureAsk"],[data-a="cultureBuy"]').count(),0);await shot(B,'kv7-'+id);
   const k=await see(b),x=await cmdx('B',{kind:'culture',node:id,rev:await H('G.emps[b].culture.rev')});assert.notEqual(x.status,'ok');assert.match(JSON.stringify(x.detail),/Kalıcı kapalı/);assert.equal(await see(b),k);o[id]=x.detail;}
  const rev=await Hp().evaluate(c=>G.emps[c].culture.rev,c),k0=await Hp().evaluate(c=>G.emps[c].culture.k,c),two=await Promise.all(['A0','B0'].map(node=>cmdx('C',{kind:'culture',node,rev})));assert.deepEqual(two.map(x=>x.status==='ok').sort(),[false,true],JSON.stringify(two));
  const st=await Hp().evaluate(c=>({k:G.emps[c].culture.k,jobs:G.emps[c].culture.jobs.map(j=>j.id),yol:culturePaths(G.emps[c]).trees.length,kayit:cultureEnvelopeIssue(JSON.parse(serialize()))}),c);assert.equal(st.k,k0-40);assert.equal(st.jobs.length,1);assert.equal(st.yol,2);assert.equal(st.kayit,null);
  await Hp().evaluate(()=>MP1Host.host.publish());await C.evaluate(()=>{UI.closeModal();UI.openCulture();});await wait(C,()=>document.querySelectorAll('.cuTab[data-shut]').length===4);for(const p of [B,C])await p.evaluate(()=>UI.act('closeDiplo'));await syncCheck('KV7');return {...o,...st};});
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
