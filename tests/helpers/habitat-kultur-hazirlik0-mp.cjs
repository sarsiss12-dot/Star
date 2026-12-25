'use strict';
/* HABITAT-KÜLTÜR-HAZIRLIK.0 — MP8_SCEN=HK: host + B + C gerçek STARS misafir arayüzü, yerel üretim relay'i (MP8_HK500=1 → 500 / 16).
   A1 söküm: B kendi yörünge çıkarıcısını GERÇEK SÖK düğmesi + onay penceresiyle söker → host'ta tesis kalkar, iade yok, tek sonuç;
      yeni dar komut structDismantle: yetkisiz (başkasının tesisi), bayat (zaten sökülmüş), beyaz liste dışı yapı (role / bilinmeyen),
      tekrar cid, hat kesintisi sonrası aynı cid ile tek etki.
   D7 habitat: eski / kötü niyetli istemcinin habitat komutu gerekçeyle reddedilir, bedel yok; misafir kartında kilit satırı.
   B4 sensör: B'nin Sensör Dizisi host görüş bağlamında ve misafir aynasında ikinci halkayı açar; C'ye sızmaz.
   TEKNİK-KABUL.0: B4 en uzak kazanım K0 menzilinin (2+teknoloji) ötesinde, 4+teknoloji içinde; HK-B11 misafir haritasında röle hattı yalnız B'de.
   C5 röle: iki ucu röleli kendi hattında misafirin move emri gerçek bacak hızı ×1,4 ile ilerler, varış olur.
   Kayıt → yeni oda: sökülen tesis yok, C'nin tesisi / röle / sensör yerinde, habitat hâlâ kapalı.
   Fikstürler SENTETİKTİR (doğal oyun sayılmaz). */
