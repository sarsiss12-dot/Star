'use strict';
/* ÇIKARIM-TERRAFORM.0 — MP8_SCEN=CTT: terraform (B9–B15) host + B + C gerçek STARS misafir arayüzü, yerel üretim relay'i
   (MP8_CTT500=1 → 500 / 16).
   B kendi başkentinde (yaşanabilir sınıf, İklim Mühendisliği) koloni kartındaki 🌍 TERRAFORM düğmesine GERÇEK dokunur: misafir yerel ödeme /
   iş yazmaz, "host onayı bekleniyor" der; host tek iş + tek ödeme; misafir kartı %0 / 14 ay; aynı cid tekrarı ikinci iş açmaz, farklı cid
   "zaten sürüyor" reddi. Host ayları: misafir çubuğu ilerler, duraklatılmışken ilerlemez; tamamlanma bildirimi yalnız B'de ve bir kez.
   Gaia: B'nin taradığı ölü dünyada 🌱 GAIA TERRAFORM gerçek dokunuş, tek ödeme, ayrı çubuk %0 / 5 yıl, aynada uyuyan riski yok.
   C yetkisiz: B kolonisinde / Gaia teknolojisiz ret, durum aynı, C aynasında B işi yok. Kayıt → yeni oda: iş ve Gaia projesi aynı,
   bildirim tekrarlanmaz. Fikstürler SENTETİKTİR (doğal oyun sayılmaz). */
