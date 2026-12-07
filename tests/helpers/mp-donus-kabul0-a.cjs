'use strict';
/* MP-DÖNÜŞ-KABUL.0 — Kapı A: AYNI ODAYA yeniden katılma (MP8_SCEN=DA). Host ve oda açık kalır; misafir hattı / sekmesi / host hattı kesilir.
   Üretim kipi relay SÜRECİ + TLS vekili + oyuncu başına kesilebilir TCP hattı; host (844×390) + B (800×360) + C (915×412) ayrı Chromium + ayrı kalıcı profil;
   gerçek STARS misafir arayüzü (/mp/play), gerçek WebSocket, gerçek Save8 motoru. Fiziksel Android / internet / Render DEĞİL.
   Varsayılan 100 sistem / 9 AI (ulu, s11); MP8_DK500=1 → 500 sistem / 16 AI (s404). Sentetik fikstür yalnız: B'ye bol kaynak (tersane emri için),
   C'ye Etki (teklif için) ve host'un motor giriş noktalarıyla (UI.event) oyuncuya özel karar olayları — her biri raporda "sentetik" işaretli.
   DA0 başlangıç imzası: oda kodu, B/C devlet + oyuncu kimliği, koltuklar
   A1 B hattı 4 s kesilir: kesik sırasında komut yerelde reddedilir (host'a hiçbir şey gitmez), aynı kod + aynı devlet + aynı oyuncu, ikinci koltuk yok,
      ayna rev'i host'unkine eşit; ardından İLK gerçek tersane emri (gerçek dokunuş) tam bir kez + tek ödeme
   A2 B tersane komutu gönderir, hat aynı anda donar (sessiz ölüm) → 30 s kopuk (host 10 gün ilerler) → döner; AYNI cid ile tekrar: tek uygulama, açık yanıt
      (ok / dup); ardından yanıt kaybı + aynı cid tekrar (J4 yolu)
   A7 B / C'ye özel olay kararı + C → B teklif (Etki) kopma öncesi ve sonrası: kendi kartı kendinde, ötekinde yok; karar ve kabul tam bir kez; host tersanesinin
      tamamladığı gemi (host yetkili üretim) dönüşte B'de
   A3 B sekmesi kapanır → aynı profilde yeni sekme aynı kodla → aynı devlet; ardından arka plan / ön plan (CDP Page.setWebLifecycleState frozen → active,
      host 5 gün ilerler): harita çerçeveleri, gün, filolar, gerçek tersane dokunuşu geri gelir
   A4 host hattı 6 s kesilir (hız 2×): misafirler "host yok", komut yerelde reddedilir, sahte sonuç yok, host'ta zaman durur; host aynı odaya döner →
      B ve C yeniden eşitlenir; ilk filo emri tam bir kez
   A6 saha belirtisi denemesi: host GERÇEK döngüde (2×) MP8_DK_A6_MIN dakika; 5 s'de bir iz (host günü, host dünya rev'i, misafire giden ayna rev'i,
      misafirde alınan / uygulanan rev, son ayna yaşı, çerçeve sayacı, hız / duraklatma nedeni, sekme görünürlüğü); dakikada bir B filo emri, ortada B 5 s kopma,
      bir host karar penceresi (duraklatma nedeni ayrı yazılır, desync sayılmaz). Takılma = host rev'i ilerlerken misafirin uygulanan rev'inin 15 s ilerlememesi.
   A5 aynı profil ikinci sekme → tek koltuk, çift ödeme yok; kimliksiz üçüncü profil X ve sahte jetonlu X B'nin devletini alamaz. */
