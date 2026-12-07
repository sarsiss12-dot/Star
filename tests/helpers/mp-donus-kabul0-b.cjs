'use strict';
/* MP-DÖNÜŞ-KABUL.0 — Kapı B: Save8 kaydı → host / misafirler / relay SÜRECİ tamamen kapanır → yeni relay → kayıttan YENİ odada (farklı kod) dönüş (MP8_SCEN=DB).
   A'dan ayrıdır: A'nın PASS'i B'yi, B'nin PASS'i A'yı kanıtlamaz. Üretim kipi relay + TLS vekili + oyuncu başına hat; ayrı kalıcı Chromium profilleri; gerçek misafir
   arayüzü; gerçek Save8 (MP1Host.mp4.saveNow → IndexedDB). Fiziksel Android / internet / Render DEĞİL. Varsayılan 100 sistem / 9 AI; MP8_DK500=1 → 500 / 16.
   Her hazırlık adımı "doğal" (oyunun kendi akışı: kurulum, keşif, misafirin kendi komutu / dokunuşu) ya da "sentetik" (host'ta motor giriş noktası / kaynak) diye yazılır.
   DB0 hazırlık · B1 kayıt + özet (Save8 SHA-256, gün, RNG, koltuk eşlemesi, bekleyen karar / teklif, ilan / sözleşme / konvoy / konsey / savaş / federasyon)
   B2 kapanış + yeni relay + KAYITLI OYUNA DEVAM ET → farklı kod; host misafirsiz 30 gün ilerler · B3 eski kod yeni odayı açmaz; kimliksiz X devlet alamaz;
   B ana menü ODAYA KATIL + yeni kod, C davet bağlantısı → aynı devlet / ad / koltuk / sensör haritası · B4 kişisel olaylar sahibinde, süre / sızıntı
   B5 ilk filo rotası + ilk tersane emri (gerçek dokunuş) tam bir kez, yanıt kaybı + aynı cid, bekleyen teklifin yeniden onayı tek işlem
   B6 yeni odada B tekrar kopar → aynı koltuk · B7 aynı girdi → aynı gün / RNG; Save8 SHA eşitliği ÖLÇÜLÜR (P62 _reach genel farkı bu fazın konusu değil), süresiz ilan gidiş-dönüş */