const assert=require('node:assert/strict');
module.exports=async({test,pg,metrics,shot,wait,tap,settle,syncCheck,sleep,cmd,lanes,origin,open,ctx,getCode,setCode,CANON,HOSTLIB,GUESTLIB,TIMERS})=>{
 const M=metrics.hk={};const Hp=()=>pg.H;const {B,C}=pg;
 const ids=[await B.evaluate(()=>MP1Join.empireId),await C.evaluate(()=>MP1Join.empireId)];
 const cmdx=async(n,c,cid0)=>{const p=pg[n];const r=await p.evaluate(([c,cid])=>MP1Join.cmd(c,cid),[c,cid0]);if(!r.ok)return {status:'local',code:r.why};
  await wait(p,cid=>MP1Join.results.some(x=>x.cid===cid),r.cid,20000);
  return p.evaluate(cid=>{const x=MP1Join.results.filter(y=>y.cid===cid).at(-1);return {status:x.status,code:x.code||null,detail:x.detail||null,cid};},r.cid);};
 const hit=async(p,s)=>{const e=p.locator(s).first();await e.scrollIntoViewIfNeeded();await e.tap({timeout:8000});};
 const ST='nul_platformu',LOCK='Yeni habitat: İnşaat kültürü ile açılacak';
 await test('HK-0 · host fikstürü: B başkenti yakınında B\'nin iki, C\'nin bir Nulllit platformu, habitat yeri; B röle çifti ve Sensör Dizisi',async()=>{
  const fx=await Hp().evaluate(([b,c])=>{
   UI.closeModal();MP1Host.host.local({kind:'speed',value:0});G.cfg.strategic=true;
   const E=G.emps[b],C0=G.emps[c],hs=G.sys[E.home];
   const near=[],seen=new Set([hs.id]);let fr=[hs.id];
   for(let d=1;d<=5&&near.length<4;d++){const nx=[];for(const id of fr)for(const l of G.sys[id].lanes){if(seen.has(l))continue;seen.add(l);nx.push(l);
     const s=G.sys[l];if(near.length<4&&s.owner<0&&s.planets.length&&!s.planets.some(p=>p.col)&&claimOf(s)<0&&!s.nest&&!s.ruin)near.push(s);}fr=nx;}
   if(near.length<4)throw Error('B başkentine 5 sıçrama içinde dört sahipsiz sistem yok');
   const [X1,X2,X3,X4]=near;
   for(const [s,o] of [[X1,b],[X2,b],[X3,c]]){for(const q of s.planets)delete q.strategic;const p=s.planets[0];p.strategic='nul';p.owner=-1;p.col=null;
    s.built={[ 'nul_platformu']:o};s.work=[];s.cr=0;for(const id of [b,c]){if(!s.seen.includes(id))s.seen.push(id);}s.surv=[...new Set([...(s.surv||[]),b,c])];}
   STRATEGIC_V2_WORLDS.delete(G.sys);STRATEGIC_SITE_SYSTEMS.delete(G.sys);if(typeof AI_DEPOSIT_INDEX!=='undefined')AI_DEPOSIT_INDEX.delete(G.sys);
   if(!strategicWorldV2()){const far=G.sys.find(s=>s.owner<0&&!near.includes(s)&&s.planets.length);far.planets[0].strategic='nan';STRATEGIC_V2_WORLDS.delete(G.sys);STRATEGIC_SITE_SYSTEMS.delete(G.sys);}
   for(const e of [E,C0]){Object.assign(e.res,{min:8000,ala:8000,ene:8000});e.techs.m_nullit=true;e.techs.t_habitat=true;e.techs.t_koloni=true;}
   /* habitat yeri: X4'te habitatSiteOk dünya (yoksa gezegen tipi hab sınıfına çekilir). K0'da habitatSiteOk yok → K0 canHabitat (aynı gezegen kuralı, kapı yok) */
   const habitatSiteOk=typeof window.habitatSiteOk==='function'?window.habitatSiteOk:(e,s,p)=>canHabitat(e,s,p);
   let hp=X4.planets.find(p=>!p.col&&p.owner<0&&habitatSiteOk(E,X4,p));
   if(!hp){hp=X4.planets[0];hp.t=Object.keys(PLANETS).find(t=>PLANETS[t].k==='hab'&&habOf(E,{t,terra:0})<35)||hp.t;delete hp.strategic;}
   if(!X4.seen.includes(b))X4.seen.push(b);X4.surv=[...new Set([...(X4.surv||[]),b])];
   /* röle çifti ve sensör: başkent + bulutsu dışı komşu B'nin */
   const N=G.sys[hs.lanes.find(l=>!G.sys[l].nebulaS&&!near.some(s=>s.id===l))??hs.lanes[0]];territoryOwnerSet(N,b);
   hs.built=hs.built||{};N.built=N.built||{};hs.built.role=b;N.built.role=b;
   const before=[...humanVisionContext(E).visible];N.built.sensor=b;G._structAt=-1;
   const after=[...humanVisionContext(E).visible],gained=after.filter(x=>!before.includes(x));
   const fl=newFleet(E,hs.id,[{c:'kor'}],'HK röle');
   updateVision();MP1Host.host.publish();
   return {X1:X1.id,X2:X2.id,X3:X3.id,X4:X4.id,hp:hp.i,siteOk:habitatSiteOk(E,X4,hp),home:hs.id,N:N.id,gained,fleet:fl.id,v2:strategicWorldV2()};
  },ids);
  assert.equal(fx.v2,true);assert.equal(fx.siteOk,true,'habitat yeri');
  M.fx=fx;await syncCheck('HK-0-fikstur');return {gained:fx.gained.length};
 });
 if(!M.fx)return;
 const showSys=async(p,s)=>{await p.evaluate(s=>{UI.closeModal();View.selSys=G.sys[s];View.sel=null;UI.tab('sistem');UI.refresh(true);},s);};
 await test('HK-A1 · B gerçek SÖK düğmesi + onay penceresi: host\'ta tesis kalkar, iade yok, tek sonuç; misafir kartında düğme kalkar',async()=>{
  const {X1}=M.fx,b=ids[0];
  await showSys(B,X1);const btn=`[data-a="orbDismantle"][data-x="${X1}:${ST}"]`;await wait(B,s=>document.querySelector(s),btn);
  const r0=await Hp().evaluate(b=>JSON.stringify(G.emps[b].res),b);
  await hit(B,btn);await wait(B,()=>document.querySelector('[data-a="orbDismantleConfirm"]'));
  const refund=await B.evaluate(()=>document.querySelector('.orbDismantleRefund')?.innerText);assert.equal(refund,'Yok (0)');
  await shot(B,'hk-a1-onay');
  const n0=await B.evaluate(()=>MP1Join.results.length);
  await hit(B,'[data-a="orbDismantleConfirm"]');
  await wait(Hp(),X=>G.sys[X].built.nul_platformu===undefined,X1);
  await wait(B,n0=>MP1Join.results.length>n0,n0);
  const res=await B.evaluate(n0=>MP1Join.results.slice(n0).map(x=>x.status+':'+(x.code||'')),n0);
  assert.deepEqual(res,['ok:'],'tek sonuç');
  assert.equal(await Hp().evaluate(b=>JSON.stringify(G.emps[b].res),b),r0,'iade / kesinti yok');
  await settle('HK-A1');await showSys(B,X1);
  await wait(B,()=>!document.querySelector('[data-a="orbDismantle"]'));await shot(B,'hk-a1-sonra');
  return {res};
 });
 await test('HK-A2 · structDismantle güvenliği: başkasının tesisi, bayat hedef, beyaz liste dışı yapı reddedilir; Save8 değişmez',async()=>{
  const {X1,X2,X3,home}=M.fx;
  const save0=await Hp().evaluate(()=>serialize());
  const r={other:await cmdx('B',{kind:'structDismantle',sys:X3,key:ST}),
   stale:await cmdx('B',{kind:'structDismantle',sys:X1,key:ST}),
   cOnB:await cmdx('C',{kind:'structDismantle',sys:X2,key:ST}),
   role:await cmdx('B',{kind:'structDismantle',sys:home,key:'role'}),
   unknown:await cmdx('B',{kind:'structDismantle',sys:X2,key:'yok_boyle'}),
   extra:await cmdx('B',{kind:'structDismantle',sys:X2,key:ST,refund:1})};
  for(const [k,v] of Object.entries(r))assert.notEqual(v.status,'ok',k+' '+JSON.stringify(v));
  assert.match(JSON.stringify(r.other.detail||r.other.code),/başka devletin/);
  assert.equal(await Hp().evaluate(()=>serialize()),save0,'ret sonrası Save8 değişti');
  return Object.fromEntries(Object.entries(r).map(([k,v])=>[k,v.status+':'+(v.code||'')]));
 });
 await test('HK-A3 · hat kesintisi: B\'nin hattı kesikken komut gönderilemez; hat gelince tek söküm, aynı cid ile yeniden gönderim ikinci etki üretmez',async()=>{
  const {X2}=M.fx;
  const cid='hkA3'+Date.now().toString(36);   /* yalnız kesik hat denemesi */
  await lanes.B.down();let off;
  try{await sleep(1500);off=await B.evaluate(([c,cid])=>MP1Join.cmd(c,cid),[{kind:'structDismantle',sys:X2,key:ST},cid]);}
  finally{await lanes.B.up();}
  await wait(B,()=>MP1Join.ws&&MP1Join.ws.readyState===1,undefined,40000);await settle('HK-A3-geri');
  assert.equal(off&&off.ok,false,'kesik hatta komut gönderildi sayıldı');
  const r0=await Hp().evaluate(b=>JSON.stringify(G.emps[b].res),ids[0]);
  /* kesikken hiçbir şey gönderilmedi (cid kaydı yok); hat gelince yeni komut, ardından AYNI cid ile gerçek yeniden gönderim */
  const first=await cmdx('B',{kind:'structDismantle',sys:X2,key:ST});assert.equal(first.status,'ok',JSON.stringify(first));
  assert.equal(await Hp().evaluate(X=>G.sys[X].built.nul_platformu,X2),undefined);
  const save1=await Hp().evaluate(()=>serialize());
  const again=await cmdx('B',{kind:'structDismantle',sys:X2,key:ST},first.cid);assert.notEqual(again.status,'local',JSON.stringify(again));
  assert.equal(await Hp().evaluate(()=>serialize()),save1,'aynı cid ikinci etki');assert.equal(await Hp().evaluate(b=>JSON.stringify(G.emps[b].res),ids[0]),r0,'iade yok');
  await settle('HK-A3');return {off:off&&(off.ok?'gönderildi':off.why),first:first.status+':'+(first.code||''),again:again.status+':'+(again.code||'')};
 });
 await test('HK-D7 · habitat komutu (eski / kötü niyetli istemci) gerekçeyle reddedilir, bedel yok; misafir kartında kilit satırı',async()=>{
  const {X4,hp}=M.fx,b=ids[0];
  const r0=await Hp().evaluate(b=>JSON.stringify(G.emps[b].res),b);
  const r=await cmdx('B',{kind:'habitat',sys:X4,planet:hp});
  assert.notEqual(r.status,'ok');assert.match(JSON.stringify(r.detail),new RegExp(LOCK));
  assert.equal(await Hp().evaluate(b=>JSON.stringify(G.emps[b].res),b),r0);assert.equal(await Hp().evaluate(([X,p])=>G.sys[X].planets[p].col,[X4,hp]),null);
  /* b3510cad: kilitli inşaat satırları varsayılan olarak gizli (Ayarlar "Uygun olmayan inşaat seçeneklerini gizle"); seçenek kapalıyken gerekçesiyle görünür */
  await B.evaluate(()=>{UI._hideLockedConstruction=true;});await showSys(B,X4);assert.equal(await B.evaluate(()=>document.querySelectorAll('.habLock').length),0,'varsayılanda gizli');
  await B.evaluate(()=>{UI._hideLockedConstruction=false;});await showSys(B,X4);const lock=await B.evaluate(()=>[...document.querySelectorAll('.habLock')].map(x=>x.innerText));
  assert.ok(lock.length>=1,'kilit satırı yok');assert.match(lock[0],new RegExp(LOCK));
  assert.equal(await B.evaluate(()=>document.querySelectorAll('[data-a="habitat"]').length),0);
  await shot(B,'hk-d7-kilit');return {code:r.code,lock:lock[0]};
 });
 await test('HK-B4 · sensör: misafir B aynasında ikinci halka görünür; C aynasında B\'nin sensör kazancı yok',async()=>{
  const {gained}=M.fx;assert.ok(gained.length>0,'sensör host görüşünü büyütmedi');await settle('HK-B4');
  const bv=await B.evaluate(g=>{updateVision(false);return g.filter(id=>G.vis.has(id)).length;},gained);
  const cIds=await Hp().evaluate(([c,g])=>{const v=humanVisionContext(G.emps[c]).visible;return g.filter(id=>!v.has(id));},[ids[1],gained]);
  const cv=await C.evaluate(g=>{updateVision(false);return g.filter(id=>G.vis.has(id)).length;},cIds);
  assert.equal(bv,gained.length,'B aynasında görünmeyen sensör kazancı');assert.equal(cv,0,'C\'ye sızıntı');
  /* TEKNİK-KABUL.0 B12: kazanılan en uzak sistem sensörden 3+ sıçrama (K0: en çok 2), R=1+3+mods.sensor ötesi yok */
  const ring=await Hp().evaluate(([b,N,g])=>{const dist=new Map([[N,0]]),q=[N];while(q.length){const x=q.shift();for(const l of G.sys[x].lanes)if(!dist.has(l)){dist.set(l,dist.get(x)+1);q.push(l);}}
   const ms=G.emps[b].mods.sensor|0,R=4+ms;return {R,ms,k0Max:2+ms,max:Math.max(...g.map(id=>dist.get(id))),beyond:g.filter(id=>dist.get(id)>R).length};},[ids[0],M.fx.N,gained]);
  M.ring=ring;assert.ok(ring.max>ring.k0Max,'K0 menzilinin (1+1+teknoloji) ötesinde kazanım yok: '+JSON.stringify(ring));assert.equal(ring.beyond,0,'1+3+teknoloji ötesi');
  return {gained:gained.length,bv,cNotOwn:cIds.length,ring};
 });
 await test('HK-C5 · röle: misafirin move emri iki ucu röleli kendi hattında ×1,4 bacak hızıyla ilerler ve varır',async()=>{
  const {home,N,fleet}=M.fx;
  const r=await cmdx('B',{kind:'move',fleet,to:N});assert.equal(r.status,'ok',JSON.stringify(r));
  const o=await Hp().evaluate(([f,N])=>{const F=G.fleets.find(x=>x.id===f);let leg=null,ratio=0,d=0;
   while(F.sys!==N&&d<400){G.day+=.5;dailyTick(.5);d+=.5;if(!leg&&F.mv){leg={from:F.mv.from,to:F.mv.to};ratio=fleetSpeed(F)/fleetSpeed({...F,mv:null});}}
   MP1Host.host.publish();return {leg,ratio,d,at:F.sys};},[fleet,N]);
  assert.ok(Math.abs(o.ratio-1.4)<1e-9,'bacak hızı '+o.ratio);assert.equal(o.at,N);
  await settle('HK-C5');assert.equal(await B.evaluate(f=>G.fleets.find(x=>x.id===f)?.sys,fleet),N);
  return o;
 });
 await test('HK-B11 · röle hattı: misafir B haritasında kendi iki uçlu hattı çizilir (Save8/RNG aynı); C haritasında yok',async()=>{
  const {home,N}=M.fx;const key=[Math.min(home,N),Math.max(home,N)].join('-');
  const look=p=>p.evaluate(()=>{G._structAt=-1;const legs=typeof View.relayLegList==='function'?View.relayLegList().map(x=>[...x].sort((a,b)=>a-b).join('-')):null;
   return {legs,on:typeof RELAY_LINKS_ON==='undefined'?null:RELAY_LINKS_ON};});
  const h0=await Hp().evaluate(()=>serialize().length+':'+RND_STATE);
  const b=await look(B),c=await look(C);await sleep(400);
  const bd=await B.evaluate(()=>View._relayDrawn|0);await shot(B,'hk-b11-role');
  const h1=await Hp().evaluate(()=>serialize().length+':'+RND_STATE);
  assert.ok(b.legs,'View.relayLegList yok (K0)');assert.ok(b.legs.includes(key),'B hattı görmüyor '+JSON.stringify(b));assert.ok(!c.legs.includes(key),'C\'ye sızıntı');
  assert.equal(h1,h0,'host Save8/RNG');return {b:b.legs,c:c.legs,bd};
 });
 await test('HK-K · kayıt → yeni oda: sökülen tesisler yok, C tesisi / röle / sensör yerinde, habitat hâlâ kapalı',async()=>{
  const {X1,X2,X3,X4,hp,home,N}=M.fx,[b,c]=ids;
  await Hp().evaluate(async()=>{MP1Host.lastSave=null;await MP1Host.mp4.saveNow('manual');});await wait(Hp(),()=>MP1Host.lastSave?.ok);
  await newRoom('HK-yeni-oda');
  const st=await Hp().evaluate(([X1,X2,X3,home,N])=>({x1:G.sys[X1].built.nul_platformu,x2:G.sys[X2].built.nul_platformu,x3:G.sys[X3].built.nul_platformu,
   role:[G.sys[home].built.role,G.sys[N].built.role],sensor:G.sys[N].built.sensor}),[X1,X2,X3,home,N]);
  assert.equal(st.x1,undefined);assert.equal(st.x2,undefined);assert.equal(st.x3,c);assert.deepEqual(st.role,[b,b]);assert.equal(st.sensor,b);
  const r=await cmdx('B',{kind:'habitat',sys:X4,planet:hp});assert.notEqual(r.status,'ok');assert.match(JSON.stringify(r.detail),new RegExp(LOCK));
  return {st,habitat:r.status+':'+(r.code||'')};
 });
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
