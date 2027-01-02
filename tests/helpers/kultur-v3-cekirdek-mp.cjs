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
 await test('KV8 · AĞAÇLAR-3 misafir düğmeleriyle: B üçlü saldırmazlık önerir, C ve host kendi kutusundan onaylar; ajan planı doğru devlete gider; C warp seferi ve B sessiz filosu ötekinde iz bırakmaz',async()=>{
  const fx=await Hp().evaluate(([b,c])=>{const go=(e,...ids)=>{delete e.culture;const s=cultureState(e),add=id=>{const n=CULTURE_BY_ID.get(id);for(const r of n.req)add(r);if(!s.done.includes(id)){s.done.push(id);s.in+=n.k;s.out+=n.k;}};for(const id of ids)add(id);};
   const [h,x,y]=[G.p,G.emps[b],G.emps[c]];go(x,'DH1','SM0');for(const f of G.fleets.filter(f=>[b,c].includes(f.e)))if(f.mv||f.path.length){f.sys=f.sys>=0?f.sys:f.mv.from;f.mv=null;f.path=[];}
   for(const p of [h,x,y]){Object.assign(p.res,{min:5000,ala:5000,ene:5000,etk:500});for(const q of [h,x,y])if(p!==q){p.contact[q.id]=true;p.rel[q.id]=60;delete p.nap?.[q.id];delete p.ally?.[q.id];}}
   x.spy={...x.spy,[c]:{cd:0}};x.intel={...x.intel,[c]:2};const e=cultureEnvelopeIssue(JSON.parse(serialize()));MP1Host.host.publish();return {env:e,names:[h.name,x.name,y.name],q:cultureOpQuote(x,'ag_plan',[c]),g:cultureOpQuote(x,'gundem',['nap',0,c])};},[b,c]);
  assert.equal(fx.env,null);assert.equal(fx.g.ok,true,JSON.stringify(fx.g));await settle('KV8-a');
  const loc=(p,x)=>p.evaluate(x=>MP1Join.empireId===x?0:x===0?MP1Join.empireId:x,x);
  await B.evaluate(()=>{UI.closeModal();UI.openCulture('D1');});const g=B.locator('.cuOp[data-op="gundem"]');await g.waitFor();
  const lc=await loc(B,c),lh=await loc(B,0);
  const gi=await B.evaluate(()=>CULTURE_OPS.gundem.groups(G.p).findIndex(x=>x[1][0]==='nap'));await tap(B,'[data-a="cultureGroup"][data-x="gundem:'+gi+'"]');
  for(const x of [lc,lh])await tap(B,'[data-a="culturePick"][data-x="gundem|'+x+'"]');const goX=await B.locator('.cuOp[data-op="gundem"] [data-a="cultureOp"]').getAttribute('data-x');assert.deepEqual(goX.split(':').slice(2).map(Number).sort(),[lc,lh].sort());
  await tap(B,'[data-a="cultureOp"][data-x="'+goX+'"]');await wait(Hp(),b=>cultureAsks(G.p).some(q=>q.by===b),b);await shot(B,'kv8-oneri');
  const asks=await Hp().evaluate(c=>[cultureAsks(G.p).length,cultureAsks(G.emps[c]).length],c);assert.deepEqual(asks,[1,1]);await settle('KV8-b');
  const text=await C.evaluate(()=>{UI.closeModal();UI.openCulture();return document.querySelector('#cuDetail .cuIn').innerText;});for(const n of fx.names)assert.ok(text.includes(n),n+' ← '+text);await shot(C,'kv8-kutu');
  await tap(C,'#cuDetail [data-x^="yanit:"][data-x$=":1"]');await wait(Hp(),c=>!cultureAsks(G.emps[c]).length,c);assert.equal(await H('!!G.emps[b].nap?.[0]'),false);
  await Hp().evaluate(()=>{UI.closeModal();UI.openCulture();});await tap(Hp(),'#cuDetail [data-x^="yanit:"][data-x$=":1"]');await adv(1);
  assert.deepEqual(await Hp().evaluate(([b,c])=>[[0,b],[0,c],[b,c]].map(([x,y])=>!!G.emps[x].nap?.[y]&&!!G.emps[y].nap?.[x]),[b,c]),[true,true,true]);await Hp().evaluate(()=>UI.act('closeDiplo'));
  await settle('KV8-c');await B.evaluate(()=>{UI.closeModal();UI.openCulture('SM0');});await tap(B,'[data-a="cultureOp"][data-x="ag_plan:'+lc+'"]');await wait(Hp(),b=>cultureOps(G.emps[b],'ag_plan').length===1,b);assert.equal(await H("cultureOps(G.emps[b],'ag_plan')[0].e"),c);
  await adv(1);await settle('KV8-d');assert.match(await B.evaluate(()=>{UI.openCulture('SM0');return document.querySelector('#cuDetail .cuJob').innerText;}),new RegExp(fx.names[2]));assert.ok(!await C.evaluate(()=>/ag_plan/.test(JSON.stringify(MP6Stars.S.mirror))));
  /* warp + sessiz filo */
  const w=await Hp().evaluate(([b,c])=>{const go=(e,...ids)=>{delete e.culture;const s=cultureState(e),add=id=>{const n=CULTURE_BY_ID.get(id);for(const r of n.req)add(r);if(!s.done.includes(id)){s.done.push(id);s.in+=n.k;s.out+=n.k;}};for(const id of ids)add(id);};
   const x=G.emps[b],y=G.emps[c],h=G.sys[y.home];go(y,'BB0');y.techs.f_sensor=1;h.built={...h.built,nav_merkez:c};G._structAt=-1;cultureOpAdd(y,{t:'warp_tek',k:'warp'});const f=newFleet(y,h.id,[{c:'kor'}],'KV Warp'),U=cultureWarpUnit(y);
   const t=G.sys.filter(s=>s!==h&&dist(s,h)<=2*U&&canEnter(y,s)&&!h.lanes.includes(s.id)).sort((a,b)=>dist(a,h)-dist(b,h))[0];newFleet(y,t.id,[{c:'bil'}],'KV Göz');
   go(x,'SH0');const own=new Set(G.sys.filter(s=>s.owner===c).map(s=>s.id)),at=G.sys.find(s=>s.owner<0&&!s.nebulaS&&s!==t&&!own.has(s.id)&&!G.fleets.some(q=>q.e===c&&q.sys>=0&&cultureHops(q.sys,s.id,2))&&![...own].some(o=>cultureHops(o,s.id,2)));
   const z=newFleet(x,at.id,[{c:'szm'}],'KV Gölge');if(!at.surv.includes(b))at.surv.push(b);updateVision();MP1Host.host.publish();return {f:f.id,t:t.id,z:z.id,at:at.id,env:cultureEnvelopeIssue(JSON.parse(serialize())),why:cultureOpQuote(y,'warp',[f.id,0,t.id])};},[b,c]);assert.equal(w.env,null);assert.equal(w.why.ok,true,JSON.stringify(w.why));await settle('KV8-e');
  await C.evaluate(()=>{UI.closeModal();UI.openCulture('BB0');});const gx=await C.evaluate(f=>{const e=[...document.querySelectorAll('.cuOp[data-op="warp"] [data-a="cultureGroup"]')].find(e=>/KV Warp/.test(e.innerText));return e?e.dataset.x:null;},w.f);if(gx)await tap(C,'.cuOp[data-op="warp"] [data-x="'+gx+'"]');
  await tap(C,'[data-a="cultureOp"][data-x="warp:'+w.f+':0:'+w.t+'"]');await wait(Hp(),f=>G.fleets.find(x=>x.id===f).mv?.warp>0,w.f);await adv(1);await settle('KV8-f');await shot(C,'kv8-warp');
  assert.equal(await C.evaluate(f=>fleetStatus(G.fleets.find(x=>x.id===f)).t.startsWith('WARP'),w.f),true);assert.ok(!await B.evaluate(f=>MP6Stars.S.mirror.fl.some(x=>x.id===f&&x.mv&&x.mv.from!==x.mv.to),w.f));
  await B.evaluate(()=>{UI.closeModal();UI.openCulture('SH0');});await tap(B,'[data-a="cultureOp"][data-x="sessiz:'+w.z+'"]');await wait(Hp(),z=>cultureSilent(G.fleets.find(f=>f.id===z)),w.z);await adv(1);await settle('KV8-g');
  assert.deepEqual([await B.evaluate(z=>G.fleets.some(f=>f.id===z),w.z),await C.evaluate(z=>G.fleets.some(f=>f.id===z)||/KV Gölge|"sessiz"/.test(JSON.stringify(MP6Stars.S.mirror)),w.z)],[true,false]);
  for(const p of [B,C])await p.evaluate(()=>UI.act('closeDiplo'));await syncCheck('KV8');return {oneri:goX,hedef:c,gor:lc};});
 async function newRoom(label){
  const oldCode=getCode();await ctx.H.close();
  const h=await open('H');pg.H=h;await h.addInitScript(TIMERS);await h.goto(origin.H+'/');
  await wait(h,()=>typeof setupGame==='function'&&document.getElementById('mp1Btn'));
  await tap(h,'#mp1Btn');await wait(h,()=>MP1Host.screen==='menu');
  await tap(h,'[data-m="saves"][data-mode="resume"]');await wait(h,()=>document.querySelector('#mp1 [data-save]'));
  await tap(h,'#mp1 [data-save] [data-m="resume"]');await wait(h,()=>document.getElementById('mp1Sheet'));
  await tap(h,'#mp1Sheet [data-m="sheetOk"]');await wait(h,()=>MP1Host.lobby?.phase==='resume').catch(async e=>{throw Error(label+' kayıt açılmadı: '+await h.evaluate(()=>JSON.stringify([typeof saveLoadReject==='function'?saveLoadReject():null,document.getElementById('mp1')?.innerText.slice(0,500),document.getElementById('mp1Sheet')?.innerText.slice(0,400)])));});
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
 if(process.env.MP8_KV_SUPPLY==='1')await test('KV9 · misafir aylık tedarik önerir, yalnız liman sahibi onaylar, konvoylar tek teslim edilir',async()=>{
  const fx=await Hp().evaluate(b=>{
   const e=G.emps[b],o=G.p,source=e.home,target=o.home;
   G.sys[target].x=G.sys[source].x+90;G.sys[target].y=G.sys[source].y;
   delete e.culture;const st=cultureState(e);
   for(const id of ['E0','E1','ET0','ET2']){st.done.push(id);st.in+=CULTURE_BY_ID.get(id).k;st.out+=CULTURE_BY_ID.get(id).k;}
   for(const x of [e,o]){
    const own=G.sys[x.home];own.planets.find(p=>p.owner===x.id&&p.col).col.b.liman=6;own.cr=0;
    Object.assign(x.res,{min:5000,yiy:5000,etk:500});
   }
   e.inc.yiy=-40;e.inc.min=120;o.inc.yiy=100;o.inc.min=-22;
   for(const [x,y] of [[e,o],[o,e]]){
    (x.contact||(x.contact={}))[y.id]=true;delete x.pact?.[y.id];(x.war||(x.war={}))[y.id]=false;   /* KALİTE.1: genel ticaret anlaşması yok, yalnız liman imtiyazı */
    (x.intel||(x.intel={}))[y.id]=2;const s=G.sys[y.home];if(!s.seen.includes(x.id))s.seen.push(x.id);
    if(!s.lanes.includes(x.home))s.lanes.push(x.home);
   }
   Commerce.memoReset();const f=newFleet(e,target,[{c:'tem',h:1}],'KV Temsil');
   const offer=cultureCommand(e,'temsil',[f.id,source,10]);if(!offer.ok)throw Error(offer.why);
   const q=cultureAsks(o).find(a=>a.by===b);cultureCommand(o,'yanit',[b,q.u,1]);updateVision();MP1Host.host.publish();
   const k=cultureOps(e,'kira')[0],row=cultureSupplyRows(e,[k.u])[0],args=[k.u,...row[1]];
   return {args,source,target,quote:cultureOpQuote(e,'tedarik_agi',args),base:[e.res.min,e.res.yiy,o.res.min,o.res.yiy],n:G.commerce?.contracts.length||0};
  },b);
  assert.equal(fx.quote.ok,true,JSON.stringify(fx));await settle('KV9-a');
  await B.evaluate(()=>{UI.closeModal();UI.openCulture('ET2');});
  await shot(B,'kv9-tedarik');
  const state=await B.evaluate(([source,target])=>({buttons:[...document.querySelectorAll('#cuDetail [data-x^="tedarik_agi:"]')].map(b=>b.dataset.x),
   net:MP6Stars.S.mirror.emps[0].inc,cap:Commerce.volume(G.p,source,target)}),[fx.source,fx.target]);
  // Ayna, yabancı koloninin tam kapasitesini açıklamaz. Görünen kapasiteyle sunulan aynı hat/mal çiftini kullan.
  const prefix='tedarik_agi:'+fx.args.slice(0,4).join(':')+':',key=state.buttons.find(x=>x.startsWith(prefix));
  assert.ok(key,JSON.stringify({host:fx.args,guest:state}));
  const amounts=key.split(':').slice(-2).map(Number);
  assert.ok(amounts.every((v,i)=>v>0&&v<=fx.args[4+i]));
  await tap(B,'#cuDetail [data-x="'+key+'"]');
  await wait(Hp(),b=>cultureAsks(G.p).some(w=>w.by===b&&w.n==='Aylık Tedarik Öner'),b);
  await settle('KV9-b');assert.equal(await H('G.commerce?.contracts.length||0'),fx.n);
  assert.equal(await C.evaluate(()=>cultureAsks(G.p).some(w=>w.n==='Aylık Tedarik Öner')),false);
  const u=await H('cultureAsks(G.p).find(w=>w.by===b&&w.n==="Aylık Tedarik Öner").u');
  const localB=await C.evaluate(name=>G.emps.find(e=>e.name===name)?.id,await H('G.emps[b].name'));
  assert.notEqual((await cmdx('C',{kind:'cultureOp',op:'yanit',args:[localB??0,u,1]})).status,'ok');
  await Hp().evaluate(()=>{UI.closeModal();UI.openCulture();});
  await tap(Hp(),'#cuDetail [data-x="yanit:'+b+':'+u+':1"]');
  await wait(Hp(),n=>(G.commerce?.contracts.length||0)===n+1,fx.n);
  assert.deepEqual(await H('[G.emps[b].res.min,G.emps[b].res.yiy,G.p.res.min,G.p.res.yiy]'),fx.base);
  const cId=await H('G.commerce.contracts.at(-1).id');
  const v=await Hp().evaluate(id=>{
   const c=G.commerce.contracts.find(c=>c.id===id);
   for(let i=0;i<30&&!c.lastDelivery;i++){G.day++;Commerce.tick(1);}
   for(let i=0;i<10;i++){G.day++;Commerce.tick(1);}
   MP1Host.host.publish();return {legs:c.legs,delivered:c.delivered,ids:G.commerce.convoys.filter(v=>v.contract===id&&v.status==='delivered').map(v=>v.id)};
  },cId);
  assert.equal(new Set(v.ids).size,2);assert.deepEqual(v.legs.map(l=>l.v),[amounts[1],amounts[0]]);
  for(const l of v.legs)assert.equal(v.delivered[l.r],l.v);
  M.supply={hostArgs:fx.args,chosen:amounts,deliveries:v};
  await settle('KV9-c');await syncCheck('KV9');return v;
 });
 if(process.env.MP8_KV_SUPPLY==='1')await test('KV10 · üç insanlı aracılık: B önerir, host satıcı ve C alıcı kendi ekranında onaylar; anlaşma yok; mal depodan geçer, bir kez teslim edilir',async()=>{
  const fx=await Hp().evaluate(([b,c])=>{
   const e=G.emps[b],o=G.p,z=G.emps[c],h=G.sys[e.home],t=G.sys[z.home],st=cultureState(e);st.done.push('ET1');st.in+=CULTURE_BY_ID.get('ET1').k;st.out+=CULTURE_BY_ID.get('ET1').k;
   for(const x of [e,o,z]){const s=G.sys[x.home];s.planets.find(p=>p.owner===x.id&&p.col).col.b.liman=6;s.cr=0;Object.assign(x.res,{min:5000,ene:5000,yiy:5000,ala:5000,tuk:5000,etk:500});x.war={};x.embargo={};for(const y of [e,o,z])delete x.pact?.[y.id];}
   for(const [x,y] of [[e,z],[z,e]]){(x.contact||(x.contact={}))[y.id]=true;const s=G.sys[y.home];if(!s.seen.includes(x.id))s.seen.push(x.id);if(!s.lanes.includes(x.home))s.lanes=[...s.lanes,x.home];}
   t.x=h.x-90;t.y=h.y;delete e.culture.ops;for(const k of G.commerce?.contracts||[])if(!Commerce.closed(k))Commerce.cancel(k.id,e);Commerce.memoReset();
   const yes=x=>{const q=cultureAsks(x).find(a=>a.by===b),r=cultureCommand(x,'yanit',[b,q.u,1]);if(!r.ok)throw Error(r.why);},must=(op,a)=>{const r=cultureCommand(e,op,a);if(!r.ok)throw Error(op+' '+r.why);};
   for(const x of [o,z]){must('temsil',[newFleet(e,x.home,[{c:'tem',h:1}],'KV Temsil').id,e.home,5]);yes(x);}
   const u=cultureOps(e,'kira').map(w=>w.u);must('heyet',[cultureOps(e,'kira').find(w=>w.e===o.id).u]);yes(o);updateVision();MP1Host.host.publish();return {env:cultureEnvelopeIssue(JSON.parse(serialize()))};
  },[b,c]);
  assert.equal(fx.env,null);await settle('KV10-a');await B.evaluate(()=>{UI.closeModal();UI.openCulture('ET1');});
  const [pick,gi]=await B.evaluate(()=>{const l=CULTURE_OPS.araci_oner.groups(G.p),g=l.find(x=>x[1][2]==='yiy'&&cultureLease(G.p,x[1][0]).o);return ['araci_oner:'+g[1].concat(CULTURE_OPS.araci_oner.opts(G.p,g[1])[0][1]).join(':'),l.indexOf(g)];});await tap(B,'#cuDetail [data-a="cultureGroup"][data-x="araci_oner:'+gi+'"]');
  await shot(B,'kv10-merkez');const sel='#cuDetail [data-x="'+pick+'"]';
  await tap(B,sel);
  const row=pick.split(':').slice(1),v=+row[3],pay=+row[5];await wait(Hp(),b=>cultureOps(G.emps[b],'araci_oner').length===1,b);await settle('KV10-b');
  const u=await H("cultureOps(G.emps[b],'araci_oner')[0].u");await C.evaluate(()=>{UI.closeModal();UI.openCulture();});await shot(C,'kv10-alici');
  const seen=await C.evaluate(()=>document.querySelector('#cuDetail').innerText);assert.ok(seen.includes(pay+' Enerji öder'),seen.slice(0,300));assert.ok(!seen.includes(row[4]+' Enerji al'));
  await tap(C,'#cuDetail [data-x^="yanit:"][data-x$=":'+u+':1"]');await wait(Hp(),b=>cultureOps(G.emps[b],'araci_oner')[0]?.q.filter(q=>q===1).length===1,b);assert.equal(await H("cultureOps(G.emps[b],'araci').length"),0);
  await Hp().evaluate(()=>{UI.closeModal();UI.openCulture();});await tap(Hp(),'#cuDetail [data-x="yanit:'+b+':'+u+':1"]');await wait(Hp(),b=>cultureOps(G.emps[b],'araci').length===1,b);
  const r=await Hp().evaluate(([b,c])=>{const e=G.emps[b],z=G.emps[c],y0=z.res.yiy,w=cultureOps(e,'araci')[0];let depo=0,erken=false;
   for(let i=0;i<90&&!G.commerce.convoys.some(v=>v.status==='delivered'&&v.e===b&&v.to===c&&v.r==='yiy');i++){G.day++;Commerce.tick(1);cultureTick(1);depo=Math.max(depo,w.d);if(w.x!==undefined&&!G.commerce.convoys.some(v=>v.contract!==w.x&&v.status==='delivered'&&v.to===b&&v.r==='yiy'))erken=true;}
   MP1Host.host.publish();return {al:z.res.yiy-y0,depo,erken,env:cultureEnvelopeIssue(JSON.parse(serialize()))};},[b,c]);
  assert.deepEqual([r.al,r.erken,r.env],[v,false,null]);assert.ok(r.depo>=v);await settle('KV10-c');
  await C.evaluate(()=>{UI.closeModal();UI.openCulture();});assert.match(await C.evaluate(()=>document.querySelector('#cuDetail').innerText),/aracılık/i);await shot(C,'kv10-cekil');
  for(const p of [B,C,Hp()])await p.evaluate(()=>{UI.closeModal();UI.act('closeDiplo');});await syncCheck('KV10');return {row,...r};
 });
 if(process.env.MP8_KV_HD==='1')await test('KV11 · Boyutsal Sevkiyat: misafir B gerçek dokunuşla seçer, misafir C onaylar; yolda kopma ve yeni oda sonrası tek teslim; sahte emir iz bırakmaz',async()=>{
  const fx=await Hp().evaluate(([b,c])=>{
   const e=G.emps[b],z=G.emps[c],h=G.sys[e.home],t=G.sys[z.home];delete e.culture;const st=cultureState(e),go=id=>{const n=CULTURE_BY_ID.get(id);for(const r of n.req)go(r);if(!st.done.includes(id)){st.done.push(id);st.in+=n.k;st.out+=n.k;}};go('BB2');cultureOpAdd(e,{t:'warp_tek',k:'warp'});h.built={...h.built,nav_merkez:b};G._structAt=-1;
   for(const [x,y] of [[e,z],[z,e]]){const s=G.sys[x.home];s.planets.find(p=>p.owner===x.id&&p.col).col.b.liman=6;s.cr=0;Object.assign(x.res,{min:5000,ene:5000,yiy:5000,ala:5000,tuk:5000,etk:500});x.war={};x.embargo={};x.pact={};(x.contact||(x.contact={}))[y.id]=true;(x.intel||(x.intel={}))[y.id]=2;if(!s.seen.includes(y.id))s.seen.push(y.id);}
   for(const s of G.sys)s.lanes=s===t?[]:s.lanes.filter(i=>i!==t.id);_cultureD.delete(G.sys);t.x=h.x+1.8*cultureWarpUnit(e);t.y=h.y;G.fleets=G.fleets.filter(f=>!G.emps[f.e]?.wild);   /* fikstür: hat yakınındaki korsan yok (yağma ayrıca Node'da ölçülür) */
   Commerce.memoReset();updateVision();MP1Host.host.publish();return {env:cultureEnvelopeIssue(JSON.parse(serialize())),h:h.id,t:t.id,ad:z.name,base:[e.res.min,e.res.ene,z.res.min]};},[b,c]);
  assert.equal(fx.env,null);await settle('KV11-a');
  const lc=await B.evaluate(n=>G.emps.find(e=>e.name===n)?.id,fx.ad);
  await B.evaluate(c=>{UI.closeModal();UI.openDeal(c);UI.deal.give=[{t:'cargo',r:'min',v:20}];UI.deal.want=[];UI.deal.ports={};UI.deal.cargoMode=true;UI.drawDeal();},lc);
  await tap(B,'.hdBox [data-a="hdOn"]');await wait(B,()=>['ok','blocked'].includes(document.querySelector('.hdBox')?.dataset.state));const kutu=await B.evaluate(()=>[document.querySelector('.hdBox').dataset.state,document.querySelector('.hdBox').innerText]);assert.equal(kutu[0],'ok',kutu[1]);assert.match(kutu[1],/1,8 \/ 2 D/);
  await B.evaluate(()=>document.querySelector('.hdBox').scrollIntoView({block:'center'}));await shot(B,'kv11-masa');await tap(B,'.hdBox [data-a="hdOn"]');await wait(B,()=>document.querySelector('.hdBox')?.dataset.state==='on');
  await tap(B,'[data-a="dealSend"]');const ara=()=>Hp().evaluate(([b,c])=>MP1Host.host.dip.offers.filter(o=>o.status==='pending'&&o.from===b&&o.to===c&&o.give[0]?.dim).map(o=>o.id),[b,c]);
  await wait(Hp(),([b,c])=>MP1Host.host.dip.offers.some(o=>o.status==='pending'&&o.from===b&&o.to===c&&o.give[0]?.dim===true),[b,c]);const [oid]=await ara();await settle('KV11-b');
  const kotu={};for(const [k,n,x] of [['bedel','B',{kind:'offer',to:c,give:[{t:'cargo',r:'min',v:5,source:fx.h,target:fx.t,dim:true,fuel:0}],want:[]}],['liman','B',{kind:'offer',to:c,give:[{t:'cargo',r:'min',v:5,source:fx.t,target:fx.h,dim:true}],want:[]}],['kilit','C',{kind:'offer',to:b,give:[{t:'cargo',r:'min',v:5,source:fx.t,target:fx.h,dim:true}],want:[]}],['yuk','B',{kind:'offer',to:c,give:[{t:'cargo',r:'min',v:900,source:fx.h,target:fx.t,dim:true}],want:[]}],['onay','B',{kind:'respond',offer:oid,action:'accept'}]]){const r=await cmdx(n,x);assert.notEqual(r.status,'ok',k);kotu[k]=r.code;}
  assert.equal((await ara()).length,1);await wait(C,()=>/Boyutsal Sevkiyat/.test(JSON.stringify((G.inbox||[]).concat(MP6Stars.S.view?.dip?.offers||[]))+document.body.innerText)||(MP1Join.view?.dip?.offers||[]).some(o=>o.give?.[0]?.dim),undefined,20000);
  const k=await cmdx('C',{kind:'respond',offer:oid,action:'accept'});assert.equal(k.status,'ok',JSON.stringify(k));
  const yol=await Hp().evaluate(()=>{for(let i=0;i<12;i++){G.day++;Commerce.tick(1);cultureTick(1);}MP1Host.host.publish();const v=G.commerce.convoys.filter(v=>v.dim).at(-1);return v&&{id:v.id,dim:v.dim,t:v.t,fuel:v.fuel};});assert.ok(yol?.t>0,JSON.stringify(yol));await settle('KV11-c');
  assert.equal(await B.evaluate(id=>G.commerce.convoys.find(v=>v.id===id)?.dim>0,yol.id),true);await B.evaluate(id=>{for(let i=0;i<4&&!document.getElementById('modal').classList.contains('hidden');i++)UI.closeModal();UI.act('closeDiplo');const v=G.commerce.convoys.find(v=>v.id===id);View.cam.x=v.x;View.cam.y=v.y;View.cam.z=1;},yol.id);await sleep(500);await shot(B,'kv11-harita');
  await B.context().setOffline(true);await sleep(1200);await Hp().evaluate(()=>{for(let i=0;i<4;i++){G.day++;Commerce.tick(1);cultureTick(1);}MP1Host.host.publish();});await B.context().setOffline(false);await wait(B,()=>MP1Join.ws?.readyState===1&&MP1Join.hostOnline,undefined,40000);await syncCheck('KV11-kopma');
  await Hp().evaluate(async()=>{MP1Host.lastSave=null;await MP1Host.mp4.saveNow('manual');});await wait(Hp(),()=>MP1Host.lastSave?.ok);const once=await H('JSON.stringify(G.commerce)');await newRoom('KV11-yeni-oda');assert.equal(await H('JSON.stringify(G.commerce)'),once);
  const son=await Hp().evaluate(([b,c,id])=>{for(let i=0;i<30;i++){G.day++;Commerce.tick(1);cultureTick(1);}MP1Host.host.publish();const v=G.commerce.convoys.find(v=>v.id===id);return {st:v.status,neden:v.reason,t:v.t,dim:v.dim,n:G.commerce.convoys.filter(v=>v.fuel).length,res:[G.emps[b].res.min,G.emps[b].res.ene,G.emps[c].res.min]};},[b,c,yol.id]);
  assert.equal(son.st,'delivered',JSON.stringify(son));assert.equal(son.n,1);assert.deepEqual(son.res.map((x,i)=>Math.round((x-fx.base[i])*1e6)/1e6),[-20,-yol.fuel,20]);await syncCheck('KV11');M.hd={yol,son,kotu};return {yol,kotu};
 });
 if(process.env.MP8_KV_PT==='1')await test('KV12 · kalıcı portal: B gerçek dokunuşla hazırlar, C uyarıyı görür; açılınca kültürsüz C gerçek düğmeyle geçer; yolda kopma ve yeni odada tek tüketim / tek varış; sahte emir iz bırakmaz',async()=>{
  const fx=await Hp().evaluate(([b,c])=>{UI.setSpeed(0);G.cfg.randomEvents=false;
   const e=G.emps[b],z=G.emps[c],h=G.sys[e.home];delete e.culture;const st=cultureState(e),go=id=>{const n=CULTURE_BY_ID.get(id);for(const r of n.req)go(r);if(!st.done.includes(id)){st.done.push(id);st.in+=n.k;st.out+=n.k;}};go('BB4');cultureOpAdd(e,{t:'warp_tek',k:'warp'});h.cr=0;G.fleets=G.fleets.filter(f=>!G.emps[f.e]?.wild);
   if(!h.seen.includes(c))h.seen.push(c);const far=G.sys.filter(s=>s.owner<0&&claimOf(s)<0&&!s.nest&&!s.ruin&&!s.cr).sort((x,y)=>dist(h,y)-dist(h,x))[0];for(const i of [b,c])if(!far.seen.includes(i))far.seen.push(i);
   const p=newFleet(e,h.id,[{c:'por',h:1}],'KV Portal'),p2=newFleet(e,h.id,[{c:'por',h:1}],'KV Yedek'),k=newFleet(z,h.id,[{c:'ins',h:1}],'KV Yolcu');updateVision();MP1Host.host.publish();
   return {env:cultureEnvelopeIssue(JSON.parse(serialize())),h:h.id,x:far.id,p:p.id,p2:p2.id,k:k.id,n:G.sys.length,D:Math.round(dist(h,far)/cultureWarpUnit(e)*10)/10,done:z.culture?.done?.includes('BB4')||false};},[b,c]);assert.equal(fx.env,null);assert.equal(fx.done,false);await settle('KV12-a');
  const two=p=>p.evaluate(([a,b])=>{const p=G.sys[a],q=G.sys[b];View.cam.z=Math.min(1,Math.min(View.vw*.35/Math.max(1,Math.abs(p.x-q.x)),View.vh*.28/Math.max(1,Math.abs(p.y-q.y))));View.cam.x=(p.x+q.x)/2;View.cam.y=(p.y+q.y)/2;},[fx.h,fx.x]);
  const sec=(p,id)=>p.evaluate(id=>{UI.closeModal();UI.act('closeDiplo');View.selSys=null;View.sel=G.fleets.find(f=>f.id===id);UI.tab('filo');UI.refresh(true);},id);
  await sec(B,fx.p);await tap(B,'[data-a="portalPick"]');await two(B);await B.evaluate(x=>{const p=View.w2s(G.sys[x].x,G.sys[x].y);if(p.x<140||p.y<110||p.x>View.vw-60||p.y>View.vh-90){View.cam.x=G.sys[x].x;View.cam.y=G.sys[x].y;}},fx.x);   /* 500 sistemde iki uç ekrana sığmaz: oyuncunun haritayı çıkışa kaydırması */
  await sleep(400);const at=await B.evaluate(x=>{const c=View.g.canvas.getBoundingClientRect(),p=View.w2s(G.sys[x].x,G.sys[x].y);return [c.left+p.x,c.top+p.y];},fx.x);
  assert.equal(await B.evaluate(([x,y])=>document.elementFromPoint(x,y)?.tagName,at),'CANVAS',String(at));await B.touchscreen.tap(...at);await wait(B,x=>PortalUI.pick?.to===x,fx.x);await shot(B,'kv12-secim');
  await tap(B,'#portalBar [data-a="portalReview"]');await tap(B,'#modal [data-a="portalOpen"]');await wait(Hp(),b=>cultureOps(G.emps[b],'portal').length===1,b);
  const kotu={};for(const [k,n,x] of [['kilit','C',{kind:'cultureOp',op:'portal_ac',args:[fx.k,fx.x]}],['yabanci','C',{kind:'cultureOp',op:'portal_ac',args:[fx.p2,fx.x]}],['iptal','C',{kind:'cultureOp',op:'portal_iptal',args:[fx.p]}],['sahte','C',{kind:'cultureOp',op:'portal_gec',args:[fx.k,1]}],['ikinci','B',{kind:'cultureOp',op:'portal_ac',args:[fx.p,fx.x]}],['sure','B',{kind:'cultureOp',op:'portal_ac',args:[fx.p2,fx.x],left:1}]]){const r=await cmdx(n,x);assert.notEqual(r.status,'ok',k);kotu[k]=r.code;}
  const gun=n=>Hp().evaluate(n=>{for(let i=0;i<n*2;i++){G.day+=.5;cultureTick(.5);stepFleets(.5);}MP1Host.host.publish();},n);
  await gun(20);await settle('KV12-b');assert.deepEqual(await C.evaluate(()=>[culturePortalPreps(),!!G.portals]),[[[fx.h,fx.x,25]],false]);assert.equal(await C.evaluate(()=>/"BB4"|"t":"portal"/.test(JSON.stringify(MP6Stars.S.mirror))),false);await C.evaluate(()=>{UI.closeModal();UI.act('closeDiplo');});await two(C);await sleep(400);await shot(C,'kv12-uyari');
  await gun(25);await settle('KV12-c');assert.deepEqual(await H('[G.portals.length,G.fleets.filter(f=>f.e===b&&f.ships.some(s=>s.c==="por")).length]'),[1,1]);for(const p of [B,C])assert.equal(await p.evaluate(()=>G.portals.length),1);
  await sec(C,fx.k);await C.evaluate(()=>document.querySelector('[data-a="portalGo"]').scrollIntoView({block:'center'}));await shot(C,'kv12-gecis');await tap(C,'[data-a="portalGo"]');await wait(Hp(),k=>G.fleets.find(f=>f.id===k).mv?.portal===1,fx.k);
  await Hp().evaluate(()=>{G.day+=.5;stepFleets(.5);MP1Host.host.publish();});await settle('KV12-d');await wait(C,k=>G.fleets.find(f=>f.id===k)?.mv?.portal===1,fx.k);   /* settle tam günü karşılaştırır; adım yarım gündür */
  assert.equal(await C.evaluate(k=>fleetStatus(G.fleets.find(f=>f.id===k)).t,fx.k),'PORTAL GEÇİŞİ');
  await C.context().setOffline(true);await sleep(1200);await C.context().setOffline(false);await wait(C,()=>MP1Join.ws?.readyState===1&&MP1Join.hostOnline,undefined,40000);await syncCheck('KV12-kopma');
  await Hp().evaluate(async()=>{MP1Host.lastSave=null;await MP1Host.mp4.saveNow('manual');});await wait(Hp(),()=>MP1Host.lastSave?.ok);const once=await H('JSON.stringify([G.portals,G.fleets.filter(f=>f.mv?.portal)])');await newRoom('KV12-yeni-oda');assert.equal(await H('JSON.stringify([G.portals,G.fleets.filter(f=>f.mv?.portal)])'),once);
  await gun(1);const son=await Hp().evaluate(k=>{const f=G.fleets.filter(f=>f.id===k);return [f.length,f[0].sys,f[0].mv,G.portals.length];},fx.k);assert.deepEqual(son,[1,fx.x,null,1]);await gun(3);assert.equal(await Hp().evaluate(k=>G.fleets.find(f=>f.id===k).sys,fx.k),fx.x);await syncCheck('KV12');
  await C.evaluate(()=>{UI.closeModal();UI.act('closeDiplo');});await C.evaluate(x=>{View.cam.x=G.sys[x].x;View.cam.y=G.sys[x].y;},fx.x);await sleep(400);await shot(C,'kv12-harita');const isim=await C.evaluate(()=>[PortalUI.hits.length,PortalUI.drawn]);assert.ok(isim[0]>=1);M.portal={fx,son,kotu,isim};return {n:fx.n,D:fx.D,kotu};
 });
 if(process.env.MP8_KV_P3==='1')await test('KV13 · portallı rota ve konvoy: kültürsüz C tercihi gerçek düğmeyle açar, rota çizilir, filo geçer; B masadan portallı yük gönderir, yoldaki tercihi düğmeyle değiştirir; kopma ve yeni odada tek teslim; yetkisiz / yinelenen emir ve sızıntı yok',async()=>{
  const fx=await Hp().evaluate(([b,c])=>{UI.setSpeed(0);G.cfg.randomEvents=false;const e=G.emps[b],z=G.emps[c],h=G.sys[e.home],t=G.sys[z.home],ai=G.emps.filter(o=>o.ai&&!o.dead&&!o.wild&&!o.crisisSide);
   for(const [x,y] of [[e,z],[z,e]]){const s=G.sys[x.home];s.planets.find(p=>p.owner===x.id&&p.col).col.b.liman=20;s.cr=0;Object.assign(x.res,{min:5000,ene:5000,yiy:5000,ala:5000,tuk:5000,etk:500});x.war={};x.embargo={};x.pact={};(x.contact||(x.contact={}))[y.id]=true;(x.intel||(x.intel={}))[y.id]=2;(x.passage||(x.passage={}))[y.id]=true;if(!s.seen.includes(y.id))s.seen.push(y.id);}
   /* harita aşağıda değişir; KV11'in bitmiş boyutsal kaydı bedelini haritadan yeniden hesaplar, bu yüzden düzenekten çıkarılır (oyunda sistemler yer değiştirmez) */
   if(G.commerce){const d=G.commerce.contracts.filter(k=>k.legs.some(l=>l.dim)).map(k=>k.id);if(G.commerce.convoys.some(v=>d.includes(v.contract)&&!Commerce.terminal(v)))throw Error('KV11 seferi sürüyor');G.commerce.contracts=G.commerce.contracts.filter(k=>!d.includes(k.id));G.commerce.convoys=G.commerce.convoys.filter(v=>!d.includes(v.contract));}
   /* tek uzun hat; portalı bir AI kurmuş gibi kanonik listeye yazılır (gerçek AI kuruluşu Node A1) */
   for(const s of G.sys)if(s!==h&&s!==t)s.lanes=s.lanes.filter(i=>i!==t.id);t.lanes=[h.id];if(!h.lanes.includes(t.id))h.lanes=h.lanes.concat(t.id);t.x=h.x+(h.x>G.W/2?-540:540);t.y=h.y;G.fleets=G.fleets.filter(f=>!G.emps[f.e]?.wild);G.raids={};delete e.culture;
   const n=(G.portals||(G.portals=[])).length+1;G.portals.push({id:n,a:Math.min(h.id,t.id),b:Math.max(h.id,t.id),d:Math.floor(G.day)});
   const k=newFleet(z,t.id,[{c:'kor',h:1}],'KV Gezgin'),m=newFleet(e,h.id,[{c:'kor',h:1}],'KV Yerli');Commerce.memoReset();updateVision();
   MP1Host.host.publish();return {env:cultureEnvelopeIssue(JSON.parse(serialize())),h:h.id,t:t.id,k:k.id,m:m.id,p:n,ad:z.name,base:[e.res.min,z.res.min],ai:ai.length};},[b,c]);
  assert.equal(fx.env,null);await settle('KV13-a');assert.equal(await C.evaluate(()=>G.portals.length),fx.p);
  const temiz=p=>p.evaluate(()=>{for(let i=0;i<4&&!document.getElementById('modal').classList.contains('hidden');i++)UI.closeModal();UI.act('closeDiplo');}),two=p=>p.evaluate(([a,b])=>{const p=G.sys[a],q=G.sys[b];View.cam.z=Math.min(1,Math.min(View.vw*.35/Math.max(1,Math.abs(p.x-q.x)),View.vh*.28/Math.max(1,Math.abs(p.y-q.y))));View.cam.x=(p.x+q.x)/2;View.cam.y=(p.y+q.y)/2;},[fx.h,fx.t]);
  const sec=(p,id)=>p.evaluate(id=>{View.selSys=null;View.sel=G.fleets.find(f=>f.id===id);UI.tab('filo');UI.refresh(true);},id);
  /* filo tercihi ve gerçek geçiş */
  await temiz(C);await two(C);await sec(C,fx.k);assert.equal(await C.evaluate(()=>document.querySelector('[data-a="portalPref"]').getAttribute('aria-pressed')),'false');await tap(C,'[data-a="portalPref"]');await wait(Hp(),k=>G.fleets.find(f=>f.id===k).usePortals===true,fx.k);await settle('KV13-b');
  const mv=await cmdx('C',{kind:'move',fleet:fx.k,to:fx.h});assert.equal(mv.status,'ok',JSON.stringify(mv));await Hp().evaluate(()=>{G.day+=.5;stepFleets(.5);MP1Host.host.publish();});await settle('KV13-c');await wait(C,([k,p])=>G.fleets.find(f=>f.id===k)?.mv?.portal===p,[fx.k,fx.p]);
  await sec(C,fx.k);assert.equal(await C.evaluate(()=>document.querySelector('.fleetRoute')?.dataset.legs),'portal');await C.evaluate(()=>document.querySelector('.fleetRoute').scrollIntoView({block:'center'}));await shot(C,'kv13-rota');
  await Hp().evaluate(()=>{for(let i=0;i<2;i++){G.day+=.5;stepFleets(.5);}MP1Host.host.publish();});assert.deepEqual(await Hp().evaluate(k=>{const f=G.fleets.filter(f=>f.id===k);return [f.length,f[0].sys,f[0].mv];},fx.k),[1,fx.h,null]);
  /* masadan portallı tek sefer: B seçer, C onaylar */
  const lc=await B.evaluate(n=>G.emps.find(e=>e.name===n)?.id,fx.ad);await temiz(B);await B.evaluate(c=>{UI.openDeal(c);UI.deal.give=[{t:'cargo',r:'min',v:20}];UI.deal.want=[];UI.deal.ports={};UI.deal.por=null;UI.deal.cargoMode=true;UI.drawDeal();},lc);
  await tap(B,'[data-a="dealPortal"][data-x="give"]');await B.evaluate(()=>document.querySelector('[data-a="dealPortal"][data-x="give"]').scrollIntoView({block:'center'}));await shot(B,'kv13-masa');await tap(B,'[data-a="dealSend"]');
  await wait(Hp(),([b,c])=>MP1Host.host.dip.offers.some(o=>o.status==='pending'&&o.from===b&&o.to===c&&o.give[0]?.por===true),[b,c]);const oid=await Hp().evaluate(([b,c])=>MP1Host.host.dip.offers.find(o=>o.status==='pending'&&o.from===b&&o.to===c&&o.give[0]?.por).id,[b,c]);await settle('KV13-d');
  const onay=await cmdx('C',{kind:'respond',offer:oid,action:'accept'});assert.equal(onay.status,'ok',JSON.stringify(onay));const cid=await H('G.commerce.contracts.at(-1).id');
  const kotu={},Y=(r,v=5,x={})=>({t:'cargo',r,v,...x});for(const [k,n,x] of [['yanlis-deger','B',{kind:'offer',to:c,give:[Y('min',5,{por:false})],want:[]}],['por+dim','B',{kind:'offer',to:c,give:[Y('min',5,{source:fx.h,target:fx.t,por:true,dim:true})],want:[]}],['karisik','B',{kind:'offer',to:c,give:[Y('min',5,{por:true}),Y('ala')],want:[]}],['alan-taraf','C',{kind:'cargoPortal',id:cid,on:0}],['tekrar','B',{kind:'cargoPortal',id:cid,on:1}],['yok','B',{kind:'cargoPortal',id:cid+50,on:0}],['bicim','B',{kind:'cargoPortal',id:cid,on:2}],['ek-alan','B',{kind:'cargoPortal',id:cid,on:0,days:1}],['yabanci-filo','C',{kind:'cultureOp',op:'portal_tercih',args:[fx.m,1]}]]){const o0=await H('JSON.stringify([G.commerce,G.fleets.map(f=>f.usePortals)])'),r=await cmdx(n,x);assert.notEqual(r.status,'ok',k);assert.equal(await H('JSON.stringify([G.commerce,G.fleets.map(f=>f.usePortals)])'),o0,k);kotu[k]=r.code;}
  const on=await cmdx('C',{kind:'cargoPreview',target:b,source:fx.t,port:fx.h,volA:5,volB:5,every:30,por:true}),off=await cmdx('C',{kind:'cargoPreview',target:b,source:fx.t,port:fx.h,volA:5,volB:5,every:30});assert.equal(on.status,'ok',JSON.stringify(on));
  /* portal içindeyken: ayna, gizlilik, kopma, yeni oda */
  await Hp().evaluate(()=>{let i=0;while(!G.commerce.convoys.at(-1)?.gate&&i++<30){G.day+=.25;Commerce.tick(.25);}MP1Host.host.publish();});assert.equal(await H('G.commerce.convoys.at(-1).gate'),fx.p);await settle('KV13-e');for(const p of [B,C])await wait(p,g=>G.commerce.convoys.at(-1)?.gate===g,fx.p);
  await temiz(B);await two(B);await sleep(400);await shot(B,'kv13-konvoy');/* üçüncü taraf: iki AI arasındaki portal konvoyu yalnız yayın süresince eklenir; misafirlerin aynasına hiçbir alanı gitmez */
  const ek=await Hp().evaluate(()=>{const [x,y]=G.emps.filter(o=>o.ai&&!o.dead&&!o.wild&&!o.crisisSide),v={...G.commerce.convoys.at(-1),id:987654,contract:987653,e:x.id,to:y.id};G.commerce.convoys.unshift(v);MP1Host.host.publish();return [x.id,y.id];});await sleep(1500);
  for(const p of [B,C])assert.equal(await p.evaluate(()=>/98765[34]/.test(JSON.stringify(MP6Stars.S.mirror)+JSON.stringify(G.commerce))),false);await Hp().evaluate(()=>{G.commerce.convoys.shift();MP1Host.host.publish();});await settle('KV13-e2');
  await B.context().setOffline(true);await sleep(1200);await B.context().setOffline(false);await wait(B,()=>MP1Join.ws?.readyState===1&&MP1Join.hostOnline,undefined,40000);await syncCheck('KV13-kopma');
  await Hp().evaluate(async()=>{MP1Host.lastSave=null;await MP1Host.mp4.saveNow('manual');});await wait(Hp(),()=>MP1Host.lastSave?.ok);const once=await H('JSON.stringify([G.commerce,G.portals])');await newRoom('KV13-yeni-oda');assert.equal(await H('JSON.stringify([G.commerce,G.portals])'),once);
  const son=await Hp().evaluate(([b,c])=>{for(let i=0;i<12;i++){G.day++;Commerce.tick(1);}MP1Host.host.publish();const v=G.commerce.convoys.at(-1);return [v.status,v.gate===undefined,G.emps[b].res.min,G.emps[c].res.min];},[b,c]);assert.deepEqual([son[0],son[1],son[2]-fx.base[0],son[3]-fx.base[1]],['delivered',true,-20,20]);await syncCheck('KV13-f');
  /* yoldaki sefer: B sözleşme ekranındaki düğmeyle açar, çift gönderim tek değişiklik */
  const cid2=await Hp().evaluate(([b,c])=>{const r=Commerce.sendGift(G.emps[b],G.emps[c],'ala',10);if(!r.ok)throw Error(r.why);MP1Host.host.publish();return G.commerce.contracts.at(-1).id;},[b,c]);await settle('KV13-g');await temiz(B);await B.evaluate(()=>CommerceUI.open('contracts'));
  const btn='[data-a="commercePortal"][data-x="'+cid2+':1"]';await wait(B,s=>!!document.querySelector(s),btn);await tap(B,btn);await wait(Hp(),i=>G.commerce.contracts.find(k=>k.id===i).legs[0].por===true,cid2);await wait(B,i=>document.querySelector('[data-a="commercePortal"][data-x="'+i+':0"]')?.getAttribute('aria-pressed')==='true',cid2);await shot(B,'kv13-sozlesme');
  const say=await Hp().evaluate(i=>{const a=G.day;let g=0;while(!Commerce.terminal(G.commerce.convoys.find(v=>v.contract===i)||{status:'x'})&&g<40){G.day++;Commerce.tick(1);g++;}MP1Host.host.publish();return [g,G.commerce.convoys.filter(v=>v.contract===i).length];},cid2);assert.ok(say[0]<=6&&say[1]===1,String(say));await syncCheck('KV13');M.portalKonvoy={fx,kotu,son,say,on:on.extra||null,off:off.status};return {kotu,gun:say[0]};
 });
 if(process.env.MP8_KV_K2==='1')await test('KV14 · ortak sözleşme: host çarpanı herkeste aynı; B önerir, C onaylar, B şartı gerçek düğmeyle değiştirir, C\'nin onayı düşer; kopma ve yeni odada öneri sürer; bayat / yetkisiz / mükerrer emir iz bırakmaz; tek imza',async()=>{
  for(const p of [Hp(),B,C])assert.equal(await p.evaluate(()=>cultureMulOf(G.cfg)),1.5);
  const fx=await Hp().evaluate(([b,c])=>{UI.setSpeed(0);G.cfg.randomEvents=false;const go=(e,id)=>{const n=CULTURE_BY_ID.get(id);for(const r of n.req)go(e,r);const s=cultureState(e);if(!s.done.includes(id)){s.in+=n.k;s.out+=n.k;s.done.push(id);}},l=[b,c,0].map(i=>G.emps[i]);
   delete G.emps[b].culture;go(G.emps[b],'D1');for(const e of l){e.res.etk=500;e.pact={};e.nap={};e.war={};for(const o of l)if(o!==e){e.contact[o.id]=true;e.rel[o.id]=60;}}MP1Host.host.publish();return cultureEnvelopeIssue(JSON.parse(serialize()));},[b,c]);assert.equal(fx,null);await settle('KV14-a');
  const oda=async(p,node)=>{await p.evaluate(n=>{for(let i=0;i<4&&!document.getElementById('modal').classList.contains('hidden');i++)UI.closeModal();UI.act('closeDiplo');UI.openCulture(n);},node);};
  const w=()=>Hp().evaluate(b=>G.emps[b].culture.ops?.find(w=>w.q)||null,b),lc=await C.evaluate(i=>MP1Join.empireId===i?0:null,c);assert.equal(lc,0);
  let x=await cmdx('B',{kind:'cultureOp',op:'gundem',args:['nap',0,c]});assert.equal(x.status,'ok',JSON.stringify(x));const u=(await w()).u;await settle('KV14-b');
  await oda(C,undefined);await C.evaluate(()=>{UI._culture.node=null;UI.cultureRender();});const yanit=r=>'#cuDetail [data-a="cultureOp"][data-x^="yanit:"][data-x$=":'+u+':1'+(r?':'+r:'')+'"]';await tap(C,yanit(0));await wait(Hp(),([b,u])=>G.emps[b].culture.ops.find(w=>w.u===u).q.includes(1),[b,u]);
  await oda(B,'D1');await tap(B,'[data-a="cultureEdit"]');await shot(B,'kv14-sart');await tap(B,'.cuJob [data-x^="revize:"]:not([disabled])');await wait(Hp(),([b,u])=>G.emps[b].culture.ops.find(w=>w.u===u).rev===1,[b,u]);let k=await w();assert.deepEqual([k.k,k.q],['pact',[0,0]]);
  await settle('KV14-c');await wait(C,()=>/Şartlar 1\. kez değişti/.test(document.getElementById('cuDetail')?.innerText||''));await shot(C,'kv14-gelen');
  const iz=()=>H('JSON.stringify([G.emps.map(e=>[e.culture,e.res.etk,e.nap,e.pact]),RND_STATE])'),kotu={};for(const [ad,n,args,op] of [['bayat-onay','C',[b,u,1],'yanit'],['bayat-ret','C',[b,u,0,0],'yanit'],['yabanci-revize','C',[u,1,'nap',0,b],'revize'],['yabanci-iptal','C',[u],'geri_cek'],['bayat-revize','B',[u,0,'nap',0,c],'revize'],['uydurma','C',[b,u+5,1],'yanit']]){const a=await iz(),r=await cmdx(n,{kind:'cultureOp',op,args});assert.notEqual(r.status,'ok',ad);assert.equal(await iz(),a,ad);kotu[ad]=(r.detail||[r.code])[0];}
  /* kopma, kayıt ve yeni oda: açık öneri revizyonuyla sürer */
  await C.context().setOffline(true);await sleep(1200);await C.context().setOffline(false);await wait(C,()=>MP1Join.ws?.readyState===1&&MP1Join.hostOnline,undefined,40000);await syncCheck('KV14-kopma');
  await Hp().evaluate(async()=>{MP1Host.lastSave=null;await MP1Host.mp4.saveNow('manual');});await wait(Hp(),()=>MP1Host.lastSave?.ok);const once=await w();await newRoom('KV14-yeni-oda');assert.deepEqual(await w(),once);assert.equal(await H('G.cfg.cultureMul'),1.5);
  await oda(C,undefined);await C.evaluate(()=>{UI._culture.node=null;UI.cultureRender();});await tap(C,yanit(1));await wait(Hp(),([b,u])=>G.emps[b].culture.ops.find(w=>w.u===u).q.includes(1),[b,u]);
  assert.equal(await Hp().evaluate(([b,u])=>{const r=cultureCommand(G.p,'yanit',[b,u,1,1]);MP1Host.host.publish();return r.ok;},[b,u]),true);const son=await H('[!!(G.emps[b].pact[0]&&G.emps[b].pact['+c+']),G.emps[b].culture.rc.at(-1)]');assert.equal(son[0],true);assert.equal(son[1].s,'imza');
  const a=await iz(),y=await cmdx('C',{kind:'cultureOp',op:'yanit',args:[b,u,1,1]});assert.notEqual(y.status,'ok');assert.equal(await iz(),a);kotu.imzali=(y.detail||[y.code])[0];
  await settle('KV14-d');assert.equal(await B.evaluate(()=>G.p.culture.rc.at(-1).s),'imza');assert.equal(await C.evaluate(()=>/"rc":/.test(JSON.stringify(MP6Stars.S.mirror))),false);await syncCheck('KV14');M.sozlesme={kotu,son};return kotu;
 });
 if(process.env.MP8_KV_K2B==='1')await test('KV15 · sözleşme kaydı misafirde: kart ve Gelen Kutusu tek kayıt; C karttan onaylar, kopukken şart değişir, eski kart / emir iz bırakmaz; kayıttan imza; yeni odada kayıt ve defter bağı aynı; üçüncü taraf ve öteki imzacının payı görünmez',async()=>{
  const fx=await Hp().evaluate(([b,c])=>{UI.setSpeed(0);G.cfg.randomEvents=false;const go=(e,id)=>{const n=CULTURE_BY_ID.get(id);for(const r of n.req)go(e,r);const s=cultureState(e);if(!s.done.includes(id)){s.in+=n.k;s.out+=n.k;s.done.push(id);}},l=[b,c,0].map(i=>G.emps[i]);
   delete G.emps[b].culture;go(G.emps[b],'D1');for(const e of l){e.res.etk=500;e.pact={};e.nap={};e.war={};for(const o of l)if(o!==e){e.contact[o.id]=true;e.rel[o.id]=60;}}MP1Host.host.publish();return cultureEnvelopeIssue(JSON.parse(serialize()));},[b,c]);assert.equal(fx,null);await settle('KV15-a');
  const temiz=p=>p.evaluate(()=>{for(let i=0;i<5&&!document.getElementById('modal').classList.contains('hidden');i++)UI.closeModal();UI.act('closeDiplo');}),w=()=>Hp().evaluate(b=>G.emps[b].culture.ops?.find(w=>w.q)||null,b);
  const kayit=p=>p.evaluate(()=>{DiplomaticInbox.sync();return DiplomaticInbox.state().records.filter(r=>r.kind==='sozlesme').map(r=>[r.id,r.key.split(':')[2],r.status,r.token]);}),kart=p=>p.evaluate(()=>G.inbox.filter(n=>n.kind==='sozlesme').map(n=>n.key));
  let x=await cmdx('B',{kind:'cultureOp',op:'gundem',args:['nap',0,c]});assert.equal(x.status,'ok',JSON.stringify(x));const u=(await w()).u;await settle('KV15-b');await temiz(C);
  /* aynı sayfada art arda ayna: kayıt ve kart çoğalmaz */
  for(let i=0;i<3;i++){await Hp().evaluate(()=>{G.day+=1;MP1Host.host.publish();});await settle('KV15-gun'+i);}const k0=await kayit(C);assert.deepEqual(k0.map(r=>r.slice(1)),[[String(u),'pending','0']]);assert.equal((await kart(C)).length,1);assert.deepEqual((await kayit(B)).filter(r=>r[1]===String(u)).map(r=>r.slice(1)),[[String(u),'waiting','0']]);
  const ev='.nQuick [data-a="noteQuick"][data-x$=":y"]';await wait(C,s=>!!document.querySelector(s),ev);await shot(C,'kv15-kart');await tap(C,ev);await wait(Hp(),([b,u])=>G.emps[b].culture.ops.find(w=>w.u===u).q.includes(1),[b,u]);await settle('KV15-c');await wait(C,()=>DiplomaticInbox.state().records.some(r=>r.kind==='sozlesme'&&r.status==='waiting'));assert.equal((await kart(C)).length,0);assert.equal((await kayit(C))[0][0],k0[0][0]);
  /* C kopukken şart değişir: kopuk emir uygulanmaz, dönüşte yeni şart tek kartla gelir, eski revizyonlu emir reddedilir */
  const iz=()=>H('JSON.stringify([G.emps.map(e=>[e.culture,e.res.etk,e.nap,e.pact]),RND_STATE])');await C.context().setOffline(true);await sleep(1200);const yerel=await C.evaluate(([b,u])=>MP1Join.cmd({kind:'cultureOp',op:'yanit',args:[b,u,0]}),[b,u]);
  x=await cmdx('B',{kind:'cultureOp',op:'revize',args:[u,0,'pact',0,c]});assert.equal(x.status,'ok',JSON.stringify(x));const a=await iz();await C.context().setOffline(false);await wait(C,()=>MP1Join.ws?.readyState===1&&MP1Join.hostOnline,undefined,40000);await syncCheck('KV15-kopma');assert.equal(await iz(),a);
  await wait(C,()=>DiplomaticInbox.state().records.some(r=>r.kind==='sozlesme'&&r.status==='pending'&&r.token==='1'));const k1=await kayit(C);assert.deepEqual([k1.length,k1[0][0]],[1,k0[0][0]]);assert.equal((await kart(C)).length,1);
  const kotu={};for(const [ad,n,args,op] of [['eski-onay','C',[b,u,1],'yanit'],['eski-ret','C',[b,u,0,0],'yanit'],['yabanci-iptal','C',[u],'geri_cek'],['uydurma','C',[b,u+9,1],'yanit']]){const a=await iz(),r=await cmdx(n,{kind:'cultureOp',op,args});assert.notEqual(r.status,'ok',ad);assert.equal(await iz(),a,ad);kotu[ad]=(r.detail||[r.code])[0];}
  /* Gelen Kutusu kaydından onay (gerçek pencere) */
  await temiz(C);await C.evaluate(i=>UI.act('diplomaticInbox'),0);await tap(C,'[data-a="diplomaticRecord"][data-x="'+k1[0][0]+'"]');await wait(C,()=>!!document.querySelector('.sozBox'));await shot(C,'kv15-kayit');await tap(C,'#inboxYes');await wait(Hp(),([b,u])=>G.emps[b].culture.ops.find(w=>w.u===u).q.includes(1),[b,u]);await settle('KV15-d');
  /* gizlilik: C'nin aynasında öteki imzacının kararı / payı ve B'nin öneri kaydı yok */
  const ham=await C.evaluate(()=>{const m=MP6Stars.S.mirror;return [Object.keys(m.emps[0].mpSoz[0]).sort(),m.emps.slice(1).some(e=>e.mpSoz||e.culture)];});assert.equal(ham[1],false);assert.ok(ham[0].every(k=>['born','by','end','esc','n','ok','pay','rev','solo','u','x'].includes(k)),String(ham[0]));
  /* yeni oda: açık öneri, kayıt kimliği ve defter bağı sürer; imza tek, sonuç kaydı tek */
  await Hp().evaluate(async()=>{DiplomaticInbox.sync();MP1Host.lastSave=null;await MP1Host.mp4.saveNow('manual');});await wait(Hp(),()=>MP1Host.lastSave?.ok);const once=await H('JSON.stringify([G.emps[b].culture,G.economyHistory.empires[b].events.filter(e=>e.link?.soz)])');assert.match(once,/"soz":\[/);await newRoom('KV15-yeni-oda');assert.equal(await H('JSON.stringify([G.emps[b].culture,G.economyHistory.empires[b].events.filter(e=>e.link?.soz)])'),once);
  assert.deepEqual((await kayit(C)).map(r=>r.slice(0,3)),[[k0[0][0],String(u),'waiting']]);const hr=await Hp().evaluate(([b,u])=>{DiplomaticInbox.sync();const r=DiplomaticInbox.contractGet(b,u),o=DiplomaticInbox.resolve(r.id,true),o2=DiplomaticInbox.resolve(r.id,true);MP1Host.host.publish();return [o.ok,o2.ok,r.status];},[b,u]);assert.deepEqual(hr,[true,false,'accepted']);await settle('KV15-e');
  for(const p of [B,C]){await wait(p,()=>DiplomaticInbox.state().records.some(r=>r.kind==='sozlesme'&&r.status==='accepted'));const l=(await kayit(p)).filter(r=>r[1]===String(u));assert.deepEqual(l.map(r=>r[2]),['accepted']);assert.equal((await kart(p)).length,0);}
  /* B'nin defteri: sözleşme süzgeci numarayı gösterir */
  await temiz(B);await B.evaluate(()=>EconomyUI.open());await tap(B,'[data-a="ecoFilter"][data-x="soz"]');assert.ok(await B.evaluate(u=>[...document.querySelectorAll('[data-a="sozRecord"]')].some(b=>b.innerText.includes('#'+u)),u));await shot(B,'kv15-defter');
  const s=await iz(),y=await cmdx('C',{kind:'cultureOp',op:'yanit',args:[b,u,1,1]});assert.notEqual(y.status,'ok');assert.equal(await iz(),s);kotu.imzali=(y.detail||[y.code])[0];await syncCheck('KV15');M.kayit={kotu,yerel,k0,k1};return {kotu,yerel};
 });
 if(process.env.MP8_KV_K3==='1')await test('KV16 · yabancı sistemde şirket: B gerçek düğmelerle başvurur, C reddeder; yeni başvuru C kopukken değişir, eski onay geçmez, C imzalar; B yapım emri verir, gemiyi host seçer; süren inşaat yeni odada aynı kalır ve tek bedelle tamamlanır; yetkisiz / yinelenen / uydurma emir iz bırakmaz; üçüncü oyuncu şart görmez',async()=>{
  const fx=await Hp().evaluate(([b,c])=>{UI.setSpeed(0);G.cfg.randomEvents=false;const B=G.emps[b],C=G.emps[c],go=(e,id)=>{const n=CULTURE_BY_ID.get(id);for(const r of n.req)go(e,r);const s=cultureState(e);if(!s.done.includes(id)){s.in+=n.k;s.out+=n.k;s.done.push(id);}},l=[b,c,0].map(i=>G.emps[i]);
   delete B.culture;go(B,'ET2');for(const e of l){Object.assign(e.res,{etk:500,min:5000,ala:5000,ene:5000});e.pact={};e.nap={};e.war={};e.embargo={};for(const o of l)if(o!==e){e.contact[o.id]=true;e.rel[o.id]=60;}}
   const s=G.sys[B.home].lanes.map(i=>G.sys[i]).find(s=>s.owner<0&&!s.nest&&!s.ruin)||G.sys[G.sys[B.home].lanes[0]],x=JSON.parse(JSON.stringify(s.planets[0]));s.owner=c;s.nest=null;for(const f of G.fleets.filter(f=>f.sys===s.id&&f.e!==b&&f.e!==c))G.fleets.splice(G.fleets.indexOf(f),1);delete x.col;delete x.owner;delete x.ruin;s.planets.push({...x,t:Object.keys(PLANETS).find(t=>PLANETS[t].k==='gaz'),name:'Devran',i:s.planets.length});for(const e of l)for(const k of ['seen','surv'])if(!s[k].includes(e.id))s[k].push(e.id);
   for(const f of G.fleets.filter(f=>f.e===b&&f.ships.some(z=>z.c==='ins')))G.fleets.splice(G.fleets.indexOf(f),1);const ship=newFleet(B,B.home,[{c:'ins',h:1}],'KV16 Usta');newFleet(G.emps[0],s.id,[{c:'bil',h:1}],'Göz');updateVision();MP1Host.host.publish();return {s:s.id,x:s.planets.length-1,f:ship.id,issue:cultureEnvelopeIssue(JSON.parse(serialize()))};},[b,c]);assert.equal(fx.issue,null);await settle('KV16-a');
  const temiz=p=>p.evaluate(()=>{for(let i=0;i<5&&!document.getElementById('modal').classList.contains('hidden');i++)UI.closeModal();UI.act('closeDiplo');}),sis=p=>p.evaluate(s=>{UI.act('closeDiplo');View.selSys=G.sys[s];View.sel=null;UI.tab('sistem');UI.refresh(true);document.querySelector('.firmSys')?.scrollIntoView({block:'center'});},fx.s);
  const iz=()=>H('JSON.stringify([G.emps.map(e=>[e.culture,e.res.etk,e.res.min]),G.construction,RND_STATE])'),firma=()=>H('cultureFirms(G.emps[b],true)[0]||null'),bas=()=>H("cultureOps(G.emps[b],'sirket_izin')[0]||null"),etk=()=>Hp().evaluate(([b,c])=>[G.emps[b].res.etk,G.emps[c].res.etk],[b,c]);
  const basvur=async()=>{await temiz(B);await sis(B);await tap(B,'.firmSys [data-a="firmSite"][data-x="'+fx.s+':'+fx.x+'"]');await tap(B,'[data-a="firmSend"]');await wait(Hp(),b=>cultureOps(G.emps[b],'sirket_izin').length===1,b);};
  await basvur();await shot(B,'kv16-basvuru');assert.deepEqual(await etk(),[460,500]);await settle('KV16-b');await temiz(C);await C.evaluate(()=>UI.openFirms());await wait(C,()=>!!document.querySelector('.firmBox [data-ask]'));await shot(C,'kv16-gelen');await tap(C,'.firmBox [data-ask] [data-x$=":0"]');await wait(Hp(),b=>!cultureOps(G.emps[b],'sirket_izin').length,b);assert.deepEqual(await etk(),[500,500]);await settle('KV16-c');
  await basvur();const u=(await bas()).u;await settle('KV16-d');await C.context().setOffline(true);await sleep(1200);let x=await cmdx('B',{kind:'cultureOp',op:'revize',args:[u,0,fx.s,fx.x,60,20,5]});assert.equal(x.status,'ok',JSON.stringify(x));await C.context().setOffline(false);await wait(C,()=>MP1Join.ws?.readyState===1&&MP1Join.hostOnline,undefined,40000);await syncCheck('KV16-kopma');
  const kotu={};for(const [ad,n,cmd] of [['eski-onay','C',{kind:'cultureOp',op:'yanit',args:[b,u,1]}],['yabanci-iptal','C',{kind:'cultureOp',op:'geri_cek',args:[u]}],['uydurma-ucret','B',{kind:'cultureOp',op:'revize',args:[u,1,fx.s,fx.x,1,20,5]}],['aktor','B',{kind:'cultureOp',op:'yanit',args:[b,u,1,1]}]]){const a=await iz(),r=await cmdx(n,cmd);assert.notEqual(r.status,'ok',ad);assert.equal(await iz(),a,ad);kotu[ad]=(r.detail||[r.code])[0];}
  await temiz(C);await C.evaluate(()=>UI.openFirms());await wait(C,()=>/60 Etki/.test(document.querySelector('.firmBox [data-ask]')?.innerText||''));await tap(C,'.firmBox [data-ask] [data-x$=":1:1"]');await wait(Hp(),b=>cultureFirms(G.emps[b]).length===1,b);assert.deepEqual(await etk(),[440,560]);await settle('KV16-e');
  const m0=await H('G.emps[b].res.min');await temiz(B);await B.evaluate(()=>UI.openFirms());await tap(B,'.firmBox [data-a="firmBuild"]');await wait(Hp(),b=>RemoteConstruction.jobs(G.emps[b]).length===1,b);assert.equal(await H('RemoteConstruction.jobs(G.emps[b])[0].fleet'),fx.f,await H('RemoteConstruction.jobs(G.emps[b])[0].why'));assert.equal(await H('G.emps[b].res.min'),m0);await settle('KV16-f');await B.evaluate(()=>UI.openFirms());await shot(B,'kv16-gemi');
  const t=await H('RemoteConstruction.jobs(G.emps[b])[0].id');for(const [ad,n,cmd] of [['ikinci-is','B',{kind:'cultureOp',op:'sirket_kur',args:[u]}],['yabanci-kur','C',{kind:'cultureOp',op:'sirket_kur',args:[u]}],['yabanci-kapat','C',{kind:'cultureOp',op:'sirket_kapat',args:[u]}],['yabanci-is-iptal','C',{kind:'remoteCancel',fleet:fx.f,task:t}]]){const a=await iz(),r=await cmdx(n,cmd);assert.notEqual(r.status,'ok',ad);assert.equal(await iz(),a,ad);kotu[ad]=(r.detail||[r.code])[0];}
  await Hp().evaluate(b=>{for(let i=0;i<200&&cultureFirms(G.emps[b])[0].st<1;i++){G.day+=1;RemoteConstruction.tick();stepFleets(1);cultureTick(1);}MP1Host.host.publish();},b);const w=await firma();assert.equal(w.st,1);assert.equal(await H('G.emps[b].res.min'),m0-w.c.min);await settle('KV16-g');
  /* gizlilik: ev sahibi şart görür; üçüncü oyuncu (host devleti) ve öteki aynalar başvuru, ücret ve iş görmez */
  const ev=await C.evaluate(()=>{const m=MP6Stars.S.mirror,s=JSON.stringify(m);return [Object.keys(m.emps[0].mpFirms[0]).sort().join(),/"firm":/.test(s),m.emps.slice(1).some(e=>e.mpFirms||e.culture)];});assert.deepEqual(ev,['b,by,end,k,m,r,s,st,u',false,false]);await sis(Hp());const uc=await Hp().evaluate(()=>document.querySelector('.firmSys')?.innerText||'');assert.match(uc,/İnşaatta/);assert.doesNotMatch(uc,/ücret|Kalan izin/);
  await Hp().evaluate(async()=>{MP1Host.lastSave=null;await MP1Host.mp4.saveNow('manual');});await wait(Hp(),()=>MP1Host.lastSave?.ok);const Q='JSON.stringify([G.emps[b].culture,RemoteConstruction.jobs(G.emps[b]),G.fleets.filter(f=>f.e===b&&f.building!==undefined).map(f=>f.id)])',once=await H(Q);await newRoom('KV16-yeni-oda');assert.equal(await H(Q),once);
  await Hp().evaluate(b=>{for(let i=0;i<260;i++){G.day+=1;RemoteConstruction.tick();stepFleets(1);cultureTick(1);}MP1Host.host.publish();},b);assert.deepEqual(await H('[cultureFirms(G.emps[b])[0].st,G.emps[b].res.min,RemoteConstruction.jobs(G.emps[b]).length]'),[2,m0-w.c.min,0]);await settle('KV16-h');
  await temiz(C);await C.evaluate(()=>UI.openFirms());await wait(C,()=>/Kuruldu/.test(document.querySelector('.firmBox [data-foreign]')?.innerText||''));assert.match(await C.evaluate(()=>document.querySelector('.firmBox [data-foreign]').innerText),/alınan ücret/);await shot(C,'kv16-ev-sahibi');await temiz(B);await B.evaluate(()=>UI.openFirms());assert.match(await B.evaluate(()=>document.querySelector('.firmBox [data-firm-ship]').innerText),/Yükleme izni/);await shot(B,'kv16-kuruldu');
  const flow=await Hp().evaluate(b=>{
   const e=G.emps[b],w=cultureFirms(e)[0],host=G.emps[w.e];e.res.ene=100;
   const next=Math.ceil(G.day/30)*30+30;
   while(G.day<next-30){G.day+=.5;cultureTick(.5);}
   const begin=[e.res.min,e.res.ene,host.res.min];
   while(G.day<next){G.day+=.5;cultureTick(.5);}
   cultureMonth();MP1Host.host.publish();return [w.prod.stock,e.res.min-begin[0],e.res.ene-begin[1],host.res.min-begin[2]];
  },b);
  assert.deepEqual(flow.slice(0,3),[33600,0,-2]);assert.ok(Math.abs(flow[3]-1.4)<1e-8);
  await settle('KV16-üretim');await syncCheck('KV16-üretim');
  assert.equal(await B.evaluate(()=>MP6Stars.S.mirror.emps[0].culture.ops.find(w=>w.t==='sirket').prod.stock),33600);
  assert.equal(await C.evaluate(()=>MP6Stars.S.mirror.emps[0].mpFirms[0].receipt.share),8400);
  await shot(B,'kv16-üretim');
  const packed=await H(Q);
  await Hp().evaluate(async()=>{MP1Host.lastSave=null;await MP1Host.mp4.saveNow('manual');});
  await wait(Hp(),()=>MP1Host.lastSave?.ok);await newRoom('KV16-üretim-yeni-oda');
  assert.equal(await H(Q),packed);
  await temiz(B);await B.evaluate(()=>UI.openFirms());
  assert.match(await B.evaluate(()=>document.querySelector('.firmBox [data-firm-production]')?.innerText||''),/5,6 \/ 21 Mineral/);

  await tap(B,'.firmBox [data-a="firmAsk"]');await tap(B,'.firmBox [data-a="firmClose"]');await wait(Hp(),b=>cultureFirms(G.emps[b]).length===0,b);await settle('KV16-i');assert.equal(await C.evaluate(()=>MP6Stars.S.mirror.emps[0].mpFirms||null),null);await syncCheck('KV16');M.sirket={kotu};return kotu;
 });
 if(process.env.MP8_KV_K4==='1')await test('KV17 · şirket sevkiyatı: B limanı ve izni gerçek düğmelerle ister, C reddeder sonra imzalar; mal yalnız host\'ta gerçek konvoyla yürür ve bir kez varır; B kopukken yol sürer, yük yoldayken yeni oda açılır; otomatik ikinci tur; yetkisiz / bayat / uydurma emir iz bırakmaz; hat kesilince neden yazılır; donmuş depo yeni sahibin izniyle boşalır',async()=>{
  const fx=await Hp().evaluate(([b,c])=>{UI.setSpeed(0);G.cfg.randomEvents=false;const B=G.emps[b],C=G.emps[c],go=(e,id)=>{const n=CULTURE_BY_ID.get(id);for(const r of n.req)go(e,r);const s=cultureState(e);if(!s.done.includes(id)){s.in+=n.k;s.out+=n.k;s.done.push(id);}},l=[b,c,0].map(i=>G.emps[i]);
   delete B.culture;go(B,'ET2');for(const e of l){Object.assign(e.res,{etk:500,min:5000,ala:5000,ene:5000});e.pact={};e.nap={};e.war={};e.embargo={};for(const o of l)if(o!==e){e.contact[o.id]=true;e.rel[o.id]=60;}}
   const H=G.sys[B.home],s=H.lanes.map(i=>G.sys[i]).find(s=>s.owner<0&&!s.nest&&!s.ruin)||G.sys[H.lanes[0]],x=JSON.parse(JSON.stringify(s.planets[0]));s.owner=c;s.nest=null;s.cr=0;for(const f of G.fleets.filter(f=>f.sys===s.id&&f.e!==b&&f.e!==c))G.fleets.splice(G.fleets.indexOf(f),1);delete x.col;delete x.owner;delete x.ruin;s.planets.push({...x,t:Object.keys(PLANETS).find(t=>PLANETS[t].k==='gaz'),name:'Sevk Devi',i:s.planets.length});for(const e of l)for(const k of ['seen','surv'])if(!s[k].includes(e.id))s[k].push(e.id);
   const col=H.planets.find(p=>p.col&&p.owner===b).col;col.b.liman=Math.max(2,col.b.liman||0);const X=s.planets.length-1;newFleet(B,s.id,[{c:'ins',h:1}],'KV17 Usta');
   window.K4={gun(n){for(let i=0;i<n*2;i++){const m=Math.floor(G.day/30);G.day+=.5;RemoteConstruction.tick();stepFleets(.5);cultureTick(.5);Commerce.tick(.5);if(Math.floor(G.day/30)>m)cultureMonth();}MP1Host.host.publish();},w:()=>cultureOps(G.emps[b],'sirket').at(-1),kor(){const w=K4.w(),p=w.prod,s=w.sv||{};return p.total===p.stock+(s.r?.v||0)+(s.air||0)+(s.del||0)+(p.lost||0)&&!cultureFirmCargoIssue(G.commerce)&&!cultureEnvelopeIssue(JSON.parse(serialize()));}};
   const r=cultureCommand(B,'sirket_izin',[s.id,X,40,20,10]);if(!r.ok)throw Error(r.why);const y=cultureCommand(C,'yanit',[b,cultureOps(B,'sirket_izin')[0].u,1]);if(!y.ok)throw Error(y.why);const k=cultureCommand(B,'sirket_kur',[K4.w().u]);if(!k.ok)throw Error(k.why);K4.gun(360);updateVision();MP1Host.host.publish();return {s:s.id,home:H.id,u:K4.w().u,st:K4.w().st,stock:K4.w().prod.stock,issue:cultureEnvelopeIssue(JSON.parse(serialize()))};},[b,c]);
  assert.equal(fx.issue,null);assert.equal(fx.st,2);assert.ok(fx.stock>=90000,'depo '+fx.stock);await settle('KV17-a');
  const temiz=p=>p.evaluate(()=>{for(let i=0;i<5&&!document.getElementById('modal').classList.contains('hidden');i++)UI.closeModal();UI.act('closeDiplo');}),ac=async p=>{await temiz(p);await p.evaluate(()=>UI.openFirms());},sel='.firmBox [data-firm="'+fx.u+'"] ',stok=()=>H('G.emps[b].res.min'),sv=()=>H("cultureOps(G.emps[b],'sirket').at(-1).sv||{}"),gun=n=>Hp().evaluate(n=>K4.gun(n),n),
   iz=()=>H('JSON.stringify([G.emps.map(e=>[e.culture,e.res.etk,e.res.min]),G.commerce,RND_STATE])'),basvuru=n=>wait(Hp(),([b,n])=>cultureOps(G.emps[b],'sirket_yukleme').length===n,[b,n]),kor=async ad=>assert.equal(await Hp().evaluate(()=>K4.kor()),true,'korunum '+ad);
  const kur=async()=>{/* yeni odada host sayfası yenilenir: ölçüm yardımcıları tekrar tanımlanır */await Hp().evaluate(b=>{window.K4={gun(n){for(let i=0;i<n*2;i++){const m=Math.floor(G.day/30);G.day+=.5;RemoteConstruction.tick();stepFleets(.5);cultureTick(.5);Commerce.tick(.5);if(Math.floor(G.day/30)>m)cultureMonth();}MP1Host.host.publish();},w:()=>cultureOps(G.emps[b],'sirket').at(-1),kor(){const w=K4.w(),p=w.prod,s=w.sv||{};return p.total===p.stock+(s.r?.v||0)+(s.air||0)+(s.del||0)+(p.lost||0)&&!cultureFirmCargoIssue(G.commerce)&&!cultureEnvelopeIssue(JSON.parse(serialize()));}};},b);};
  const iste=async()=>{await ac(B);await tap(B,sel+'[data-a="firmShip"]');await wait(B,()=>!!document.querySelector('.firmBox [data-a="cultureOp"][data-x^="sirket_yukleme:"]'));await tap(B,'.firmBox [data-a="cultureOp"][data-x^="sirket_yukleme:"]');await basvuru(1);};
  const e0=await Hp().evaluate(([b,c])=>[G.emps[b].res.etk,G.emps[c].res.etk],[b,c]),et=()=>Hp().evaluate(([b,c])=>[G.emps[b].res.etk,G.emps[c].res.etk],[b,c]);
  await iste();await shot(B,'kv17-basvuru');assert.deepEqual(await et(),[e0[0]-5,e0[1]]);await settle('KV17-b');await ac(C);await wait(C,()=>/Yükleme İzni/.test(document.querySelector('.firmBox [data-ask]')?.innerText||''));await shot(C,'kv17-gelen');await tap(C,'.firmBox [data-ask] [data-x$=":0"]');await basvuru(0);assert.deepEqual(await et(),e0);await settle('KV17-c');
  await iste();await settle('KV17-d');await ac(C);await wait(C,()=>/Yükleme İzni/.test(document.querySelector('.firmBox [data-ask]')?.innerText||''));await tap(C,'.firmBox [data-ask] [data-x$=":1"]');await basvuru(0);assert.deepEqual(await et(),[e0[0]-5,e0[1]+5]);await settle('KV17-e');
  await ac(B);const m0=await stok();await tap(B,sel+'[data-x="sirket_gonder:'+fx.u+'"]');await wait(Hp(),b=>!!cultureOps(G.emps[b],'sirket').at(-1).sv?.r,b);assert.equal(await stok(),m0);await kor('rezerv');
  const kotu={};for(const [ad,n,cmd] of [['ikinci-rezerv','B',{kind:'cultureOp',op:'sirket_gonder',args:[fx.u]}],['yabanci-iptal','C',{kind:'cultureOp',op:'sirket_sevk_iptal',args:[fx.u]}],['yabanci-gonder','C',{kind:'cultureOp',op:'sirket_gonder',args:[fx.u]}],['uydurma-liman','B',{kind:'cultureOp',op:'sirket_sevkiyat',args:[fx.u,fx.s,1]}],['uydurma-miktar','B',{kind:'cultureOp',op:'sirket_yukleme',args:[fx.u,fx.home,5,9999,5]}],['uydurma-sirket','B',{kind:'cultureOp',op:'sirket_gonder',args:[4242]}]]){const a=await iz(),r=await cmdx(n,cmd);assert.notEqual(r.status,'ok',ad);assert.equal(await iz(),a,ad);kotu[ad]=(r.detail||[r.code])[0];}
  await gun(1);await settle('KV17-f');let v=await sv();assert.ok(v.air>0);assert.equal(await stok(),m0);const yuk=v.air;await ac(B);await wait(B,()=>/Yolda/.test(document.querySelector('.firmBox [data-firm-ship]')?.innerText||''));await shot(B,'kv17-yolda');
  /* gizlilik: konvoy ve depo yalnız yatırımcıda; ev sahibi yalnız kendi verdiği izni görür */
  assert.deepEqual(await B.evaluate(()=>MP6Stars.S.mirror.commerce.convoys.filter(v=>v.firma).map(v=>[v.e,v.to])),[[0,0]]);assert.deepEqual(await C.evaluate(()=>{const m=MP6Stars.S.mirror,r=m.emps[0].mpFirms.find(r=>r.yuk);return [m.commerce.convoys.filter(v=>v.firma).length,Object.keys(r.yuk).sort().join(),/mpFirmShip|mpFirmPorts/.test(JSON.stringify(m))];}),[0,'a,end,m',false]);
  await Hp().evaluate(async()=>{MP1Host.lastSave=null;await MP1Host.mp4.saveNow('manual');});await wait(Hp(),()=>MP1Host.lastSave?.ok);const Q='JSON.stringify([G.emps[b].culture,G.commerce])',once=await H(Q);await newRoom('KV17-yeni-oda');assert.equal(await H(Q),once);await kur();
  await B.context().setOffline(true);await sleep(1200);const m1=await stok();let g=0;while((await sv()).air&&g++<60)await gun(1);assert.ok(g<60);await kor('varış');assert.ok(Math.abs(await stok()-m1-yuk/6000)<1e-6);await gun(2);assert.ok(Math.abs(await stok()-m1-yuk/6000)<1e-6,'tek varış');assert.equal((await sv()).del,yuk);
  await B.context().setOffline(false);await wait(B,()=>MP1Join.ws?.readyState===1&&MP1Join.hostOnline,undefined,40000);await syncCheck('KV17-kopma');await ac(B);assert.match(await B.evaluate(()=>document.querySelector('.firmBox [data-ship-receipt]').innerText),/Son teslim/);await shot(B,'kv17-teslim');
  let t=0;while((await sv()).no<2&&t++<40)await gun(5);v=await sv();assert.equal(v.no,2,'otomatik ikinci tur');while((await sv()).del===yuk&&t++<80)await gun(2);await kor('ikinci tur');await settle('KV17-g');
  /* engel: hat kapalı sayılır; misafir nedeni okur, yeni sefer yok */
  await Hp().evaluate(([b,s,h])=>{(G.raids=G.raids||{})[Commerce.key(s,h)]=G.day+200;},[b,fx.s,fx.home]);const no=(await sv()).no;await gun(100);assert.equal((await sv()).no,no);await settle('KV17-h');await ac(B);assert.match(await B.evaluate(()=>document.querySelector('.firmBox [data-firm-ship]').innerText),/baskın nedeniyle kapalı/);await shot(B,'kv17-engel');await Hp().evaluate(([s,h])=>{delete G.raids[Commerce.key(s,h)];},[fx.s,fx.home]);
  /* donmuş depo: şirket kapanır, sistem 0. devlete geçer; eski izin geçmez, yeni sahip imzalar */
  await tap(B,sel+'[data-a="firmAsk"]');await tap(B,sel+'[data-a="firmClose"]');await wait(Hp(),b=>cultureOps(G.emps[b],'sirket').at(-1).st===3,b);await Hp().evaluate(s=>{G.sys[s].owner=0;MP1Host.host.publish();},fx.s);await gun(40);await settle('KV17-i');const donmus=await H("cultureOps(G.emps[b],'sirket').at(-1).prod.stock");assert.ok(donmus>0);await ac(B);assert.match(await B.evaluate(()=>document.querySelector('.firmBox [data-firm-ship]').innerText),/yeni sahibinden/);
  await tap(B,sel+'[data-a="firmShip"]');await tap(B,'.firmBox [data-a="cultureOp"][data-x^="sirket_yukleme:"]');await basvuru(1);await Hp().evaluate(()=>UI.openFirms());await wait(Hp(),()=>!!document.querySelector('.firmBox [data-ask]'));await tap(Hp(),'.firmBox [data-ask] [data-x$=":1"]');await basvuru(0);await shot(Hp(),'kv17-host-imza');
  t=0;while(await Hp().evaluate(()=>cultureFirmHeld(K4.w()))&&t++<60)await gun(3);assert.ok(t<60,'tasfiye');await kor('tasfiye');v=await sv();await settle('KV17-j');await syncCheck('KV17');await ac(B);await shot(B,'kv17-tasfiye');M.sevkiyat={kotu,yuk:yuk/6000,donmus:donmus/6000,toplam:v.del/6000,sefer:v.no};return M.sevkiyat;
 });
 if(process.env.MP8_KV_K5==='1')await test('KV18 · banka: iki gerçek oyuncu imzalar; anapara ve çapraz ödeme iki ayrı odada bir kez varır, üçüncüye özel kredi gitmez',async()=>{
  const fx=await Hp().evaluate(([b,c])=>{
   const e=G.p,o=G.emps[b],z=G.emps[c],source=G.sys[e.home],target=G.sys[o.home];
   function adopt(id){const n=CULTURE_BY_ID.get(id);for(const r of n.req)adopt(r);const s=cultureState(e);if(!s.done.includes(id)){s.done.push(id);s.in+=n.k;s.out+=n.k;}}
   adopt('ET3');
   for(const s of [source,target])for(const k of [e,o,z]){
    for(const key of ['seen','surv'])if(!s[key].includes(k.id))s[key].push(k.id);
   }
   for(const a of [e,o,z])for(const b of [e,o,z])if(a!==b){a.contact[b.id]=true;ensureIntel(a)[b.id]=3;delete a.war[b.id];}
   for(const [k,s] of [[e,source],[o,target]]){s.planets.find(p=>p.owner===k.id&&p.col).col.b.liman=3;
    Object.assign(k.res,{min:5000,ene:5000,ala:5000});s.cr=0;}
   if(!source.lanes.includes(target.id))source.lanes.push(target.id);
   if(!target.lanes.includes(source.id))target.lanes.push(source.id);
   target.x=source.x+40;target.y=source.y;
   const f=newFleet(e,source.id,[{c:'ins',h:1}],'KV18 Usta');
   if(!startStruct(e,source,BANK_KEY,f))throw Error('Banka inşa emri reddedildi');
   G.day+=300;structTick(300);
   for(const [k,a] of [['banka_kasa',[0,'min',100]],['banka_urun',['min',20,20,10,6,100]],['banka_acik',[1]]]){
    const r=cultureCommand(e,k,a);if(!r.ok)throw Error(r.why);
   }
   G.autoSave=false;MP1Host.host.publish();return {source:source.id,target:target.id,initial:o.res.min};
  },[b,c]);
  const bank=(p,tab)=>p.evaluate(tab=>{for(let i=0;i<5&&!document.getElementById('modal').classList.contains('hidden');i++)UI.closeModal();UI.act('bankOpen',tab);},tab);
  const gun=n=>Hp().evaluate(n=>{for(let i=0;i<n;i++){G.day++;Commerce.tick(1);cultureTick(1);}MP1Host.host.publish();},n);
  const save=async label=>{await Hp().evaluate(async()=>{MP1Host.lastSave=null;await MP1Host.mp4.saveNow('manual');});await wait(Hp(),()=>MP1Host.lastSave?.ok);await newRoom(label);};
  await settle('KV18-dizin');await bank(B,'directory');
  await tap(B,'.bankBox [data-a="bankDraft"]');await B.locator('.bankBox [data-bank="pay"]').selectOption('ene');
  await tap(B,'.bankBox [data-a="bankReview"]');await tap(B,'.bankBox [data-x="confirm"]');
  const q=await wait(Hp(),b=>cultureOps(G.emps[b],'banka_kredi').length===1,b);
  await bank(Hp(),'offers');await tap(Hp(),'.bankBox [data-x^="yanit:"][data-x$=":1:0"]');
  await wait(Hp(),()=>GalacticBank.loan(0,1)?.status==='reserve');
  assert.equal(await H('GalacticBank.loan(0,1).initial??0'),0);
  assert.equal(await H('G.emps[b].res.min'),fx.initial);
  await gun(1);await settle('KV18-yolda');assert.equal(await H('GalacticBank.loan(0,1).status'),'principal');
  const illegal=await cmdx('C',{kind:'cultureOp',op:'banka_ode',args:[0,1,0,10]});assert.notEqual(illegal.status,'ok');
  assert.deepEqual(await C.evaluate(()=>{const m=MP6Stars.S.mirror;return [!!m.emps[0].mpBank,!!m.emps[0].mpBankDebts,m.commerce.convoys.filter(v=>v.kredi).length];}),[false,false,0]);
  await save('KV18-anapara');await gun(8);await settle('KV18-varis');
  assert.deepEqual(await H('[GalacticBank.loan(0,1).status,GalacticBank.loan(0,1).p,G.emps[b].res.min]'),['active',28,fx.initial+20]);
  await bank(B,'loans');await shot(B,'kv18-kredi');
  await tap(B,'.bankBox [data-x="pay"]');await wait(Hp(),()=>GalacticBank.loan(0,1)?.job?.kind==='pay');
  await gun(1);await save('KV18-odeme');await gun(8);await settle('KV18-odendi');
  assert.deepEqual(await H('[GalacticBank.loan(0,1).status,bankState(G.p).cash.ene,GalacticBank.loan(0,1).receipts.length]'),['paid',28,2]);
  await bank(Hp(),'archive');await shot(Hp(),'kv18-makbuz');
  await syncCheck('KV18');return {loan:'20 Mineral',repayment:'28 Enerji',receipts:2,illegal:illegal.status};
 });

};
