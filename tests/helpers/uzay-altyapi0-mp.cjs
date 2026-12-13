'use strict';
/* UZAY-ALTYAPI.0 (Paket 5) A2 + A3 — MP8_SCEN=UA: host + B + C gerçek STARS misafir arayüzü, yerel üretim relay'i.
   A2: misafir B kendi inşaat gemisiyle, taranmış yatağa, araştırmayla UZAKTAN İNŞAAT penceresinden (gerçek dokunuş) özel materyal
       yörünge tesisi kurar. Pencerede süre / bedel / bakım / kilit nedeni (host önizlemesi). Host yolu + inşaatı doğrular, bedel bir kez,
       ilk aylık stok artışı bir kez. C: başkasının gemisi / taranmamış yatak / tekrar emir reddedilir, yatak ve kuyruk sızmaz.
       Stok yetersiz, abluka, yabancı toprak, iptal, iki eşzamanlı emir, aynı oda kopma, kayıt → yeni oda (süren iş tek kez tamamlanır).
   A3: B kendi ürettiği özel materyali gerçek HEDİYE penceresinden (Özel materyal hediyesi) C'ye gönderir: fiziksel yükleme / yol / varış,
       tek teslim, iki yanda stok, C'nin proje kullanımı. Ayrılmış stokla ikinci gönderim / hızlı borsa / C'nin yetkisiz emri / aynı cid
       tekrarı reddedilir; yolda kopma ve kayıt → yeni oda sonrası tek teslim. Fikstürler SENTETİKTİR (doğal oyun sayılmaz).
   Yapılar: aether_toplayici (#115 yörünge Aether) ve A4 yeni alternatifi nano_madeni (kolonileştirilemeyen Nanomateryal yatağı). */
