'use strict';
/* SAVAŞ-DAVET-PAKT.0 — tek oyunculu gerçek Chromium, dokunmatik, yatay 800×360 ve 901×411. Fiziksel cihaz DEĞİL.
   Fikstür (Node testiyle aynı): tohum 22, 6 AI; hedef T=1; P=6 T ile paktlı; 2–3 müttefik; P'nin filosu T'nin yanında.
   P1 aday listesi: P kilitli değil, uyarı + gerçek ceza; "Tüm uygun devletlere davet gönder…" → tek onay ekranı (normal / riskli ayrı, aday çıkarma, toplam taahhüt), taşma yok, Geri ile hiçbir şey gitmez
   P2 toplam vaat stoğu aşınca gönderim düğmesi kapalı + neden; hiçbir davet gitmez
   P3 onay → çift dokunuş → aday başına tek davet, sonuç listesi; pakt yerinde; son ilan → P gerçekten savaşta, tek ceza, bedel bir kez
   P4 oyuncu davet edilir: kart "⚠ İNCELE" ile kayda götürür; rıza kutusu ve düğme metni; ret ve karşı teklif pakt / ilişkiye dokunmaz; kabul tek cezayla savaşa sokar
   P5 aktif cephe: destek ekranında riskli aday işaretli; toplu onayda ayrı bölüm; gönderim sonucu listelenir */
const path=require('path'),fs=require('fs'),http=require('http'),assert=require('assert/strict');
const {chromium}=require(require.resolve('playwright',{paths:[path.join(__dirname,'node_modules'),__dirname]}));
const root=path.resolve(process.env.STARS_ROOT||path.join(__dirname,'..')),out=path.resolve(process.env.STARS_OUTPUT||path.join(__dirname,'../reports/codex/evidence/savas-davet-pakt0/browser-sp'));fs.mkdirSync(out,{recursive:true});
const results=[];let pass=0,fail=0;
async function test(name,fn){try{const r=await fn();results.push({name,status:'PASS',...(r||{})});pass++;console.log('PASS '+name);}catch(e){results.push({name,status:'FAIL',error:String(e&&e.stack||e).slice(0,1500)});fail++;console.log('FAIL '+name+'\n'+String(e&&e.stack||e).slice(0,700));}}
const FIX=()=>{G.autoSave=false;UI.setSpeed(0);const A=G.p,T=G.emps[1],P=G.emps[6];
 for(const e of G.emps){e.res.etk=5000;e.civics=[];for(const o of G.emps)if(e!==o&&!o.wild){e.contact[o.id]=true;e.ally[o.id]=false;e.war[o.id]=false;e.rel[o.id]=40;(e.intel||={})[o.id]=3;if(e.nap)delete e.nap[o.id];}}
 for(const s of G.sys)for(const e of G.emps)if(!e.wild&&!s.seen.includes(e.id))s.seen.push(e.id);
 for(const e of G.emps.filter(e=>!e.wild)){const nb=G.sys[e.home].lanes.filter(l=>G.sys[l].owner<0).slice(0,3);for(const l of nb)territoryOwnerSet(G.sys[l],e.id);}
 for(const id of [2,3]){A.ally[id]=G.emps[id].ally[0]=true;A.rel[id]=G.emps[id].rel[0]=90;}
 for(const e of [A,T,P,G.emps[2],G.emps[3]])for(const r of ['min','ene','ala','yiy','tuk'])e.res[r]=4000;
 const adj=G.sys[T.home].lanes[0];for(const id of [2,6])for(let i=0;i<4;i++)newFleet(G.emps[id],adj,[{c:'kor'},{c:'kor'},{c:'muh'}],'güç');
 P._pers='militarist';P._persAt=G.memAge;P.ethics={...(P.ethics||{}),ahl:-2};P.rel[1]=-20;P.rel[0]=70;(P.nap||={})[1]=G.day+3000;(T.nap||={})[6]=G.day+3000;remember(T,0,'savasIlan');
 window.SNAP=id=>JSON.stringify({n:[G.emps[id].nap?.[1]||0,G.emps[1].nap?.[id]||0],o:(G.emps[id].oathLog||[]).length,w:!!G.emps[id].war[1],r:G.emps.map(e=>e.rel[id]||0)});UI.refresh();return 1;};
