'use strict';
/* ÇIKARIM-TERRAFORM.0 — MP8_SCEN=CT: host + B + C gerçek STARS misafir arayüzü, yerel üretim relay'i (MP8_CT500=1 → 500 / 16).
   Çıkarım (A8): misafir B kendi inşaat gemisiyle
     X — B için DÜŞÜK yaşanabilirlikli (<%35, koloni kurulamaz) kolonileştirilebilir sınıfta Nulllit yatağı: UZAKTAN İNŞAAT penceresinden
         (gerçek dokunuş) Nulllit Çıkarma Platformu — K0'da sınıf yüzünden reddedilirdi; tek ödeme, yapı, aylık üretim.
     Z — YÜKSEK yaşanabilirlikli (≥%60) kolonisiz yatak: kart iki seçeneği gösterir (koloni: koloni gerekli; yörünge: açık), emir kabul.
     Y — B'nin kolonisi olan yatak: kartta iki seçenek açık; B gerçek dokunuşla Nulllit Ocağı'nı kuyruklar → yörünge seçeneği görünür
         gerekçeyle kapanır, host önizlemesi ve emri aynı gerekçeyle reddeder.
   C: B'nin gemisiyle emir / taranmamış yatak reddedilir; aynı cid tekrarı ikinci görev açmaz; kayıt → yeni oda kilit ve görevler aynı,
   üretim tek kez. Fikstürler SENTETİKTİR (doğal oyun sayılmaz). */