const assert=require('node:assert/strict');
module.exports=async({test,pg,metrics,shot,wait,tap,settle,syncCheck,sleep,cmd,lanes,origin,open,ctx,getCode,setCode,CANON,HOSTLIB,GUESTLIB,TIMERS})=>{
 const M=metrics.ua={};const Hp=()=>pg.H;const {B,C}=pg;
 const ids=[await B.evaluate(()=>MP1Join.empireId),await C.evaluate(()=>MP1Join.empireId)];
 /* tam host sonucu (detay metniyle) */
 const cmdx=async(n,c,cid0)=>{const p=pg[n];const r=await p.evaluate(([c,cid])=>MP1Join.cmd(c,cid),[c,cid0]);if(!r.ok)return {status:'local',code:r.why};
  await wait(p,cid=>MP1Join.results.some(x=>x.cid===cid),r.cid,20000);
  return p.evaluate(cid=>{const x=MP1Join.results.filter(y=>y.cid===cid).at(-1);return {status:x.status,code:x.code||null,detail:x.detail||null,extra:x.extra||null,cid};},r.cid);};
 const closeAll=p=>p.evaluate(()=>{try{UI.closeModal();}catch{}try{if(document.getElementById('diploPane')?.classList.contains('show'))UI.act('closeDiplo');}catch{}});
 const hostRes=(id,r)=>Hp().evaluate(([id,r])=>G.emps[id].res[r]||0,[id,r]);
 const STRUCT={aet:'aether_toplayici',nan:'nano_madeni'},TECH={aet:'m_aether',nan:'m_robot'};
 /* ── fikstür: B'nin başkentine komşu iki sahipsiz sistem; X (aet, gaz devi) ve Y (nan, ölü dünya) yalnız B taramış ── */
 await test('UA-A2 · host fikstürü: özel materyaller açık V2 dünyası, B taramış X (Aether, gaz devi) ve Y (Nanomateryal, kolonileştirilemez), B inşaat gemileri',async()=>{
  const fx=await Hp().evaluate(([b,c])=>{
   UI.closeModal();MP1Host.host.local({kind:'speed',value:0});G.cfg.strategic=true;
   const E=G.emps[b],hs=G.sys[E.home];
   /* başkente en yakın (≤4 sıçrama, BFS sırası) iki sahipsiz, kolonisiz, iddiasız sistem */
   const near=[],seen=new Set([hs.id]);let fr=[hs.id];
   for(let d=1;d<=4&&near.length<2;d++){const nx=[];for(const id of fr)for(const l of G.sys[id].lanes){if(seen.has(l))continue;seen.add(l);nx.push(l);
     const s=G.sys[l];if(near.length<2&&s.owner<0&&s.planets.length&&!s.planets.some(p=>p.col)&&claimOf(s)<0&&!s.nest&&!s.ruin)near.push(s);}fr=nx;}
   if(near.length<2)throw Error('B başkentine 4 sıçrama içinde iki sahipsiz sistem yok');
   const [X,Y]=near;
   for(const s of [X,Y])for(const p of s.planets)delete p.strategic;
   X.planets[0].t='gaz';X.planets[0].strategic='aet';Y.planets[0].t='cor';Y.planets[0].strategic='nan';
   /* V2 dünyası: en az bir V2 yatağı (Y nan) — önbellekler yeni yatak dağılımına göre sıfırlanır */
   STRATEGIC_V2_WORLDS.delete(G.sys);STRATEGIC_SITE_SYSTEMS.delete(G.sys);if(typeof AI_DEPOSIT_INDEX!=='undefined')AI_DEPOSIT_INDEX.delete(G.sys);
   for(const s of [X,Y]){s.built={};s.work=[];s.cr=0;if(!s.seen.includes(b))s.seen.push(b);s.surv=(s.surv||[]).filter(id=>id!==c);if(!s.surv.includes(b))s.surv.push(b);}
   E.res.min=E.res.ala=E.res.ene=5000;delete E.techs.m_aether;delete E.techs.m_robot;
   const f1=newFleet(E,hs.id,[{c:'ins'}],'UA İnşa 1'),f2=newFleet(E,hs.id,[{c:'ins'}],'UA İnşa 2');
   const C0=G.emps[c],f3=newFleet(C0,C0.home,[{c:'ins'}],'UA C İnşa');C0.res.min=C0.res.ala=C0.res.ene=5000;C0.techs.m_aether=C0.techs.m_robot=true;
   if(!X.seen.includes(c))X.seen.push(c);   /* C sistemi bilir ama taramamıştır */
   updateVision();MP1Host.host.publish();
   return {X:X.id,Y:Y.id,home:hs.id,f1:f1.id,f2:f2.id,f3:f3.id,v2:strategicWorldV2()};
  },ids);
  assert.equal(fx.v2,true);M.fx=fx;await syncCheck('UA-A2-fikstur');return fx;
 });
 /* kapalı <details> içindeki çip: önce üst özet satırına gerçek dokunuş (beta-board2 deseni) */
 const hit=async(p,s)=>{const e=p.locator(s).first();for(let i=0;i<4;i++){const sm=e.locator('xpath=ancestor::details[not(@open)]/summary').first();if(!await sm.count())break;await sm.scrollIntoViewIfNeeded();await sm.tap({timeout:8000});}
  await e.scrollIntoViewIfNeeded();await e.tap({timeout:8000});};
 const openRemote=async(fleet,sys,key)=>{
  await B.evaluate(f=>{UI.closeModal();View.selSys=G.sys[f.home];View.sel=null;UI.tab('filo');UI.refresh();},M.fx);
  await hit(B,'#panel [data-a="selfleet"][data-x="'+fleet+'"]');await hit(B,'[data-a="remoteBuild"][data-x="'+fleet+'"]');
  await B.locator('#remoteTarget').selectOption(String(sys));
  /* tanı: yapı seçicisi yoksa pencerede ne olduğunu yaz (ilk koşuda pencere değişiyordu) */
  if(!await B.locator('#remoteStructure').count()){const d=await B.evaluate(()=>({modal:document.querySelector('#modal .mhd')?.innerText||null,hidden:document.getElementById('modal')?.classList.contains('hidden'),body:(document.querySelector('#modal .mbd')?.innerText||'').slice(0,300)}));throw new Error('uzaktan inşaat penceresi kayboldu: '+JSON.stringify(d));}
  try{await B.locator('#remoteStructure').selectOption(key,{timeout:8000});}
  catch(err){const d=await B.evaluate(()=>({modal:document.querySelector('#modal .mhd')?.innerText||null,hidden:document.getElementById('modal')?.classList.contains('hidden'),
   sel:[...document.querySelectorAll('#remoteStructure')].map(x=>({vis:!!x.offsetParent,dis:x.disabled,n:x.options.length,has:[...x.options].map(o=>o.value).slice(-12)})),
   body:(document.querySelector('#modal .mbd')?.innerText||'').slice(0,300)}));throw new Error('yapı seçicisi: '+JSON.stringify(d)+' · '+String(err.message).split('\n')[0]);}
  await wait(B,()=>{const q=document.getElementById('remoteQuote');return q&&!/bekleniyor/.test(q.textContent)&&q.textContent.length>0;});
  return B.evaluate(()=>({text:document.getElementById('remoteQuote').innerText,info:document.querySelector('#remoteQuote .remoteInfo')?.innerText||'',disabled:document.getElementById('remoteConfirm').disabled}));
 };
 for(const key of ['aet','nan']){
  await test('UA-A2 · B '+key+': araştırma yokken gerçek pencerede kilit nedeni + süre / bedel / bakım; araştırmayla onay açılır',async()=>{
   const sys=M.fx[key==='aet'?'X':'Y'],st=STRUCT[key];
   const lock=await openRemote(M.fx.f1,sys,st);
   assert.equal(lock.disabled,true,'kilitliyken onay açık');assert.match(lock.text,/Gereken araştırma/);
   assert.match(lock.info,/Süre \d+ gün/);assert.match(lock.info,/Bedel \d+ Mineral/);assert.match(lock.info,/Bakım \d+ enerji/);
   await Hp().evaluate(([b,t])=>{G.emps[b].techs[t]=true;MP1Host.host.publish();},[ids[0],TECH[key]]);await settle('UA-A2-tek-'+key);
   /* settle tüm pencereleri kapatır (ayna kurulur): araştırma gelince pencere gerçek dokunuşla yeniden açılır */
   await openRemote(M.fx.f1,sys,st);await wait(B,()=>!document.getElementById('remoteConfirm').disabled);
   const ok=await B.evaluate(()=>document.getElementById('remoteQuote').innerText);assert.match(ok,/atlama/);
   await shot(B,'ua-a2-onizleme-'+key);await closeAll(B);return {lock:lock.text.slice(0,160),info:lock.info,ok:ok.slice(0,200)};
  });
 }
 await test('UA-A2 · B gerçek dokunuşla X Aether toplayıcı emri: host kuyruğa alır, kaynak varışta; aynı emir tekrarı ve C reddedilir, sızıntı yok',async()=>{
  const {X,f1,f3}=M.fx,st=STRUCT.aet;
  await openRemote(f1,X,st);await wait(B,()=>!document.getElementById('remoteConfirm').disabled);
  const before=await Hp().evaluate(b=>JSON.stringify(G.emps[b].res),ids[0]);
  await tap(B,'#remoteConfirm');await wait(Hp(),id=>RemoteConstruction.state().queues[id]?.length===1,f1);
  assert.equal(await Hp().evaluate(b=>JSON.stringify(G.emps[b].res),ids[0]),before,'emirde kaynak kesildi');
  await wait(B,id=>RemoteConstruction.state().queues[id]?.length===1,f1);
  const rep=await cmdx('B',{kind:'remoteBuild',fleet:f1,sys:X,key:st});assert.notEqual(rep.status,'ok','tekrar emir kabul edildi');
  const cOther=await cmdx('C',{kind:'remoteBuild',fleet:f1,sys:X,key:st});assert.notEqual(cOther.status,'ok','C başkasının gemisini kullandı');
  const cQuote=await cmdx('C',{kind:'remoteQuote',fleet:f3,sys:X,key:st});assert.equal(cQuote.extra?.ok,false);assert.match(cQuote.extra.why,/taranmış uygun yatak yok/);
  const cOwn=await cmdx('C',{kind:'remoteBuild',fleet:f3,sys:X,key:st});assert.notEqual(cOwn.status,'ok');
  await settle('UA-A2-emir');
  const leak=await C.evaluate(([X,f1])=>({ore:G.sys[X].planets.map(p=>p.strategic||null).filter(Boolean),queue:RemoteConstruction.state().queues[f1]||null,
   resKeys:Object.entries(G.emps).filter(([,e])=>e!==G.p).map(([,e])=>e.res?.aet||0).some(v=>v>0)}),[X,f1]);
  assert.deepEqual(leak.ore,[],'C aynasında X yatağı');assert.equal(leak.queue,null,'C B kuyruğunu görüyor');assert.equal(leak.resKeys,false,'C başkasının stoğunu görüyor');
  return {rep:rep.status+':'+(rep.code||''),cOther:cOther.status+':'+(cOther.code||''),cQuote:cQuote.extra.why,cOwn:cOwn.status};
 });
 await test('UA-A2 · host yolu + inşaatı yürütür: bedel tek kez, yapı B adına; ilk aylık üretim tek kez ve B aynasında',async()=>{
  const {X,f1}=M.fx,st=STRUCT.aet,b=ids[0];
  const before=await Hp().evaluate(b=>({...G.emps[b].res}),b);
  await Hp().evaluate(()=>{for(let i=0;i<60;i++){RemoteConstruction.tick();stepFleets(25);}RemoteConstruction.tick();MP1Host.host.publish();});
  await wait(Hp(),([X,st])=>G.sys[X].work.some(w=>w.key===st&&w.remoteTask)||G.sys[X].built?.[st]!==undefined,[X,st]);
  const paid=await Hp().evaluate(([b,st])=>({cost:structCost(G.emps[b],st),res:{...G.emps[b].res}}),[b,st]);
  for(const [k,v] of Object.entries(paid.cost))assert.equal(Math.round(before[k]-paid.res[k]),v,'bedel '+k);
  await Hp().evaluate(()=>{structTick(10000);RemoteConstruction.tick();MP1Host.host.publish();});
  assert.equal(await Hp().evaluate(([X,st])=>G.sys[X].built[st],[X,st]),b);
  const again=await Hp().evaluate(([b,st])=>({...G.emps[b].res}),[b,st]);for(const k of Object.keys(paid.cost))assert.equal(again[k],paid.res[k],'tamamlanınca ikinci ödeme');
  /* gerçek ay sınırı: dailyTick / structTick / colonyBuildTick / monthTick */
  const prod=await Hp().evaluate(b=>{const E=G.emps[b];E.res.ene=Math.max(E.res.ene,500);const a0=E.res.aet||0,m=Math.floor(G.day/30);
   while(Math.floor(G.day/30)===m){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>m)monthTick();}
   const a1=E.res.aet||0;MP1Host.host.publish();return {a0,a1,rate:STRATEGIC.aet.rate};},b);
  assert.equal(+(prod.a1-prod.a0).toFixed(6),prod.rate,'ilk ay üretimi tam bir kez');
  await settle('UA-A2-uretim');
  await wait(B,v=>Math.abs((G.p.res.aet||0)-v)<1e-9,prod.a1);await B.evaluate(()=>{UI.closeModal();UI.tab('sistem');UI.refresh();});
  await shot(B,'ua-a2-uretim');M.aet=prod.a1;return prod;
 });
 await test('UA-A2 · stok yetersiz / abluka / yabancı toprak gerekçeleri; iptal ödemesiz; iki eşzamanlı emirden yalnız biri',async()=>{
  const {Y,f1,f2}=M.fx,st=STRUCT.nan,b=ids[0],c=ids[1],q=()=>cmdx('B',{kind:'remoteQuote',fleet:f1,sys:Y,key:st});
  const set=fn=>Hp().evaluate(([b,c,Y,fn])=>{const E=G.emps[b],s=G.sys[Y];(new Function('E','s','c',fn))(E,s,c);MP1Host.host.publish();},[b,c,Y,fn]);
  await set('E._min=E.res.min;E.res.min=10;');const poor=await q();await set('E.res.min=E._min;delete E._min;');
  await set('s.cr=5;');const block=await q();await set('s.cr=0;');
  await set('s._o=s.owner;s.owner=c;');const foreign=await q();await set('s.owner=s._o;delete s._o;');
  assert.match(poor.extra.why,/Kaynaklar yetersiz/);assert.match(block.extra.why,/abluka/);assert.match(foreign.extra.why,/kendi veya sahipsiz/);
  const res0=await Hp().evaluate(b=>JSON.stringify(G.emps[b].res),b);
  const en=await cmdx('B',{kind:'remoteBuild',fleet:f1,sys:Y,key:st});assert.equal(en.status,'ok');
  const cancel=await cmdx('B',{kind:'remoteCancel',fleet:f1,id:en.extra.id});assert.equal(cancel.status,'ok');
  assert.equal(await Hp().evaluate(b=>JSON.stringify(G.emps[b].res),b),res0,'iptal kaynak değiştirdi');
  const two=await Promise.all([cmdx('B',{kind:'remoteBuild',fleet:f1,sys:Y,key:st}),cmdx('B',{kind:'remoteBuild',fleet:f2,sys:Y,key:st})]);
  assert.equal(two.filter(r=>r.status==='ok').length,1,'iki eşzamanlı emir: '+JSON.stringify(two));
  await settle('UA-A2-ret');return {poor:poor.extra.why,block:block.extra.why,foreign:foreign.extra.why,two:two.map(r=>r.status)};
 });
 await test('UA-A2 · aynı oda kopma: süren Y görevi B\'de görünür; kayıt → yeni oda: süren iş tek kez tamamlanır, bedel tekrarlanmaz',async()=>{
  const {Y}=M.fx,st=STRUCT.nan,b=ids[0];
  await lanes.B.down();try{await wait(B,()=>!MP1Join.ws||MP1Join.ws.readyState!==1,undefined,30000);}finally{await lanes.B.up();}
  await wait(B,()=>MP1Join.hostOnline&&MP1Join.ws?.readyState===1&&MP6Stars.S.started,undefined,60000);await settle('UA-A2-kopma');
  assert.equal(await B.evaluate(()=>Object.values(RemoteConstruction.state().queues).flat().length),1,'kopma sonrası görev kayboldu');
  /* host gemiyi yürütür, inşaat başlar (ödenir); kaydeder */
  await Hp().evaluate(()=>{for(let i=0;i<60;i++){RemoteConstruction.tick();stepFleets(25);}RemoteConstruction.tick();MP1Host.host.publish();});
  await wait(Hp(),([Y,st])=>G.sys[Y].work.some(w=>w.key===st),[Y,st]);
  const paid=await Hp().evaluate(b=>({...G.emps[b].res}),b);
  await Hp().evaluate(async()=>{MP1Host.lastSave=null;await MP1Host.mp4.saveNow('manual');});await wait(Hp(),()=>MP1Host.lastSave?.ok);
  await newRoom('UA-A2-yeni-oda');
  const done=await Hp().evaluate(([Y,st,b])=>{structTick(10000);RemoteConstruction.tick();MP1Host.host.publish();return {built:G.sys[Y].built[st],res:{...G.emps[b].res},work:G.sys[Y].work.filter(w=>w.key===st).length};},[Y,st,b]);
  assert.equal(done.built,b);assert.equal(done.work,0);for(const k of ['min','ala'])assert.equal(done.res[k],paid[k],'yeni odada ikinci ödeme '+k);
  await settle('UA-A2-yeni-oda-bitti');
  await wait(B,([Y,st])=>G.sys[Y].built?.[st]===0,[Y,st]);await shot(B,'ua-a2-yeni-oda');return {built:true};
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
 /* ── A3: özel materyal kargosu ── */
 await test('UA-A3 · fikstür: B ↔ C limanlı ticaret ortağı, ortak hat; B\'nin Aether (A2 üretimi + sentetik ek) ve Nanomateryal stoğu',async()=>{
  const fx=await Hp().evaluate(([b,c])=>{const E=G.emps[b],O=G.emps[c];
   for(const x of [E,O]){const k=x.colonies[0],pl=G.sys[k.s].planets[k.p];pl.col.b.liman=Math.max(1,pl.col.b.liman||0);}
   const a=G.sys[E.colonies[0].s],o=G.sys[O.colonies[0].s];if(!a.lanes.includes(o.id)){a.lanes.push(o.id);o.lanes.push(a.id);}
   for(const s of [a,o])for(const x of [E,O]){if(!s.seen.includes(x.id))s.seen.push(x.id);if(!(s.surv||=[]).includes(x.id))s.surv.push(x.id);}
   for(const [x,y] of [[E,O],[O,E]]){x.contact[y.id]=true;(x.pact||={})[y.id]=true;x.rel[y.id]=85;if(x.war)delete x.war[y.id];if(x.embargo)delete x.embargo[y.id];}
   E.res.aet=6;E.res.nan=4;O.res.aet=0;O.res.nan=0;O.techs.f_aether=true;
   /* sentetik fikstür deterministik olsun: galaksideki korsan / B-C'ye düşman silahlı filolar kaldırılır (500/16 ilk iki koşuda
      rota üzerindeki korsan konvoyu gerçekten yağmaladı → 'raided'; kayıp yolu doğru, ama bu test teslimi sınar). Yağma kilidi temizlenir. */
   const hostile=f=>{const x=G.emps[f.e];return x&&f.e!==b&&f.e!==c&&isArmed(f)&&(x.wild||x.war?.[b]||x.war?.[c]);};
   const removed=[];for(let i=G.fleets.length-1;i>=0;i--)if(hostile(G.fleets[i])){removed.push(G.fleets[i].id);G.fleets.splice(i,1);}
   G.raids={};
   updateVision();Commerce.state();MP1Host.host.publish();return {a:a.id,o:o.id,aet:E.res.aet,removedHostile:removed.length};},ids);
  M.a3={fx};await syncCheck('UA-A3-fikstur');return fx;
 });
 const giftUI=async(r,v)=>{
  await closeAll(B);await B.evaluate(c=>{UI.openDiplo();UI.selectDiploIdentity(c);},ids[1]);
  await tap(B,'#diploPane [data-a="gift"]');await wait(B,()=>!!document.getElementById('giftRare'));
  await B.evaluate(()=>{document.getElementById('giftRare').open=true;});
  await B.locator('#giftRareRes').selectOption(r);await B.locator('#giftRareN').selectOption(String(v));
  await sleep(300);return B.evaluate(()=>({why:document.getElementById('giftRareWhy')?.textContent||'',disabled:document.getElementById('giftRareSend').disabled}));
 };
 await test('UA-A3 · B gerçek HEDİYE penceresinden 3 Aether: host fiziksel kargo sözleşmesi, 3 birim ayrılır; hızlı borsa kapalı',async()=>{
  const b=ids[0],c=ids[1];const s=await giftUI('aet',3);assert.equal(s.disabled,false,'gönder kapalı: '+s.why);
  const n0=await Hp().evaluate(()=>G.commerce.contracts.length);await tap(B,'#giftRareSend');
  await wait(Hp(),n=>G.commerce.contracts.length>n,n0);
  const k=await Hp().evaluate(([b,c])=>{const k=G.commerce.contracts.at(-1);return {id:k.id,legs:k.legs.map(l=>({r:l.r,v:l.v,from:l.e,to:l.to})),held:Commerce.committed(G.emps[b],'aet')};},[b,c]);
  assert.deepEqual(k.legs.map(l=>[l.r,l.v,l.from,l.to]),[['aet',3,b,c]]);assert.equal(k.held,3);
  const mk=await cmdx('B',{kind:'market',sat:'aet',al:'min',amount:1,expect:1});assert.notEqual(mk.status,'ok','hızlı borsa özel materyali kabul etti');
  M.a3.k=k.id;await settle('UA-A3-gonder');await shot(B,'ua-a3-hediye');return {k,market:mk.status+':'+(mk.code||'')};
 });
 await test('UA-A3 · ayrılmış stok: ikinci 4 Aether penceresi gerekçe gösterir / host reddeder; C yetkisiz; aynı cid tekrarı ikinci sözleşme açmaz; 13 birim geçersiz',async()=>{
  const b=ids[0],c=ids[1];const s=await giftUI('aet',4);
  const r=await cmdx('B',{kind:'gift',target:c,r:'aet',v:4});assert.notEqual(r.status,'ok','ayrılmış stokla ikinci gönderim');
  const cBad=await cmdx('C',{kind:'gift',target:b,r:'aet',v:1});assert.notEqual(cBad.status,'ok','C elinde olmayan materyali gönderdi');
  const big=await cmdx('B',{kind:'gift',target:c,r:'nan',v:13});assert.notEqual(big.status,'ok');
  const n0=await Hp().evaluate(()=>G.commerce.contracts.length);
  const one=await cmdx('B',{kind:'gift',target:c,r:'nan',v:2});assert.equal(one.status,'ok');
  const again=await cmdx('B',{kind:'gift',target:c,r:'nan',v:2},one.cid);
  const n1=await Hp().evaluate(()=>G.commerce.contracts.length);assert.equal(n1,n0+1,'aynı cid ikinci sözleşme açtı');
  await closeAll(B);await settle('UA-A3-ret');
  return {ui:s,second:[r.status,r.code,(r.detail||[]).join(' ')],cBad:cBad.status,big:big.status,replay:again.status};
 });
 await test('UA-A3 · fiziksel yükleme / yol / varış; C hattı yolda kopar; tek teslim, iki yanda stok; C 3 Aether ile Aether Reaktörü kurar',async()=>{
  const b=ids[0],c=ids[1],k=M.a3.k;
  const s0=await Hp().evaluate(([b,c])=>({b:G.emps[b].res.aet,c:G.emps[c].res.aet}),[b,c]);
  await lanes.C.down();
  try{await Hp().evaluate(()=>{for(let i=0;i<30;i++){G.day+=.5;Commerce.tick(.5);}MP1Host.host.publish();});
   const mid=await Hp().evaluate(k=>{const x=G.commerce.contracts.find(x=>x.id===k);return {status:x.status,convoys:G.commerce.convoys.filter(v=>v.contract===k).map(v=>v.status)};},k);M.a3.mid=mid;}
  finally{await lanes.C.up();}
  await wait(C,()=>MP1Join.hostOnline&&MP1Join.ws?.readyState===1&&MP6Stars.S.started,undefined,60000);
  await Hp().evaluate(k=>{for(let i=0;i<800&&!G.commerce.convoys.filter(v=>v.contract===k).every(v=>Commerce.terminal(v));i++){G.day+=.5;Commerce.tick(.5);}MP1Host.host.publish();},k);
  const end=await Hp().evaluate(([b,c,k])=>({b:G.emps[b].res.aet,c:G.emps[c].res.aet,conv:G.commerce.convoys.filter(v=>v.contract===k).map(v=>v.status),held:Commerce.committed(G.emps[b],'aet'),att:G.commerce.convoys.filter(v=>v.contract===k).map(v=>v.attackers.map(id=>{const f=G.fleets.find(f=>f.id===id);return f?{e:f.e,wild:!!G.emps[f.e]?.wild,war:!!G.emps[f.e]?.war?.[b]}:id;}))}),[b,c,k]);
  assert.deepEqual(end.conv,['delivered'],JSON.stringify(end));assert.equal(+(s0.b-end.b).toFixed(6),3,'B stoğu 3 düşmedi');assert.equal(+(end.c-s0.c).toFixed(6),3,'C tek teslim değil');assert.equal(end.held,0);
  await Hp().evaluate(k=>{for(let i=0;i<60;i++){G.day+=.5;Commerce.tick(.5);}MP1Host.host.publish();},k);
  assert.equal(await Hp().evaluate(c=>G.emps[c].res.aet,c),end.c,'ikinci teslim');
  await settle('UA-A3-teslim');await wait(C,v=>Math.abs((G.p.res.aet||0)-v)<1e-9,end.c);
  const proj=await Hp().evaluate(c=>{const O=G.emps[c],k=O.colonies.find(k=>{const pl=G.sys[k.s].planets[k.p];return !pl.col.q?.length&&colonyUsed(pl.col)<colonySlots(pl.col,O,pl);});if(!k)return null;return {sys:k.s,planet:k.p};},c);
  if(proj){await Hp().evaluate(c=>{const O=G.emps[c];O.res.min=O.res.ala=Math.max(O.res.min,2000);MP1Host.host.publish();},c);await settle('UA-A3-proje-hazir');
   const bld=await cmdx('C',{kind:'build',sys:proj.sys,planet:proj.planet,key:'aether_reaktor'});assert.equal(bld.status,'ok',JSON.stringify(bld));
   assert.equal(await Hp().evaluate(c=>G.emps[c].res.aet,c),end.c-3,'proje 3 Aether harcamadı');}
  await shot(C,'ua-a3-teslim');return {mid:M.a3.mid,end,project:!!proj};
 });
 await test('UA-A3 · kayıt → yeni oda yolda Nanomateryal kargosu: tek teslim',async()=>{
  const b=ids[0],c=ids[1];
  /* önceki testin 2 Nanomateryal kargosu A3 teslim döngüsünde bitti: kayıttan ÖNCE yeni, yolda bir kargo aç */
  await Hp().evaluate(b=>{G.emps[b].res.nan=Math.max(G.emps[b].res.nan||0,2);MP1Host.host.publish();},b);await settle('UA-A3-yeni-oda-hazir');
  const g=await cmdx('B',{kind:'gift',target:c,r:'nan',v:2});assert.equal(g.status,'ok',JSON.stringify(g));
  const k=await Hp().evaluate(()=>G.commerce.contracts.filter(x=>x.legs.some(l=>l.r==='nan')).at(-1).id);
  const mid=await Hp().evaluate(k=>{const st=()=>G.commerce.convoys.filter(v=>v.contract===k).map(v=>v.status);
   for(let i=0;i<200&&!st().some(s=>s==='moving');i++){G.day+=.5;Commerce.tick(.5);}MP1Host.host.publish();return st();},k);
  assert.ok(mid.length&&!mid.every(s=>s==='delivered'),'kayıt anında kargo yolda değil: '+JSON.stringify(mid));
  const s0=await Hp().evaluate(c=>G.emps[c].res.nan||0,c);
  await Hp().evaluate(async()=>{MP1Host.lastSave=null;await MP1Host.mp4.saveNow('manual');});await wait(Hp(),()=>MP1Host.lastSave?.ok);
  await newRoom('UA-A3-yeni-oda');
  const end=await Hp().evaluate(([c,k])=>{for(let i=0;i<800&&!G.commerce.convoys.filter(v=>v.contract===k).every(v=>Commerce.terminal(v));i++){G.day+=.5;Commerce.tick(.5);}
   for(let i=0;i<60;i++){G.day+=.5;Commerce.tick(.5);}MP1Host.host.publish();return {c:G.emps[c].res.nan||0,conv:G.commerce.convoys.filter(v=>v.contract===k).map(v=>v.status)};},[c,k]);
  assert.deepEqual(end.conv,['delivered']);assert.equal(+(end.c-s0).toFixed(6),2,'yeni odada tek teslim değil');
  await settle('UA-A3-yeni-oda-bitti');return end;
 });
 /* ── D14: yabancı altyapıya erişim güvenliği (yol host'ta hesaplanır; kapı izni yoksa atlama yok, ayna görünmeyen kapıyı sızdırmaz) ── */
 await test('UA-D14 · B silahlı filosu C\'nin iki kapısı arasından izinsiz atlayamaz; ittifakla atlar; C\'nin görünmeyen kapısı B aynasında yok',async()=>{
  const b=ids[0],c=ids[1];
  const fx=await Hp().evaluate(([b,c])=>{const E=G.emps[b],O=G.emps[c];
   const mine=G.sys.filter(s=>s.owner===c).map(s=>s.id);const from=G.sys[O.home];
   const far=G.sys.filter(s=>s.owner<0&&s.id!==E.home).sort((x,y)=>dist(y,from)-dist(x,from))[0];
   territoryOwnerSet(far,c);(far.built||={}).kapi=c;(from.built||={}).kapi=c;G._structAt=-1;
   for(const [x,y] of [[E,O],[O,E]]){if(x.war)delete x.war[y.id];if(x.ally)delete x.ally[y.id];if(x.passage)delete x.passage[y.id];}
   const f=newFleet(E,from.id,[{c:'kor'}],'UA D14');updateVision();MP1Host.host.publish();
   return {f:f.id,from:from.id,far:far.id,lanePath:findPath(from.id,far.id,null)?.length};},[b,c]);
  await settle('UA-D14-fikstur');
  const jumps=()=>Hp().evaluate(([fid])=>{const f=G.fleets.find(x=>x.id===fid);const p=[f.mv?f.mv.from:f.sys,...f.path];let j=0;for(let i=1;i<p.length;i++)if(!G.sys[p[i-1]].lanes.includes(p[i]))j++;return {len:f.path.length,j};},[fx.f]);
  const m1=await cmdx('B',{kind:'move',fleet:fx.f,to:fx.far});const p1=m1.status==='ok'?await jumps():null;
  await Hp().evaluate(([b,c,fid,from])=>{const E=G.emps[b],O=G.emps[c];E.ally[c]=true;O.ally[b]=true;const f=G.fleets.find(x=>x.id===fid);f.path=[];delete f.mv;f.sys=from;MP1Host.host.publish();},[b,c,fx.f,fx.from]);
  await settle('UA-D14-ittifak');
  const m2=await cmdx('B',{kind:'move',fleet:fx.f,to:fx.far});const p2=await jumps();
  const leak=await B.evaluate(()=>G.sys.filter(s=>s.built&&s.built.kapi!==undefined).map(s=>s.id));
  const vis=await Hp().evaluate(b=>{const e=G.emps[b];return [...humanVisionContext(e).visible];},b);
  for(const id of leak)assert.ok(vis.includes(id),'B aynasında görünmeyen kapı '+id);
  if(p1)assert.equal(p1.j,0,'izinsiz kapı atlaması');assert.equal(m2.status,'ok');assert.equal(p2.j,1,'ittifakta kapı kullanılmadı');assert.ok(p2.len<(fx.lanePath||99));
  await Hp().evaluate(([b,c])=>{const E=G.emps[b],O=G.emps[c];delete E.ally[c];delete O.ally[b];MP1Host.host.publish();},[b,c]);
  await settle('UA-D14-son');return {m1:m1.status+':'+(m1.code||''),p1,p2,lanePath:fx.lanePath,leak};
 });
};