const assert=require('assert/strict');
const fs=require('fs'),path=require('path');
module.exports=async X=>{const {test,pg,metrics,sleep,wait,tap,shot,lanes,origin,open,ctx,startRelay,stopRelay,getCode,setCode,CANON,HOSTLIB,GUESTLIB,TIMERS,settle,syncCheck,advance,cmd,errors,out}=X;
 const O=require('./mp-donus-kabul0-ortak.cjs')(X);const {D,trace,flush}=O;const H=()=>pg.H,B=()=>pg.B,C=()=>pg.C;
 const E={},S={prep:[]};
 const ready=(p,e,t=120000)=>wait(p,e=>window.MP6Stars&&MP6Stars.S.started&&!document.getElementById('game').classList.contains('hidden')&&MP1Join.empireId===e,e,t);
 const back=(n,t=60000)=>wait(pg[n],()=>MP1Join.hostOnline&&MP1Join.screen!=='join'&&MP1Join.ws&&MP1Join.ws.readyState===1,undefined,t);
 const cards=p=>p.evaluate(()=>{UI.drawInbox();const vis=[...document.querySelectorAll('#inbox .nCard')].map(c=>(c.querySelector('.nTxt b')||c).textContent.trim());
   UI.act('topStatus');const list=document.getElementById('modal').innerText;UI.closeModal();return {vis,list};});
 const sees=(c,t)=>c.vis.some(x=>x.includes(t))||c.list.includes(t);
 const prep=(what,kind,detail)=>{S.prep.push({what,kind,...(detail?{detail}:{})});};
 /* salt okunur dünya özeti (host) */
 const summary=()=>H().evaluate(async ids=>{const s=serialize(),Dp=MP1Host.host.dip,st=__mp8.state();
   const pend=e=>(G.emps[e].decisions?.pending||[]).filter(n=>n.status==='pending').map(n=>({id:n.id,key:n.key,kind:n.kind,born:n.born,exp:n.expires??n.until??null}));
   const sensor=e=>{const v=humanVisionContext(G.emps[e]).visible;return {visible:v.size,known:Object.keys(G.emps[e].mapOwners||{}).length,seen:G.sys.filter(x=>x.seen&&x.seen.includes(e)).length};};
   const seats=[...MP1Host.host.state.players.values()].filter(p=>p.playerId!=='host').map(p=>({pid:p.playerId,e:p.empireId,name:p.name,conn:!!p.conn}));
   const board=G.market&&G.market.board?G.market.board.list.map(L=>({id:L.id,by:L.by,st:L.st,until:L.until,forever:Commerce.boardForever(L),r:L.r,v:L.v,mode:L.mode})):[];
   return {save8sha:await __sha(s),save8bytes:s.length,day:G.day,dayInt:Math.floor(G.day),rng:String(RND_STATE),speed:G.speed|0,pause:MP1Host.pause?MP1Host.pause.state():null,seats,
     names:Object.fromEntries(Object.values(ids).map(e=>[e,G.emps[e].name])),pending:Object.fromEntries(Object.values(ids).map(e=>[e,pend(e)])),sensor:Object.fromEntries(Object.values(ids).map(e=>[e,sensor(e)])),
     offers:Dp.offers.filter(o=>o.status==='pending').map(o=>({id:o.id,from:o.from,to:o.to,expires:o.expires})),board,
     contracts:G.commerce?(G.commerce.contracts||[]).length:0,convoys:G.commerce?(G.commerce.convoys||[]).length:0,council:G.council?{members:G.council.members.length,laws:Object.keys(G.council.laws||{}),vote:!!G.council.vote}:null,
     wars:st.wars,feds:st.feds,vassal:st.vassal,
     yard:Object.fromEntries(Object.values(ids).map(e=>[e,G.sys.reduce((a,x)=>a+(x.queue||[]).filter(q=>q.e===e).length,0)])),
     fleets:Object.fromEntries(Object.values(ids).map(e=>[e,G.fleets.filter(f=>f.e===e&&f.ships.length).map(f=>f.id+'@'+f.sys+'>'+(f.path.length?f.path.at(-1):f.mv?f.mv.to:'-')).sort()]))};},{B:E.B,C:E.C});
 const guestView=p=>p.evaluate(()=>({e:MP1Join.empireId,name:G.p.name,day:Math.floor(G.day),seen:G.sys.filter(s=>s.seen&&s.seen.includes(0)).length,code:MP1Join.code,saveId:MP1Join.saveId}));

 await test('DB0 hazırlık: doğal keşif + misafirin kendi tersane / filo / teklif emirleri; sentetik olay kararı, Konsey borsaKur + liman ve süresiz ilan (işaretli)',async()=>{
   await O.hostLog();for(const n of ['B','C']){E[n]=await O.empOf(pg[n]);await O.frames(pg[n]);}D.start={code:getCode(),E:{...E},conf:{...metrics.conf}};
   await advance(20);prep('20 gün oyun (keşif, AI turu)','doğal');await settle('db0-a');
   await O.fund(E.B);prep('B kaynak ≥20000 min/ala/ene (tersane emri için)','sentetik');
   S.ship=await O.shipTap(B(),E.B,'DB0 B tersane emri (gerçek dokunuş)');prep('B tersane kuyruğu (gerçek dokunuş)','doğal',S.ship.ship);
   const mv=await O.fleetMove('B',E.B,'DB0 B filo rotası',cmd);prep('B filo rotası (misafir MP komutu)','doğal',mv&&mv.plan);S.move=mv&&mv.plan;
   S.ev=await H().evaluate(([b,c])=>{const m=document.getElementById('modal');if(m&&!m.classList.contains('hidden'))UI.closeModal();const evs=EVENTS.filter(e=>e.ch&&e.ch.length>1&&!e.chain);
     const rb=UI.event(evs[1],G.emps[b]),rc=UI.event(evs[2],G.emps[c]);const an=ANOMALIES.filter(a=>a.ch&&a.ch.length>1)[1]||ANOMALIES[0];const ra=UI.anomaly(an,G.sys[G.emps[b].home],G.emps[b]);
     G.emps[c].res.etk=Math.max(G.emps[c].res.etk,60);
     G.council={name:'Sentetik Konsey',founder:0,president:0,members:G.emps.filter(e=>!e.wild).map(e=>e.id),laws:{borsaKur:true},targeted:{},treasury:0,terms:{},voteIn:12,vote:null,dead:false};marketInit();
     const hs=G.sys[G.emps[b].home],col=hs.planets.find(p=>p.col&&p.owner===b);col.col.b.liman=1;G.emps[b].res.etk=Math.max(G.emps[b].res.etk,60);Commerce.state();
     MP1Host.host.publish();return {b:evs[1].n,c:evs[2].n,an:an.n,rb,rc,ra};},[E.B,E.C]);
   assert(S.ev.rb.ok&&S.ev.rc.ok&&S.ev.ra.ok,'olaylar '+JSON.stringify(S.ev));prep('B ve C\'ye birer karar olayı + B\'ye anomali (UI.event / UI.anomaly)','sentetik',S.ev);
   prep('C Etki ≥60, Konsey borsaKur, B başkent limanı','sentetik');
   const of=await cmd('C',{kind:'offer',to:E.B,give:[{t:'res',r:'etk',v:7}],want:[]});assert.equal(of.status,'ok','C → B teklif ('+of.code+')');
   S.offer=await H().evaluate(([b,c])=>MP1Host.host.dip.offers.filter(o=>o.status==='pending'&&o.from===c&&o.to===b).at(-1).id,[E.B,E.C]);prep('C → B bekleyen Etki teklifi (misafir MP komutu)','doğal',S.offer);
   const bp=await cmd('B',{kind:'board',op:'post',spec:{side:'sell',r:'min',v:20,mode:'monthly',every:30,months:12,days:0,price:{r:'ene',v:15}}});
   S.board=bp.status==='ok'?await H().evaluate(b=>G.market.board.list.filter(L=>L.by===b).at(-1),E.B):null;prep('B süresiz aylık ilan (misafir board komutu, days 0)','doğal',{status:bp.status,code:bp.code,id:S.board&&S.board.id});
   assert(S.board&&S.board.until===9e15,'süresiz ilan host\'ta ('+bp.status+' '+bp.code+')');
   await syncCheck('DB0');const cb=await cards(B()),cc=await cards(C());
   assert(sees(cb,S.ev.b)&&!sees(cb,S.ev.c),'B kendi olayı');assert(sees(cc,S.ev.c)&&!sees(cc,S.ev.b),'C kendi olayı');await trace('DB0',['B','C']);D.prep=S.prep;});

 await test('B1 Save8: OYUNU KAYDET → SHA-256, gün, RNG, koltuk eşlemesi, bekleyen karar / teklif, ilan / sözleşme / konvoy / konsey / savaş / federasyon özeti; kayıt dünyayı değiştirmez',async()=>{
   await H().evaluate(()=>MP1Host.host.local({kind:'speed',value:0}));S.gB0=await guestView(B());S.gC0=await guestView(C());
   S.pre=await summary();S.preText=await H().evaluate(()=>serialize());const t0=Date.now();await H().evaluate(()=>MP1Host.mp4.saveNow('manual'));await wait(H(),()=>MP1Host.lastSave&&MP1Host.lastSave.ok);S.saveMs=Date.now()-t0;
   S.post=await summary();S.saveId=await H().evaluate(async()=>(await MP4Save.list())[0].saveId);
   S.pkg=await H().evaluate(async()=>{const r=(await MP4Save.list())[0];return {saveId:r.saveId,keys:Object.keys(r)};});
   for(const n of ['B','C']){const s=await pg[n].evaluate(id=>JSON.parse(localStorage.getItem('mp4:save:'+id)||'null'),S.saveId);assert(s&&s.empire===E[n],n+' cihazında kayıt kimliği');}
   const tokens=await H().evaluate(()=>__mp8.tokens());const pkg=await H().evaluate(()=>JSON.stringify(MP1Host.host.snapshot({}).pkg));for(const t of tokens)assert(!pkg.includes(t),'pakette jeton yok');
   D.b1={pre:S.pre,saveMs:S.saveMs,saveId:S.saveId,pkgBytes:pkg.length,guest:{B:S.gB0,C:S.gC0}};
   console.log('B1 '+JSON.stringify({sha:S.pre.save8sha,day:S.pre.day,rng:S.pre.rng,seats:S.pre.seats,offers:S.pre.offers.length,board:S.pre.board.length}));
   assert.equal(S.post.save8sha,S.pre.save8sha,'kaydetmek Save8 baytlarını değiştirmez');assert.equal(S.post.rng,S.pre.rng);});

 await test('B2 H, B, C ve relay süreci kapanır → yeni relay → KAYITLI OYUNA DEVAM ET → yeni oda, FARKLI kod; host misafirsiz 30 gün ilerler',async()=>{
   S.oldCode=getCode();for(const n of Object.keys(ctx))await ctx[n].close().catch(()=>{});for(const n of Object.keys(pg))delete pg[n];
   const pid1=metrics.relayPid1;await stopRelay();const pid2=await startRelay();metrics.relayPid2=pid2;assert.notEqual(pid1,pid2,'yeni relay süreci');
   const h=await open('H');await h.addInitScript(TIMERS);await h.goto(origin.H+'/');await wait(h,()=>typeof setupGame==='function'&&document.getElementById('mp1Btn'),undefined,60000);
   await tap(h,'#mp1Btn');await wait(h,()=>MP1Host.screen==='menu');await tap(h,'[data-m="saves"][data-mode="resume"]');await wait(h,()=>document.querySelector('#mp1 [data-save]'));
   await tap(h,'#mp1 [data-save] [data-m="resume"]');await wait(h,()=>document.getElementById('mp1Sheet'));await tap(h,'#mp1Sheet [data-m="sheetOk"]');
   await wait(h,()=>MP1Host.lobby&&MP1Host.lobby.phase==='resume',undefined,120000);const code1=await h.evaluate(()=>MP1Host.code);
   assert.notEqual(code1.replace(/-/g,''),S.oldCode.replace(/-/g,''),'yeni oda kodu farklı');setCode(code1);S.newCode=code1;
   await h.evaluate(CANON);await h.evaluate(HOSTLIB);await O.hostLog();
   S.loaded=await summary();S.loadText=await H().evaluate(()=>serialize());   /* B7: aynı girdi → aynı gün / RNG; Save8 SHA eşitliği ölçülür */
   await tap(h,'[data-m="resumeGo"]');await wait(h,()=>document.getElementById('mp1Sheet'));await tap(h,'#mp1Sheet [data-m="sheetOk"]');await wait(h,()=>MP1Host.started&&MP1Host.host.lobby.phase==='ingame',undefined,60000);
   await h.evaluate(()=>{const m=document.getElementById('modal');if(m&&!m.classList.contains('hidden'))UI.closeModal();MP1Host.host.local({kind:'speed',value:0});});
   S.started=await summary();await advance(30);S.after30=await summary();
   D.b2={oldCode:S.oldCode,newCode:code1,relay:[pid1,pid2],loaded:S.loaded,started:{day:S.started.day,rng:S.started.rng,sha:S.started.save8sha},after30:{day:S.after30.day,offers:S.after30.offers,pending:S.after30.pending}};
   assert.equal(S.loaded.day,S.pre.day,'gün aynı');assert.equal(S.loaded.rng,S.pre.rng,'RNG aynı');assert(S.after30.day>=S.pre.day+30,'host 30 gün ilerledi');});

 await test('B3 eski kod yeni odayı açmaz; kimliksiz X devlet alamaz; B ana menü ODAYA KATIL + yeni kod, C davet bağlantısı → aynı devlet / ad / koltuk / sensör haritası',async()=>{
   const x=await open('X');await x.addInitScript(TIMERS);await x.goto(origin.X+'/mp/play?code='+S.oldCode.replace(/-/g,''));await wait(x,()=>window.MP1Join&&document.getElementById('jName'));
   await x.fill('#jName','Xeno');await tap(x,'[data-j="go"]');await wait(x,()=>MP1Join.err||MP1Join.empireId!==null,undefined,30000).catch(()=>{});await sleep(800);
   const oldTry=await x.evaluate(()=>({e:MP1Join.empireId,err:MP1Join.err,code:MP1Join.errCode||null,stage:MP1Join.errStage||null}));
   await x.goto(origin.X+'/mp/play?code='+S.newCode.replace(/-/g,''));await wait(x,()=>window.MP1Join&&document.getElementById('jName'));if(await x.evaluate(()=>!MP1Join.ws))await tap(x,'[data-j="go"]');
   await wait(x,()=>MP1Join.err||MP1Join.empireId!==null,undefined,30000).catch(()=>{});await sleep(800);
   const noId=await x.evaluate(()=>({e:MP1Join.empireId,err:MP1Join.err,code:MP1Join.errCode||null}));await ctx.X.close();delete pg.X;delete ctx.X;
   assert.equal(oldTry.e,null,'eski kod devlet vermez');assert(oldTry.err,'eski kodda açık hata');assert.equal(noId.e,null,'kimliksiz X devlet almaz');assert(noId.err,'X açık hata görür');
   const t0=Date.now();const b=await open('B');await b.addInitScript(TIMERS);await b.goto(origin.B+'/');await wait(b,()=>document.getElementById('mp1Btn'),undefined,60000);await tap(b,'#mp1Btn');await tap(b,'[data-m="join"]');
   await b.waitForURL(u=>/\/mp\/play/.test(String(u)),{timeout:20000});await wait(b,()=>document.getElementById('jCode'));await b.fill('#jCode',S.newCode);await tap(b,'[data-j="go"]');await ready(b,E.B);const bMs=Date.now()-t0;
   const t1=Date.now();const c=await open('C');await c.addInitScript(TIMERS);await c.goto(origin.C+'/mp/play?code='+S.newCode);await wait(c,()=>window.MP1Join&&document.getElementById('jName'));
   if(await c.evaluate(()=>!MP1Join.ws))await tap(c,'[data-j="go"]');await ready(c,E.C);const cMs=Date.now()-t1;
   for(const p of [b,c]){await p.evaluate(CANON+GUESTLIB);await O.frames(p);}await settle('B3');
   const now=await summary(),gB=await guestView(b),gC=await guestView(c);
   D.b3={oldCode:oldTry,noIdentity:noId,joinMs:{B:bMs,C:cMs},seats:now.seats,guest:{B:gB,C:gC},sensor:{pre:S.pre.sensor,now:now.sensor}};
   for(const [n,g] of [['B',gB],['C',gC]]){assert.equal(g.e,E[n],n+' aynı devlet');assert.equal(g.name,S.pre.names[E[n]],n+' aynı ad');assert.equal(g.saveId,S.saveId,n+' aynı kayıt kimliği');
     assert(g.seen>=S['g'+n+'0'].seen,n+' sensör haritası korunur ('+S['g'+n+'0'].seen+' → '+g.seen+')');}
   assert.deepEqual(now.seats.map(s=>s.e).sort(),S.pre.seats.map(s=>s.e).sort(),'koltuk eşlemesi aynı');assert.equal(now.seats.length,2,'ek koltuk yok');
   for(const n of ['B','C'])assert(now.sensor[E[n]].known>=S.pre.sensor[E[n]].known,n+' host tarafı bilinen sahiplik haritası korunur');
   await syncCheck('B3');await trace('B3',['B','C']);});

 await test('B4 30 gün sonra kişisel olaylar sahibinde (ya da kanıtlı süre dolması), C\'de B\'nin olayı yok; ayna rev\'i ve gün tutarlı',async()=>{
   const cb=await cards(B()),cc=await cards(C());const hp=S.after30.pending;
   const keep=S.pre.pending[E.B].map(d=>{const h=hp[E.B].find(x=>x.id===d.id);return {id:d.id,key:d.key,still:!!h,exp:d.exp};});
   D.b4={keep,cardsB:cb.vis,cardsC:cc.vis};
   for(const k of keep)if(!k.still)assert(k.exp!==null&&k.exp<=S.after30.day,'karar kaybolmadı, süresi doldu: '+JSON.stringify(k));
   if(keep.find(k=>k.key&&k.key.startsWith('ev:')&&k.still))assert(sees(cb,S.ev.b),'B kayıt öncesi olayını görür');
   assert(!sees(cb,S.ev.c),'C\'nin olayı B\'de yok');assert(!sees(cc,S.ev.b),'B\'nin olayı C\'de yok');assert(sees(cc,S.ev.c)||!hp[E.C].length,'C kendi olayını görür');
   assert(sees(cb,S.ev.an)||!hp[E.B].some(x=>x.kind==='anomaly'),'B kendi anomalisini görür');
   const g=await B().evaluate(()=>({rev:MP6Stars.S.rev,applied:MP6Stars.S.appliedRev,day:Math.floor(G.day)}));const h=await H().evaluate(e=>({rev:[...MP1Host.host.state.players.values()].find(p=>p.empireId===e).mirrorRev,day:Math.floor(G.day)}),E.B);
   D.b4.rev={guest:g,host:h};assert.equal(g.rev,h.rev);assert.equal(g.applied,h.rev);assert.equal(g.day,h.day);await syncCheck('B4');});

 await test('B5 yeni odada B\'nin ilk filo rotası + ilk tersane emri (gerçek dokunuş) tam bir kez; yanıt kaybı + aynı cid; bekleyen teklifin yeniden onayı tek işlem',async()=>{
   await O.fleetMove('B',E.B,'B5 yeni odada ilk filo rotası',cmd);await O.shipTap(B(),E.B,'B5 yeni odada ilk tersane emri');await O.shipResend(B(),E.B,'B5 yanıt kaybı + aynı cid');
   const st=await H().evaluate(id=>MP1Host.host.dip.offers.find(o=>o.id===id)?.status,S.offer);assert.equal(st,'pending','kayıt öncesi teklif bekliyor');
   const etk0=await H().evaluate(([b,c])=>[G.emps[b].res.etk,G.emps[c].res.etk],[E.B,E.C]);
   const rec=await B().evaluate(id=>{const it=DiplomaticInbox.state().records.find(x=>x.mp===id&&x.status==='pending');return it?it.id:null;},S.offer);assert(rec,'B gelen kutusunda kayıt öncesi teklif');
   const acc=await B().evaluate(r=>DiplomaticInbox.resolve(r,true),rec);await wait(H(),id=>MP1Host.host.dip.offers.find(o=>o.id===id).status==='accepted',S.offer,20000);
   const etk1=await H().evaluate(([b,c])=>[G.emps[b].res.etk,G.emps[c].res.etk],[E.B,E.C]);const again=await cmd('B',{kind:'respond',offer:S.offer,action:'accept'});
   D.b5={accept:acc,etk:[etk0,etk1],second:again};
   assert.equal(Math.round(etk1[0]-etk0[0]),7,'B +7 Etki tam bir kez');assert.equal(Math.round(etk0[1]-etk1[1]),7,'C −7 Etki tam bir kez');assert.notEqual(again.status,'ok','ikinci onay reddedilir ('+again.code+')');
   await syncCheck('B5');});

 await test('B6 yeni odada B 5 s kopar → aynı koltuk (A\'dan ayrı satır)',async()=>{
   const e=await O.empOf(B()),pid=await B().evaluate(()=>MP1Join.playerId);const t0=Date.now();await lanes.B.down();await sleep(5000);await lanes.B.up();await back('B');
   const g=await B().evaluate(()=>({e:MP1Join.empireId,pid:MP1Join.playerId,code:MP1Join.code}));const s=await H().evaluate(()=>__mp8.seats());
   D.b6={backMs:Date.now()-t0,g,seats:s};assert.equal(g.e,e);assert.equal(g.pid,pid);assert.equal(g.code.replace(/-/g,''),S.newCode.replace(/-/g,''));assert.equal(s.length,2);
   await syncCheck('B6');await trace('B6',['B','C']);});

 await test('B7 aynı girdi → aynı gün / RNG (Save8 SHA eşitliği ölçülür, P62 _reach çözüldü iddiası yok); süresiz ilan kayıt gidiş-dönüşünde birebir; C ilanı görür',async()=>{
   const pre=S.pre,ld=S.loaded;const r={dayEq:pre.day===ld.day,rngEq:pre.rng===ld.rng,shaEq:pre.save8sha===ld.save8sha,bytes:[pre.save8bytes,ld.save8bytes]};
   if(!r.shaEq){/* farkın yerini salt okunur ölç: yükleme sonrası serialize ile kayıt öncesi serialize karşılaştırması kayıt tarayıcısında yapılamaz (eski sayfa kapandı) —
       yalnız yeni sayfada iki serialize'ın kendi içinde kararlı olup olmadığını ve üst düzey alan uzunluklarını yaz */
     r.selfStable=await H().evaluate(async()=>{const a=serialize(),b=serialize();return a===b;});
     /* salt okunur yol farkı (Node'da, iki Save8 metni): hangi alanlar kayıt → yükleme gidiş-dönüşünde değişiyor */
     const A=JSON.parse(S.preText),Bv=JSON.parse(S.loadText),diffs=[];const walk=(a,b,p)=>{if(diffs.length>=400)return;if(JSON.stringify(a)===JSON.stringify(b))return;
       if(a&&b&&typeof a==='object'&&typeof b==='object'&&Array.isArray(a)===Array.isArray(b)){for(const k of new Set([...Object.keys(a),...Object.keys(b)]))walk(a[k],b[k],p+'.'+k);return;}
       diffs.push({p,a:JSON.stringify(a)?.slice(0,80),b:JSON.stringify(b)?.slice(0,80)});};walk(A,Bv,'$');
     const norm=p=>p.replace(/\.\d+(?=\.|$)/g,'.#');const groups={};for(const d of diffs){const k=norm(d.p);groups[k]=(groups[k]||0)+1;}
     r.diff={count:diffs.length,groups,sample:diffs.slice(0,25)};fs.writeFileSync(path.join(out,'save8-gidis-donus-fark.json'),JSON.stringify(r.diff,null,1));}
   const board=S.loaded.board.find(L=>L.id===S.board.id),pb=pre.board.find(L=>L.id===S.board.id);r.board={pre:pb,loaded:board};
   const cv=await C().evaluate(id=>{try{return {rows:UI.boardRows().map(L=>L.id),has:UI.boardRows().some(L=>L.id===id)};}catch(e){return {err:String(e.message).slice(0,80)};}},S.board.id);
   /* misafir ilan defterini host görünümünden alır (guest-stars UI.boardRows ← ayna 'board'); G.market misafirde kanonik değil.
      UI.boardRows devlet kimliklerini misafir bakışına çevirir (kendisi = G.p.id = 0); gerçek empireId ile karşılaştırma yanlış olur */
   const bv=await B().evaluate(id=>{try{const L=UI.boardRows().find(x=>x.id===id);return L?{until:L.until,forever:Commerce.boardForever(L),by:L.by,me:G.p.id,mine:L.by===G.p.id}:null;}catch(e){return {err:String(e.message).slice(0,80)};}},S.board.id);
   r.guestBoard={C:cv,B:bv};D.b7=r;console.log('B7 '+JSON.stringify(r));
   assert(r.dayEq&&r.rngEq,'aynı gün ve RNG');assert.deepEqual(board,pb,'süresiz ilan birebir');assert.equal(board.forever,true);
   assert(bv&&bv.forever===true&&bv.mine,'B görünümünde kendi ilanı süresiz: '+JSON.stringify(bv));assert(cv.has,'C ilanı görür');
   flush('dk-b.json');});
 flush('dk-b.json');};