const assert=require('node:assert/strict');
module.exports=async({test,pg,metrics,shot,wait,tap,settle,syncCheck,sleep,cmd,lanes,origin,open,ctx,getCode,setCode,CANON,HOSTLIB,GUESTLIB,TIMERS})=>{
 const M=metrics.ct={};const Hp=()=>pg.H;const {B,C}=pg;
 const ids=[await B.evaluate(()=>MP1Join.empireId),await C.evaluate(()=>MP1Join.empireId)];
 const cmdx=async(n,c,cid0)=>{const p=pg[n];const r=await p.evaluate(([c,cid])=>MP1Join.cmd(c,cid),[c,cid0]);if(!r.ok)return {status:'local',code:r.why};
  await wait(p,cid=>MP1Join.results.some(x=>x.cid===cid),r.cid,20000);
  return p.evaluate(cid=>{const x=MP1Join.results.filter(y=>y.cid===cid).at(-1);return {status:x.status,code:x.code||null,detail:x.detail||null,extra:x.extra||null,cid};},r.cid);};
 const closeAll=p=>p.evaluate(()=>{try{UI.closeModal();}catch{}try{if(document.getElementById('diploPane')?.classList.contains('show'))UI.act('closeDiplo');}catch{}});
 const hit=async(p,s)=>{const e=p.locator(s).first();for(let i=0;i<4;i++){const sm=e.locator('xpath=ancestor::details[not(@open)]/summary').first();if(!await sm.count())break;await sm.scrollIntoViewIfNeeded();await sm.tap({timeout:8000});}
  await e.scrollIntoViewIfNeeded();await e.tap({timeout:8000});};
 const ST='nul_platformu',MINE='nullit_ocagi';
 await test('CT-A0 · host fikstürü: V2 dünya, B başkentine yakın üç sahipsiz sistem; X düşük, Z yüksek yaşanabilirlik (kolonileştirilebilir sınıf) Nulllit, Y B kolonisi',async()=>{
  const fx=await Hp().evaluate(([b,c])=>{
   UI.closeModal();MP1Host.host.local({kind:'speed',value:0});G.cfg.strategic=true;
   const E=G.emps[b],hs=G.sys[E.home];
   const near=[],seen=new Set([hs.id]);let fr=[hs.id];
   for(let d=1;d<=4&&near.length<3;d++){const nx=[];for(const id of fr)for(const l of G.sys[id].lanes){if(seen.has(l))continue;seen.add(l);nx.push(l);
     const s=G.sys[l];if(near.length<3&&s.owner<0&&s.planets.length&&!s.planets.some(p=>p.col)&&claimOf(s)<0&&!s.nest&&!s.ruin)near.push(s);}fr=nx;}
   if(near.length<3)throw Error('B başkentine 4 sıçrama içinde üç sahipsiz sistem yok');
   const [X,Y,Z]=near,types=['col','kur','sav','oky','tro','sul','tun','kut','alp','mak'];
   const hab=t=>habOf(E,{t,terra:0});const sorted=types.slice().sort((a,b)=>hab(a)-hab(b));
   const low=sorted[0],high=sorted.at(-1);
   for(const s of [X,Y,Z])for(const p of s.planets)delete p.strategic;
   X.planets[0].t=low;Z.planets[0].t=high;Y.planets[0].t=high;for(const s of [X,Y,Z])s.planets[0].strategic='nul';
   /* üç V2 olmayan pilot yatak tek başına V2 dünyası açmaz: bir V2 yatağı (uzak bir sistemde) gerçek V2 galaksisi gibi */
   STRATEGIC_V2_WORLDS.delete(G.sys);STRATEGIC_SITE_SYSTEMS.delete(G.sys);if(typeof AI_DEPOSIT_INDEX!=='undefined')AI_DEPOSIT_INDEX.delete(G.sys);
   if(!strategicWorldV2()){const far=G.sys.find(s=>s.owner<0&&!near.includes(s)&&s.planets.length);far.planets[0].strategic='nan';STRATEGIC_V2_WORLDS.delete(G.sys);STRATEGIC_SITE_SYSTEMS.delete(G.sys);}
   for(const s of [X,Y,Z]){s.built={};s.work=[];s.cr=0;if(!s.seen.includes(b))s.seen.push(b);s.surv=(s.surv||[]).filter(id=>id!==c);if(!s.surv.includes(b))s.surv.push(b);}
   E.res.min=E.res.ala=E.res.ene=8000;E.techs.m_nullit=true;
   doColonize(E,Y,Y.planets[0]);const pl=Y.planets[0];pl.col.pop=Math.max(pl.col.pop,8);pl.col.q=[];
   const f1=newFleet(E,hs.id,[{c:'ins'}],'CT İnşa 1'),f2=newFleet(E,hs.id,[{c:'ins'}],'CT İnşa 2');
   const C0=G.emps[c],f3=newFleet(C0,C0.home,[{c:'ins'}],'CT C İnşa');C0.res.min=C0.res.ala=C0.res.ene=5000;C0.techs.m_nullit=true;
   if(!X.seen.includes(c))X.seen.push(c);
   updateVision();MP1Host.host.publish();
   return {X:X.id,Y:Y.id,Z:Z.id,home:hs.id,f1:f1.id,f2:f2.id,f3:f3.id,v2:strategicWorldV2(),low,high,habX:habOf(E,X.planets[0]),habZ:habOf(E,Z.planets[0]),
    canX:canColonize(E,X,X.planets[0]),yPlanet:pl.i,yMineOk:!strategicBuildingIssue(E,pl,'nullit_ocagi')};
  },ids);
  assert.equal(fx.v2,true);assert.ok(fx.habX<35,'X düşük yaşanabilirlik: '+fx.habX);assert.equal(fx.canX,false);assert.ok(fx.habZ>=60,'Z yüksek: '+fx.habZ);
  M.fx=fx;await syncCheck('CT-A0-fikstur');return fx;
 });
 if(!M.fx)return;
 /* SAHA-UX-ACİL.0: uzaktan inşaat penceresi yok; Sistem panelindeki tek katalog. Bilgi penceresi (i) host önizlemesini, kart düğmesi emri verir; gemiyi host seçer. */
 const cardOf=(sys,key)=>'#panel [data-a="autoBuild"][data-x="'+sys+':'+key+'"]';
 const openSys=async sys=>{await B.evaluate(s=>{UI.closeModal();try{UI.act('closeDiplo');}catch{}UI._hideLockedConstruction=false;View.sel=null;View.selSys=G.sys[s];UI.tab('sistem');UI.refresh(true);},sys);};
 const openRemote=async(fleet,sys,key)=>{
  await openSys(sys);const disabled=await B.locator(cardOf(sys,key)).isDisabled();
  await hit(B,'#panel [data-a="sInfo"][data-x="'+key+':'+sys+'"]');
  await wait(B,()=>{const q=document.getElementById('structQuote');return q&&!/bekleniyor|hesaplanıyor/.test(q.textContent)&&q.textContent.length>0;});
  const text=await B.evaluate(()=>document.getElementById('structQuote').innerText);return {text,info:text,disabled};
 };
 const orderCard=async(sys,key)=>{await openSys(sys);await hit(B,cardOf(sys,key));};

 const card=async sys=>{await B.evaluate(s=>{UI.closeModal();View.selSys=G.sys[s];View.sel=null;UI.tab('sistem');UI.refresh(true);},sys);
  await wait(B,()=>document.querySelector('.materialDeposit'));
  return B.evaluate(()=>[...document.querySelectorAll('.materialDeposit')].filter(x=>/Nulllit/.test(x.innerText)).map(x=>({way:x.dataset.way,text:x.innerText.replace(/\s+/g,' '),
   opts:[...x.querySelectorAll('.materialOption')].map(o=>({m:o.dataset.method,ok:o.dataset.ok,t:o.innerText.replace(/\s+/g,' ')}))}))[0]);};
 await test('CT-A8 · X düşük yaşanabilirlik: B gerçek pencereden Nulllit platformu emri (sınıf reddi yok), host kuyruğa alır, varışta tek ödeme, yapı ve aylık üretim',async()=>{
  const {X,f1}=M.fx,b=ids[0];
  const q=await openRemote(f1,X,ST);assert.equal(q.disabled,false,'onay kapalı: '+q.text);assert.doesNotMatch(q.text,/Kolonileştirilebilir dünya/);
  const before=await Hp().evaluate(b=>JSON.stringify(G.emps[b].res),b);
  await orderCard(X,ST);await wait(Hp(),id=>RemoteConstruction.state().queues[id]?.length===1,f1);
  assert.equal(await Hp().evaluate(b=>JSON.stringify(G.emps[b].res),b),before,'emirde kaynak kesildi');
  const r0=await Hp().evaluate(b=>({...G.emps[b].res}),b);
  await Hp().evaluate(()=>{for(let i=0;i<60;i++){RemoteConstruction.tick();stepFleets(25);}RemoteConstruction.tick();MP1Host.host.publish();});
  await wait(Hp(),([X,st])=>G.sys[X].work.some(w=>w.key===st)||G.sys[X].built?.[st]!==undefined,[X,ST]);
  const paid=await Hp().evaluate(([b,st])=>({cost:structCost(G.emps[b],st),res:{...G.emps[b].res}}),[b,ST]);
  for(const [k,v] of Object.entries(paid.cost))assert.equal(Math.round(r0[k]-paid.res[k]),v,'bedel '+k);
  await Hp().evaluate(()=>{structTick(10000);RemoteConstruction.tick();MP1Host.host.publish();});
  assert.equal(await Hp().evaluate(([X,st])=>G.sys[X].built[st],[X,ST]),b);
  const prod=await Hp().evaluate(b=>{const E=G.emps[b];E.res.ene=Math.max(E.res.ene,500);const a0=E.res.nul||0,m=Math.floor(G.day/30);
   while(Math.floor(G.day/30)===m){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>m)monthTick();}
   MP1Host.host.publish();return {a0,a1:E.res.nul||0};},b);
  assert.equal(+(prod.a1-prod.a0).toFixed(6),1,'ilk ay tam bir Nulllit');
  await settle('CT-A8-X');await wait(B,v=>Math.abs((G.p.res.nul||0)-v)<1e-9,prod.a1);
  const c=await card(X);await shot(B,'ct-a8-x-kart');assert.equal(c.way,'orbit');M.nul=prod.a1;
  return {quote:q.text.slice(0,140),prod,card:c.text.slice(0,200)};
 });
 await test('CT-A8 · Z yüksek yaşanabilirlik, kolonisiz: kart iki seçenek (koloni gerekli / yörünge açık), host emri kabul; aynı cid tekrarı ikinci görev açmaz',async()=>{
  const {Z,f2}=M.fx;
  const c=await card(Z);await shot(B,'ct-a8-z-kart');
  assert.equal(c.way,'choice');assert.deepEqual(c.opts.map(o=>o.m+':'+o.ok),['colony:0','orbit:1']);assert.match(c.opts[0].t,/Önce bu gezegende koloni gerekli/);
  const first=await cmdx('B',{kind:'remoteBuild',fleet:f2,sys:Z,key:ST});assert.equal(first.status,'ok',JSON.stringify(first));
  const again=await cmdx('B',{kind:'remoteBuild',fleet:f2,sys:Z,key:ST},first.cid);
  const n=await Hp().evaluate(id=>RemoteConstruction.state().queues[id]?.length||0,f2);assert.equal(n,1,'aynı cid ikinci görev');
  await settle('CT-A8-Z');return {opts:c.opts.map(o=>o.m+':'+o.ok+' '+o.t.slice(0,90)),again:again.status+':'+(again.code||'')};
 });
 await test('CT-A8 · Y B kolonisi: kartta iki seçenek açık; B gerçek dokunuşla Nulllit Ocağı kuyruklar → yörünge görünür gerekçeyle kapanır, host önizleme / emir reddeder',async()=>{
  const {Y,f1,yPlanet}=M.fx,b=ids[0];
  const c0=await card(Y);assert.equal(c0.way,'choice');assert.deepEqual(c0.opts.map(o=>o.m+':'+o.ok),['colony:1','orbit:1'],JSON.stringify(c0.opts));
  const x=Y+':'+yPlanet+':'+MINE;
  await wait(B,x=>document.querySelector('[data-a="build"][data-x="'+x+'"]'),x);
  const q0=await Hp().evaluate(([Y,p])=>(G.sys[Y].planets[p].col.q||[]).length,[Y,yPlanet]);
  await B.locator('[data-a="build"][data-x="'+x+'"]').first().tap();
  await wait(Hp(),([Y,p,q0])=>(G.sys[Y].planets[p].col.q||[]).length>q0,[Y,yPlanet,q0]);await settle('CT-A8-Y-kuyruk');
  const c1=await card(Y);await shot(B,'ct-a8-y-kart');
  assert.deepEqual(c1.opts.map(o=>o.m+':'+o.ok),['colony:0','orbit:0']);assert.match(c1.opts[1].t,/Nulllit Ocağı inşa ediliyor — tek yatak, tek çıkarma tesisi/);
  const quote=await cmdx('B',{kind:'remoteQuote',fleet:f1,sys:Y,key:ST});assert.equal(quote.extra?.ok,false);assert.match(quote.extra.why,/Nulllit Ocağı inşa ediliyor/);
  const order=await cmdx('B',{kind:'remoteBuild',fleet:f1,sys:Y,key:ST});assert.notEqual(order.status,'ok');
  return {before:c0.opts.map(o=>o.m+':'+o.ok),after:c1.opts.map(o=>o.t.slice(-70)),quote:quote.extra.why,order:order.status+':'+(order.code||'')};
 });
 await test('CT-A8 · C yetkisiz: B gemisiyle emir ve taranmamış X önizlemesi reddedilir; C aynasında X yatağı / B kuyruğu yok',async()=>{
  const {X,Z,f2,f3}=M.fx;
  const other=await cmdx('C',{kind:'remoteBuild',fleet:f2,sys:Z,key:ST});assert.notEqual(other.status,'ok');
  const q=await cmdx('C',{kind:'remoteQuote',fleet:f3,sys:X,key:ST});assert.equal(q.extra?.ok,false);assert.match(q.extra.why,/taranmış uygun yatak yok/);
  await settle('CT-A8-C');
  const leak=await C.evaluate(([X,f2])=>({ore:G.sys[X].planets.map(p=>p.strategic||null).filter(Boolean),queue:RemoteConstruction.state().queues[f2]||null}),[X,f2]);
  assert.deepEqual(leak.ore,[]);assert.equal(leak.queue,null);
  return {other:other.status+':'+(other.code||''),q:q.extra.why};
 });
 await test('CT-A8 · kayıt → yeni oda: X yapı, Z görevi, Y kuyruk kilidi aynı; ay üretimi tek kez',async()=>{
  const {X,Y,Z,f2,yPlanet}=M.fx,b=ids[0];
  await Hp().evaluate(async()=>{MP1Host.lastSave=null;await MP1Host.mp4.saveNow('manual');});await wait(Hp(),()=>MP1Host.lastSave?.ok);
  await newRoom('CT-A8-yeni-oda');
  const st=await Hp().evaluate(([X,Y,Z,f2,p,b,st])=>({x:G.sys[X].built[st],z:(RemoteConstruction.state().queues[f2]||[]).length,
   y:strategicStructureIssue(G.emps[b],G.sys[Y],st),q:(G.sys[Y].planets[p].col.q||[]).filter(w=>w.key==='nullit_ocagi').length}),[X,Y,Z,f2,yPlanet,b,ST]);
  assert.equal(st.x,b);assert.equal(st.z,1);assert.match(st.y,/Nulllit Ocağı inşa ediliyor/);assert.equal(st.q,1);
  const prod=await Hp().evaluate(b=>{const E=G.emps[b];E.res.ene=Math.max(E.res.ene,500);const a0=E.res.nul||0,m=Math.floor(G.day/30);
   while(Math.floor(G.day/30)===m){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>m)monthTick();}
   MP1Host.host.publish();return +(((E.res.nul||0)-a0)).toFixed(6);},b);
  assert.equal(prod,1,'yeni odada aylık üretim tek kez');await settle('CT-A8-yeni-oda-ay');
  return {st,prod};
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
 await closeAll(B);
};