(async()=>{
 const srv=http.createServer((q,r)=>{const u=decodeURIComponent(new URL(q.url,'http://x').pathname),f=path.join(root,u==='/'?'index.html':u.replace(/^\/+/,''));if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return;}
  r.writeHead(200,{'Content-Type':{'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.css':'text/css'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+srv.address().port+'/';
 const browser=await chromium.launch({executablePath:process.env.STARS_CHROMIUM_PATH||undefined,args:['--no-sandbox','--disable-gpu']});
 try{for(const V of (process.env.SP_VIEWS||'800x360,901x411').split(',')){const [w,hh]=V.split('x').map(Number);
  const ctx=await browser.newContext({viewport:{width:w,height:hh},isMobile:true,hasTouch:true,deviceScaleFactor:2}),page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  const tap=async(sel,n=1)=>{const l=page.locator(sel).first();await l.evaluate(e=>e.scrollIntoView({block:'center'}));await page.waitForTimeout(60);const b=await l.boundingBox();if(!b)throw Error('görünmüyor: '+sel);const x=b.x+b.width/2,y=b.y+b.height/2;
   if(!await page.evaluate(([x,y,s])=>{const el=document.elementFromPoint(x,y),t=document.querySelector(s);return !!(el&&t&&(el===t||t.contains(el)));},[x,y,sel]))throw Error('dokunma noktası başka öğede: '+sel);
   for(let i=0;i<n;i++)await page.touchscreen.tap(x,y);await page.waitForTimeout(330);};
  const closeAll=()=>page.evaluate(()=>{try{UI.act('closeDiplo');}catch{}for(let i=0;i<6&&!document.getElementById('modal').classList.contains('hidden');i++){if(document.querySelector('#modal [data-a="advClose"]'))UI.act('advClose');else UI.closeModal();}UI.setSpeed(0);});
  const fits=async()=>{const o=await page.evaluate(()=>{const m=document.querySelector('#modal .mbox'),b=m.querySelector('.mbd'),r=m.getBoundingClientRect();return {in:r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1,h:m.scrollWidth>m.clientWidth+2||b&&b.scrollWidth>b.clientWidth+2,off:[...m.querySelectorAll('button')].filter(e=>{const q=e.getBoundingClientRect();return q.width&&(q.right>innerWidth+1||q.left<-1);}).length,scroll:b?b.scrollHeight>b.clientHeight:false,foot:(()=>{const f=document.getElementById('bulkSend');if(!f)return true;const q=f.getBoundingClientRect();return q.bottom<=innerHeight+1&&q.height>=30;})()};});
   assert.equal(o.in,true,'pencere ekranda '+JSON.stringify(o));assert.equal(o.h,false,'yatay taşma');assert.equal(o.off,0);assert.equal(o.foot,true,'gönder düğmesi görünür');return o;};
  const fresh=async()=>{await page.goto(url);await page.evaluate(()=>{try{localStorage.clear();}catch{}resetSetupNaming();leaveTitle('setup');Object.assign(CFG,{seed:22,size:'orta',aiCount:6,pirates:false});safeRenderSetup();startGame();});
   await page.waitForFunction(()=>typeof G!=='undefined'&&G.p&&!document.getElementById('game').classList.contains('hidden'),undefined,{timeout:60000});await page.waitForFunction(()=>!!document.querySelector('#modal [data-a="advClose"]'),undefined,{timeout:5000}).catch(()=>{});await closeAll();await page.evaluate(FIX);};
  await fresh();
  const snap=id=>page.evaluate(id=>SNAP(id),id),preps=()=>page.evaluate(()=>(G.warLedger?.preparations||[]).length);
  await test(V+' P1 aday listesi ve tek onay ekranı',async()=>{
   await page.evaluate(()=>{UI.setWarGoalPick?.();WarCoal.open(1,{key:'fetih',targets:warFetihDefault(G.p,G.emps[1]).slice(0,1)});});await page.waitForSelector('#warCoalRoot .coalSummary');
   await page.evaluate(()=>{for(const s of ['.coalAllies','.coalOthers'])document.querySelector(s+':not([open]) > summary')?.click();});await page.waitForTimeout(400);
   const card=await page.locator('.coalCard[data-member="6"]').innerText();assert.match(card,/Savaşa katılırsa saldırmazlık paktını ihlal eder; diplomatik itibar kaybı doğar\./);assert.equal(await page.evaluate(()=>document.querySelector('.coalCard[data-member="6"]').dataset.state),'invitable');
   assert.equal(await page.evaluate(()=>/ihlal eder/.test(document.querySelector('.coalCard[data-member="2"]').innerText)),false);await page.locator('.coalCard[data-member="6"]').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(out,V+'-p1-aday.png')});
   const s0=await snap(6);await tap('#coalBulkAll');await page.waitForSelector('#bulkSend');const f=await fits();
   const g=await page.evaluate(()=>({rows:[...document.querySelectorAll('.bulkRow')].map(r=>[+r.dataset.bulk,+r.dataset.risk,+r.dataset.on]),btn:document.getElementById('bulkSend').innerText,total:document.querySelector('.bulkTotal').innerText}));
   assert.ok(g.rows.some(r=>r[0]===6&&r[1]===1));assert.ok(g.rows.filter(r=>r[1]===0).length>=3);assert.match(g.total,/TOPLAM TAAHHÜT/);await page.screenshot({path:path.join(out,V+'-p1-onay.png')});
   const n=+g.btn.match(/\d+/)[0];await tap('.bulkRow[data-bulk="5"] [data-a="coalBulkPick"]');assert.equal(+(await page.locator('#bulkSend').innerText()).match(/\d+/)[0],n-1);
   await tap('[data-a="coalBulkBack"]');assert.equal(await page.locator('#bulkSend').count(),0);assert.equal(await preps(),0);assert.equal(await snap(6),s0);return {f,g};});
  await test(V+' P2 toplam vaat stoğu aşarsa gönderim kapalı ve nedeni yazılı',async()=>{
   await page.evaluate(()=>{G.p.res.ala=560;});await tap('[data-a="coalTerms"][data-x="6"]');for(let i=0;i<11;i++){await page.waitForSelector('[data-a="coalAmt"][data-x="6:ala:50"]');await tap('[data-a="coalAmt"][data-x="6:ala:50"]');}await tap('[data-a="coalTermsDone"][data-x="6"]');
   await tap('[data-a="coalTerms"][data-x="2"]');await tap('[data-a="coalAmt"][data-x="2:ala:50"]');await tap('[data-a="coalTermsDone"][data-x="2"]');
   await tap('#coalBulkAll');await page.waitForSelector('.bulkShort');assert.equal(await page.locator('#bulkSend').isDisabled(),true);const t=await page.locator('.bulkShort').innerText();assert.match(t,/stoğunu aşıyor/);await fits();await page.locator('.bulkShort').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(out,V+'-p2-stok.png')});
   assert.equal(await preps(),0);await tap('[data-a="coalBulkBack"]');await page.evaluate(()=>{G.p.res.ala=4000;});return {t};});
  await test(V+' P3 toplu gönderim → sonuç listesi → son ilanda gerçek giriş ve tek ceza',async()=>{
   await tap('#coalBulkAll');await page.waitForSelector('#bulkSend');await page.waitForTimeout(300);const ids=await page.evaluate(()=>[...document.querySelectorAll('.bulkRow[data-on="1"]')].map(r=>+r.dataset.bulk)),s0=await snap(6);
   await tap('#bulkSend',2);await page.waitForSelector('.bulkResult',{timeout:8000});const inv=await page.evaluate(()=>G.warLedger.preparations.map(p=>p.invites.map(v=>[v.member,v.state])));
   assert.equal(inv.length,1);assert.deepEqual(inv[0].map(x=>x[0]).sort(),ids.slice().sort(),'aday başına tek davet');const res=await page.evaluate(()=>[...document.querySelectorAll('.bulkResult [data-member]')].map(x=>x.innerText));assert.equal(res.length,ids.length);
   assert.equal(Object.fromEntries(inv[0])[6],'accepted',JSON.stringify(inv));assert.equal(await snap(6),s0,'ön taahhüt pakt / ilişki değiştirmez');await fits();await page.locator('.bulkResult').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(out,V+'-p3-sonuc.png')});
   const a0=await page.evaluate(()=>G.p.res.ala);await tap('#warFinalConfirm',2);await page.waitForFunction(()=>!!G.p.war[1],undefined,{timeout:8000});
   const e=await page.evaluate(()=>({w:!!G.emps[6].war[1],n:G.emps[6].nap[1]||0,o:(G.emps[6].oathLog||[]).length,f:G.warLedger.fronts.filter(f=>f.sides.includes(6)).length,a:G.p.res.ala}));assert.deepEqual({w:e.w,n:e.n,o:e.o,f:e.f},{w:true,n:0,o:1,f:1});return {inv,res,paid:a0-e.a};});
  await fresh();
  const REC=`DiplomaticInbox.state().records.find(r=>r.status==='pending'&&r.kind==='aideal')`;
  await test(V+' P4 oyuncuya paktlı davet: bilinçli rıza, ret, karşı teklif, kabul',async()=>{
   await page.evaluate(()=>{const S=G.emps[2],T=G.emps[1];S.ally[0]=G.p.ally[2]=true;warAuthorize(S,T,{n:'t'});declareWar(S,T);warAuthClear();const until=G.day+3000;(G.p.nap||={})[1]=until;(T.nap||={})[0]=until;window.FF=warLedgerFind(2,1).id;
    window.AV=300;window.ASK=()=>UI.aiOffer({from:2,to:0,give:[{t:'res',r:'ala',v:AV+=10}],want:[warJoinTerm(G.p,{t:'warJoin',front:FF,target:1})],born:G.day,expires:G.day+90});});await closeAll();
   const s0=await snap(0);assert.equal(!!await page.evaluate(()=>ASK()),true);await page.waitForTimeout(600);
   await page.evaluate(()=>UI.closeModal());const quick=await page.evaluate(()=>[...document.querySelectorAll('button')].filter(b=>/İNCELE/.test(b.innerText)&&b.getBoundingClientRect().width).length);
   if(quick){await page.evaluate(()=>[...document.querySelectorAll('button')].find(b=>/İNCELE/.test(b.innerText)&&b.getBoundingClientRect().width).setAttribute('data-test-incele','1'));await tap('[data-test-incele]');}
   if(!await page.locator('#inboxYes').count())throw Error('kart kaydı açmadı');
   await page.waitForSelector('#inboxYes',{timeout:6000});assert.equal(await page.evaluate(()=>!!G.p.war[1]),false,'karttan otomatik kabul yok');
   const box=await page.locator('.napConsent').innerText(),yes=await page.locator('#inboxYes').innerText();assert.match(box,/ihlal/);assert.match(box,/ANINDA/);assert.match(yes,/PAKTI BOZ/);await fits();await page.screenshot({path:path.join(out,V+'-p4-riza.png')});
   await tap('#inboxNo');assert.equal(await snap(0),s0,'ret');
   const open=async()=>{await closeAll();await page.evaluate(()=>{G.day+=1;for(const k in (G.emps[2].aiTalk||{}))delete G.emps[2].aiTalk[k];return ASK();});await page.waitForTimeout(400);await closeAll();await page.evaluate(id=>{const r=DiplomaticInbox.state().records.filter(r=>r.status==='pending'&&r.kind==='aideal').at(-1);if(!r)throw Error('kayıt yok');UI.act('diplomaticInbox');UI.act('diplomaticRecord',r.id);});await page.waitForTimeout(300);};
   await open();if(!await page.locator('#inboxCounter').count())throw Error('kayıt açılmadı: '+await page.evaluate(()=>document.getElementById('modal').innerText.slice(0,200)));
   await tap('#inboxCounter');await page.waitForTimeout(300);assert.equal(await page.evaluate(()=>/breakNap/.test(JSON.stringify(UI.deal))),true,'karşı teklif şartı korur');assert.equal(await snap(0),s0,'karşı teklif hazırlığı');await page.screenshot({path:path.join(out,V+'-p4-karsi.png')});await closeAll();
   const again=await page.evaluate(()=>{const r=DiplomaticInbox.state().records.filter(r=>r.status==='pending'&&r.kind==='aideal').at(-1);return r?r.id:null;});if(again===null)await open();else{await page.evaluate(id=>{UI.act('diplomaticInbox');UI.act('diplomaticRecord',id);},again);await page.waitForTimeout(300);}
   await tap('#inboxYes',2);await page.waitForFunction(()=>!!G.p.war[1],undefined,{timeout:6000});const e=await page.evaluate(()=>({n:G.p.nap[1]||0,o:(G.p.oathLog||[]).length,f:G.warLedger.fronts.filter(f=>f.sides.includes(0)&&f.sides.includes(1)).length}));assert.deepEqual(e,{n:0,o:1,f:1});return {quick,box,yes};});
  await fresh();
  await test(V+' P5 aktif cephe: riskli aday işaretli, toplu onay ve sonuç',async()=>{
   await page.evaluate(()=>{warAuthorize(G.p,G.emps[1],{n:'t'});declareWar(G.p,G.emps[1]);warAuthClear();window.FF=warLedgerFind(0,1).id;});await closeAll();await page.evaluate(()=>UI.act('warCenterDetail',FF));await tap('#modal [data-a="warCenterSupport"]');await page.waitForSelector('.supCand[data-cand="6"]');
   const c=page.locator('.supCand[data-cand="6"]');assert.match(await c.innerText(),/saldırmazlık paktını ihlal eder/);assert.match(await c.locator('[data-a="warCenterAsk"]').innerText(),/Pakt ihlaliyle/);
   await tap('#warSupportAll');await page.waitForSelector('#bulkSend');const f=await fits();for(let i=0;i<2;i++)await tap('[data-a="warCenterBulkAmt"][data-x="ala:50"]');
   const ids=await page.evaluate(()=>[...document.querySelectorAll('.bulkRow[data-on="1"]')].map(r=>+r.dataset.bulk));assert.ok(ids.includes(6));await page.screenshot({path:path.join(out,V+'-p5-onay.png')});await page.waitForTimeout(300);
   await tap('#bulkSend',2);await page.waitForSelector('.bulkResult',{timeout:8000});const r=await page.evaluate(()=>[...document.querySelectorAll('.bulkResult [data-member]')].map(x=>[+x.dataset.member,+x.dataset.sent,x.innerText]));assert.deepEqual(r.map(x=>x[0]).sort(),ids.slice().sort());
   const st=await page.evaluate(()=>({w:!!G.emps[6].war[1],o:(G.emps[6].oathLog||[]).length}));assert.equal(st.o,st.w?1:0);await fits();await page.screenshot({path:path.join(out,V+'-p5-sonuc.png')});await tap('#modal .riX');assert.equal(await page.evaluate(()=>document.getElementById('modal').classList.contains('hidden')),true);return {f,r,st};});
  await test(V+' P6 sayfa hatası yok',async()=>{assert.deepEqual(errors,[]);});await ctx.close();}
 }finally{await browser.close();srv.close();fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({results},null,1));console.log(`GEÇEN: ${pass} KALAN: ${fail}`);process.exitCode=fail?1:0;}
})();