const assert=require('node:assert/strict');
module.exports=async({test,pg,metrics,shot,wait,tap,settle,syncCheck,sleep,cmd,lanes,origin,open,ctx,getCode,setCode,CANON,HOSTLIB,GUESTLIB,TIMERS})=>{
 const M=metrics.ctt={};const Hp=()=>pg.H;const {B,C}=pg;
 const ids=[await B.evaluate(()=>MP1Join.empireId),await C.evaluate(()=>MP1Join.empireId)];
 const cmdx=async(n,c,cid0)=>{const p=pg[n];const r=await p.evaluate(([c,cid])=>MP1Join.cmd(c,cid),[c,cid0]);if(!r.ok)return {status:'local',code:r.why};
  await wait(p,cid=>MP1Join.results.some(x=>x.cid===cid),r.cid,20000);
  return p.evaluate(cid=>{const x=MP1Join.results.filter(y=>y.cid===cid).at(-1);return {status:x.status,code:x.code||null,detail:x.detail||null,cid};},r.cid);};
 const month=n=>Hp().evaluate(n=>{for(let i=0;i<n;i++){const m=Math.floor(G.day/30);while(Math.floor(G.day/30)===m){G.day+=.5;dailyTick(.5);structTick(.5);colonyBuildTick(.5);if(Math.floor(G.day/30)>m)monthTick();}}MP1Host.host.publish();},n);
 const showB=sys=>B.evaluate(s=>{UI.closeModal();View.selSys=G.sys[s];View.sel=null;UI.tab('sistem');UI.refresh(true);},sys);
 const guestJob=()=>B.evaluate(()=>{const j=document.querySelector('.colTerra[data-terra="job"]');const bar=j&&j.nextElementSibling&&j.nextElementSibling.querySelector('i');return j?{text:j.innerText.replace(/\s+/g,' '),bar:bar&&bar.style.width}:null;});
 const notes=(p,re)=>p.evaluate(src=>{const re=new RegExp(src);return (G.log||[]).filter(x=>re.test(x.m)).length;},re);
 const hostLog=re=>Hp().evaluate(src=>{const re=new RegExp(src);return G.log.filter(x=>re.test(x.m)).length;},re);
 await test('CTT-0 · host fikstürü: B başkenti yaşanabilir sınıf + İklim / Gaia Mühendisliği; B\'nin taradığı (C\'nin taramadığı) ölü dünya',async()=>{
  const fx=await Hp().evaluate(([b,c])=>{
   UI.closeModal();MP1Host.host.local({kind:'speed',value:0});
   const E=G.emps[b],hs=G.sys[E.home],P=hs.planets.find(p=>p.col&&p.owner===b);P.t='col';delete P.terra;P.terraJob=null;
   E.techs.t_terra1=true;E.techs.m_gaia=true;Object.assign(E.res,{min:9000,ene:9000,ala:9000});
   const Cc=G.emps[c];Object.assign(Cc.res,{min:9000,ene:9000,ala:9000});delete Cc.techs.m_gaia;
   const seen=new Set([hs.id]);let fr=[hs.id],D=null;
   for(let d=1;d<=4&&!D;d++){const nx=[];for(const id of fr)for(const l of G.sys[id].lanes){if(seen.has(l))continue;seen.add(l);nx.push(l);const s=G.sys[l];
     if(!D&&s.owner<0&&s.planets.length&&!s.planets.some(p=>p.col)&&claimOf(s)<0&&!s.nest)D=s;}fr=nx;}
   if(!D)throw Error('ölü dünya adayı yok');
   const dp=D.planets[0];dp.shattered=true;dp.devoured=0;dp.owner=-1;dp.col=null;D._shat=undefined;
   if(!D.seen.includes(b))D.seen.push(b);D.surv=(D.surv||[]).filter(id=>id!==c);if(!D.surv.includes(b))D.surv.push(b);
   if(G.crisis){G.crisis.over=true;G.crisis.stage=0;}
   updateVision();MP1Host.host.publish();
   return {home:hs.id,pi:P.i,D:D.id,di:dp.i,hab:habOf(E,P)};
  },ids);
  M.fx=fx;await syncCheck('CTT-0-fikstur');return fx;
 });
 if(!M.fx)return;
 await test('CTT-1 · B koloni kartında gerçek dokunuş: misafir yerel ödeme / iş yazmaz, "host onayı bekleniyor"; host tek iş + tek ödeme; misafir kartı %0 / 14 ay',async()=>{
  const {home,pi}=M.fx,b=ids[0];
  await showB(home);const btn='[data-a="terra"][data-x="'+home+':'+pi+'"]';await wait(B,s=>document.querySelector(s),btn);
  await B.evaluate(()=>{window.__says=[];const s0=window.say;if(!s0.__ct){window.say=function(m,c){__says.push(String(m));return s0.apply(this,arguments);};window.say.__ct=true;}
   window.__rec=[];const f=window.startColonyTerraform;if(!f.__ct){window.startColonyTerraform=function(...a){const before=JSON.stringify(G.p.res);const r=f.apply(this,a);
    __rec.push({r,same:before===JSON.stringify(G.p.res),job:!!(a[2]&&a[2].terraJob)});return r;};window.startColonyTerraform.__ct=true;}});
  const r0=await Hp().evaluate(b=>({min:G.emps[b].res.min,ene:G.emps[b].res.ene}),b);const log0=await hostLog('Terraform');
  const e=B.locator(btn).first();await e.scrollIntoViewIfNeeded();await e.tap();
  await wait(Hp(),([s,p])=>!!G.sys[s].planets[p].terraJob,[home,pi]);
  const rec=await B.evaluate(()=>__rec.slice());
  assert.equal(rec.length,1);assert.deepEqual(rec[0].r,{ok:false,pending:true,why:''});assert.equal(rec[0].same,true,'misafir yerel ödeme');assert.equal(rec[0].job,false,'misafir yerel iş');
  const h=await Hp().evaluate(([b,s,p])=>({job:G.sys[s].planets[p].terraJob,min:G.emps[b].res.min,ene:G.emps[b].res.ene}),[b,home,pi]);
  assert.deepEqual(h.job,{left:420,tot:420});assert.deepEqual({min:r0.min-h.min,ene:r0.ene-h.ene},{min:420,ene:260});
  await settle('CTT-1');await wait(B,()=>!!document.querySelector('.colTerra[data-terra="job"]')||(UI.refresh(true),false));
  const j=await guestJob();assert.match(j.text,new RegExp('kademe 1 · %0 · 14 ay kaldı · hedef yaşanabilirlik %'+(M.fx.hab+12)));assert.equal(j.bar,'0%');
  await wait(B,()=>__says.some(m=>/Terraform emri onaylandı/.test(m)));
  const says=await B.evaluate(()=>__says.slice());assert.ok(says.some(m=>/host onayı bekleniyor/.test(m)),JSON.stringify(says));
  assert.equal(await notes(B,'Terraform başladı'),1);assert.equal(await hostLog('Terraform'),log0,'B bildirimi host günlüğünde');
  await shot(B,'ctt-1-koloni');M.cid=null;return {says:says.slice(0,3),job:j.text.slice(0,70)};
 });
 await test('CTT-2 · aynı cid tekrarı ikinci iş / ödeme açmaz; farklı cid "zaten sürüyor" reddi, durum aynı',async()=>{
  const {home,pi}=M.fx,b=ids[0];const c={kind:'terraform',sys:home,planet:pi};
  const s0=await Hp().evaluate(([b,s,p])=>JSON.stringify([G.emps[b].res.min,G.emps[b].res.ene,G.sys[s].planets[p].terraJob]),[b,home,pi]);
  const r=await cmdx('B',c);assert.notEqual(r.status,'ok');assert.match(JSON.stringify(r.detail),/Terraform zaten sürüyor/);
  const again=await cmdx('B',c,r.cid);
  assert.equal(await Hp().evaluate(([b,s,p])=>JSON.stringify([G.emps[b].res.min,G.emps[b].res.ene,G.sys[s].planets[p].terraJob]),[b,home,pi]),s0);
  return {r:r.code,again:again.status+':'+(again.code||'')};
 });
 await test('CTT-3 · ilerleme yalnız host ayında: duraklatılmışken gerçek zaman ilerletmez; 2 ay sonra misafir %14 / 12 ay',async()=>{
  const {home,pi}=M.fx;const d0=await Hp().evaluate(()=>G.day);await sleep(1500);
  assert.equal(await Hp().evaluate(()=>G.day),d0);assert.equal(await Hp().evaluate(([s,p])=>G.sys[s].planets[p].terraJob.left,[home,pi]),420);
  await month(2);await settle('CTT-3');await showB(home);
  await wait(B,()=>/%14 · 12 ay kaldı/.test(document.querySelector('.colTerra[data-terra="job"]')?.innerText||''));
  const j=await guestJob();assert.equal(j.bar,'14%');return j;
 });
 await test('CTT-4 · tamamlanma: kademe 1, bildirim yalnız B listesinde ve bir kez; C ve host görmez',async()=>{
  const {home,pi}=M.fx;await month(12);await month(2);await settle('CTT-4');
  const h=await Hp().evaluate(([s,p])=>({terra:G.sys[s].planets[p].terra,job:G.sys[s].planets[p].terraJob}),[home,pi]);assert.equal(h.terra,1);assert.equal(h.job,null);
  await wait(B,()=>(G.log||[]).some(x=>/terraform edildi/.test(x.m)));
  assert.equal(await notes(B,'terraform edildi'),1);assert.equal(await notes(C,'terraform edildi'),0);assert.equal(await hostLog('terraform edildi'),0);
  await showB(home);await wait(B,()=>!!document.querySelector('.colTerra[data-terra="max"]')||(UI.refresh(true),false));
  return h;
 });
 await test('CTT-5 · Gaia: B ölü dünya kartında gerçek dokunuş; tek ödeme, ayrı çubuk %0 / 5 yıl; aynada uyuyan riski yok',async()=>{
  const {D,di}=M.fx,b=ids[0];
  await showB(D);const btn='[data-a="terraform"][data-x="'+D+':'+di+'"]';await wait(B,s=>document.querySelector(s)||(UI.refresh(true),false),btn);
  const r0=await Hp().evaluate(b=>({...G.emps[b].res}),b);
  const e=B.locator(btn).first();await e.scrollIntoViewIfNeeded();await e.tap();
  await wait(Hp(),([s,p])=>!!G.sys[s].planets[p].terraform,[D,di]);
  const h=await Hp().evaluate(([b,s,p])=>({by:G.sys[s].planets[p].terraform.by,left:G.sys[s].planets[p].terraform.left,res:{...G.emps[b].res}}),[b,D,di]);
  assert.equal(h.by,b);assert.equal(h.left,60);assert.deepEqual({ala:r0.ala-h.res.ala,min:r0.min-h.res.min,ene:r0.ene-h.res.ene},{ala:2200,min:3600,ene:1800});
  await settle('CTT-5');await showB(D);await wait(B,()=>!!document.querySelector('.gaiaTerra')||(UI.refresh(true),false));
  const g=await B.evaluate(([s,p])=>({keys:Object.keys(G.sys[s].planets[p].terraform||{}).sort(),bar:document.querySelector('.gaiaTerra .gBar').style.width,text:document.querySelector('.gaiaTerra').innerText.replace(/\s+/g,' ')}),[D,di]);
  assert.deepEqual(g.keys,['by','left','total']);assert.equal(g.bar,'0%');assert.match(g.text,/Gaia terraformu sürüyor · 5 yıl kaldı/);
  assert.equal(await notes(B,'TERRAFORM BAŞLADI'),1);await shot(B,'ctt-5-gaia');return g;
 });
 await test('CTT-6 · C yetkisiz: B kolonisinde koloni terraformu ve teknolojisiz Gaia reddedilir; durum aynı; C aynasında B işi yok',async()=>{
  const {home,pi,D,di}=M.fx;
  await Hp().evaluate(([s,p])=>{G.sys[s].planets[p].terraJob=null;},[home,pi]);
  const a=await cmdx('C',{kind:'terraform',sys:home,planet:pi});assert.notEqual(a.status,'ok');assert.match(JSON.stringify(a.detail),/Yalnız kendi kolonin terraform edilebilir/);
  const d=await Hp().evaluate(([s,p])=>{const x=G.sys.find(q=>q.owner<0&&q.planets.length&&!q.planets.some(z=>z.col||z.terraform));x.planets[0].shattered=true;x.planets[0].owner=-1;return x.id;},[D,di]);
  const g=await cmdx('C',{kind:'terraform',sys:d,planet:0});assert.notEqual(g.status,'ok');assert.match(JSON.stringify(g.detail),/Gaia Mühendisliği araştırması gerekir/);
  assert.equal(await Hp().evaluate(s=>!!G.sys[s].planets[0].terraform,d),false);
  await settle('CTT-6');
  const leak=await C.evaluate(([s,p])=>{const q=G.sys[s]?.planets?.[p];return q?{job:q.terraJob||null,tf:q.terraform||null}:null;},[home,pi]);
  assert.ok(!leak||(leak.job===null),'C aynasında B işi: '+JSON.stringify(leak));
  return {a:a.code,g:g.code};
 });
 await test('CTT-7 · kayıt → yeni oda: Gaia projesi aynı, bildirim tekrarlanmaz, ilerleme bir ay = bir adım',async()=>{
  const {D,di}=M.fx;
  const left0=await Hp().evaluate(([s,p])=>G.sys[s].planets[p].terraform.left,[D,di]);
  await Hp().evaluate(async()=>{MP1Host.lastSave=null;await MP1Host.mp4.saveNow('manual');});await wait(Hp(),()=>MP1Host.lastSave?.ok);
  await newRoom('CTT-7-yeni-oda');
  assert.equal(await Hp().evaluate(([s,p])=>G.sys[s].planets[p].terraform.left,[D,di]),left0);
  await month(1);await settle('CTT-7-ay');
  assert.equal(await Hp().evaluate(([s,p])=>G.sys[s].planets[p].terraform.left,[D,di]),left0-1);
  await wait(B,()=>(G.log||[]).length>0);
  assert.equal(await notes(B,'terraform edildi'),1);assert.equal(await notes(B,'TERRAFORM BAŞLADI'),1);
  return {left0};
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
 try{await B.evaluate(()=>UI.closeModal());}catch{}
};