const assert=require('assert/strict');
module.exports=async X=>{const {test,pg,metrics,sleep,wait,tap,shot,lanes,origin,ctx,getCode,CANON,HOSTLIB,GUESTLIB,TIMERS,settle,syncCheck,advance,cmd,open,errors}=X;
 const O=require('./mp-donus-kabul0-ortak.cjs')(X);const {D,trace,flush}=O;const H=()=>pg.H,B=()=>pg.B,C=()=>pg.C;
 const E={},P={};const start={};
 const seats=()=>H().evaluate(()=>__mp8.seats());
 const ready=(p,e,t=90000)=>wait(p,e=>window.MP6Stars&&MP6Stars.S.started&&!document.getElementById('game').classList.contains('hidden')&&MP1Join.empireId===e,e,t);
 const back=(n,t=60000)=>wait(pg[n],()=>MP1Join.hostOnline&&MP1Join.screen!=='join'&&MP1Join.ws&&MP1Join.ws.readyState===1,undefined,t);
 const same=async(n,label)=>{const g=await pg[n].evaluate(()=>({code:MP1Join.code.replace(/-/g,''),e:MP1Join.empireId,pid:MP1Join.playerId}));const s=await seats();
   D.rows.push({label,kind:'identity',who:n,g,seats:s});
   assert.equal(g.code,start.code,label+' '+n+' aynı oda kodu');assert.equal(g.e,E[n],label+' '+n+' aynı devlet');assert.equal(g.pid,P[n],label+' '+n+' aynı oyuncu kaydı');
   assert.equal(s.length,2,label+' ikinci koltuk yok');assert.equal(new Set(s.map(x=>x.e)).size,2);return g;};
 const cards=p=>p.evaluate(()=>{UI.drawInbox();const vis=[...document.querySelectorAll('#inbox .nCard')].map(c=>(c.querySelector('.nTxt b')||c).textContent.trim());
   UI.act('topStatus');const list=document.getElementById('modal').innerText;UI.closeModal();return {vis,list};});
 const sees=(c,t)=>c.vis.some(x=>x.includes(t))||c.list.includes(t);

 await test('DA0 başlangıç imzası: oda kodu, B / C devlet ve oyuncu kimlikleri, iki koltuk; ölçüm kancaları (salt okunur)',async()=>{
   await O.hostLog();for(const n of ['B','C']){E[n]=await O.empOf(pg[n]);P[n]=await pg[n].evaluate(()=>MP1Join.playerId);await O.frames(pg[n]);}
   start.code=getCode().replace(/-/g,'');start.seats=await seats();start.rng0=await H().evaluate(()=>String(RND_STATE));
   start.conf={...metrics.conf};D.start={code:start.code,E:{...E},P:{...P},seats:start.seats,conf:start.conf};
   assert.equal(start.seats.length,2);
   /* sentetik: B'ye tersane emirleri için bol kaynak (host'ta; RNG çekmez) */
   await O.fund(E.B);await settle('da0');await trace('DA0',['B','C']);});

 await test('A1 B hattı 4 s kesilir → aynı kod / devlet / oyuncu, ikinci koltuk yok, kesikte host\'a komut gitmez, ayna eşit; ilk gerçek tersane emri tam bir kez',async()=>{
   const t0=Date.now();await lanes.B.down();await sleep(700);
   const during=await B().evaluate(()=>MP1Join.cmd({kind:'researchMode',mode:'auto'}));await trace('A1-kesik',['B','C']);
   await sleep(3300);await lanes.B.up();await back('B');const backMs=Date.now()-t0;
   const sent=await O.cmdsOf(E.B,t0);D.rows.push({label:'A1',kind:'cut',ms:4000,backMs,during,hostCmdsDuringCut:sent.length});
   assert.equal(during.ok,false,'kesikte komut yerelde reddedilir: '+JSON.stringify(during));assert.equal(sent.length,0,'kesikte host komut almadı');
   await same('B','A1');await syncCheck('A1');await trace('A1-dönüş',['B','C']);
   await O.shipTap(B(),E.B,'A1 ilk tersane emri (dönüş sonrası)');await syncCheck('A1-emir');});

 await test('A2 komut + sessiz ölüm + 30 s kopukluk (host 10 gün) → aynı devlet, en yeni ayna; bekleyen cid aynı cid ile tekrar: tek uygulama, açık yanıt; yanıt kaybı + aynı cid',async()=>{
   const sh=await O.pickShip(B());assert(sh.k);const c={kind:'ship',sys:sh.sys,key:sh.k};const q0=await O.hostQ(sh.sys,E.B,sh.k),res0=await H().evaluate(e=>({...G.emps[e].res}),E.B);
   const first=await B().evaluate(c=>MP1Join.cmd(c),c);lanes.B.freeze();const t0=Date.now();await sleep(400);await lanes.B.down();
   const reachedHost=(await H().evaluate(cid=>window.__dk.cmd.filter(x=>x.cid===cid).length,first.cid));
   const mid=await B().evaluate(c=>MP1Join.cmd(c),{kind:'researchMode',mode:'auto'});
   await advance(10);await trace('A2-kesik',['B','C']);const left=30000-(Date.now()-t0);if(left>0)await sleep(left);
   await lanes.B.up();await back('B',90000);const backMs=Date.now()-t0;await same('B','A2');
   const again=await B().evaluate(([c,cid])=>MP1Join.cmd(c,cid),[c,first.cid]);
   const rep=await (await wait(B(),cid=>{const x=MP1Join.results.filter(r=>r.cid===cid);return x.length?x.map(r=>({status:r.status,dup:!!r.dup,code:r.code||null})):null;},first.cid,20000)).jsonValue();
   await sleep(800);const q1=await O.hostQ(sh.sys,E.B,sh.k),res1=await H().evaluate(e=>({...G.emps[e].res}),E.B);const paid={};for(const r in sh.cost)paid[r]=Math.round(res0[r]-res1[r]);
   const hostCmds=await H().evaluate(cid=>window.__dk.cmd.filter(x=>x.cid===cid).length,first.cid),answers=await O.resOf(first.cid);
   D.rows.push({label:'A2',kind:'pendingCid',ms:30000,backMs,first,reachedHostBeforeCut:reachedHost,midCut:mid,again,rep,hostCmds,answers:answers.map(a=>({status:a.status,dup:a.dup})),q0,q1,paid,cost:sh.cost});
   assert.equal(mid.ok,false,'kopukken komut yerelde reddedilir');assert.equal(again.cid,first.cid,'aynı cid');assert(rep.some(r=>r.status==='ok'),'açık yanıt: '+JSON.stringify(rep));
   assert.equal(q1,q0+1,'tek uygulama (host kuyruğu +1)');for(const r in sh.cost)assert(Math.abs(paid[r]-Math.round(sh.cost[r]))<=1,'tek ödeme '+r+' '+paid[r]);
   await syncCheck('A2');await trace('A2-dönüş',['B','C']);
   await O.shipResend(B(),E.B,'A2 yanıt kaybı + aynı cid');await syncCheck('A2-tekrar');});

 await test('A7 oyuncuya özel olay / teklif / host üretimi kopma öncesi ve sonrası: kendi kartı kendinde, ötekinde yok; karar ve kabul tam bir kez',async()=>{
   /* sentetik (motor giriş noktası): B ve C'ye birer karar olayı; C'ye Etki; C → B teklif misafirin MP komut yolundan */
   const ev=await H().evaluate(([b,c])=>{const m=document.getElementById('modal');if(m&&!m.classList.contains('hidden'))UI.closeModal();const evs=EVENTS.filter(e=>e.ch&&e.ch.length>1&&!e.chain);
     const rb=UI.event(evs[1],G.emps[b]),rc=UI.event(evs[2],G.emps[c]);G.emps[c].res.etk=Math.max(G.emps[c].res.etk,60);MP1Host.host.publish();
     return {b:evs[1].n,c:evs[2].n,n:evs.length,rb,rc,idB:rb&&rb.id};},[E.B,E.C]);
   assert(ev.rb&&ev.rb.ok&&ev.rc&&ev.rc.ok,'olaylar kuyrukta '+JSON.stringify(ev));
   const of=await cmd('C',{kind:'offer',to:E.B,give:[{t:'res',r:'etk',v:6}],want:[]});assert.equal(of.status,'ok','C → B teklif ('+of.code+')');
   const oid=await H().evaluate(([b,c])=>MP1Host.host.dip.offers.filter(o=>o.status==='pending'&&o.from===c&&o.to===b).at(-1).id,[E.B,E.C]);
   await syncCheck('A7-önce');/* kendi haber arşivi: ayna news = {v,next,records} (dizi değil; ilk koşuda yanlış yol → null) */const news0=await B().evaluate((()=>{const r=(MP6Stars.S.mirror&&MP6Stars.S.mirror.news&&MP6Stars.S.mirror.news.records)||null;return r?{n:r.length,keys:r.map(x=>x.key||String(x.id)),last:r.slice(-4).map(x=>String(x.title||x.text||x.key||'').slice(0,60))}:null;}));
   const cb0=await cards(B()),cc0=await cards(C());
   assert(sees(cb0,ev.b),'B kendi olayını görür');assert(!sees(cb0,ev.c),'C\'nin olayı B\'de yok');assert(sees(cc0,ev.c),'C kendi olayını görür');assert(!sees(cc0,ev.b),'B\'nin olayı C\'de yok');
   const recB0=await B().evaluate(id=>!!DiplomaticInbox.state().records.find(x=>x.mp===id&&x.status==='pending'),oid);assert(recB0,'B gelen kutusunda teklif');
   /* host üretimi: B'nin en kısa gemisi kuyrukta tamamlanacak kadar gün ilerler (kopukken) */
   const fl0=await H().evaluate(e=>G.fleets.filter(f=>f.e===e&&f.ships.length).reduce((a,f)=>a+f.ships.length,0),E.B);
   const yardLeft=await H().evaluate(e=>Math.min(...G.sys.flatMap(s=>(s.queue||[]).filter(q=>q.e===e).map(q=>q.left)),9999),E.B);
   await lanes.B.down();let days=0;for(;days<400;){await advance(10);days+=10;if(await H().evaluate(([e,n])=>G.fleets.filter(f=>f.e===e&&f.ships.length).reduce((a,f)=>a+f.ships.length,0)>n,[E.B,fl0]))break;}await trace('A7-kesik',['B','C']);await sleep(1500);await lanes.B.up();await back('B');
   await same('B','A7');await syncCheck('A7-sonra');
   const fl1=await H().evaluate(e=>G.fleets.filter(f=>f.e===e&&f.ships.length).reduce((a,f)=>a+f.ships.length,0),E.B);
   const cb1=await cards(B()),cc1=await cards(C());const news1=await B().evaluate((()=>{const r=(MP6Stars.S.mirror&&MP6Stars.S.mirror.news&&MP6Stars.S.mirror.news.records)||null;return r?{n:r.length,keys:r.map(x=>x.key||String(x.id)),last:r.slice(-4).map(x=>String(x.title||x.text||x.key||'').slice(0,60))}:null;}));
   assert(sees(cb1,ev.b),'dönüşte B kendi olayını görür');assert(!sees(cb1,ev.c),'dönüşte C\'nin olayı B\'de yok');assert(!sees(cc1,ev.b),'B\'nin olayı C\'de yok');
   assert.equal(await H().evaluate(id=>MP1Host.host.dip.offers.find(o=>o.id===id).status,oid),'pending','teklif bekliyor');
   const etk0=await H().evaluate(([b,c])=>[G.emps[b].res.etk,G.emps[c].res.etk],[E.B,E.C]);
   const rec=await B().evaluate(id=>{const it=DiplomaticInbox.state().records.find(x=>x.mp===id&&x.status==='pending');return it?it.id:null;},oid);assert(rec,'dönüşte B gelen kutusunda teklif');
   const acc=await B().evaluate(r=>DiplomaticInbox.resolve(r,true),rec);await wait(H(),id=>MP1Host.host.dip.offers.find(o=>o.id===id).status==='accepted',oid,20000);
   const etk1=await H().evaluate(([b,c])=>[G.emps[b].res.etk,G.emps[c].res.etk],[E.B,E.C]);const twice=await cmd('B',{kind:'respond',offer:oid,action:'accept'});
   const dec=await cmd('B',{kind:'eventChoice',id:ev.idB,choice:0});const dec2=await cmd('B',{kind:'eventChoice',id:ev.idB,choice:0});
   const st=await H().evaluate(([b,id])=>{const d=(decisionStore(G.emps[b]).pending||[]).find(n=>n.id===id);return d?d.status:'kaldırıldı';},[E.B,ev.idB]);
   D.rows.push({label:'A7',kind:'personal',synthetic:['UI.event B/C','C etk ≥60'],ev,offer:oid,accept:acc,etk:[etk0,etk1],second:twice,decision:[dec,dec2,st],fleetShips:[fl0,fl1],yardLeft,days,news:[news0&&{n:news0.n,last:news0.last},news1&&{n:news1.n,last:news1.last,kept:news0?news0.keys.filter(k=>news1.keys.includes(k)).length:null}],cards:{b0:cb0.vis,b1:cb1.vis,c1:cc1.vis}});
   assert.equal(Math.round(etk1[0]-etk0[0]),6,'B +6 Etki tam bir kez');assert.equal(Math.round(etk0[1]-etk1[1]),6,'C −6 Etki tam bir kez');assert.notEqual(twice.status,'ok','ikinci kabul reddedilir ('+twice.code+')');
   assert(news0&&news1,'B haber arşivi aynada okunur');assert(news0.keys.every(k=>news1.keys.includes(k))||news1.n>=80,'dönüşte B\'nin önceki haberleri korunur');
   assert.equal(dec.status,'ok','B kendi kararını verir ('+dec.code+')');assert(st!=='pending','karar kapandı');
   if(dec2.status==='ok')assert.equal(st==='pending',false);D.rows.at(-1).decisionTwice=dec2.status+':'+(dec2.code||'');
   assert(fl1>fl0,'host tersanesinin tamamladığı gemi dönüşte B\'de ('+fl0+' → '+fl1+')');await syncCheck('A7-karar');});

 await test('A3 B sekmesi kapanır → aynı profilde yeni sekme aynı kodla aynı devlet; arka plan / ön plan (CDP frozen → active, host 5 gün): harita, gün, filolar, kontroller',async()=>{
   const code=getCode();await B().close();await sleep(1500);const s1=await seats();
   const p=await ctx.B.newPage();p.on('pageerror',e=>errors.push('B(yeni sekme): '+e.message));pg.B=p;await p.addInitScript(TIMERS);const t0=Date.now();
   await p.goto(origin.B+'/mp/play?code='+code);await wait(p,()=>window.MP1Join&&document.getElementById('jName'));const auto=await p.evaluate(()=>!!MP1Join.ws);
   if(!auto)await tap(p,'[data-j="go"]');await ready(p,E.B);const backMs=Date.now()-t0;await p.evaluate(CANON+GUESTLIB);await O.frames(p);
   D.rows.push({label:'A3-sekme',kind:'tab',seatsWhileClosed:s1,autoJoin:auto,backMs});await same('B','A3-sekme');await syncCheck('A3-sekme');await trace('A3-sekme',['B','C']);
   const cdp=await ctx.B.newCDPSession(p);let frozen=null;
   try{await cdp.send('Page.setWebLifecycleState',{state:'frozen'});frozen=true;}catch(e){frozen='hata: '+String(e.message).slice(0,120);}
   const f0=await H().evaluate(()=>0);await advance(5);await sleep(4000);const tr=await trace('A3-dondurulmuş',['C']);
   const t1=Date.now();if(frozen===true)await cdp.send('Page.setWebLifecycleState',{state:'active'});
   await back('B');await syncCheck('A3-ön plan');const fr0=await p.evaluate(()=>window.__fr.n);await sleep(1200);const fr1=await p.evaluate(()=>window.__fr.n);
   const resumeMs=Date.now()-t1;await trace('A3-ön plan',['B','C']);
   D.rows.push({label:'A3-arkaplan',kind:'freeze',frozen,resumeMs,frames:[fr0,fr1],hostDayWhileFrozen:tr.host.day,note:'CDP Page.setWebLifecycleState; gerçek Android PWA NOT RUN'});
   assert.equal(frozen,true,'CDP dondurma uygulandı: '+frozen);assert(fr1>fr0,'harita çerçeveleri yeniden akıyor');await shot(p,'a3-b-on-plan');
   await O.shipTap(p,E.B,'A3 ön plan sonrası tersane dokunuşu');await syncCheck('A3-emir');});

 await test('A4 host hattı 6 s kesilir (2×): misafirler host yok görür, komut yerelde reddedilir, sahte sonuç yok, host zamanı durur; aynı odaya dönüş, B / C eşit, ilk filo emri tam bir kez',async()=>{
   await H().evaluate(()=>MP1Host.host.local({kind:'speed',value:2}));await sleep(1500);
   const r0={B:await B().evaluate(()=>MP1Join.results.length),C:await C().evaluate(()=>MP1Join.results.length)};const t0=Date.now();
   await lanes.H.down();await sleep(1200);const d0=await H().evaluate(()=>G.day);
   for(const n of ['B','C'])await wait(pg[n],()=>!MP1Join.hostOnline,undefined,20000);
   const local=await B().evaluate(()=>MP1Join.cmd({kind:'researchMode',mode:'auto'}));const tr=await trace('A4-host-yok',['B','C']);await shot(B(),'a4-b-host-yok');
   const bar=await B().evaluate(()=>({err:MP1Join.err,online:MP1Join.hostOnline,visible:/Host bağlı değil/.test(document.body.innerText)}));
   await sleep(Math.max(0,6000-(Date.now()-t0)));const d1=await H().evaluate(()=>G.day);
   await lanes.H.up();await wait(H(),()=>MP1Host.connected,undefined,30000);for(const n of ['B','C'])await back(n);const backMs=Date.now()-t0;
   const r1={B:await B().evaluate(()=>MP1Join.results.length),C:await C().evaluate(()=>MP1Join.results.length)};
   await H().evaluate(()=>MP1Host.host.local({kind:'speed',value:0}));
   D.rows.push({label:'A4',kind:'hostCut',ms:6000,backMs,local,bar,hostDayDelta:+(d1-d0).toFixed(3),results:[r0,r1],pause:tr.host.pause,newCode:getCode()});
   assert.equal(bar.visible,true,'misafir ekranında Host bağlı değil');assert.equal(local.ok,false,'host yokken komut gönderilmez');assert.equal(local.why,'host-yok');assert(d1-d0<0.6,'host zamanı durur (Δ '+(d1-d0)+')');
   assert.deepEqual(r1,r0,'kesikte sahte sonuç yok');for(const n of ['B','C'])await same(n,'A4');await syncCheck('A4');await trace('A4-dönüş',['B','C']);
   await O.fleetMove('B',E.B,'A4 host dönüşü sonrası ilk filo emri',cmd);await syncCheck('A4-emir');});

 await test('A6 saha belirtisi denemesi (harita durur / filo gitmez / kart gelmez): host gerçek döngüde, 5 s iz, dakikada bir filo emri, ortada B kopması, host karar penceresi',async()=>{
   const MIN=+(process.env.MP8_DK_A6_MIN||3),end=Date.now()+MIN*60000;await H().evaluate(()=>MP1Host.host.local({kind:'speed',value:2}));
   const rows=[],stalls=[],moves=[];let lastMove=0,cutDone=false,decDone=false,prev=null,laneDown=false;const t0=Date.now();
   try{while(Date.now()<end){const el=Date.now()-t0;
     if(!cutDone&&el>MIN*60000*0.45){cutDone=true;laneDown=true;await lanes.B.down();await sleep(5000);await lanes.B.up();laneDown=false;await back('B');}
     if(!decDone&&el>MIN*60000*0.7){decDone=true;await H().evaluate(()=>{const evs=EVENTS.filter(e=>e.ch&&e.ch.length>1&&!e.chain);UI.event(evs[0]);});await sleep(4000);
       const ps=await H().evaluate(()=>({speed:G.speed|0,pause:MP1Host.pause?MP1Host.pause.state():null}));D.rows.push({label:'A6-karar',kind:'decisionPause',...ps});await H().evaluate(()=>UI.closeModal());}
     if(Date.now()-lastMove>60000){lastMove=Date.now();try{const m=await O.fleetMove('B',E.B,'A6 filo emri @'+Math.round(el/1000)+'s',(n,c)=>cmd(n,c,30000));if(m)moves.push(m.r.status);}catch(e){moves.push('FAIL '+String(e.message).slice(0,80));}}
     const r=await trace('A6 @'+Math.round(el/1000)+'s',['B','C']);rows.push(r);
     if(prev)for(const n of ['B','C']){const a=prev.guest[n],b=r.guest[n],hw=r.host.who[n]||{};if(!a||!b||b.ws!==1||!b.hostOnline)continue;
       if(hw.mirrorRev>a.appliedRev&&b.appliedRev===a.appliedRev){const k=n+'@'+a.appliedRev;const s=stalls.find(x=>x.k===k);if(s){s.ms=r.t-s.since;}else stalls.push({k,n,since:prev.t,ms:r.t-prev.t,hostRev:hw.mirrorRev,applied:b.appliedRev,vis:b.vis,speed:r.host.speed,pause:r.host.pause&&r.host.pause.reason});}
       if(b.frames!==null&&a.frames!==null&&b.frames===a.frames&&b.vis==='visible')D.notes.push('A6 '+n+' çerçeve sayacı durdu @'+r.label);}
     prev=r;await sleep(5000);}}
   finally{await H().evaluate(()=>{try{UI.closeModal();}catch{}MP1Host.host.local({kind:'speed',value:0});}).catch(()=>{});if(laneDown)await lanes.B.up().catch(()=>{});}
   await syncCheck('A6-son');
   const long=stalls.filter(s=>s.ms>=15000);const dayLag=rows.map(r=>({t:r.label,B:+(r.host.day-(r.guest.B.day||0)).toFixed(2),C:+(r.host.day-(r.guest.C.day||0)).toFixed(2)}));
   D.a6={minutes:MIN,samples:rows.length,stalls,longStalls:long,moves,maxDayLag:{B:Math.max(...dayLag.map(x=>x.B)),C:Math.max(...dayLag.map(x=>x.C))},hostDays:[rows[0].host.day,rows.at(-1).host.day]};
   console.log('A6 '+JSON.stringify(D.a6));assert.deepEqual(long,[],'15 s üstü uygulama takılması yok: '+JSON.stringify(long));assert(moves.every(m=>m==='ok'),'filo emirleri: '+JSON.stringify(moves));});

 await test('A5 aynı profil ikinci sekme → tek koltuk, çift ödeme yok; kimliksiz üçüncü profil X ve sahte jetonlu X B\'nin devletini alamaz',async()=>{
   const code=getCode(),n0=await H().evaluate(()=>MP1Host.host.state.players.size),res0=await H().evaluate(e=>({...G.emps[e].res}),E.B);
   const t2=await ctx.B.newPage();t2.on('pageerror',e=>errors.push('B2: '+e.message));await t2.goto(origin.B+'/mp/play?code='+code);await wait(t2,()=>window.MP1Join&&document.getElementById('jName'));
   if(await t2.evaluate(()=>!MP1Join.ws))await t2.locator('[data-j="go"]').first().tap();
   await wait(t2,()=>MP1Join.empireId!==null||MP1Join.err,undefined,30000).catch(()=>{});await sleep(1500);
   const s2=await t2.evaluate(()=>({e:MP1Join.empireId,err:MP1Join.err,code:MP1Join.errCode||null}));let s1=await B().evaluate(()=>({e:MP1Join.empireId,online:MP1Join.hostOnline,err:MP1Join.err,closed:MP1Join.closed}));
   let tab2cmd=null;if(s2.e===E.B){const sh=await O.pickShip(t2).catch(()=>null);if(sh&&sh.k){const r=await t2.evaluate(c=>MP1Join.cmd(c),{kind:'ship',sys:sh.sys,key:sh.k});tab2cmd={sent:r.ok};}}
   await t2.close();await sleep(1500);
   let rejoined=false;if(!(await B().evaluate(()=>MP1Join.hostOnline&&MP1Join.empireId!==null))){await B().reload();await wait(B(),()=>window.MP1Join&&document.getElementById('jName'),undefined,30000);
     if(await B().evaluate(()=>!MP1Join.ws))await tap(B(),'[data-j="go"]');await ready(B(),E.B);await B().evaluate(CANON+GUESTLIB);rejoined=true;}
   const n1=await H().evaluate(()=>MP1Host.host.state.players.size);
   /* X: kimliksiz üçüncü profil, sonra sahte jeton */
   const x=await open('X');await x.addInitScript(TIMERS);await x.goto(origin.X+'/mp/play?code='+code);await wait(x,()=>window.MP1Join&&document.getElementById('jName'));
   await x.fill('#jName','Xeno');await tap(x,'[data-j="go"]');await wait(x,()=>MP1Join.err||MP1Join.empireId!==null,undefined,30000).catch(()=>{});await sleep(1000);
   const x1=await x.evaluate(()=>({e:MP1Join.empireId,err:MP1Join.err,code:MP1Join.errCode||null,screen:MP1Join.screen}));
   await x.evaluate(c=>localStorage.setItem('mp1:'+c,JSON.stringify({token:'sahte-'+Math.random().toString(36).slice(2,14),seq:0})),code.replace(/-/g,''));
   await x.goto(origin.X+'/mp/play?code='+code);await wait(x,()=>window.MP1Join&&document.getElementById('jName'));if(await x.evaluate(()=>!MP1Join.ws))await tap(x,'[data-j="go"]');
   await wait(x,()=>MP1Join.err||MP1Join.empireId!==null,undefined,30000).catch(()=>{});await sleep(1000);
   const x2=await x.evaluate(()=>({e:MP1Join.empireId,err:MP1Join.err,code:MP1Join.errCode||null,screen:MP1Join.screen}));await ctx.X.close();delete pg.X;delete ctx.X;
   const n2=await H().evaluate(()=>MP1Host.host.state.players.size);s1={...s1,after:await B().evaluate(()=>({e:MP1Join.empireId,online:MP1Join.hostOnline}))};
   const res1=await H().evaluate(e=>({...G.emps[e].res}),E.B);
   D.rows.push({label:'A5',kind:'seat',tab2:s2,tab1:s1,tab2cmd,rejoined,players:[n0,n1,n2],X:{noId:x1,fakeToken:x2},resDelta:Object.fromEntries(['min','ala','ene'].map(r=>[r,Math.round(res1[r]-res0[r])]))});
   assert(s2.e===null||s2.e===E.B,'ikinci sekme başka devlet almaz');assert.equal(n1,n0,'yeni oyuncu kaydı yok');
   for(const xx of [x1,x2]){assert.equal(xx.e,null,'X devlet almaz: '+JSON.stringify(xx));assert(xx.err,'X açık hata görür');}
   assert.equal(n2,n0,'X oyuncu kaydı açmaz');await same('B','A5');await same('C','A5');await syncCheck('A5');
   flush('dk-a.json');});
 flush('dk-a.json');};
